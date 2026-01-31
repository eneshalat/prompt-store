<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useListingsStore } from '@/stores/listings'
import Navbar from '@/components/Navbar.vue'
import Icon from '@/components/Icon.vue'
import { parseEther } from 'ethers'

const router = useRouter()
const userStore = useUserStore()
const listingsStore = useListingsStore()

// Form State
const title = ref('')
const description = ref('')
const category = ref('chatgpt')
const promptContent = ref('')
const testQuestion1 = ref('')
const testQuestion2 = ref('')
const price = ref('')
const previewImage = ref('')
const imageFile = ref<File | null>(null)
const imagePreview = ref('')

const categories = [
  { id: 'chatgpt', name: 'ChatGPT', icon: 'MessageSquare' },
  { id: 'midjourney', name: 'Midjourney', icon: 'Image' },
  { id: 'dalle', name: 'DALL-E', icon: 'Palette' },
  { id: 'stable-diffusion', name: 'Stable Diffusion', icon: 'Sparkles' },
  { id: 'claude', name: 'Claude', icon: 'Bot' },
  { id: 'gemini', name: 'Gemini', icon: 'Star' },
  { id: 'code', name: 'Kod Üretimi', icon: 'Code' },
  { id: 'automation', name: 'Otomasyon', icon: 'Zap' },
  { id: 'other', name: 'Diğer', icon: 'MoreHorizontal' },
]

const isSubmitting = ref(false)
const error = ref('')

const isFormValid = computed(() => {
  return title.value.trim().length >= 5 &&
    description.value.trim().length >= 20 &&
    promptContent.value.trim().length >= 10 &&
    parseFloat(price.value) > 0
})

// Handle image file upload
function handleImageUpload(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (file) {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      error.value = 'Lütfen geçerli bir resim dosyası seçin'
      return
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      error.value = 'Resim boyutu 5MB\'dan küçük olmalıdır'
      return
    }
    
    imageFile.value = file
    
    // Create preview URL
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target?.result as string
      previewImage.value = e.target?.result as string // Store as base64
    }
    reader.readAsDataURL(file)
  }
}

function removeImage() {
  imageFile.value = null
  imagePreview.value = ''
  previewImage.value = ''
}

async function submitListing() {
  if (!userStore.isConnected) {
    error.value = 'Lütfen önce cüzdanınızı bağlayın'
    return
  }

  if (!userStore.isOnMonad) {
    error.value = 'Lütfen Monad Testnet ağına geçin'
    await userStore.switchToMonad()
    return
  }

  if (!isFormValid.value) {
    error.value = 'Lütfen tüm zorunlu alanları doldurun'
    return
  }

  isSubmitting.value = true
  error.value = ''

  try {
    // Hybrid: Create listing via store (API + OpenAI)
    // Encryption and OpenAI calls happen on the backend
    const listingId = await listingsStore.createListing({
      title: title.value,
      description: description.value,
      category: category.value,
      promptContent: promptContent.value,
      testQuestion1: testQuestion1.value,
      testQuestion2: testQuestion2.value,
      price: String(price.value),
      seller: userStore.user.address // Pass wallet address for ownership tracking
    })

    if (listingId !== null) {
      // Store image in localStorage if uploaded
      if (imagePreview.value) {
        localStorage.setItem(`prompt_image_${listingId}`, imagePreview.value)
      }
      
      router.push(`/prompt/${listingId}`)
    } else {
      error.value = listingsStore.error || 'İlan oluşturulamadı'
    }
  } catch (err: any) {
    error.value = err.message || 'Bir hata oluştu'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-[#E8E4DE]">
    <Navbar />

    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Header -->
      <div class="text-center mb-10">
        <h1 class="text-4xl font-black text-gray-900 mb-3">Yeni İlan Oluştur</h1>
        <p class="text-gray-600">Prompt'unuzu Monad blockchain üzerinde satışa çıkarın</p>
      </div>

      <!-- Wallet Warning -->
      <div v-if="!userStore.isConnected" class="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-5 mb-8">
        <div class="flex items-center gap-3">
          <Icon name="AlertTriangle" :size="24" class="text-yellow-600" />
          <div>
            <p class="font-semibold text-yellow-800">Cüzdan Bağlı Değil</p>
            <p class="text-sm text-yellow-700">İlan oluşturmak için cüzdanınızı bağlamanız gerekiyor</p>
          </div>
        </div>
      </div>

      <!-- Network Warning -->
      <div v-else-if="!userStore.isOnMonad" class="bg-orange-50 border-2 border-orange-200 rounded-2xl p-5 mb-8">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <Icon name="Zap" :size="24" class="text-orange-600" />
            <div>
              <p class="font-semibold text-orange-800">Yanlış Ağ</p>
              <p class="text-sm text-orange-700">Monad Testnet ağına geçmeniz gerekiyor</p>
            </div>
          </div>
          <button 
            @click="userStore.switchToMonad()" 
            class="px-4 py-2 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors font-semibold"
          >
            Ağı Değiştir
          </button>
        </div>
      </div>

      <!-- Form -->
      <form @submit.prevent="submitListing" class="bg-white rounded-3xl shadow-xl p-8 space-y-8">
        
        <!-- İsim -->
        <div>
          <label class="block text-sm font-bold text-gray-700 mb-2">
            İlan Başlığı *
          </label>
          <input
            v-model="title"
            type="text"
            placeholder="Örn: SEO Uyumlu Blog Yazısı Promptu"
            class="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-primary-500 focus:ring-0 transition-colors text-lg"
            required
          />
          <p class="text-sm text-gray-500 mt-1">En az 5 karakter</p>
        </div>

        <!-- Açıklama -->
        <div>
          <label class="block text-sm font-bold text-gray-700 mb-2">
            Açıklama *
          </label>
          <textarea
            v-model="description"
            rows="4"
            placeholder="Prompt'unuzun ne işe yaradığını ve nasıl kullanılacağını açıklayın..."
            class="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-primary-500 focus:ring-0 transition-colors resize-none"
            required
          ></textarea>
          <p class="text-sm text-gray-500 mt-1">En az 20 karakter</p>
        </div>

        <!-- Kategori -->
        <div>
          <label class="block text-sm font-bold text-gray-700 mb-3">
            Kategori *
          </label>
          <div class="grid grid-cols-3 sm:grid-cols-5 gap-3">
            <button
              v-for="cat in categories"
              :key="cat.id"
              type="button"
              @click="category = cat.id"
              class="p-3 rounded-xl border-2 transition-all text-center"
              :class="category === cat.id 
                ? 'border-primary-500 bg-primary-50 text-primary-700' 
                : 'border-gray-200 hover:border-gray-300 text-gray-600'"
            >
              <Icon :name="cat.icon" :size="24" class="mx-auto mb-1" />
              <span class="text-xs font-medium block">{{ cat.name }}</span>
            </button>
          </div>
        </div>

        <!-- Prompt İçeriği -->
        <div>
          <label class="block text-sm font-bold text-gray-700 mb-2">
            Prompt İçeriği *
          </label>
          <div class="relative">
            <textarea
              v-model="promptContent"
              rows="8"
              placeholder="Satışa sunulacak prompt içeriğini buraya yazın. Bu içerik satın alınana kadar gizli kalacak..."
              class="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-primary-500 focus:ring-0 transition-colors resize-none font-mono text-sm"
              required
            ></textarea>
            <div class="absolute top-3 right-3">
              <span class="px-2 py-1 bg-red-100 text-red-600 rounded text-xs font-bold">GİZLİ</span>
            </div>
          </div>
          <p class="text-sm text-gray-500 mt-1 flex items-center gap-1">
            <Icon name="Lock" :size="14" />
            Bu içerik şifrelenerek saklanır, sadece satın alan görebilir
          </p>
        </div>

        <!-- Test Soruları -->
        <div class="bg-blue-50 rounded-2xl p-6 space-y-4">
          <div class="flex items-center gap-2 mb-2">
            <Icon name="HelpCircle" :size="20" class="text-blue-600" />
            <label class="text-sm font-bold text-blue-800">Test Soruları (Opsiyonel)</label>
          </div>
          <p class="text-sm text-blue-700 mb-4">
            Alıcıların prompt'u satın almadan önce test edebilmesi için örnek sorular ekleyin
          </p>
          
          <div>
            <label class="block text-xs font-semibold text-blue-700 mb-1">Test Sorusu 1</label>
            <input
              v-model="testQuestion1"
              type="text"
              placeholder="Örn: Teknoloji hakkında bir blog yazısı oluştur"
              class="w-full px-4 py-3 rounded-xl border-2 border-blue-200 focus:border-blue-500 focus:ring-0 transition-colors bg-white"
            />
          </div>
          
          <div>
            <label class="block text-xs font-semibold text-blue-700 mb-1">Test Sorusu 2</label>
            <input
              v-model="testQuestion2"
              type="text"
              placeholder="Örn: Sağlıklı yaşam üzerine içerik yaz"
              class="w-full px-4 py-3 rounded-xl border-2 border-blue-200 focus:border-blue-500 focus:ring-0 transition-colors bg-white"
            />
          </div>
        </div>

        <!-- Fiyat -->
        <div>
          <label class="block text-sm font-bold text-gray-700 mb-2">
            Fiyat (MON) *
          </label>
          <div class="relative">
            <input
              v-model="price"
              type="number"
              step="0.001"
              min="0.001"
              placeholder="0.01"
              class="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-primary-500 focus:ring-0 transition-colors text-2xl font-bold pr-20"
              required
            />
            <span class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">MON</span>
          </div>
          <p class="text-sm text-gray-500 mt-1">Platform komisyonu: %5</p>
        </div>

        <!-- Önizleme Görseli -->
        <div>
          <label class="block text-sm font-bold text-gray-700 mb-2">
            Önizleme Görseli (Opsiyonel)
          </label>
          
          <!-- Image Preview -->
          <div v-if="imagePreview" class="mb-4 relative">
            <img :src="imagePreview" alt="Preview" class="w-full h-64 object-cover rounded-xl border-2 border-gray-200" />
            <button
              type="button"
              @click="removeImage"
              class="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              <Icon name="X" :size="20" />
            </button>
          </div>
          
          <!-- File Upload -->
          <div v-else class="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary-500 transition-colors cursor-pointer">
            <input
              type="file"
              accept="image/*"
              @change="handleImageUpload"
              class="hidden"
              id="imageUpload"
            />
            <label for="imageUpload" class="cursor-pointer">
              <div class="text-4xl mb-3">📁</div>
              <p class="text-gray-600 font-medium mb-1">Resim yüklemek için tıklayın</p>
              <p class="text-sm text-gray-500">PNG, JPG, GIF - Max 5MB</p>
            </label>
          </div>
          <p class="text-sm text-gray-500 mt-1">Prompt çıktısından örnek bir görsel</p>
        </div>

        <!-- Error -->
        <div v-if="error" class="bg-red-50 border-2 border-red-200 rounded-xl p-4">
          <p class="text-red-700 font-medium">{{ error }}</p>
        </div>

        <!-- Submit Buttons -->
        <div class="flex gap-4 pt-4">
          <button
            type="button"
            @click="router.back()"
            class="flex-1 px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-semibold"
          >
            İptal
          </button>
          <button
            type="submit"
            :disabled="!isFormValid || isSubmitting || !userStore.isConnected"
            class="flex-1 px-6 py-4 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <svg v-if="isSubmitting" class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <Icon v-else name="Check" :size="20" />
            {{ isSubmitting ? 'Oluşturuluyor...' : 'İlanı Yayınla' }}
          </button>
        </div>
      </form>

      <!-- Info Box -->
      <div class="mt-8 bg-gradient-to-r from-purple-50 to-primary-50 rounded-2xl p-6 border-2 border-primary-100">
        <h3 class="font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Icon name="Info" :size="20" class="text-primary-600" />
          Nasıl Çalışır?
        </h3>
        <ul class="space-y-2 text-sm text-gray-700">
          <li class="flex items-start gap-2">
            <span class="text-primary-600 font-bold">1.</span>
            Prompt içeriğiniz şifrelenerek Monad blockchain'e kaydedilir
          </li>
          <li class="flex items-start gap-2">
            <span class="text-primary-600 font-bold">2.</span>
            Alıcılar sadece başlık, açıklama ve test sorularını görebilir
          </li>
          <li class="flex items-start gap-2">
            <span class="text-primary-600 font-bold">3.</span>
            Satın alma işlemi sonrası prompt içeriği alıcıya açılır
          </li>
          <li class="flex items-start gap-2">
            <span class="text-primary-600 font-bold">4.</span>
            Kazancınız (%95) anında cüzdanınıza aktarılır
          </li>
        </ul>
      </div>
    </div>
  </main>
</template>
