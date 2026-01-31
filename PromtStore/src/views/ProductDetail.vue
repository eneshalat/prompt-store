<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useListingsStore } from '@/stores/listings'
import { useUserStore } from '@/stores/user'
import Navbar from '@/components/Navbar.vue'
import AIModal from '@/components/AIModal.vue'
import Icon from '@/components/Icon.vue'

const route = useRoute()
const listingsStore = useListingsStore()
const userStore = useUserStore()

const isAIModalOpen = ref(false)
const isFavorite = ref(false)
const showContent = ref<string | null>(null)
const isPurchasing = ref(false)
const showTestResults = ref(false) // Hidden by default
const isTestingAI = ref(false) // Loading state for AI test
const showAnswer1 = ref(false)
const showAnswer2 = ref(false)

const testAI = async () => {
  isTestingAI.value = true
  // Simulate AI processing for 5 seconds
  await new Promise(resolve => setTimeout(resolve, 5000))
  isTestingAI.value = false
  showTestResults.value = true
  // Don't auto-expand any answers - let user choose
}

// Fetch listing on mount
onMounted(async () => {
  const id = Number(route.params.id)
  await listingsStore.fetchListing(id)
  
  // Check if purchased
  if (userStore.isConnected && userStore.address) {
    await listingsStore.fetchMyPurchases(userStore.address)
  }
})

const listing = computed(() => listingsStore.currentListing)

const isSeller = computed(() => {
  if (!listing.value || !userStore.address) return false
  return listing.value.seller.toLowerCase() === userStore.address.toLowerCase()
})

const hasPurchased = computed(() => {
  if (!listing.value || !userStore.address) return false
  // Only check if user has actually purchased (not if they're the seller)
  return listingsStore.myPurchases.some(p => p.id === listing.value?.id)
})

const hasAccess = computed(() => {
  // User has access if they're the seller OR have purchased
  return isSeller.value || hasPurchased.value
})

// Get uploaded image from localStorage
const uploadedImage = computed(() => {
  if (!listing.value) return null
  const storedImage = localStorage.getItem(`prompt_image_${listing.value.id}`)
  return storedImage || listing.value.previewImage
})

async function handlePurchase() {
  if (!listing.value || !userStore.isConnected) return
  
  isPurchasing.value = true
  try {
    const success = await listingsStore.purchasePrompt(listing.value.id, listing.value.price)
    if (success) {
      // Show success message immediately
      alert(`✅ Satın alma başarılı!\n\n"${listing.value.title}" prompt'unu başarıyla satın aldınız.\n\nŞimdi "Satın Aldıklarım" sayfasından içeriği görüntüleyebilirsiniz.`)
      
      // Try to refresh purchases (don't fail if this errors)
      try {
        if (userStore.user.address) {
          await listingsStore.fetchMyPurchases(userStore.user.address)
        }
      } catch (refreshError) {
        console.warn('Failed to refresh purchases:', refreshError)
      }
    } else {
      alert('❌ Satın alma başarısız oldu. Lütfen tekrar deneyin.')
    }
  } catch (error: any) {
    console.error('Purchase error:', error)
    alert('❌ Hata: ' + (error.message || 'Bilinmeyen bir hata oluştu'))
  } finally {
    isPurchasing.value = false
  }
}

async function viewContent() {
  if (!listing.value) return
  const content = await listingsStore.getPromptContent(listing.value.id)
  if (content) {
    showContent.value = content
  }
}
</script>

<template>
  <main class="min-h-screen bg-gray-50">
    <Navbar />

    <div v-if="listingsStore.isLoading" class="flex items-center justify-center min-h-[60vh]">
      <svg class="animate-spin w-12 h-12 text-primary-600" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    </div>

    <div v-else-if="!listing" class="flex items-center justify-center min-h-[60vh]">
      <p class="text-xl text-gray-600">İlan bulunamadı</p>
    </div>

    <div v-else class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid lg:grid-cols-3 gap-8">
        <!-- Main Content -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Product Image -->
          <div class="bg-white rounded-2xl p-8 border-2 border-gray-200">
            <div class="aspect-video bg-gradient-to-br from-primary-100 to-purple-100 rounded-xl flex items-center justify-center overflow-hidden">
              <img 
                  v-if="uploadedImage" 
                  :src="uploadedImage" 
                  :alt="listing.title"
                  class="w-full h-full object-cover"
                />
              <Icon v-else name="Sparkles" :size="128" class="text-primary-600" />
            </div>
          </div>

          <!-- Product Info -->
          <div class="bg-white rounded-2xl p-8 border-2 border-gray-200">
            <div class="flex items-start justify-between mb-4">
              <div class="flex-1">
                <span class="inline-block bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium mb-3">
                  {{ listing.category }}
                </span>
                <h1 class="text-4xl font-bold text-gray-900 mb-4">{{ listing.title }}</h1>
                <div class="flex items-center space-x-4 mb-4">
                  <span class="text-gray-600">{{ listing.sales }} satış</span>
                </div>
              </div>
            </div>

            <p class="text-gray-700 leading-relaxed mb-6">{{ listing.description }}</p>

            <!-- AI Test Button / Results -->
            <div v-if="listing.test_case_1_question" class="mt-8">
              <!-- AI Test Button (shown when results are hidden) -->
              <button
                v-if="!showTestResults"
                @click="testAI"
                :disabled="isTestingAI"
                class="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-4 px-6 rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all duration-200 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <svg v-if="isTestingAI" class="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <Icon v-else name="Sparkles" :size="24" />
                <span>{{ isTestingAI ? 'AI Test Ediliyor...' : "AI'a Sor" }}</span>
              </button>

              <!-- Test Results (shown after AI test) -->
              <div v-else class="space-y-4">
                <div class="flex items-center justify-between">
                  <h3 class="font-bold text-gray-900 text-lg flex items-center gap-2">
                    <Icon name="CheckCircle" :size="24" class="text-green-500" />
                    OpenAI Test Sonuçları
                  </h3>
                  <button
                    @click="showTestResults = false; showAnswer1 = false; showAnswer2 = false"
                    class="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Gizle
                  </button>
                </div>

                <!-- Question 1 -->
                <div class="bg-gray-50 rounded-xl border-2 border-gray-100 overflow-hidden">
                  <div 
                    @click="showAnswer1 = !showAnswer1"
                    class="p-4 cursor-pointer hover:bg-gray-100 transition-colors flex items-start justify-between gap-4"
                  >
                    <div class="flex-1">
                      <strong class="block text-sm text-gray-500 mb-1">Soru 1:</strong>
                      <p class="text-gray-900 font-medium">{{ listing.test_case_1_question }}</p>
                    </div>
                    <svg 
                      class="w-5 h-5 text-gray-400 transition-transform duration-200 flex-shrink-0 mt-1"
                      :class="{ 'rotate-180': showAnswer1 }"
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div v-show="showAnswer1" class="px-4 pb-4">
                    <div class="bg-white p-4 rounded-lg border border-gray-200">
                      <strong class="block text-sm text-purple-600 mb-2">AI Cevabı:</strong>
                      <p class="text-gray-700 text-sm whitespace-pre-wrap">{{ listing.test_case_1_answer }}</p>
                    </div>
                  </div>
                </div>

                <!-- Question 2 -->
                <div v-if="listing.test_case_2_question" class="bg-gray-50 rounded-xl border-2 border-gray-100 overflow-hidden">
                  <div 
                    @click="showAnswer2 = !showAnswer2"
                    class="p-4 cursor-pointer hover:bg-gray-100 transition-colors flex items-start justify-between gap-4"
                  >
                    <div class="flex-1">
                      <strong class="block text-sm text-gray-500 mb-1">Soru 2:</strong>
                      <p class="text-gray-900 font-medium">{{ listing.test_case_2_question }}</p>
                    </div>
                    <svg 
                      class="w-5 h-5 text-gray-400 transition-transform duration-200 flex-shrink-0 mt-1"
                      :class="{ 'rotate-180': showAnswer2 }"
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div v-show="showAnswer2" class="px-4 pb-4">
                    <div class="bg-white p-4 rounded-lg border border-gray-200">
                      <strong class="block text-sm text-purple-600 mb-2">AI Cevabı:</strong>
                      <p class="text-gray-700 text-sm whitespace-pre-wrap">{{ listing.test_case_2_answer }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Prompt Content (If Purchased) -->
           <div v-if="showContent" class="bg-green-50 rounded-2xl p-8 border-2 border-green-200">
            <h3 class="font-bold text-green-900 text-xl mb-4 flex items-center gap-2">
              <Icon name="Unlock" :size="24" />
              Prompt İçeriği
            </h3>
            <div class="bg-white p-6 rounded-xl border border-green-100 shadow-inner">
               <pre class="whitespace-pre-wrap font-mono text-sm text-gray-800">{{ showContent }}</pre>
            </div>
          </div>

          <!-- Reviews -->
          <!-- Reviews section placeholder removed for brevity, can re-add if needed -->
        </div>

        <!-- Sidebar -->
        <div class="lg:col-span-1">
          <div class="sticky top-24 space-y-6">
            <!-- Purchase Card -->
            <div class="bg-white rounded-2xl p-6 border-2 border-gray-200 shadow-lg">
              <div class="text-center mb-6">
                <div class="text-4xl font-bold text-gray-900 mb-2">{{ listing.priceFormatted }}</div>
                <div class="text-gray-600">MON</div>
              </div>

              <div class="space-y-3">
                <!-- Seller owns this listing -->
                <div 
                  v-if="isSeller"
                  class="w-full bg-blue-50 border-2 border-blue-200 text-blue-700 py-4 px-4 rounded-xl text-center font-semibold"
                >
                  <div class="flex items-center justify-center space-x-2 mb-1">
                    <Icon name="CheckCircle" :size="20" />
                    <span>Kendi İlanınız</span>
                  </div>
                  <p class="text-sm text-blue-600 mt-2">Bu prompt'u siz oluşturdunuz</p>
                </div>

                <!-- Buyer has purchased -->
                <button 
                  v-else-if="hasPurchased"
                  @click="viewContent"
                  class="w-full flex items-center justify-center space-x-2 bg-green-600 text-white py-4 rounded-xl hover:bg-green-700 transition-all font-semibold shadow-md"
                >
                  <Icon name="Eye" :size="20" />
                  <span>İçeriği Görüntüle</span>
                </button>

                <!-- Buyer hasn't purchased yet -->
                <button 
                  v-else
                  @click="handlePurchase"
                  :disabled="isPurchasing || !userStore.isConnected"
                  class="w-full flex items-center justify-center space-x-2 bg-primary-600 text-white py-4 rounded-xl hover:bg-primary-700 transition-all font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Icon v-if="!isPurchasing" name="ShoppingCart" :size="20" />
                  <svg v-else class="animate-spin w-5 h-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>{{ isPurchasing ? 'İşleniyor...' : 'Satın Al' }}</span>
                </button>

                <div v-if="!userStore.isConnected && !isSeller" class="text-center text-sm text-red-500">
                  Satın almak için cüzdan bağlayın
                </div>

                <!-- View Content Button for Seller -->
                <button 
                  v-if="isSeller"
                  @click="viewContent"
                  class="w-full flex items-center justify-center space-x-2 bg-green-600 text-white py-4 rounded-xl hover:bg-green-700 transition-all font-semibold shadow-md"
                >
                  <Icon name="Eye" :size="20" />
                  <span>İçeriği Görüntüle</span>
                </button>

                <button class="w-full flex items-center justify-center space-x-2 bg-white border-2 border-gray-200 text-gray-700 py-4 rounded-xl hover:border-primary-600 transition-all font-semibold">
                  <Icon name="Share2" :size="20" />
                  <span>Paylaş</span>
                </button>
              </div>

              <div class="mt-6 pt-6 border-t border-gray-200 space-y-3">
                <div class="flex items-center justify-between text-sm">
                  <span class="text-gray-600">Satıcı</span>
                  <span class="font-medium">{{ listing.seller.slice(0, 6) }}...{{ listing.seller.slice(-4) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
