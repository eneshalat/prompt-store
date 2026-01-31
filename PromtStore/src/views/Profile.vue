<script setup lang="ts">
import { ref } from 'vue'
import Navbar from '@/components/Navbar.vue'
import Icon from '@/components/Icon.vue'

const activeTab = ref('purchases')

const tabs = [
  { id: 'purchases', name: 'Satın Alımlarım', icon: 'Package' },
  { id: 'favorites', name: 'Favorilerim', icon: 'Star' },
  { id: 'reviews', name: 'Değerlendirmelerim', icon: 'MessageSquare' },
]

const purchases = [
  {
    id: 1,
    title: 'Profesyonel Blog Yazısı Promptu',
    seller: 'AIExpert',
    price: '0.5',
    date: '2026-01-28',
    status: 'completed',
  },
  {
    id: 2,
    title: 'E-Ticaret Ürün Açıklama Otomasyonu',
    seller: 'AutoPro',
    price: '1.2',
    date: '2026-01-25',
    status: 'completed',
  },
  {
    id: 3,
    title: 'Midjourney Karakter Tasarım Promptu',
    seller: 'DesignMaster',
    price: '0.8',
    date: '2026-01-20',
    status: 'completed',
  },
]
</script>

<template>
  <main class="min-h-screen bg-gray-50">
    <Navbar />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Profile Header -->
      <div class="bg-white rounded-2xl p-8 mb-8 border-2 border-gray-200">
        <div class="flex flex-col md:flex-row items-start md:items-center gap-6">
          <!-- Avatar -->
          <div class="w-24 h-24 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
            U
          </div>

          <!-- Profile Info -->
          <div class="flex-1">
            <div class="flex items-center space-x-3 mb-2">
              <h1 class="text-3xl font-bold text-gray-900">User123</h1>
              <span class="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                Doğrulanmış
              </span>
            </div>
            <div class="flex items-center space-x-2 text-gray-600 mb-4">
              <Icon name="Wallet" :size="18" />
              <span class="font-mono text-sm">0x742d...5f38</span>
              <button class="text-primary-600 hover:text-primary-700 text-sm font-medium">
                Kopyala
              </button>
            </div>
            <div class="flex items-center space-x-6 text-sm">
              <div>
                <span class="font-bold text-gray-900 text-lg">12</span>
                <span class="text-gray-600 ml-1">Satın Alım</span>
              </div>
              <div>
                <span class="font-bold text-gray-900 text-lg">8</span>
                <span class="text-gray-600 ml-1">Favori</span>
              </div>
              <div>
                <span class="font-bold text-gray-900 text-lg">15.8</span>
                <span class="text-gray-600 ml-1">MONAD Harcama</span>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex flex-col gap-3">
            <button class="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
              <Icon name="Settings" :size="18" />
              <span>Profili Düzenle</span>
            </button>
            <button class="flex items-center space-x-2 px-6 py-3 border-2 border-gray-200 rounded-lg hover:border-primary-600 hover:text-primary-600 transition-colors">
              <Icon name="Wallet" :size="18" />
              <span>Cüzdan Yönet</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-xl p-6 border-2 border-gray-200">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-gray-900">Toplam Harcama</h3>
            <Icon name="TrendingUp" :size="24" class="text-green-500" />
          </div>
          <p class="text-3xl font-bold text-gray-900">15.8 MONAD</p>
          <p class="text-sm text-gray-600 mt-1">Son 30 gün</p>
        </div>

        <div class="bg-white rounded-xl p-6 border-2 border-gray-200">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-gray-900">Aktif Satın Alımlar</h3>
            <Icon name="Package" :size="24" class="text-blue-500" />
          </div>
          <p class="text-3xl font-bold text-gray-900">12</p>
          <p class="text-sm text-gray-600 mt-1">Toplam ürün</p>
        </div>

        <div class="bg-white rounded-xl p-6 border-2 border-gray-200">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-gray-900">Ortalama Değerlendirme</h3>
            <Icon name="Star" :size="24" class="text-yellow-400" />
          </div>
          <p class="text-3xl font-bold text-gray-900">4.8</p>
          <p class="text-sm text-gray-600 mt-1">15 değerlendirme</p>
        </div>
      </div>

      <!-- Tabs and Content -->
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
          <div v-if="activeTab === 'purchases'" class="space-y-4">
            <div
              v-for="purchase in purchases"
              :key="purchase.id"
              class="flex items-center justify-between p-5 border-2 border-gray-200 rounded-xl hover:border-primary-500 transition-all"
            >
              <div class="flex-1">
                <h3 class="font-bold text-gray-900 mb-1">{{ purchase.title }}</h3>
                <div class="flex items-center space-x-4 text-sm text-gray-600">
                  <span>Satıcı: {{ purchase.seller }}</span>
                  <span>•</span>
                  <span>{{ purchase.date }}</span>
                </div>
              </div>
              <div class="flex items-center space-x-4">
                <span class="text-primary-600 font-bold">{{ purchase.price }} MONAD</span>
                <button class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                  İncele
                </button>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'favorites'" class="text-center py-12">
            <Icon name="Star" :size="48" class="text-gray-300 mx-auto mb-4" />
            <p class="text-gray-600">Henüz favori ürününüz yok</p>
          </div>

          <div v-if="activeTab === 'reviews'" class="text-center py-12">
            <Icon name="MessageSquare" :size="48" class="text-gray-300 mx-auto mb-4" />
            <p class="text-gray-600">Henüz değerlendirme yapmadınız</p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
