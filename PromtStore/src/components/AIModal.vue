<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'

interface Props {
  isOpen: boolean
  productTitle: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
}>()

const message = ref('')
const messages = ref<Array<{ role: 'user' | 'ai'; content: string }>>([
  {
    role: 'ai',
    content: `Merhaba! "${props.productTitle}" hakkında size nasıl yardımcı olabilirim?`,
  },
])

const handleSend = () => {
  if (!message.value.trim()) return

  messages.value.push({ role: 'user', content: message.value })
  message.value = ''

  // Simulated AI response
  setTimeout(() => {
    messages.value.push({
      role: 'ai',
      content: 'Bu özellik yakında aktif olacak. Şu anda sadece tasarım aşamasındayız.',
    })
  }, 1000)
}
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    @click="emit('close')"
  >
    <div
      class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col"
      @click.stop
    >
      <!-- Header -->
      <div class="flex items-center justify-between p-6 border-b border-gray-200">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center">
            <Icon name="Sparkles" :size="20" class="text-white" />
          </div>
          <div>
            <h3 class="font-bold text-gray-900">AI Asistan</h3>
            <p class="text-sm text-gray-600">Ürün hakkında soru sorun</p>
          </div>
        </div>
        <button
          @click="emit('close')"
          class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <Icon name="X" :size="20" />
        </button>
      </div>

      <!-- Messages -->
      <div class="flex-1 overflow-y-auto p-6 space-y-4">
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          :class="[
            'flex',
            msg.role === 'user' ? 'justify-end' : 'justify-start'
          ]"
        >
          <div
            :class="[
              'max-w-[80%] rounded-2xl p-4',
              msg.role === 'user'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-900'
            ]"
          >
            <p class="text-sm leading-relaxed">{{ msg.content }}</p>
          </div>
        </div>
      </div>

      <!-- Input -->
      <div class="p-6 border-t border-gray-200">
        <div class="flex items-center space-x-3">
          <input
            v-model="message"
            type="text"
            @keypress.enter="handleSend"
            placeholder="Sorunuzu yazın..."
            class="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
          />
          <button
            @click="handleSend"
            class="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors flex items-center space-x-2"
          >
            <Icon name="Send" :size="18" />
          </button>
        </div>
        <p class="text-xs text-gray-500 mt-3">
          Bu özellik placeholder'dır. Gerçek AI entegrasyonu sonra eklenecek.
        </p>
      </div>
    </div>
  </div>
</template>
