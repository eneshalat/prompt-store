<script setup lang="ts">
import { icons } from '@/utils/icons'

interface Props {
  name: keyof typeof icons
  size?: number
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 24,
  class: ''
})
</script>

<template>
  <span 
    :class="props.class" 
    :style="{ width: `${props.size}px`, height: `${props.size}px`, display: 'inline-block' }"
    v-html="icons[props.name]"
  />
</template>
