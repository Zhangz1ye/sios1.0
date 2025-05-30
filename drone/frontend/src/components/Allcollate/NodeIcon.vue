
<!-- components/NodeIcon.vue -->
<template>
  <div class="absolute w-12 h-12 flex items-center justify-center rounded-full border shadow-lg text-white text-xs font-bold"
       :class="classes" :style="style">
    <img :src="icon" class="w-8 h-8" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({
  type: String,
  style: Object
})
const icon = computed(() => {
  switch (props.type) {
    case 'master': return '/icons/master.svg'
    case 'sub': return '/icons/sub.svg'
    case 'scout': return '/icons/scout.svg'
    case 'transport': return '/icons/transport.svg'
    case 'strike': return '/icons/strike.svg'
    default: return '/icons/unknown.svg'
  }
})
const classes = computed(() => {
  return {
    'bg-cyan-700 border-cyan-400': props.type === 'master',
    'bg-gray-800 border-cyan-200': props.type === 'sub',
    'bg-blue-600': props.type === 'scout',
    'bg-green-600': props.type === 'transport',
    'bg-red-600': props.type === 'strike'
  }
})
</script>