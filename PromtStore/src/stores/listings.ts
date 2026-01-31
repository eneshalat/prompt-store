import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import web3Service, { type Listing } from '@/services/web3'
import * as api from '@/services/api'
import CryptoJS from 'crypto-js'

export const useListingsStore = defineStore('listings', () => {
  // State
  const listings = ref<Listing[]>([])
  const myListings = ref<Listing[]>([])
  const myPurchases = ref<Listing[]>([])
  const currentListing = ref<Listing | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const activeListings = computed(() =>
    listings.value.filter(l => l.isActive)
  )

  const listingsByCategory = computed(() => (category: string) =>
    activeListings.value.filter(l => l.category === category)
  )

  const totalListings = computed(() => listings.value.length)

  // Helper: Convert API PromptMetadata to Listing format
  function apiToListing(prompt: api.PromptMetadata): Listing {
    // Parse price safely
    let priceBigInt = BigInt(0)
    try {
      // Assuming price is in MON (ETH), convert to wei
      priceBigInt = web3Service.parseEther(prompt.prompt_price.toString())
    } catch (e) {
      console.error('Error parsing price:', e)
    }

    return {
      id: prompt.id,
      seller: prompt.seller || '0x0000000000000000000000000000000000000000',
      title: prompt.prompt_name,
      description: prompt.prompt_description,
      category: prompt.category || 'chatgpt',
      previewImage: '',
      encryptedPrompt: '', // Stored on backend
      price: priceBigInt,
      priceFormatted: prompt.prompt_price,
      sales: prompt.sales || 0,
      createdAt: new Date(prompt.created_at).getTime() / 1000,
      isActive: true,
      // aesKey: undefined, // Key is now requested on demand
      contractId: prompt.contract_id,
      // Extended properties for Q&A
      // @ts-ignore
      test_case_1_question: prompt.test_case_1_question,
      // @ts-ignore
      test_case_1_answer: prompt.test_case_1_answer,
      // @ts-ignore
      test_case_2_question: prompt.test_case_2_question,
      // @ts-ignore
      test_case_2_answer: prompt.test_case_2_answer
    }
  }

  // Actions
  async function fetchListings() {
    isLoading.value = true
    error.value = null

    try {
      // Hybrid: Fetch from REST API instead of Blockchain
      const prompts = await api.fetchPrompts()
      listings.value = prompts.map(apiToListing)
    } catch (err: any) {
      error.value = err.message || 'İlanlar yüklenemedi'
      console.error('Fetch listings error:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchListing(id: number) {
    isLoading.value = true
    error.value = null

    try {
      // Hybrid: Fetch from REST API
      const prompt = await api.fetchPrompt(id)
      currentListing.value = apiToListing(prompt)
      return currentListing.value
    } catch (err: any) {
      error.value = err.message || 'İlan yüklenemedi'
      console.error('Fetch listing error:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchMyListings() {
    // TODO: Implement with backend filtering
    await fetchListings()
    myListings.value = listings.value // Temporary: show all
  }

  async function fetchMyPurchases(address: string) {
    isLoading.value = true
    error.value = null

    try {
      // First, ensure we have all listings from the database
      await fetchListings()

      // Get licenses from blockchain
      const blockchainPurchases = await web3Service.getBuyerLicenses(address)

      // Filter out "ghost" entries - only keep purchases where:
      // 1. The listing exists in our database (has matching contractId)
      // 2. Or it's a very recent purchase that might not be synced yet
      myPurchases.value = blockchainPurchases.filter(purchase => {
        // Check if any listing in our database has this contractId
        const existsInDb = listings.value.some(listing =>
          listing.contractId === purchase.contractId
        )

        if (!existsInDb) {
          console.warn(`Filtering out ghost purchase with contractId ${purchase.contractId} - not found in database`)
        }

        return existsInDb
      })

      console.log(`Fetched ${blockchainPurchases.length} blockchain licenses, ${myPurchases.value.length} valid purchases after filtering`)
    } catch (err: any) {
      error.value = err.message || 'Satın alımlarınız yüklenemedi'
      console.error('Fetch my purchases error:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function createListing(params: {
    title: string
    description: string
    category: string
    promptContent: string
    testQuestion1: string
    testQuestion2: string
    price: string
    seller?: string // Wallet address
  }): Promise<number | null> {
    isLoading.value = true
    error.value = null

    try {
      // 1. Create on Server (Encrypted)
      const result = await api.createPrompt({
        prompt_name: params.title,
        prompt_description: params.description,
        prompt_content: params.promptContent,
        test_case_1_question: params.testQuestion1,
        test_case_2_question: params.testQuestion2,
        prompt_price: params.price,
        category: params.category,
        seller: params.seller
      })

      // 2. Create on Chain
      const contractId = await web3Service.createListing({
        title: params.title,
        description: params.description,
        category: params.category,
        previewImage: '', // Placeholder
        encryptedPrompt: result.encrypted_content_url, // Use backend URL as the "content" pointer
        price: params.price
      })

      if (contractId === 0) {
        throw new Error("Blockchain listing creation failed (ID 0 returned)")
      }

      // 3. Sync Backend with Contract ID
      await api.updatePromptContractId(result.id, contractId)

      // Refresh listings
      await fetchListings()

      return result.id
    } catch (err: any) {
      error.value = err.message || 'İlan oluşturulamadı'
      console.error('Create listing error:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function purchasePrompt(listingId: number, price: bigint): Promise<boolean> {
    isLoading.value = true
    error.value = null

    try {
      console.log('[purchasePrompt] Starting purchase for listing:', listingId)

      // Hybrid: Purchase via Web3 (Blockchain)
      // listingId here is Backend ID. We need Contract ID.
      const listing = listings.value.find(l => l.id === listingId)
      if (!listing) {
        console.error('[purchasePrompt] Listing not found:', listingId)
        throw new Error("Listing not found")
      }

      if (!listing.contractId) {
        console.error('[purchasePrompt] No contract ID for listing:', listingId)
        throw new Error("This listing is not synced with the blockchain. Cannot purchase.")
      }

      console.log('[purchasePrompt] Calling buyLicense for contract ID:', listing.contractId)
      await web3Service.buyLicense(listing.contractId, price)
      console.log('[purchasePrompt] Purchase successful!')

      return true
    } catch (err: any) {
      error.value = err.message || 'Satın alma başarısız'
      console.error('[purchasePrompt] Purchase error:', err)
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function checkPurchase(listingId: number, buyer: string): Promise<boolean> {
    try {
      return await web3Service.checkLicense(listingId, buyer)
    } catch (err) {
      console.error('Check purchase error:', err)
      return false
    }
  }

  async function getPromptContent(listingId: number): Promise<string | null> {
    try {
      console.log('[getPromptContent] Starting for listing:', listingId)

      // 1. Fetch encrypted content from API
      console.log('[getPromptContent] Fetching encrypted content...')
      const blob = await api.fetchEncryptedContent(listingId)
      if (!blob) {
        console.error('[getPromptContent] No blob returned')
        return null
      }
      console.log('[getPromptContent] Blob received, size:', blob.size)

      const arrayBuffer = await blob.arrayBuffer()
      console.log('[getPromptContent] ArrayBuffer size:', arrayBuffer.byteLength)

      // 2. Get the decryption key
      let keyHex = currentListing.value?.id === listingId ? currentListing.value?.aesKey : null
      console.log('[getPromptContent] Cached key:', keyHex ? 'found' : 'not found')

      if (!keyHex) {
        // Request key via signed message
        try {
          const timestamp = Math.floor(Date.now() / 1000)
          const message = `Request decryption key for listing ${listingId} at ${timestamp}`
          console.log('[getPromptContent] Requesting signature for:', message)

          const signature = await web3Service.signMessage(message)
          console.log('[getPromptContent] Signature obtained:', signature.slice(0, 20) + '...')

          keyHex = await api.requestDecryptionKey(listingId, signature, timestamp)
          console.log('[getPromptContent] Key received:', keyHex ? keyHex.slice(0, 20) + '...' : 'null')

          // Cache it locally in currentListing if matches
          if (currentListing.value?.id === listingId && keyHex) {
            currentListing.value.aesKey = keyHex
          }
        } catch (signErr) {
          console.error('[getPromptContent] Key request failed:', signErr)
          throw new Error('Dekription anahtarı alınamadı: ' + (signErr as Error).message)
        }
      }

      if (!keyHex) {
        console.error('[getPromptContent] No key available')
        throw new Error('Decryption key not found')
      }

      // 3. Decrypt
      console.log('[getPromptContent] Starting decryption...')
      // IV is LAST 16 bytes (backend appends IV at the end)
      const ivLength = 16
      const totalLen = arrayBuffer.byteLength

      if (totalLen <= ivLength) {
        console.error('[getPromptContent] Invalid content length:', totalLen)
        throw new Error('Invalid encrypted content length')
      }

      // Extract IV from the END (last 16 bytes)
      const ivArray = new Uint8Array(arrayBuffer.slice(totalLen - ivLength))
      const encryptedArray = new Uint8Array(arrayBuffer.slice(0, totalLen - ivLength))
      console.log('[getPromptContent] IV length:', ivArray.length, 'Encrypted length:', encryptedArray.length)

      // Helper to convert Uint8Array to WordArray
      const toWordArray = (u8arr: Uint8Array) => {
        const len = u8arr.length
        const words: number[] = []
        for (let i = 0; i < len; i++) {
          words[i >>> 2] |= (u8arr[i] & 0xff) << (24 - (i % 4) * 8)
        }
        return CryptoJS.lib.WordArray.create(words, len)
      }

      const iv = toWordArray(ivArray)
      const ciphertext = toWordArray(encryptedArray)
      const key = CryptoJS.enc.Hex.parse(keyHex)

      console.log('[getPromptContent] Decrypting with AES...')
      const decrypted = CryptoJS.AES.decrypt(
        { ciphertext: ciphertext } as any,
        key,
        { iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }
      )

      const result = decrypted.toString(CryptoJS.enc.Utf8)
      console.log('[getPromptContent] Decryption complete, result length:', result.length)
      console.log('[getPromptContent] Result preview:', result.slice(0, 100))

      return result

    } catch (err: any) {
      error.value = err.message || 'Prompt içeriği alınamadı'
      console.error('[getPromptContent] Error:', err)
      return null
    }
  }

  function clearError() {
    error.value = null
  }

  return {
    // State
    listings,
    myListings,
    myPurchases,
    currentListing,
    isLoading,
    error,

    // Getters
    activeListings,
    listingsByCategory,
    totalListings,

    // Actions
    fetchListings,
    fetchListing,
    fetchMyListings,
    fetchMyPurchases,
    createListing,
    purchasePrompt,
    checkPurchase,
    getPromptContent,
    clearError
  }
})
