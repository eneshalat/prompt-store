<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useUserStore } from '@/stores/user'
import Icon from './Icon.vue'
import Logo from './Logo.vue'
import LoginModal from './LoginModal.vue'

const userStore = useUserStore()
const isMenuOpen = ref(false)
const isLoginOpen = ref(false)
const isUserMenuOpen = ref(false)

// Dynamic navbar colors based on user mode
const isSeller = computed(() => userStore.userMode === 'seller')
const navBg = computed(() => isSeller.value ? 'bg-blue-50/80' : 'bg-white/80')
const badgeBg = computed(() => isSeller.value ? 'bg-blue-100' : 'bg-purple-100')
const badgeText = computed(() => isSeller.value ? 'text-blue-700' : 'text-purple-700')

onMounted(() => {
  userStore.checkExistingConnection()
})

const handleDisconnect = () => {
  userStore.disconnect()
  isUserMenuOpen.value = false
}
</script>

<template>
  <nav class="sticky top-0 z-50 backdrop-blur-md border-b border-gray-200 transition-colors" :class="navBg">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <!-- Logo -->
        <router-link to="/" class="flex items-center gap-2">
          <Logo size="md" />
          <span class="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium transition-colors" :class="[badgeBg, badgeText]">
            on Monad
          </span>
        </router-link>

        <!-- Desktop Navigation -->
        <div class="hidden md:flex items-center space-x-8">
          <router-link to="/" class="text-gray-700 hover:text-primary-600 transition-colors">
            Ana Sayfa
          </router-link>
          <router-link to="/marketplace" class="text-gray-700 hover:text-primary-600 transition-colors">
            Keşfet
          </router-link>
          <!-- Satıcı modunda ek menüler -->
          <template v-if="userStore.userMode === 'seller' && userStore.isConnected">
            <router-link to="/seller" class="text-gray-700 hover:text-primary-600 transition-colors">
              Satıcı Paneli
            </router-link>
            <router-link to="/create-listing" class="text-primary-600 font-semibold hover:text-primary-700 transition-colors flex items-center gap-1">
              <Icon name="Plus" :size="18" />
              İlan Oluştur
            </router-link>
          </template>
          <!-- Alıcı modunda -->
          <template v-if="userStore.userMode === 'buyer' && userStore.isConnected">
            <router-link to="/my-purchases" class="text-gray-700 hover:text-primary-600 transition-colors">
              Satın Aldıklarım
            </router-link>
          </template>
        </div>

        <!-- Mode Switch & Actions -->
        <div class="hidden md:flex items-center space-x-4">
          <!-- Mode Switch -->
          <div class="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              @click="userStore.setUserMode('buyer')"
              :class="[
                'px-4 py-2 rounded-md text-sm font-medium transition-all',
                userStore.userMode === 'buyer'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              ]"
            >
              Kullanıcı
            </button>
            <button
              @click="userStore.setUserMode('seller')"
              :class="[
                'px-4 py-2 rounded-md text-sm font-medium transition-all',
                userStore.userMode === 'seller'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              ]"
            >
              Satıcı
            </button>
          </div>

          <!-- Connected User -->
          <div v-if="userStore.isConnected" class="relative">
            <button
              @click="isUserMenuOpen = !isUserMenuOpen"
              class="flex items-center space-x-3 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-xl transition-colors"
            >
              <img 
                :src="userStore.user.avatar" 
                alt="Avatar"
                class="w-8 h-8 rounded-full bg-gray-300"
              />
              <div class="text-left">
                <p class="text-sm font-semibold text-gray-900">{{ userStore.user.shortAddress }}</p>
                <p class="text-xs text-gray-500">{{ userStore.user.balance }} MON</p>
              </div>
              <!-- Network Status -->
              <span 
                :class="[
                  'w-2 h-2 rounded-full',
                  userStore.isOnMonad ? 'bg-green-500' : 'bg-yellow-500'
                ]"
                :title="userStore.isOnMonad ? 'Monad Testnet' : 'Yanlış Ağ'"
              ></span>
              <Icon name="ChevronDown" :size="16" class="text-gray-500" />
            </button>

            <!-- User Dropdown -->
            <div 
              v-if="isUserMenuOpen"
              class="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50"
            >
              <div class="px-4 py-3 border-b border-gray-100">
                <p class="text-sm font-semibold text-gray-900">{{ userStore.user.username }}</p>
                <p class="text-xs text-gray-500 font-mono">{{ userStore.user.address }}</p>
                <!-- Network Status -->
                <div class="mt-2 flex items-center gap-2">
                  <span 
                    :class="[
                      'w-2 h-2 rounded-full',
                      userStore.isOnMonad ? 'bg-green-500' : 'bg-yellow-500'
                    ]"
                  ></span>
                  <span class="text-xs" :class="userStore.isOnMonad ? 'text-green-600' : 'text-yellow-600'">
                    {{ userStore.isOnMonad ? 'Monad Testnet' : 'Yanlış Ağ' }}
                  </span>
                  <button 
                    v-if="!userStore.isOnMonad"
                    @click="userStore.switchToMonad()"
                    class="text-xs text-primary-600 hover:underline"
                  >
                    Değiştir
                  </button>
                </div>
              </div>
              
              <router-link 
                to="/profile" 
                @click="isUserMenuOpen = false"
                class="flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 transition-colors"
              >
                <Icon name="User" :size="18" class="text-gray-500" />
                <span class="text-sm text-gray-700">Profilim</span>
              </router-link>
              
              <router-link 
                to="/seller" 
                @click="isUserMenuOpen = false"
                class="flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 transition-colors"
              >
                <Icon name="Package" :size="18" class="text-gray-500" />
                <span class="text-sm text-gray-700">Satıcı Paneli</span>
              </router-link>
              
              <router-link 
                to="/create-listing" 
                @click="isUserMenuOpen = false"
                class="flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 transition-colors"
              >
                <Icon name="Plus" :size="18" class="text-gray-500" />
                <span class="text-sm text-gray-700">İlan Oluştur</span>
              </router-link>
              
              <div class="border-t border-gray-100 mt-2 pt-2">
                <button 
                  @click="handleDisconnect"
                  class="flex items-center space-x-3 px-4 py-3 hover:bg-red-50 transition-colors w-full text-left"
                >
                  <Icon name="LogOut" :size="18" class="text-red-500" />
                  <span class="text-sm text-red-600">Cüzdanı Ayır</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Login Button (Not Connected) -->
          <button
            v-else
            @click="isLoginOpen = true"
            class="flex items-center space-x-2 bg-primary-600 text-white px-6 py-2.5 rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Icon name="Wallet" :size="18" />
            <span>Giriş Yap</span>
          </button>
        </div>

        <!-- Mobile Menu Button -->
        <button
          @click="isMenuOpen = !isMenuOpen"
          class="md:hidden p-2 rounded-lg hover:bg-gray-100"
        >
          <Icon :name="isMenuOpen ? 'X' : 'Menu'" :size="24" />
        </button>
      </div>

      <!-- Mobile Menu -->
      <div v-if="isMenuOpen" class="md:hidden py-4 border-t border-gray-200">
        <div class="flex flex-col space-y-4">
          <router-link to="/" class="text-gray-700 hover:text-primary-600 transition-colors">
            Ana Sayfa
          </router-link>
          <router-link to="/marketplace" class="text-gray-700 hover:text-primary-600 transition-colors">
            Keşfet
          </router-link>
          <template v-if="userStore.userMode === 'seller' && userStore.isConnected">
            <router-link to="/seller" class="text-gray-700 hover:text-primary-600 transition-colors">
              Satıcı Paneli
            </router-link>
            <router-link to="/create-listing" class="text-primary-600 font-semibold">
              + İlan Oluştur
            </router-link>
          </template>
          <template v-if="userStore.userMode === 'buyer' && userStore.isConnected">
            <router-link to="/my-purchases" class="text-gray-700 hover:text-primary-600 transition-colors">
              Satın Aldıklarım
            </router-link>
          </template>

          <!-- Mobile Mode Switch -->
          <div class="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              @click="userStore.setUserMode('buyer')"
              :class="[
                'flex-1 py-2 rounded-md text-sm font-medium transition-all',
                userStore.userMode === 'buyer'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600'
              ]"
            >
              Kullanıcı
            </button>
            <button
              @click="userStore.setUserMode('seller')"
              :class="[
                'flex-1 py-2 rounded-md text-sm font-medium transition-all',
                userStore.userMode === 'seller'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600'
              ]"
            >
              Satıcı
            </button>
          </div>

          <!-- Mobile Connected User -->
          <div v-if="userStore.isConnected" class="space-y-3">
            <div class="flex items-center space-x-3 bg-gray-100 px-4 py-3 rounded-xl">
              <img 
                :src="userStore.user.avatar" 
                alt="Avatar"
                class="w-10 h-10 rounded-full bg-gray-300"
              />
              <div>
                <p class="font-semibold text-gray-900">{{ userStore.user.shortAddress }}</p>
                <p class="text-sm text-gray-500">{{ userStore.user.balance }} ETH</p>
              </div>
            </div>
            <router-link 
              to="/profile"
              class="flex items-center space-x-2 text-gray-700 hover:text-primary-600"
            >
              <Icon name="User" :size="18" />
              <span>Profilim</span>
            </router-link>
            <router-link 
              to="/seller"
              class="flex items-center space-x-2 text-gray-700 hover:text-primary-600"
            >
              <Icon name="Package" :size="18" />
              <span>Satıcı Paneli</span>
            </router-link>
            <button 
              @click="handleDisconnect"
              class="flex items-center space-x-2 text-red-600 hover:text-red-700"
            >
              <Icon name="LogOut" :size="18" />
              <span>Cüzdanı Ayır</span>
            </button>
          </div>

          <!-- Mobile Login Button -->
          <button
            v-else
            @click="isLoginOpen = true"
            class="flex items-center justify-center space-x-2 bg-primary-600 text-white px-6 py-2.5 rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Icon name="Wallet" :size="18" />
            <span>Giriş Yap</span>
          </button>
        </div>
      </div>
    </div>
  </nav>

  <LoginModal :is-open="isLoginOpen" @close="isLoginOpen = false" />
</template>
