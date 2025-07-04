<template>
  <div class="video-gallery-wrapper">
    <div class="video-grid">
      <div
        v-for="(stream, index) in videoStreams"
        :key="stream.id"
        class="video-container"
        @click="showPreview(stream.id)"
      >
        <h3 class="video-title">小车 {{ stream.id }}</h3>
        <canvas :ref="el => canvasRefs[index] = el" class="video-canvas"></canvas>
      </div>
    </div>

    <!-- 放大预览层 -->
    <div v-if="previewStream" class="preview-overlay" @click.self="closePreview">
      <div class="preview-content">
        <button class="close-button" @click="closePreview">✕</button>
        <h2 class="preview-title">小车 {{ previewStream }}</h2>
        <canvas ref="previewCanvas" class="preview-canvas"></canvas>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue';

// 小车视频流配置列表（可动态生成）
// const videoStreams = ref([
//   { id: 'A01', wsUrl: 'ws://localhost:8080/stream/A01' },
//   { id: 'B02', wsUrl: 'ws://localhost:8080/stream/B02' },
//   { id: 'C03', wsUrl: 'ws://localhost:8080/stream/C03' },
// ]);

const canvasRefs = []; // canvas DOM 引用列表
const sockets = []; // 主视图 socket 列表

const previewStream = ref(null); // 当前正在预览的 stream id
const previewCanvas = ref(null); // 预览 canvas 引用
const previewSocket = ref(null); // 预览 socket

// 建立 WebSocket 并将图像绘制到 canvas
// function setupWebSocket(stream, canvas) {
//   const ctx = canvas.getContext('2d');
//   const socket = new WebSocket(stream.wsUrl);
//   socket.binaryType = 'arraybuffer';

//   socket.onmessage = (event) => {
//     const blob = new Blob([event.data], { type: 'image/jpeg' });
//     const img = new Image();
//     img.onload = () => {
//       ctx.clearRect(0, 0, canvas.width, canvas.height);
//       ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
//     };
//     img.src = URL.createObjectURL(blob);
//   };

//   socket.onerror = (e) => console.error(`WebSocket error (${stream.id}):`, e);
//   socket.onclose = () => console.warn(`WebSocket closed (${stream.id})`);

//   return socket;
// }

// 点击小车视频显示大图
// function showPreview(id) {
//   previewStream.value = id;
//   nextTick(() => {
//     const stream = videoStreams.value.find(s => s.id === id);
//     const canvas = previewCanvas.value;
//     canvas.width = 640;
//     canvas.height = 480;
//     previewSocket.value = setupWebSocket(stream, canvas);
//   });
// }

// 关闭大图预览
function closePreview() {
  previewStream.value = null;
  if (previewSocket.value) {
    previewSocket.value.close();
    previewSocket.value = null;
  }
}

// 初始化所有小车视频 canvas 和 socket
// onMounted(() => {
//   videoStreams.value.forEach((stream, index) => {
//     const canvas = canvasRefs[index];
//     canvas.width = 320;
//     canvas.height = 240;
//     const socket = setupWebSocket(stream, canvas);
//     sockets.push(socket);
//   });
// });

// 卸载时关闭所有 socket
onBeforeUnmount(() => {
  sockets.forEach(ws => ws.close());
  if (previewSocket.value) previewSocket.value.close();
});
</script>

<style scoped>
.video-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1rem;
}
/* 单个视频块容器 */
.video-container {
  flex: 1; /* 平均占据空间 */
  max-width: 25%; /* 可选限制最大宽度，例如最多显示4个并排 */
  height: 100%;
  background: #0a0a0a;
  border: 1px solid #00ffcc;
  border-radius: 10px;
  padding: 0.5rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.video-container:hover {
  transform: scale(1.03);
}
.video-title {
  color: #00ffcc;
  font-family: 'Orbitron', monospace;
  font-size: 14px;
  text-align: center;
  margin-bottom: 0.25rem;
}
/* 视频画布适应父容器高度 */
.video-canvas {
  width: 100%;
  height: 100%;
  background: black;
  border-radius: 6px;
  object-fit: contain;
}

/* 预览层 */
.preview-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 10, 20, 0.85);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.preview-content {
  position: relative;
  text-align: center;
  background: #002c3e;
  padding: 1rem;
  border-radius: 12px;
  box-shadow: 0 0 20px #00ffcc88;
}
.preview-canvas {
  width: 640px;
  height: 480px;
  background: black;
  border-radius: 8px;
}
.preview-title {
  color: #00ffcc;
  margin-bottom: 0.5rem;
  font-size: 18px;
}
.close-button {
  position: absolute;
  top: 0.5rem;
  right: 0.75rem;
  font-size: 1.5rem;
  background: none;
  border: none;
  color: #00ffcc;
  cursor: pointer;
}
</style>
