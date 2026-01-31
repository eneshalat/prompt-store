<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useListingsStore } from '@/stores/listings'
import { useUserStore } from '@/stores/user'
import Navbar from '@/components/Navbar.vue'
import Icon from '@/components/Icon.vue'

const listingsStore = useListingsStore()
const userStore = useUserStore()

const decryptedContent = ref<Record<number, string>>({})
const decryptingIds = ref<Set<number>>(new Set())
const showContentModal = ref(false)
const currentContent = ref<{ title: string; content: string } | null>(null)

onMounted(async () => {
  if (userStore.isConnected && userStore.user.address) {
    await listingsStore.fetchMyPurchases(userStore.user.address)
  }
})

const purchases = computed(() => listingsStore.myPurchases)

const totalSpent = computed(() => {
  return purchases.value.reduce((acc, p) => acc + parseFloat(p.priceFormatted), 0).toFixed(4)
})

const isDecrypting = (id: number) => decryptingIds.value.has(id)

const decryptPrompt = async (listingId: number, title: string) => {
  if (decryptedContent.value[listingId]) {
    // Already decrypted, show it
    currentContent.value = { title, content: decryptedContent.value[listingId] }
    showContentModal.value = true
    return
  }

  decryptingIds.value.add(listingId)
  
  try {
    const content = await listingsStore.getPromptContent(listingId)
    if (content) {
      decryptedContent.value[listingId] = content
      currentContent.value = { title, content }
      showContentModal.value = true
    } else {
      // Show the actual error from the store if available
      const errorMsg = listingsStore.error || 'İçerik alınamadı. Lütfen tekrar deneyin.'
      alert(errorMsg)
      console.error('Decryption failed:', errorMsg)
    }
  } catch (error: any) {
    console.error('Decryption error:', error)
    const errorMsg = error.message || listingsStore.error || 'Şifre çözme hatası'
    alert('Şifre çözme hatası: ' + errorMsg)
  } finally {
    decryptingIds.value.delete(listingId)
  }
}

const copyToClipboard = () => {
  if (currentContent.value) {
    navigator.clipboard.writeText(currentContent.value.content)
    alert('İçerik panoya kopyalandı!')
  }
}

const closeModal = () => {
  showContentModal.value = false
  currentContent.value = null
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <Navbar />
    
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Satın Aldıklarım</h1>
        <p class="text-gray-600 mt-2">Satın aldığınız tüm promptlara buradan erişebilirsiniz</p>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-2xl p-6 border border-gray-200">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Icon name="ShoppingCart" :size="24" class="text-purple-600" />
            </div>
            <div>
              <p class="text-2xl font-bold text-gray-900">{{ purchases.length }}</p>
              <p class="text-sm text-gray-500">Toplam Satın Alma</p>
            </div>
          </div>
        </div>
        
        <div class="bg-white rounded-2xl p-6 border border-gray-200">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Icon name="Wallet" :size="24" class="text-green-600" />
            </div>
            <div>
              <p class="text-2xl font-bold text-gray-900">{{ totalSpent }} MON</p>
              <p class="text-sm text-gray-500">Toplam Harcama</p>
            </div>
          </div>
        </div>
        
        <div class="bg-white rounded-2xl p-6 border border-gray-200">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Icon name="Eye" :size="24" class="text-blue-600" />
            </div>
            <div>
              <p class="text-2xl font-bold text-gray-900">{{ purchases.length }}</p>
              <p class="text-sm text-gray-500">Görüntülenebilir</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Purchases List -->
      <div v-if="!listingsStore.isLoading && purchases.length > 0" class="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div class="p-6 border-b border-gray-200">
          <h2 class="text-lg font-semibold text-gray-900">Satın Alma Geçmişi</h2>
        </div>
        
        <div class="divide-y divide-gray-200">
          <div 
            v-for="purchase in purchases" 
            :key="purchase.id"
            class="p-6 hover:bg-gray-50 transition-colors"
          >
            <div class="flex items-center gap-6">
              <!-- Image -->
              <div class="w-24 h-24 rounded-xl bg-gradient-to-br from-primary-100 to-purple-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                <img 
                  v-if="purchase.previewImage" 
                  :src="purchase.previewImage" 
                  :alt="purchase.title"
                  class="w-full h-full object-cover"
                />
                <Icon v-else name="Sparkles" :size="40" class="text-primary-600" />
              </div>
              
              <!-- Info -->
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-4">
                  <div class="flex-1 min-w-0">
                    <h3 class="font-semibold text-gray-900 truncate">{{ purchase.title }}</h3>
                    <p class="text-sm text-gray-500 mt-1">Satıcı: {{ purchase.seller.slice(0, 6) }}...{{ purchase.seller.slice(-4) }}</p>
                    <div class="flex items-center gap-4 mt-2 flex-wrap">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {{ purchase.category }}
                      </span>
                      <span class="text-sm text-gray-500">
                        {{ new Date(purchase.createdAt * 1000).toLocaleDateString('tr-TR') }}
                      </span>
                      <span class="text-sm font-medium text-gray-700">
                        {{ purchase.sales }} satış
                      </span>
                    </div>
                  </div>
                  
                  <div class="text-right flex-shrink-0">
                    <p class="text-lg font-bold text-gray-900">{{ purchase.priceFormatted }} MON</p>
                    <button 
                      @click="decryptPrompt(purchase.id, purchase.title)"
                      :disabled="isDecrypting(purchase.id)"
                      class="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg v-if="isDecrypting(purchase.id)" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <Icon v-else name="Eye" :size="16" />
                      {{ isDecrypting(purchase.id) ? 'Şifre Çözülüyor...' : 'İçeriği Görüntüle' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="listingsStore.isLoading" class="flex items-center justify-center py-16">
        <svg class="animate-spin w-12 h-12 text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>

      <!-- Empty State -->
      <div v-if="!listingsStore.isLoading && purchases.length === 0" class="text-center py-16">
        <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Icon name="ShoppingCart" :size="40" class="text-gray-400" />
        </div>
        <h3 class="text-lg font-semibold text-gray-900 mb-2">Henüz satın alma yok</h3>
        <p class="text-gray-500 mb-4">Marketplace'i keşfederek ilk promptunuzu satın alın</p>
        <router-link 
          to="/marketplace"
          class="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          Keşfet
        </router-link>
      </div>
    </div>

    <!-- Decrypted Content Modal -->
    <div 
      v-if="showContentModal && currentContent" 
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      @click.self="closeModal"
    >
      <div class="bg-white rounded-2xl max-w-3xl w-full max-h-[80vh] overflow-hidden shadow-2xl">
        <!-- Modal Header -->
        <div class="p-6 border-b border-gray-200 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <Icon name="CheckCircle" :size="24" class="text-green-600" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-900">{{ currentContent.title }}</h3>
              <p class="text-sm text-gray-500">Şifresi Çözülmüş İçerik</p>
            </div>
          </div>
          <button 
            @click="closeModal"
            class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Icon name="X" :size="20" class="text-gray-500" />
          </button>
        </div>

        <!-- Modal Content -->
        <div class="p-6 overflow-y-auto max-h-[calc(80vh-180px)]">
          <div class="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <pre class="whitespace-pre-wrap font-mono text-sm text-gray-800">{{ currentContent.content }}</pre>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="p-6 border-t border-gray-200 flex items-center justify-between bg-gray-50">
          <p class="text-sm text-gray-600">Bu içerik yalnızca size aittir</p>
          <button 
            @click="copyToClipboard"
            class="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect>
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
            </svg>
            Kopyala
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
