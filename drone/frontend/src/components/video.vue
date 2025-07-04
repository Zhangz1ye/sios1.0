<template>
  <img :src="imageSrc" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { io } from "socket.io-client";


const imageSrc = ref('')
let socket

onMounted(() => {
  socket = io('ws://localhost:8000/video', { transports: ['websocket'] })
  socket.binaryType = 'arraybuffer'

  socket.on('video_frame', (data) => {
    console.log('video_frame')
    const blob = new Blob([data], { type: 'image/jpeg' })
    imageSrc.value = URL.createObjectURL(blob)
  })

  socket.on('connect', () => console.log('Video Socket connected'))

  socket.onAny((event, data) => {
  console.log('Received event:', event, data)
  })
})
</script>
<style scoped>
img {
  width: 100%;
  height: 100%;
}
</style>