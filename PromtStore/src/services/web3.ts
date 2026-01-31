import { ethers } from 'ethers'

// Contract ABI - sadece kullandığımız fonksiyonlar
// Contract ABI - Updated for License Model
const CONTRACT_ABI = [
  // Events
  "event ListingCreated(uint256 indexed id, address indexed seller, string title, uint256 price)",
  "event LicenseAcquired(uint256 indexed listingId, address indexed buyer, address indexed seller, uint256 price)",

  // Read functions
  "function listings(uint256) view returns (uint256 id, address seller, string title, string description, string category, string previewImage, string encryptedPrompt, uint256 price, uint256 sales, uint256 createdAt, bool isActive)",
  "function getActiveListings() view returns (tuple(uint256 id, address seller, string title, string description, string category, string previewImage, string encryptedPrompt, uint256 price, uint256 sales, uint256 createdAt, bool isActive)[])",
  "function getSellerListings(address _seller) view returns (tuple(uint256 id, address seller, string title, string description, string category, string previewImage, string encryptedPrompt, uint256 price, uint256 sales, uint256 createdAt, bool isActive)[])",
  "function getBuyerLicenses(address _buyer) view returns (tuple(uint256 id, address seller, string title, string description, string category, string previewImage, string encryptedPrompt, uint256 price, uint256 sales, uint256 createdAt, bool isActive)[])",
  "function getListing(uint256 _listingId) view returns (tuple(uint256 id, address seller, string title, string description, string category, string previewImage, string encryptedPrompt, uint256 price, uint256 sales, uint256 createdAt, bool isActive))",
  "function checkLicense(uint256 _listingId, address _buyer) view returns (bool)",
  "function getPromptContent(uint256 _listingId) view returns (string)",
  "function getTotalListings() view returns (uint256)",
  "function platformFeePercent() view returns (uint256)",

  // Write functions
  "function createListing(string _title, string _description, string _category, string _previewImage, string _encryptedPrompt, uint256 _price) returns (uint256)",
  "function buyLicense(uint256 _listingId) payable",
  "function updateListing(uint256 _listingId, string _title, string _description, uint256 _price, bool _isActive)"
]

// ...


// Monad Testnet Config
export const MONAD_TESTNET = {
  chainId: 10143,
  chainIdHex: '0x279F', // 10143
  chainName: 'Monad Testnet',
  nativeCurrency: {
    name: 'Monad',
    symbol: 'MON',
    decimals: 18
  },
  rpcUrls: ['https://testnet-rpc.monad.xyz'],
  blockExplorerUrls: ['https://testnet.monadexplorer.com']
}

// Contract Address - Deploy ettikten sonra güncellenecek
export const CONTRACT_ADDRESS = '0x47e0F67E310866De360967fb021724eA66E2b5e3'

export interface Listing {
  id: number
  seller: string
  title: string
  description: string
  category: string
  previewImage: string
  encryptedPrompt: string
  price: bigint
  priceFormatted: string
  sales: number
  createdAt: number
  isActive: boolean
  aesKey?: string // For hybrid implementation
  contractId?: number // For hybrid: on-chain ID
}

export interface CreateListingParams {
  title: string
  description: string
  category: string
  previewImage: string
  encryptedPrompt: string
  price: string // ETH cinsinden
}

class Web3Service {
  private provider: ethers.BrowserProvider | null = null
  private signer: ethers.Signer | null = null
  private contract: ethers.Contract | null = null

  // ============ Connection ============

  async connectWallet(): Promise<string> {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask yüklü değil!')
    }

    this.provider = new ethers.BrowserProvider(window.ethereum)

    // Request accounts
    const accounts = await this.provider.send('eth_requestAccounts', [])

    if (accounts.length === 0) {
      throw new Error('Hesap bulunamadı')
    }

    // Switch to Monad Testnet
    await this.switchToMonad()

    this.signer = await this.provider.getSigner()
    this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, this.signer)

    return accounts[0]
  }

  async switchToMonad(): Promise<void> {
    if (!window.ethereum) return

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: MONAD_TESTNET.chainIdHex }]
      })
    } catch (switchError: any) {
      // Chain not added, add it
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: MONAD_TESTNET.chainIdHex,
            chainName: MONAD_TESTNET.chainName,
            nativeCurrency: MONAD_TESTNET.nativeCurrency,
            rpcUrls: MONAD_TESTNET.rpcUrls,
            blockExplorerUrls: MONAD_TESTNET.blockExplorerUrls
          }]
        })
      } else {
        throw switchError
      }
    }
  }

  async getBalance(address: string): Promise<string> {
    if (!this.provider) {
      this.provider = new ethers.BrowserProvider(window.ethereum)
    }
    const balance = await this.provider.getBalance(address)
    return ethers.formatEther(balance)
  }

  isConnected(): boolean {
    return this.signer !== null
  }

  // ============ Read Functions ============

  async getActiveListings(): Promise<Listing[]> {
    const contract = await this.getReadContract()
    const listings = await contract.getActiveListings()
    return listings.map(this.formatListing)
  }

  async getListing(id: number): Promise<Listing> {
    const contract = await this.getReadContract()
    const listing = await contract.getListing(id)
    return this.formatListing(listing)
  }

  async getSellerListings(address: string): Promise<Listing[]> {
    const contract = await this.getReadContract()
    const listings = await contract.getSellerListings(address)
    return listings.map(this.formatListing)
  }

  async getBuyerLicenses(address: string): Promise<Listing[]> {
    const contract = await this.getReadContract()
    const listings = await contract.getBuyerLicenses(address)
    return listings.map(this.formatListing)
  }

  async checkLicense(listingId: number, buyer: string): Promise<boolean> {
    const contract = await this.getReadContract()
    return await contract.checkLicense(listingId, buyer)
  }

  async getPromptContent(listingId: number): Promise<string> {
    if (!this.contract) throw new Error('Cüzdan bağlı değil')
    return await this.contract.getPromptContent(listingId)
  }

  async getTotalListings(): Promise<number> {
    const contract = await this.getReadContract()
    const total = await contract.getTotalListings()
    return Number(total)
  }

  // ============ Write Functions ============

  async createListing(params: CreateListingParams): Promise<number> {
    if (!this.contract) throw new Error('Cüzdan bağlı değil')

    const priceWei = ethers.parseEther(params.price)

    const tx = await this.contract.createListing(
      params.title,
      params.description,
      params.category,
      params.previewImage,
      params.encryptedPrompt,
      priceWei
    )

    const receipt = await tx.wait()

    // Get listing ID from event
    const event = receipt.logs.find((log: any) => {
      try {
        const parsed = this.contract!.interface.parseLog(log)
        return parsed?.name === 'ListingCreated'
      } catch {
        return false
      }
    })

    if (event) {
      const parsed = this.contract.interface.parseLog(event)
      return Number(parsed?.args[0])
    }

    return 0
  }

  async buyLicense(listingId: number, price: bigint): Promise<boolean> {
    if (!this.contract) throw new Error('Cüzdan bağlı değil')

    const tx = await this.contract.buyLicense(listingId, {
      value: price
    })

    await tx.wait()
    return true
  }

  async signMessage(message: string): Promise<string> {
    if (!this.signer) throw new Error('Cüzdan bağlı değil')
    return await this.signer.signMessage(message)
  }

  async updateListing(
    listingId: number,
    title: string,
    description: string,
    price: string,
    isActive: boolean
  ): Promise<boolean> {
    if (!this.contract) throw new Error('Cüzdan bağlı değil')

    const priceWei = ethers.parseEther(price)

    const tx = await this.contract.updateListing(
      listingId,
      title,
      description,
      priceWei,
      isActive
    )

    await tx.wait()
    return true
  }

  // ============ Helpers ============

  private async getReadContract(): Promise<ethers.Contract> {
    // For read operations, use public RPC
    const provider = new ethers.JsonRpcProvider(MONAD_TESTNET.rpcUrls[0])
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)
  }

  private formatListing(listing: any): Listing {
    const contractId = Number(listing.id)
    return {
      id: contractId, // For blockchain context, id IS the contract ID
      contractId: contractId, // Explicitly set for database matching
      seller: listing.seller,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      previewImage: listing.previewImage,
      encryptedPrompt: listing.encryptedPrompt,
      price: listing.price,
      priceFormatted: ethers.formatEther(listing.price),
      sales: Number(listing.sales),
      createdAt: Number(listing.createdAt),
      isActive: listing.isActive
    }
  }

  formatAddress(address: string): string {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  parseEther(value: string): bigint {
    return ethers.parseEther(value)
  }

  formatEther(value: bigint): string {
    return ethers.formatEther(value)
  }
}

export const web3Service = new Web3Service()
export default web3Service
