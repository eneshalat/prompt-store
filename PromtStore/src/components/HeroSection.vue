<script setup lang="ts">
import Icon from './Icon.vue'
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useListingsStore } from '@/stores/listings'
import { useUserStore } from '@/stores/user'

const listingsStore = useListingsStore()
const userStore = useUserStore()

const currentSlide = ref(1)
const totalSlides = ref(8)

// Robot states - coding & blockchain themed!
const eyeState = ref<'normal' | 'happy' | 'blink' | 'surprised' | 'coding' | 'binary' | 'error' | 'monad' | 'blockchain'>('normal')
const robotContainer = ref<HTMLElement | null>(null)

// Screen text for different states
const screenText = ref('')
const binaryText = ref('01001000 01001001')

// Code snippets for coding mode
const codeSnippets = [
  '> hack_',
  '$ sudo_',
  'npm run_',
  'git push_',
  '{ code }_',
  'const x_',
  '// TODO_',
  'async_',
]

// Monad/Blockchain snippets
const monadSnippets = [
  'MONAD',
  '10K TPS',
  'async EVM',
  'parallel_',
  'gas: 0.01',
]

const blockchainSnippets = [
  '⛓ block #',
  'tx: 0x...',
  'mint NFT_',
  'stake_',
  'web3_',
]

// Binary patterns
const binaryPatterns = [
  '01001000 01001001', // HI
  '10101010 01010101',
  '11110000 00001111',
  '01100011 01101111', // co
  '01100100 01100101', // de
]

let codeIndex = 0
let binaryIndex = 0
let monadIndex = 0
let blockchainIndex = 0

// Mouse tracking
const mouseX = ref(0)
const mouseY = ref(0)
const robotX = ref(0)
const robotY = ref(0)
const isMouseNear = ref(false)
const isMouseOver = ref(false)

// Calculate robot rotation based on mouse position
const robotRotateX = computed(() => {
  const deltaY = mouseY.value - robotY.value
  return Math.max(-15, Math.min(15, deltaY * 0.02))
})

const robotRotateY = computed(() => {
  const deltaX = mouseX.value - robotX.value
  return Math.max(-20, Math.min(20, deltaX * 0.03))
})

// Eye position offset based on mouse
const eyeOffsetX = computed(() => {
  const deltaX = mouseX.value - robotX.value
  return Math.max(-4, Math.min(4, deltaX * 0.01))
})

const eyeOffsetY = computed(() => {
  const deltaY = mouseY.value - robotY.value
  return Math.max(-3, Math.min(3, deltaY * 0.01))
})

// Check distance from robot
const distanceFromRobot = computed(() => {
  const dx = mouseX.value - robotX.value
  const dy = mouseY.value - robotY.value
  return Math.sqrt(dx * dx + dy * dy)
})

// Handle mouse move
const handleMouseMove = (e: MouseEvent) => {
  mouseX.value = e.clientX
  mouseY.value = e.clientY
  
  // Update robot position
  if (robotContainer.value) {
    const rect = robotContainer.value.getBoundingClientRect()
    robotX.value = rect.left + rect.width / 2
    robotY.value = rect.top + rect.height / 2
  }
  
  // Check if mouse is near
  isMouseNear.value = distanceFromRobot.value < 300
  
  // React to mouse proximity
  if (distanceFromRobot.value < 100 && eyeState.value === 'normal') {
    eyeState.value = 'surprised'
  } else if (distanceFromRobot.value >= 100 && distanceFromRobot.value < 200 && eyeState.value === 'surprised') {
    eyeState.value = 'normal'
  }
}

// Handle mouse enter/leave robot
const handleRobotHover = (entering: boolean) => {
  isMouseOver.value = entering
  if (entering) {
    // Randomly choose between different modes
    const rand = Math.random()
    if (rand < 0.25) {
      eyeState.value = 'coding'
      screenText.value = codeSnippets[codeIndex]
      codeIndex = (codeIndex + 1) % codeSnippets.length
    } else if (rand < 0.5) {
      eyeState.value = 'binary'
      binaryText.value = binaryPatterns[binaryIndex]
      binaryIndex = (binaryIndex + 1) % binaryPatterns.length
    } else if (rand < 0.75) {
      eyeState.value = 'monad'
      screenText.value = monadSnippets[monadIndex]
      monadIndex = (monadIndex + 1) % monadSnippets.length
    } else {
      eyeState.value = 'blockchain'
      screenText.value = blockchainSnippets[blockchainIndex]
      blockchainIndex = (blockchainIndex + 1) % blockchainSnippets.length
    }
  } else {
    setTimeout(() => {
      if (['coding', 'binary', 'monad', 'blockchain'].includes(eyeState.value)) {
        eyeState.value = 'happy'
        setTimeout(() => {
          eyeState.value = 'normal'
        }, 1000)
      }
    }, 300)
  }
}

// Handle click on robot
const handleRobotClick = () => {
  // Show error then fix it!
  eyeState.value = 'error'
  screenText.value = 'ERROR 404'
  
  setTimeout(() => {
    eyeState.value = 'coding'
    screenText.value = '> fixed!_'
    setTimeout(() => {
      eyeState.value = 'happy'
      setTimeout(() => {
        eyeState.value = 'normal'
      }, 1000)
    }, 800)
  }, 600)
}

let blinkInterval: number
let happyInterval: number

onMounted(() => {
  // Add mouse move listener
  window.addEventListener('mousemove', handleMouseMove)
  
  // Initialize robot position
  if (robotContainer.value) {
    const rect = robotContainer.value.getBoundingClientRect()
    robotX.value = rect.left + rect.width / 2
    robotY.value = rect.top + rect.height / 2
  }
  
  // Blink animation
  blinkInterval = setInterval(() => {
    if (eyeState.value === 'normal') {
      eyeState.value = 'blink'
      setTimeout(() => {
        eyeState.value = 'normal'
      }, 150)
    }
  }, 3000)

  // Happy eyes occasionally (only when not interacting)
  happyInterval = setInterval(() => {
    if (eyeState.value === 'normal' && !isMouseNear.value) {
      eyeState.value = 'happy'
      setTimeout(() => {
        if (eyeState.value === 'happy') {
          eyeState.value = 'normal'
        }
      }, 2000)
    }
  }, 7000)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  clearInterval(blinkInterval)
  clearInterval(happyInterval)
})

// Computed stats from real data
const totalPrompts = computed(() => listingsStore.totalListings)

const uniqueSellers = computed(() => {
  const sellers = new Set(listingsStore.listings.map(l => l.seller))
  return sellers.size
})

const totalTransactions = computed(() => {
  return listingsStore.listings.reduce((sum, listing) => sum + (listing.sales || 0), 0)
})

// Dynamic theme colors based on user mode
const isSeller = computed(() => userStore.userMode === 'seller')
const badgeBg = computed(() => isSeller.value ? 'bg-blue-100' : 'bg-purple-100')
const badgeText = computed(() => isSeller.value ? 'text-blue-800' : 'text-purple-700')
const badgeDot = computed(() => isSeller.value ? 'bg-blue-700' : 'bg-purple-500')
const accentColor = computed(() => isSeller.value ? '#60a5fa' : '#FF5722')
const primaryBtnClass = computed(() => 
  isSeller.value 
    ? 'bg-seller-700 hover:bg-seller-800' 
    : 'bg-primary-500 hover:bg-primary-600'
)

// Hero section background
const heroBg = computed(() => isSeller.value ? 'bg-blue-900' : 'bg-[#E8E4DE]')

// Text colors for dark background
const textPrimary = computed(() => isSeller.value ? 'text-white' : 'text-gray-900')
const textSecondary = computed(() => isSeller.value ? 'text-gray-300' : 'text-gray-600')
const textMuted = computed(() => isSeller.value ? 'text-gray-400' : 'text-gray-400')
</script>

<template>
  <section class="relative min-h-screen overflow-hidden transition-colors" :class="heroBg">
    <!-- Background Large Text -->
    <div class="absolute inset-0 flex items-end justify-center overflow-hidden pointer-events-none select-none">
      <h2 class="text-[20vw] font-black text-white/60 tracking-wider leading-none mb-[-2vw] whitespace-nowrap">
        PROMPT STORE
      </h2>
    </div>

    <!-- Social Icons - Right Side -->
    <div class="absolute right-8 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-4">
      <a href="#" class="w-12 h-12 bg-white/80 backdrop-blur rounded-lg flex items-center justify-center hover:bg-white transition-colors shadow-lg">
        <svg class="w-5 h-5 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
        </svg>
      </a>
      <a href="#" class="w-12 h-12 bg-white/80 backdrop-blur rounded-lg flex items-center justify-center hover:bg-white transition-colors shadow-lg">
        <svg class="w-5 h-5 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
        </svg>
      </a>
      <a href="#" class="w-12 h-12 bg-white/80 backdrop-blur rounded-lg flex items-center justify-center hover:bg-white transition-colors shadow-lg">
        <svg class="w-5 h-5 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
          <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z"/>
        </svg>
      </a>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 relative z-10">
      <div class="grid lg:grid-cols-12 gap-8 items-center min-h-[70vh]">
        
        <!-- Left Content -->
        <div class="lg:col-span-4 space-y-8">
          <!-- Badge -->
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors" :class="[badgeBg, badgeText]">
            <span class="w-2 h-2 rounded-full animate-pulse" :class="badgeDot"></span>
            On Monad
          </div>

          <!-- Main Heading -->
          <div class="space-y-2">
            <h1 class="text-4xl lg:text-5xl xl:text-6xl font-black leading-[0.9] tracking-tight transition-colors" :class="textPrimary">
              <span class="block" :class="textMuted">MONAD ÜZERİNDE</span>
              <span class="block">YZ & OTOMASYON</span>
              <span class="block ml-8 transition-colors" :style="{ color: accentColor }">PAZARI</span>
            </h1>
          </div>

          <!-- Description -->
          <p class="text-sm leading-relaxed max-w-sm transition-colors" :class="textSecondary">
            En kaliteli AI promptlarını keşfedin, satın alın veya kendi promptlarınızı satışa çıkarın. Monad blockchain üzerinde güvenli ve hızlı işlemler.
          </p>

          <!-- CTA Buttons -->
          <div class="flex flex-wrap gap-4 pt-4">
            <router-link
              to="/marketplace"
              class="inline-flex items-center justify-center text-white px-8 py-4 rounded-full transition-all shadow-lg hover:shadow-xl font-semibold text-sm"
              :class="primaryBtnClass"
            >
               Promptları Keşfet
            </router-link>
            
            <router-link 
              to="/create-listing"
              class="inline-flex items-center justify-center bg-gray-800 text-white px-8 py-4 rounded-full hover:bg-gray-900 transition-all font-semibold text-sm"
            >
               Prompt Sat
            </router-link>
          </div>

          <!-- Stats -->
          <div class="flex gap-8 pt-4">
            <div>
              <p class="text-2xl font-bold transition-colors" :class="textPrimary">{{ totalPrompts }}</p>
              <p class="text-xs transition-colors" :class="textSecondary">Prompt</p>
            </div>
            <div>
              <p class="text-2xl font-bold transition-colors" :class="textPrimary">{{ uniqueSellers }}</p>
              <p class="text-xs transition-colors" :class="textSecondary">Satıcı</p>
            </div>
            <div>
              <p class="text-2xl font-bold transition-colors" :class="textPrimary">{{ totalTransactions }}</p>
              <p class="text-xs transition-colors" :class="textSecondary">İşlem</p>
            </div>
          </div>
        </div>

        <!-- Center - Molandak Character -->
        <div class="lg:col-span-5 relative flex items-center justify-center">
          <div 
            ref="robotContainer"
            class="relative molandak-container cursor-pointer"
            :class="{ 'molandak-excited': isMouseNear }"
            :style="{
              transform: `perspective(1000px) rotateX(${robotRotateX}deg) rotateY(${robotRotateY}deg)`
            }"
            @mouseenter="handleRobotHover(true)"
            @mouseleave="handleRobotHover(false)"
            @click="handleRobotClick"
          >
            <!-- Glow Effect Behind -->
            <div class="robot-glow"></div>
            
            <!-- MOLANDAK ROBOT - Purple Hedgehog Robot -->
            <div class="robot-character" :class="eyeState">
              <svg viewBox="-10 -30 240 340" class="robot-svg">
                <!-- SPIKES (Purple - Behind head) -->
                <g class="spikes">
                  <!-- Top spikes -->
                  <ellipse cx="60" cy="35" rx="16" ry="40" fill="url(#purpleGradient)" transform="rotate(-25 60 35)"/>
                  <ellipse cx="110" cy="15" rx="18" ry="45" fill="url(#purpleGradient)"/>
                  <ellipse cx="160" cy="35" rx="16" ry="40" fill="url(#purpleGradient)" transform="rotate(25 160 35)"/>
                  <!-- Side spikes -->
                  <ellipse cx="30" cy="75" rx="14" ry="32" fill="url(#purpleGradient)" transform="rotate(-50 30 75)"/>
                  <ellipse cx="190" cy="75" rx="14" ry="32" fill="url(#purpleGradient)" transform="rotate(50 190 75)"/>
                  <ellipse cx="18" cy="115" rx="12" ry="28" fill="url(#purpleGradient)" transform="rotate(-70 18 115)"/>
                  <ellipse cx="202" cy="115" rx="12" ry="28" fill="url(#purpleGradient)" transform="rotate(70 202 115)"/>
                </g>
                
                <!-- Camera on top (Purple themed) -->
                <g class="camera">
                  <rect x="98" y="48" width="24" height="16" rx="3" fill="#7c3aed"/>
                  <circle cx="110" cy="56" r="5" fill="#1f2937"/>
                  <circle cx="110" cy="56" r="2.5" fill="#a78bfa"/>
                  <rect x="105" y="64" width="10" height="6" fill="#6b7280"/>
                </g>
                
                <!-- Main Head/Monitor (Cream face like Molandak) -->
                <g class="head">
                  <!-- Purple casing -->
                  <rect x="40" y="70" width="140" height="105" rx="12" fill="url(#purpleGradient)"/>
                  
                  <!-- Cream colored face/screen area -->
                  <rect x="50" y="78" width="120" height="85" rx="8" fill="url(#creamGradient)"/>
                  
                  <!-- Pink upper eyelids/eyebrows -->
                  <ellipse cx="80" cy="95" rx="22" ry="10" fill="#f472b6"/>
                  <ellipse cx="140" cy="95" rx="22" ry="10" fill="#f472b6"/>
                  
                  <!-- Pixel Eyes on cream face -->
                  <g class="eyes">
                    <!-- Left Eye - Big cute pixel style -->
                    <g class="left-eye">
                      <ellipse cx="80" cy="110" rx="20" ry="22" fill="white" stroke="#374151" stroke-width="2"/>
                      <!-- Pixel pupil -->
                      <rect x="72" y="102" width="6" height="6" fill="#1f2937"/>
                      <rect x="78" y="102" width="6" height="6" fill="#1f2937"/>
                      <rect x="72" y="108" width="6" height="6" fill="#1f2937"/>
                      <rect x="78" y="108" width="6" height="6" fill="#1f2937"/>
                      <rect x="84" y="108" width="6" height="6" fill="#1f2937"/>
                      <rect x="72" y="114" width="6" height="6" fill="#1f2937"/>
                      <rect x="78" y="114" width="6" height="6" fill="#1f2937"/>
                      <!-- Shine -->
                      <rect x="82" y="104" width="4" height="4" fill="white"/>
                    </g>
                    <!-- Right Eye -->
                    <g class="right-eye">
                      <ellipse cx="140" cy="110" rx="20" ry="22" fill="white" stroke="#374151" stroke-width="2"/>
                      <!-- Pixel pupil -->
                      <rect x="132" y="102" width="6" height="6" fill="#1f2937"/>
                      <rect x="138" y="102" width="6" height="6" fill="#1f2937"/>
                      <rect x="132" y="108" width="6" height="6" fill="#1f2937"/>
                      <rect x="138" y="108" width="6" height="6" fill="#1f2937"/>
                      <rect x="144" y="108" width="6" height="6" fill="#1f2937"/>
                      <rect x="132" y="114" width="6" height="6" fill="#1f2937"/>
                      <rect x="138" y="114" width="6" height="6" fill="#1f2937"/>
                      <!-- Shine -->
                      <rect x="142" y="104" width="4" height="4" fill="white"/>
                    </g>
                  </g>
                  
                  <!-- Blush (pink cheeks) -->
                  <ellipse cx="55" cy="125" rx="10" ry="6" fill="#fca5a5" opacity="0.8"/>
                  <ellipse cx="165" cy="125" rx="10" ry="6" fill="#fca5a5" opacity="0.8"/>
                  
                  <!-- Cute nose -->
                  <ellipse cx="110" cy="130" rx="6" ry="4" fill="#f9a8d4"/>
                  
                  <!-- Smile -->
                  <path d="M 100 145 Q 110 155 120 145" stroke="#6b7280" stroke-width="3" fill="none" stroke-linecap="round" class="mouth"/>
                  
                  <!-- Small screen/badge on side -->
                  <rect x="20" y="100" width="18" height="40" rx="4" fill="url(#purpleGradient)"/>
                  <rect x="23" y="108" width="12" height="24" rx="2" fill="#c4b5fd" opacity="0.8"/>
                </g>
                
                <!-- Body (Purple) -->
                <g class="body">
                  <ellipse cx="110" cy="190" rx="50" ry="25" fill="url(#purpleGradient)"/>
                  <!-- Belly detail -->
                  <ellipse cx="110" cy="188" rx="30" ry="15" fill="url(#purpleDark)" opacity="0.5"/>
                </g>
                
                <!-- Left Arm (Purple with pink paw) -->
                <g class="left-arm">
                  <rect x="25" y="170" width="35" height="14" rx="7" fill="url(#purpleGradient)"/>
                  <circle cx="30" cy="177" r="10" fill="#9ca3af"/>
                  <circle cx="30" cy="177" r="5" fill="#6b7280"/>
                  <!-- Pink Paw -->
                  <ellipse cx="18" cy="195" rx="14" ry="10" fill="#f9a8d4"/>
                  <circle cx="10" cy="188" r="5" fill="#f472b6"/>
                  <circle cx="18" cy="185" r="5" fill="#f472b6"/>
                  <circle cx="26" cy="188" r="5" fill="#f472b6"/>
                  <ellipse cx="18" cy="198" rx="6" ry="4" fill="#f472b6"/>
                </g>
                
                <!-- Right Arm (Purple with pink paw) -->
                <g class="right-arm">
                  <rect x="160" y="170" width="35" height="14" rx="7" fill="url(#purpleGradient)"/>
                  <circle cx="190" cy="177" r="10" fill="#9ca3af"/>
                  <circle cx="190" cy="177" r="5" fill="#6b7280"/>
                  <!-- Pink Paw -->
                  <ellipse cx="202" cy="195" rx="14" ry="10" fill="#f9a8d4"/>
                  <circle cx="194" cy="188" r="5" fill="#f472b6"/>
                  <circle cx="202" cy="185" r="5" fill="#f472b6"/>
                  <circle cx="210" cy="188" r="5" fill="#f472b6"/>
                  <ellipse cx="202" cy="198" rx="6" ry="4" fill="#f472b6"/>
                </g>
                
                <!-- Legs (Purple with pink feet) -->
                <g class="legs">
                  <!-- Left Leg -->
                  <g class="left-leg">
                    <rect x="75" y="205" width="22" height="35" rx="8" fill="url(#purpleGradient)"/>
                    <circle cx="86" cy="220" r="7" fill="#9ca3af"/>
                    <!-- Pink Foot -->
                    <ellipse cx="86" cy="252" rx="18" ry="10" fill="#f9a8d4"/>
                    <circle cx="75" cy="248" r="5" fill="#f472b6"/>
                    <circle cx="86" cy="245" r="5" fill="#f472b6"/>
                    <circle cx="97" cy="248" r="5" fill="#f472b6"/>
                  </g>
                  <!-- Right Leg -->
                  <g class="right-leg">
                    <rect x="123" y="205" width="22" height="35" rx="8" fill="url(#purpleGradient)"/>
                    <circle cx="134" cy="220" r="7" fill="#9ca3af"/>
                    <!-- Pink Foot -->
                    <ellipse cx="134" cy="252" rx="18" ry="10" fill="#f9a8d4"/>
                    <circle cx="123" cy="248" r="5" fill="#f472b6"/>
                    <circle cx="134" cy="245" r="5" fill="#f472b6"/>
                    <circle cx="145" cy="248" r="5" fill="#f472b6"/>
                  </g>
                </g>
                
                <!-- Gears (decorative) -->
                <g class="gears">
                  <circle cx="55" cy="177" r="8" fill="none" stroke="#c4b5fd" stroke-width="3"/>
                  <circle cx="55" cy="177" r="3" fill="#9ca3af"/>
                  <circle cx="165" cy="177" r="8" fill="none" stroke="#c4b5fd" stroke-width="3"/>
                  <circle cx="165" cy="177" r="3" fill="#9ca3af"/>
                </g>
                
                <!-- Gradients -->
                <defs>
                  <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#a855f7"/>
                    <stop offset="100%" stop-color="#7c3aed"/>
                  </linearGradient>
                  <linearGradient id="purpleDark" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#7c3aed"/>
                    <stop offset="100%" stop-color="#5b21b6"/>
                  </linearGradient>
                  <linearGradient id="creamGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#fef9e7"/>
                    <stop offset="100%" stop-color="#fde68a"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <!-- Floating Tech Badge -->
            <div v-if="eyeState === 'coding' || eyeState === 'monad' || eyeState === 'blockchain'" class="tech-badge" :class="eyeState">
              <span v-if="eyeState === 'coding'">{{ screenText }}</span>
              <span v-else-if="eyeState === 'monad'" class="monad-badge">⟠ MONAD</span>
              <span v-else-if="eyeState === 'blockchain'">⛓️ BLOCK</span>
            </div>

            <!-- Floating elements -->
            <div class="floating-ring ring-1"></div>
            <div class="floating-ring ring-2"></div>
            <div class="floating-ring ring-3"></div>
          </div>
        </div>

        <!-- Right Content - Features -->
        <div class="lg:col-span-3 space-y-6">
          <!-- Feature 1 -->
          <div class="bg-white/60 backdrop-blur rounded-2xl p-5 border border-gray-200">
            <div class="w-10 h-10 bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl flex items-center justify-center mb-3">
              <svg class="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
            </div>
            <h3 class="font-bold text-gray-900 mb-1">ChatGPT & Midjourney</h3>
            <p class="text-xs text-gray-600">En popüler AI modelleri için optimize edilmiş promptlar</p>
          </div>

          <!-- Feature 2 -->
          <div class="bg-white/60 backdrop-blur rounded-2xl p-5 border border-gray-200">
            <div class="w-10 h-10 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-xl flex items-center justify-center mb-3">
              <svg class="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <h3 class="font-bold text-gray-900 mb-1">Anında Teslimat</h3>
            <p class="text-xs text-gray-600">Blockchain üzerinde güvenli ve anında erişim</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Scroll Indicator -->
    <div class="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-gray-500">
      <div class="w-6 h-10 border-2 border-gray-400 rounded-full flex items-start justify-center p-1">
        <div class="w-1.5 h-3 bg-gray-400 rounded-full animate-bounce"></div>
      </div>
      <span class="text-xs tracking-wider text-center">Aşağı kaydır<br/>keşfetmeye başla</span>
    </div>
  </section>
</template>

<style scoped>
@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

@keyframes robotIdle {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-8px);
  }
}

@keyframes armSwing {
  0%, 100% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(5deg);
  }
}

@keyframes legWalk {
  0%, 100% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(-8deg);
  }
  75% {
    transform: rotate(8deg);
  }
}

@keyframes gearSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes cameraBob {
  0%, 100% {
    transform: rotate(-5deg);
  }
  50% {
    transform: rotate(5deg);
  }
}

@keyframes excited {
  0%, 100% {
    transform: scale(1) translateY(0);
  }
  25% {
    transform: scale(1.02) translateY(-5px);
  }
  50% {
    transform: scale(1) translateY(0);
  }
  75% {
    transform: scale(1.02) translateY(-5px);
  }
}

@keyframes heartBeat {
  0%, 100% {
    transform: scale(1);
  }
  25% {
    transform: scale(1.2);
  }
  50% {
    transform: scale(1);
  }
  75% {
    transform: scale(1.15);
  }
}

@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-3px);
  }
  75% {
    transform: translateX(3px);
  }
}

/* ============================================
   RETRO ROBOT - Orange Pixel Robot
   ============================================ */
.molandak-container {
  position: relative;
  width: 380px;
  height: 520px;
  transition: transform 0.1s ease-out;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 40px;
}

.robot-glow {
  position: absolute;
  width: 320px;
  height: 320px;
  background: radial-gradient(circle, rgba(168, 85, 247, 0.4) 0%, rgba(168, 85, 247, 0) 70%);
  border-radius: 50%;
  animation: glowPulse 3s ease-in-out infinite;
}

@keyframes glowPulse {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.15); opacity: 0.9; }
}

.robot-character {
  width: 320px;
  height: 400px;
  z-index: 1;
  animation: robotFloat 3s ease-in-out infinite;
  transition: all 0.3s ease;
  filter: drop-shadow(0 20px 40px rgba(168, 85, 247, 0.4));
}

.robot-svg {
  width: 100%;
  height: 100%;
}

/* Camera animation */
.robot-character .camera {
  animation: cameraBob 2s ease-in-out infinite;
  transform-origin: center bottom;
}

/* Arm animations */
.robot-character .left-arm {
  animation: leftArmSwing 2s ease-in-out infinite;
  transform-origin: right center;
}

.robot-character .right-arm {
  animation: rightArmSwing 2s ease-in-out infinite 0.5s;
  transform-origin: left center;
}

@keyframes leftArmSwing {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-5deg); }
}

@keyframes rightArmSwing {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(5deg); }
}

/* Leg animations */
.robot-character .left-leg {
  animation: legBounce 1s ease-in-out infinite;
}

.robot-character .right-leg {
  animation: legBounce 1s ease-in-out infinite 0.5s;
}

@keyframes legBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

/* Gear spinning */
.robot-character .gears {
  animation: gearSpin 4s linear infinite;
  transform-origin: center;
}

/* Hover effects */
.molandak-container:hover .robot-character {
  transform: scale(1.05);
  filter: drop-shadow(0 25px 60px rgba(168, 85, 247, 0.6));
}

.molandak-container.molandak-excited .robot-character {
  animation: robotBounce 0.5s ease-in-out infinite;
}

@keyframes robotFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

@keyframes robotBounce {
  0%, 100% { transform: scale(1) translateY(0); }
  50% { transform: scale(1.03) translateY(-8px); }
}

/* Eye states */
.robot-character.coding .eyes rect,
.robot-character.blockchain .eyes rect {
  fill: #22c55e;
}

.robot-character.monad .eyes rect {
  fill: #a855f7;
}

.robot-character.error .eyes rect {
  fill: #ef4444;
  animation: eyeGlitch 0.1s infinite;
}

.robot-character.binary .eyes rect {
  fill: #22c55e;
  animation: eyeFlicker 0.3s infinite;
}

@keyframes eyeGlitch {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(2px); }
}

@keyframes eyeFlicker {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Happy eyes - make them curve */
.robot-character.happy .eyes {
  transform: scaleY(0.7) translateY(5px);
}

.molandak-container:hover .robot-character {
  transform: scale(1.05);
  filter: drop-shadow(0 25px 60px rgba(249, 115, 22, 0.5));
}

.molandak-container.molandak-excited .robot-character {
  animation: robotBounce 0.5s ease-in-out infinite;
}

.tech-badge {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 8px 16px;
  border-radius: 20px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  font-weight: bold;
  z-index: 10;
  animation: badgePop 0.3s ease-out;
}

@keyframes badgePop {
  0% { transform: scale(0); }
  100% { transform: scale(1); }
}

.tech-badge.coding {
  background: rgba(34, 197, 94, 0.9);
  color: white;
}

.tech-badge.monad {
  background: rgba(139, 92, 246, 0.9);
  color: white;
}

.tech-badge.blockchain {
  background: rgba(59, 130, 246, 0.9);
  color: white;
}

.smiley-companion {
  position: absolute;
  bottom: 30px;
  right: 10px;
  z-index: 5;
}

.smiley-ball {
  width: 45px;
  height: 45px;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  box-shadow: 0 4px 20px rgba(251, 191, 36, 0.5);
  animation: smileyBounce 2s ease-in-out infinite;
}

@keyframes smileyBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

.smiley-wire {
  width: 2px;
  height: 40px;
  background: #9ca3af;
  margin: 0 auto;
}

.floating-ring {
  position: absolute;
  border: 3px solid rgba(168, 85, 247, 0.4);
  border-radius: 50%;
}

.floating-ring.ring-1 {
  width: 40px;
  height: 40px;
  bottom: 80px;
  left: 10px;
  animation: ringFloat 4s ease-in-out infinite;
}

.floating-ring.ring-2 {
  width: 30px;
  height: 30px;
  top: 60px;
  left: 30px;
  animation: ringFloat 5s ease-in-out infinite 1s;
}

.floating-ring.ring-3 {
  width: 25px;
  height: 25px;
  top: 100px;
  right: 20px;
  animation: ringFloat 3.5s ease-in-out infinite 0.5s;
}

@keyframes ringFloat {
  0%, 100% { transform: translateY(0); opacity: 0.5; }
  50% { transform: translateY(-20px); opacity: 1; }
}
</style>
