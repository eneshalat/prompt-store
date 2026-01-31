<script setup lang="ts">
import Icon from './Icon.vue'

const categories = [
  'AI Promptları',
  'ChatGPT',
  'Midjourney',
  'Otomasyon',
  'Agent',
  'Marketing',
  'Kodlama',
  'Design'
]
</script>

<template>
  <section class="py-16 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Search Bar -->
      <div class="max-w-4xl mx-auto mb-12">
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
            <Icon name="Search" :size="20" class="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Prompt veya otomasyon ara..."
            class="w-full pl-14 pr-14 py-5 text-lg border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
          />
          <button class="absolute inset-y-0 right-2 flex items-center justify-center m-2 px-6 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors">
            <Icon name="SlidersHorizontal" :size="20" />
          </button>
        </div>
      </div>

      <!-- Categories -->
      <div class="mb-12">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-bold text-gray-900">Popüler Kategoriler</h2>
          <button class="text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1">
            <span>Tümünü Gör</span>
            <Icon name="TrendingUp" :size="18" />
          </button>
        </div>

        <div class="flex flex-wrap gap-3">
          <button
            v-for="category in categories"
            :key="category"
            class="px-6 py-3 bg-gray-100 hover:bg-primary-600 hover:text-white text-gray-700 rounded-xl font-medium transition-all"
          >
            {{ category }}
          </button>
        </div>
      </div>

      <!-- Featured Items Grid -->
      <div>
        <h2 class="text-2xl font-bold text-gray-900 mb-6">Öne Çıkan Promptlar</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="item in 4"
            :key="item"
            class="bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-primary-500 hover:shadow-lg transition-all cursor-pointer group"
          >
            <div class="aspect-square bg-gradient-to-br from-primary-100 to-purple-100 rounded-xl mb-4 flex items-center justify-center text-4xl">
              🤖
            </div>
            <h3 class="font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
              AI Marketing Promptu
            </h3>
            <p class="text-sm text-gray-600 mb-4">
              Profesyonel marketing metinleri için optimize edilmiş prompt
            </p>
            <div class="flex items-center justify-between">
              <span class="text-primary-600 font-bold">0.5 MONAD</span>
              <span class="text-sm text-gray-500">⭐ 4.9</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
