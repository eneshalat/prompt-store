<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'
import { useUserStore } from '@/stores/user'

interface Props {
  isOpen: boolean
}

defineProps<Props>()
const emit = defineEmits<{
  close: []
}>()

const userStore = useUserStore()
const loginMethod = ref<'wallet' | 'email'>('wallet')
const isConnecting = ref(false)
const connectingWallet = ref<string | null>(null)

// Email form
const email = ref('')
const password = ref('')
const isRegister = ref(false)
const registerUsername = ref('')

const handleMetaMaskConnect = async () => {
  isConnecting.value = true
  connectingWallet.value = 'metamask'
  
  const success = await userStore.connectMetaMask()
  
  isConnecting.value = false
  connectingWallet.value = null
  
  if (success) {
    emit('close')
  }
}

const handleWalletConnect = async () => {
  isConnecting.value = true
  connectingWallet.value = 'walletconnect'
  
  await userStore.connectWalletConnect()
  
  isConnecting.value = false
  connectingWallet.value = null
}

const handleMonadConnect = async () => {
  isConnecting.value = true
  connectingWallet.value = 'monad'
  
  await userStore.connectMonadWallet()
  
  isConnecting.value = false
  connectingWallet.value = null
}

const handleEmailLogin = () => {
  // TODO: Implement email login
  console.log('Email login:', email.value, password.value)
}

const handleRegister = () => {
  // TODO: Implement registration
  console.log('Register:', registerUsername.value, email.value, password.value)
}
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    @click="emit('close')"
  >
    <div
      class="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative overflow-hidden"
      @click.stop
    >
      <!-- Background Decoration -->
      <div class="absolute -top-20 -right-20 w-40 h-40 bg-primary-100 rounded-full blur-3xl"></div>
      <div class="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-100 rounded-full blur-3xl"></div>
      
      <!-- Close Button -->
      <button
        @click="emit('close')"
        class="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors z-10"
      >
        <Icon name="X" :size="20" />
      </button>

      <!-- Header -->
      <div class="text-center mb-8 relative z-10">
        <div class="w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Icon name="Wallet" :size="32" class="text-white" />
        </div>
        <h2 class="text-3xl font-black text-gray-900 mb-2">
          {{ isRegister ? 'Hesap Oluştur' : 'Giriş Yap' }}
        </h2>
        <p class="text-gray-600">PromptStore'a hoş geldiniz</p>
      </div>

      <!-- Login Method Toggle -->
      <div class="flex items-center bg-gray-100 rounded-xl p-1.5 mb-6 relative z-10">
        <button
          @click="loginMethod = 'wallet'"
          :class="[
            'flex-1 flex items-center justify-center space-x-2 py-3 rounded-lg text-sm font-semibold transition-all',
            loginMethod === 'wallet'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          ]"
        >
          <Icon name="Wallet" :size="18" />
          <span>Cüzdan</span>
        </button>
        <button
          @click="loginMethod = 'email'"
          :class="[
            'flex-1 flex items-center justify-center space-x-2 py-3 rounded-lg text-sm font-semibold transition-all',
            loginMethod === 'email'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          ]"
        >
          <Icon name="Mail" :size="18" />
          <span>E-posta</span>
        </button>
      </div>

      <!-- Wallet Login -->
      <div v-if="loginMethod === 'wallet'" class="space-y-4 relative z-10">
        <!-- MetaMask -->
        <button 
          @click="handleMetaMaskConnect"
          :disabled="isConnecting"
          class="w-full bg-[#F6851B] text-white py-4 rounded-xl hover:bg-[#E2761B] transition-all font-semibold flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <div class="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <svg viewBox="0 0 40 40" class="w-6 h-6">
              <path fill="#E17726" d="M33.9,10.3L21.8,19l2.2-5.3L33.9,10.3z"/>
              <path fill="#E27625" d="M6.1,10.3l12,8.8l-2.1-5.4L6.1,10.3z"/>
              <path fill="#E27625" d="M29.5,26.8l-3.2,4.9l6.9,1.9l2-6.7L29.5,26.8z"/>
              <path fill="#E27625" d="M4.8,26.9l2,6.7l6.9-1.9l-3.2-4.9L4.8,26.9z"/>
              <path fill="#E27625" d="M13.3,17.7l-1.9,2.9l6.8,0.3l-0.2-7.3L13.3,17.7z"/>
              <path fill="#E27625" d="M26.7,17.7l-4.8-4.1l-0.1,7.4l6.8-0.3L26.7,17.7z"/>
              <path fill="#E27625" d="M13.7,31.7l4.1-2l-3.5-2.8L13.7,31.7z"/>
              <path fill="#E27625" d="M22.2,29.7l4.1,2l-0.6-4.8L22.2,29.7z"/>
            </svg>
          </div>
          <span v-if="connectingWallet === 'metamask'">Bağlanıyor...</span>
          <span v-else>MetaMask ile Bağlan</span>
          <Icon v-if="connectingWallet === 'metamask'" name="Loader2" :size="20" class="animate-spin" />
        </button>
        
        <!-- WalletConnect -->
        <button 
          @click="handleWalletConnect"
          :disabled="isConnecting"
          class="w-full bg-[#3B99FC] text-white py-4 rounded-xl hover:bg-[#2D7DD2] transition-all font-semibold flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div class="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <svg viewBox="0 0 40 40" class="w-5 h-5">
              <path fill="#3B99FC" d="M10.8,14.5c5.1-5,13.3-5,18.4,0l0.6,0.6c0.3,0.3,0.3,0.7,0,0.9l-2.1,2c-0.1,0.1-0.3,0.1-0.5,0l-0.8-0.8c-3.5-3.5-9.3-3.5-12.8,0l-0.9,0.9c-0.1,0.1-0.3,0.1-0.5,0l-2.1-2c-0.3-0.3-0.3-0.7,0-0.9L10.8,14.5z M32.3,17.5l1.8,1.8c0.3,0.3,0.3,0.7,0,0.9l-8.3,8.1c-0.3,0.3-0.7,0.3-0.9,0l-5.9-5.8c-0.1-0.1-0.2-0.1-0.2,0l-5.9,5.8c-0.3,0.3-0.7,0.3-0.9,0L3.9,20.2c-0.3-0.3-0.3-0.7,0-0.9l1.8-1.8c0.3-0.3,0.7-0.3,0.9,0l5.9,5.8c0.1,0.1,0.2,0.1,0.2,0l5.9-5.8c0.3-0.3,0.7-0.3,0.9,0l5.9,5.8c0.1,0.1,0.2,0.1,0.2,0l5.9-5.8C31.6,17.2,32,17.2,32.3,17.5z"/>
            </svg>
          </div>
          <span v-if="connectingWallet === 'walletconnect'">Bağlanıyor...</span>
          <span v-else>WalletConnect</span>
        </button>

        <!-- Monad Wallet -->
        <button 
          @click="handleMonadConnect"
          :disabled="isConnecting"
          class="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all font-semibold flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div class="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <span class="font-bold text-lg">M</span>
          </div>
          <span v-if="connectingWallet === 'monad'">Bağlanıyor...</span>
          <span v-else>Monad Cüzdan</span>
        </button>

        <!-- Info -->
        <div class="bg-gray-50 rounded-xl p-4 mt-6">
          <div class="flex items-start space-x-3">
            <Icon name="Info" :size="20" class="text-gray-400 mt-0.5" />
            <div>
              <p class="text-sm text-gray-600">
                Cüzdanınızı bağlayarak otomatik olarak hesap oluşturulur. 
                Hiçbir şifre gerekmez!
              </p>
            </div>
          </div>
        </div>

        <!-- Security Note -->
        <p class="text-xs text-gray-500 text-center flex items-center justify-center gap-2">
          <Icon name="Shield" :size="14" />
          <span>256-bit şifreleme ile güvende</span>
        </p>
      </div>

      <!-- Email Login -->
      <div v-else class="space-y-4 relative z-10">
        <!-- Register Username -->
        <div v-if="isRegister">
          <label class="block text-sm font-semibold text-gray-700 mb-2">
            Kullanıcı Adı
          </label>
          <div class="relative">
            <Icon name="User" :size="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              v-model="registerUsername"
              type="text"
              placeholder="kullanici_adi"
              class="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-0 outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-2">
            E-posta Adresi
          </label>
          <div class="relative">
            <Icon name="Mail" :size="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              v-model="email"
              type="email"
              placeholder="ornek@email.com"
              class="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-0 outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-2">
            Şifre
          </label>
          <div class="relative">
            <Icon name="Lock" :size="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              v-model="password"
              type="password"
              placeholder="••••••••"
              class="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-0 outline-none transition-all"
            />
          </div>
        </div>

        <button 
          v-if="!isRegister"
          @click="handleEmailLogin"
          class="w-full bg-primary-600 text-white py-4 rounded-xl hover:bg-primary-700 transition-colors font-semibold"
        >
          Giriş Yap
        </button>

        <button 
          v-else
          @click="handleRegister"
          class="w-full bg-primary-600 text-white py-4 rounded-xl hover:bg-primary-700 transition-colors font-semibold"
        >
          Kayıt Ol
        </button>

        <div v-if="!isRegister" class="text-center">
          <a href="#" class="text-sm text-primary-600 hover:text-primary-700 font-medium">
            Şifremi Unuttum
          </a>
        </div>

        <div class="relative my-6">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-gray-200"></div>
          </div>
          <div class="relative flex justify-center text-sm">
            <span class="px-4 bg-white text-gray-500">veya</span>
          </div>
        </div>

        <button 
          @click="isRegister = !isRegister"
          class="w-full bg-gray-100 text-gray-900 py-3.5 rounded-xl hover:bg-gray-200 transition-colors font-semibold"
        >
          {{ isRegister ? 'Zaten hesabım var' : 'Yeni hesap oluştur' }}
        </button>
      </div>
    </div>
  </div>
</template>
