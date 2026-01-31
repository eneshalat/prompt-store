<script setup lang="ts">
defineProps<{
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
}>()
</script>

<template>
  <div class="flex items-center gap-2">
    <!-- Logo Icon - Spiral SVG -->
    <div 
      :class="[
        'bg-[#FF5722] rounded-xl flex items-center justify-center',
        size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10'
      ]"
    >
      <svg 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        :class="size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-9 h-9' : 'w-6 h-6'"
      >
        <!-- Spiral/Scribble shape -->
        <path 
          d="M75 25 
             C85 30, 90 45, 85 55 
             C80 65, 65 70, 50 65 
             C35 60, 25 50, 30 40
             C35 30, 50 25, 65 30
             C75 35, 80 45, 75 52
             C70 58, 60 60, 50 55
             C42 52, 38 45, 42 40
             C46 35, 55 33, 62 38
             L58 50
             L45 70
             L35 80"
          stroke="white" 
          stroke-width="6" 
          stroke-linecap="round" 
          stroke-linejoin="round"
          fill="none"
        />
      </svg>
    </div>
    
    <!-- Logo Text -->
    <span 
      v-if="showText !== false"
      :class="[
        'font-bold text-gray-900 tracking-tight',
        size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'
      ]"
      style="font-family: 'Quicksand', sans-serif;"
    >
      <span class="text-[#FF5722]">Prompt</span> Store
    </span>
  </div>
</template>
