<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useListingsStore } from '@/stores/listings'
import { formatEther } from 'ethers'
import Navbar from '@/components/Navbar.vue'
import Icon from '@/components/Icon.vue'

const listingsStore = useListingsStore()

const selectedCategory = ref('all')
const searchQuery = ref('')

const categories = [
  { id: 'all', name: 'Tümü' },
  { id: 'chatgpt', name: 'ChatGPT' },
  { id: 'midjourney', name: 'Midjourney' },
  { id: 'dalle', name: 'DALL-E' },
  { id: 'stable-diffusion', name: 'Stable Diffusion' },
  { id: 'claude', name: 'Claude' },
  { id: 'gemini', name: 'Gemini' },
  { id: 'other', name: 'Diğer' },
]

// Use store listings
const listings = computed(() => {
  let filtered = listingsStore.listings.filter(l => l.isActive)
  
  // Filter by category
  if (selectedCategory.value !== 'all') {
    filtered = filtered.filter(l => l.category === selectedCategory.value)
  }
  
  // Filter by search
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(l => 
      l.title.toLowerCase().includes(query) ||
      l.description.toLowerCase().includes(query)
    )
  }
  
  return filtered
})

function formatPrice(price: bigint): string {
  return parseFloat(formatEther(price)).toFixed(2)
}

function formatAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

onMounted(async () => {
  // Try to fetch from blockchain
  await listingsStore.fetchListings()
})
</script>

<template>
  <main class="min-h-screen bg-gray-50">
    <Navbar />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-gray-900 mb-2">Marketplace</h1>
        <p class="text-gray-600">En iyi AI promptları ve otomasyonları keşfedin</p>
      </div>

      <!-- Search Bar -->
      <div class="mb-8">
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Icon name="Search" :size="20" class="text-gray-400" />
          </div>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Prompt, otomasyon veya satıcı ara..."
            class="w-full pl-12 pr-12 py-4 text-lg border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all bg-white"
          />
          <button class="absolute inset-y-0 right-2 flex items-center justify-center m-2 px-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
            <Icon name="SlidersHorizontal" :size="20" />
          </button>
        </div>
      </div>

      <div class="flex flex-col lg:flex-row gap-8">
        <!-- Sidebar Filters -->
        <aside class="lg:w-64 flex-shrink-0">
          <div class="bg-white rounded-xl p-6 border-2 border-gray-200 sticky top-24">
            <h3 class="font-bold text-gray-900 mb-4">Kategoriler</h3>
            <div class="space-y-2">
              <button
                v-for="category in categories"
                :key="category.id"
                @click="selectedCategory = category.id"
                :class="[
                  'w-full text-left px-4 py-2 rounded-lg transition-all',
                  selectedCategory === category.id
                    ? 'bg-primary-600 text-white'
                    : 'hover:bg-gray-100 text-gray-700'
                ]"
              >
                {{ category.name }}
              </button>
            </div>

            <div class="mt-6 pt-6 border-t border-gray-200">
              <h3 class="font-bold text-gray-900 mb-4">Fiyat Aralığı</h3>
              <div class="space-y-2">
                <label class="flex items-center space-x-2 text-sm text-gray-700">
                  <input type="checkbox" class="rounded" />
                  <span>0 - 1 MONAD</span>
                </label>
                <label class="flex items-center space-x-2 text-sm text-gray-700">
                  <input type="checkbox" class="rounded" />
                  <span>1 - 5 MONAD</span>
                </label>
                <label class="flex items-center space-x-2 text-sm text-gray-700">
                  <input type="checkbox" class="rounded" />
                  <span>5+ MONAD</span>
                </label>
              </div>
            </div>

            <div class="mt-6 pt-6 border-t border-gray-200">
              <h3 class="font-bold text-gray-900 mb-4">Değerlendirme</h3>
              <div class="space-y-2">
                <label
                  v-for="rating in [5, 4, 3]"
                  :key="rating"
                  class="flex items-center space-x-2 text-sm text-gray-700"
                >
                  <input type="checkbox" class="rounded" />
                  <div class="flex items-center">
                    <Icon name="Star" :size="16" class="text-yellow-400" />
                    <span class="ml-1">{{ rating }}+ Yıldız</span>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </aside>

        <!-- Main Content -->
        <div class="flex-1">
          <!-- Sort Bar -->
          <div class="flex items-center justify-between mb-6">
            <p class="text-gray-600">{{ listings.length }} sonuç bulundu</p>
            <select class="px-4 py-2 border-2 border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option>Önerilen</option>
              <option>En Yeni</option>
              <option>En Popüler</option>
              <option>Fiyat: Düşükten Yükseğe</option>
              <option>Fiyat: Yüksekten Düşüğe</option>
            </select>
          </div>

          <!-- Listings Grid -->
          <div v-if="listingsStore.isLoading" class="flex items-center justify-center py-20">
            <svg class="animate-spin w-10 h-10 text-primary-600" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>

          <div v-else-if="listings.length === 0" class="text-center py-20">
            <Icon name="SearchX" :size="64" class="text-gray-300 mx-auto mb-4" />
            <p class="text-gray-500">Sonuç bulunamadı</p>
          </div>

          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <router-link
              v-for="listing in listings"
              :key="listing.id"
              :to="`/prompt/${listing.id}`"
              class="bg-white border-2 border-gray-200 rounded-xl overflow-hidden hover:border-primary-500 hover:shadow-xl transition-all cursor-pointer group"
            >
              <!-- Image Placeholder -->
              <div class="aspect-video bg-gradient-to-br from-primary-100 to-purple-100 flex items-center justify-center relative overflow-hidden">
                <img 
                  v-if="listing.previewImage" 
                  :src="listing.previewImage" 
                  :alt="listing.title"
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform"
                />
                <Icon v-else name="Sparkles" :size="64" class="text-primary-600 group-hover:scale-110 transition-transform" />
                <div class="absolute top-2 right-2 bg-primary-600 text-white px-3 py-1 rounded-full text-xs font-medium uppercase">
                  {{ listing.category }}
                </div>
              </div>

              <!-- Content -->
              <div class="p-5">
                <div class="flex items-start justify-between mb-2">
                  <h3 class="font-bold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2">
                    {{ listing.title }}
                  </h3>
                </div>

                <p class="text-sm text-gray-600 mb-4 line-clamp-2">
                  {{ listing.description }}
                </p>

                <div class="flex items-center space-x-2 mb-4 text-sm">
                  <Icon name="ShoppingBag" :size="16" class="text-primary-600" />
                  <span class="text-gray-600">{{ listing.sales }} satış</span>
                </div>

                <div class="flex items-center justify-between pt-4 border-t border-gray-200">
                  <span class="text-gray-600 text-sm">by {{ formatAddress(listing.seller) }}</span>
                  <span class="text-primary-600 font-bold text-lg">{{ formatPrice(listing.price) }} MON</span>
                </div>
              </div>
            </router-link>
          </div>

          <!-- Pagination -->
          <div class="flex justify-center mt-12">
            <div class="flex items-center space-x-2">
              <button class="px-4 py-2 border-2 border-gray-200 rounded-lg hover:border-primary-600 hover:text-primary-600 transition-colors">
                Önceki
              </button>
              <button class="px-4 py-2 bg-primary-600 text-white rounded-lg">1</button>
              <button class="px-4 py-2 border-2 border-gray-200 rounded-lg hover:border-primary-600 hover:text-primary-600 transition-colors">
                2
              </button>
              <button class="px-4 py-2 border-2 border-gray-200 rounded-lg hover:border-primary-600 hover:text-primary-600 transition-colors">
                3
              </button>
              <button class="px-4 py-2 border-2 border-gray-200 rounded-lg hover:border-primary-600 hover:text-primary-600 transition-colors">
                Sonraki
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
