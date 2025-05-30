<template>
  <svg class="absolute top-0 left-0 w-full h-full pointer-events-none">
    <line :x1="x1" :y1="y1" :x2="x2" :y2="y2"
          :class="['stroke-[2px]', animatedClass]"
          :stroke="colorMap[color] || 'cyan'" />
  </svg>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const props = defineProps({ from: String, to: String, color: String, vote: Boolean, task: Boolean })
const x1 = ref(0), y1 = ref(0), x2 = ref(0), y2 = ref(0)
onMounted(() => {
  const fromEl = document.getElementById(props.from)
  const toEl = document.getElementById(props.to)
  if (fromEl && toEl) {
    const fromBox = fromEl.getBoundingClientRect()
    const toBox = toEl.getBoundingClientRect()
    const rootBox = document.body.getBoundingClientRect()
    x1.value = fromBox.left + fromBox.width / 2 - rootBox.left
    y1.value = fromBox.top + fromBox.height / 2 - rootBox.top
    x2.value = toBox.left + toBox.width / 2 - rootBox.left
    y2.value = toBox.top + toBox.height / 2 - rootBox.top
  }
})
const animatedClass = props.vote ? 'stroke-yellow-400 animate-vote' : props.task ? 'stroke-lime-400 animate-task' : 'stroke-cyan-400 animate-line'
const colorMap = {
  cyan: '#00ffff',
  yellow: '#ffff00',
  lime: '#00ff88'
}
</script>

<style scoped>
@keyframes lineFlow {
  0% { stroke-dashoffset: 50; }
  100% { stroke-dashoffset: 0; }
}
.animate-line {
  stroke-dasharray: 10;
  stroke-linecap: round;
  animation: lineFlow 2s infinite linear;
}
@keyframes voteFlow {
  0% { stroke-dashoffset: 40; }
  100% { stroke-dashoffset: 0; }
}
.animate-vote {
  stroke-dasharray: 8;
  animation: voteFlow 1.5s infinite linear;
}
@keyframes taskFlow {
  0% { stroke-dashoffset: 60; }
  100% { stroke-dashoffset: 0; }
}
.animate-task {
  stroke-dasharray: 12;
  animation: taskFlow 2s infinite ease-in-out;
}
</style>