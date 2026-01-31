<script setup lang="ts">
import { ref } from 'vue'
import Navbar from '@/components/Navbar.vue'
import Icon from '@/components/Icon.vue'

const activeTab = ref('listings')

const tabs = [
  { id: 'listings', name: 'İlanlarım', icon: 'Package' },
  { id: 'earnings', name: 'Kazançlarım', icon: 'DollarSign' },
  { id: 'analytics', name: 'Analitik', icon: 'BarChart3' },
]

const listings = [
  {
    id: 1,
    title: 'Profesyonel Blog Yazısı Promptu',
    price: '0.5',
    sales: 234,
    views: 1543,
    rating: 4.9,
    status: 'active',
  },
  {
    id: 2,
    title: 'E-Ticaret Ürün Açıklama Otomasyonu',
    price: '1.2',
    sales: 189,
    views: 2341,
    rating: 5.0,
    status: 'active',
  },
  {
    id: 3,
    title: 'Midjourney Karakter Tasarım Promptu',
    price: '0.8',
    sales: 156,
    views: 987,
    rating: 4.8,
    status: 'draft',
  },
]
</script>

<template>
  <main class="min-h-screen bg-gray-50">
    <Navbar />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-4xl font-bold text-gray-900 mb-2">Satıcı Paneli</h1>
          <p class="text-gray-600">İlanlarınızı yönetin ve kazançlarınızı takip edin</p>
        </div>
        <router-link 
          to="/create-listing"
          class="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-lg"
        >
          <Icon name="Plus" :size="20" />
          <span>Yeni İlan Oluştur</span>
        </router-link>
      </div>

      <!-- Stats Overview -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-xl p-6 border-2 border-gray-200">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-medium text-gray-600">Toplam Kazanç</h3>
            <Icon name="DollarSign" :size="24" class="text-green-500" />
          </div>
          <p class="text-3xl font-bold text-gray-900">234.5</p>
          <p class="text-sm text-green-600 mt-1">MONAD</p>
        </div>

        <div class="bg-white rounded-xl p-6 border-2 border-gray-200">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-medium text-gray-600">Toplam Satış</h3>
            <Icon name="TrendingUp" :size="24" class="text-blue-500" />
          </div>
          <p class="text-3xl font-bold text-gray-900">579</p>
          <p class="text-sm text-blue-600 mt-1">+12% bu ay</p>
        </div>

        <div class="bg-white rounded-xl p-6 border-2 border-gray-200">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-medium text-gray-600">Aktif İlanlar</h3>
            <Icon name="Package" :size="24" class="text-purple-500" />
          </div>
          <p class="text-3xl font-bold text-gray-900">8</p>
          <p class="text-sm text-gray-600 mt-1">3 taslak</p>
        </div>

        <div class="bg-white rounded-xl p-6 border-2 border-gray-200">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-medium text-gray-600">Toplam Görüntülenme</h3>
            <Icon name="Eye" :size="24" class="text-orange-500" />
          </div>
          <p class="text-3xl font-bold text-gray-900">15.2K</p>
          <p class="text-sm text-orange-600 mt-1">Bu ay</p>
        </div>
      </div>

      <!-- Main Content -->
      <div class="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden">
        <!-- Tabs -->
        <div class="border-b border-gray-200">
          <div class="flex space-x-1 p-2">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              @click="activeTab = tab.id"
              :class="[
                'flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all',
                activeTab === tab.id
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              ]"
            >
              <Icon :name="tab.icon as any" :size="18" />
              <span>{{ tab.name }}</span>
            </button>
          </div>
        </div>

        <!-- Content -->
        <div class="p-6">
          <div v-if="activeTab === 'listings'" class="space-y-4">
            <div
              v-for="listing in listings"
              :key="listing.id"
              class="flex items-center justify-between p-6 border-2 border-gray-200 rounded-xl hover:border-primary-500 transition-all"
            >
              <div class="flex items-center space-x-4 flex-1">
                <!-- Thumbnail -->
                <div class="w-20 h-20 bg-gradient-to-br from-primary-100 to-purple-100 rounded-lg flex items-center justify-center">
                  <Icon name="Package" :size="32" class="text-primary-600" />
                </div>

                <!-- Info -->
                <div class="flex-1">
                  <div class="flex items-center space-x-3 mb-2">
                    <h3 class="font-bold text-gray-900">{{ listing.title }}</h3>
                    <span
                      :class="[
                        'px-3 py-1 rounded-full text-xs font-medium',
                        listing.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      ]"
                    >
                      {{ listing.status === 'active' ? 'Aktif' : 'Taslak' }}
                    </span>
                  </div>
                  <div class="flex items-center space-x-6 text-sm text-gray-600">
                    <span>{{ listing.sales }} satış</span>
                    <span>•</span>
                    <span>{{ listing.views }} görüntülenme</span>
                    <span>•</span>
                    <span>⭐ {{ listing.rating }}</span>
                  </div>
                </div>

                <!-- Price -->
                <div class="text-right">
                  <div class="text-2xl font-bold text-primary-600">{{ listing.price }}</div>
                  <div class="text-sm text-gray-600">MONAD</div>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex items-center space-x-2 ml-6">
                <button class="p-3 border-2 border-gray-200 rounded-lg hover:border-primary-600 hover:text-primary-600 transition-all">
                  <Icon name="Eye" :size="18" />
                </button>
                <button class="p-3 border-2 border-gray-200 rounded-lg hover:border-blue-600 hover:text-blue-600 transition-all">
                  <Icon name="Edit" :size="18" />
                </button>
                <button class="p-3 border-2 border-gray-200 rounded-lg hover:border-red-600 hover:text-red-600 transition-all">
                  <Icon name="Trash2" :size="18" />
                </button>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'earnings'">
            <div class="mb-6">
              <h3 class="text-xl font-bold text-gray-900 mb-4">Kazanç Özeti</h3>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border-2 border-green-200">
                  <p class="text-sm text-green-700 mb-2">Bu Ay</p>
                  <p class="text-3xl font-bold text-green-900">45.8 MONAD</p>
                </div>
                <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border-2 border-blue-200">
                  <p class="text-sm text-blue-700 mb-2">Geçen Ay</p>
                  <p class="text-3xl font-bold text-blue-900">38.2 MONAD</p>
                </div>
                <div class="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border-2 border-purple-200">
                  <p class="text-sm text-purple-700 mb-2">Tüm Zamanlar</p>
                  <p class="text-3xl font-bold text-purple-900">234.5 MONAD</p>
                </div>
              </div>
            </div>

            <div class="space-y-3">
              <h3 class="text-xl font-bold text-gray-900 mb-4">Son İşlemler</h3>
              <div
                v-for="i in 5"
                :key="i"
                class="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <p class="font-semibold text-gray-900">Satış #{{ 1234 + i }}</p>
                  <p class="text-sm text-gray-600">2026-01-{{ 31 - i }}</p>
                </div>
                <span class="text-green-600 font-bold">+{{ (Math.random() * 2).toFixed(2) }} MONAD</span>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'analytics'" class="text-center py-12">
            <Icon name="BarChart3" :size="64" class="text-gray-300 mx-auto mb-4" />
            <h3 class="text-xl font-bold text-gray-900 mb-2">Analitik Yakında</h3>
            <p class="text-gray-600">Detaylı analitik özellikleri çok yakında eklenecek</p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
