<template>
  <canvas
    ref="canvas"
    class="fullscreen-canvas"
    style="background: #001e2b; cursor: grab; display: block;"
    @click="handleCanvasClick"
    @wheel.prevent="handleWheel"
    @mousedown="handleMouseDown"
    @mousemove="handleMouseMove"
    @mouseup="handleMouseUp"
    @mouseleave="handleMouseUp"
  ></canvas>
</template>

<script setup>
import { onMounted, ref, onBeforeUnmount, nextTick } from 'vue';
import { useVehicleStore } from '../../store/vehicleStorejs';

const canvas = ref(null);
const vehicleStore = useVehicleStore();
const ctxRef = ref(null);
const visionRadius = 60;
const carSize = 20;
const smoothPositions = {};
const scale = ref(1);
const offsetX = ref(0);
const offsetY = ref(0);

const mapWidth = ref(0);
const mapHeight = ref(0);

const carImage = new Image();
carImage.src = '/car.svg'; 

const exploredMap = new Map();

let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;

function setupCanvasSize() {
  const canvasEl = canvas.value;
  const dpr = window.devicePixelRatio || 1;
  canvasEl.width = window.innerWidth * dpr;
  canvasEl.height = window.innerHeight * dpr;
  canvasEl.style.width = window.innerWidth + 'px';
  canvasEl.style.height = window.innerHeight + 'px';
  const ctx = canvasEl.getContext('2d');
  ctx.scale(dpr, dpr);
  ctxRef.value = ctx;

  mapWidth.value = canvasEl.width / dpr;
  mapHeight.value = canvasEl.height / dpr;
}

function handleMouseDown(event) {
  isDragging = true;
  dragStartX = event.clientX;
  dragStartY = event.clientY;
  canvas.value.style.cursor = 'grabbing';
}

function handleMouseMove(event) {
  if (!isDragging) return;
  const dx = event.clientX - dragStartX;
  const dy = event.clientY - dragStartY;
  offsetX.value += dx;
  offsetY.value += dy;
  dragStartX = event.clientX;
  dragStartY = event.clientY;
}

function handleMouseUp() {
  isDragging = false;
  canvas.value.style.cursor = 'grab';
}

function handleCanvasClick(event) {
  const rect = canvas.value.getBoundingClientRect();
  const clickX = (event.clientX - rect.left - offsetX.value) / scale.value;
  const clickY = (event.clientY - rect.top - offsetY.value) / scale.value;

  Object.entries(smoothPositions).forEach(([id, pos]) => {
    const dx = clickX - pos.x;
    const dy = clickY - pos.y;
    const distanceSq = dx * dx + dy * dy;
    if (distanceSq <= (carSize / 2) ** 2) {
      console.log('点击了小车:', id);
    }
  });
}

function handleWheel(event) {
  const delta = event.deltaY < 0 ? 1.1 : 0.9;
  const rect = canvas.value.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;
  const worldX = (mouseX - offsetX.value) / scale.value;
  const worldY = (mouseY - offsetY.value) / scale.value;

  scale.value *= delta;
  offsetX.value = mouseX - worldX * scale.value;
  offsetY.value = mouseY - worldY * scale.value;

  if (scale.value < 0.3) scale.value = 0.3;
  if (scale.value > 5) scale.value = 5;
}

function drawGrid(ctx, width, height, spacing) {
  ctx.strokeStyle = 'rgba(0, 77, 64, 0.3)';
  ctx.lineWidth = 0.5;

  for (let x = 0; x <= width; x += spacing) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += spacing) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function render() {
  const ctx = ctxRef.value;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.value.width, canvas.value.height);

  ctx.setTransform(scale.value, 0, 0, scale.value, offsetX.value, offsetY.value);

  ctx.fillStyle = '#001e2b';
  ctx.fillRect(0, 0, mapWidth.value, mapHeight.value);
  drawGrid(ctx, mapWidth.value, mapHeight.value, 40);

  ctx.fillStyle = 'rgba(0, 255, 204, 0.15)';
  for (const key of exploredMap.keys()) {
    const [x, y] = key.split(',').map(Number);
    ctx.fillRect(x, y, 1, 1);
  }

  Object.entries(vehicleStore.vehicles).forEach(([id, car]) => {
    const [targetX, targetY] = car.position;
    const heading = car.heading || 0;

    const current = smoothPositions[id] || { x: targetX, y: targetY, heading };
    current.x += (targetX - current.x) * 0.1;
    current.y += (targetY - current.y) * 0.1;
    current.heading += (heading - current.heading) * 0.1;
    smoothPositions[id] = current;

    for (let dy = -visionRadius; dy <= visionRadius; dy++) {
      for (let dx = -visionRadius; dx <= visionRadius; dx++) {
        const distSq = dx * dx + dy * dy;
        if (distSq <= visionRadius * visionRadius) {
          const nx = Math.floor(current.x + dx);
          const ny = Math.floor(current.y + dy);
          const key = `${nx},${ny}`;
          exploredMap.set(key, true);
        }
      }
    }

    const gradient = ctx.createRadialGradient(current.x, current.y, visionRadius * 0.6, current.x, current.y, visionRadius);
    gradient.addColorStop(0, 'rgba(0, 255, 204, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 255, 204, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(current.x, current.y, visionRadius, 0, 2 * Math.PI);
    ctx.fill();

    if (car.objects) {
      ctx.fillStyle = 'rgba(255, 60, 0, 0.9)';
      car.objects.forEach(([ox, oy]) => {
        const offsetX = ox - targetX;
        const offsetY = oy - targetY;
        const smoothedOx = current.x + offsetX;
        const smoothedOy = current.y + offsetY;

        ctx.beginPath();
        ctx.shadowColor = 'rgba(255, 60, 0, 0.7)';
        ctx.shadowBlur = 8;
        ctx.arc(smoothedOx, smoothedOy, 4, 0, 2 * Math.PI);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    }

    ctx.save();
    ctx.translate(current.x, current.y);
    ctx.rotate(current.heading);
    ctx.filter = 'drop-shadow(0 0 6px #00ffcc)';
    ctx.drawImage(carImage, -carSize / 2, -carSize / 2, carSize, carSize);
    ctx.filter = 'none';
    ctx.restore();

    ctx.font = '14px Orbitron, monospace';
    ctx.fillStyle = '#00ffcc';
    ctx.shadowColor = 'rgba(0, 255, 204, 0.8)';
    ctx.shadowBlur = 6;
    ctx.fillText(car.id || id, current.x + 12, current.y - 12);
    ctx.shadowBlur = 0;
  });

  // ctx.setTransform(1, 0, 0, 1, 0, 0);
  // ctx.strokeStyle = '#0ff';
  // ctx.lineWidth = 2;
  // ctx.strokeRect(0, 0, mapWidth.value, mapHeight.value);

  requestAnimationFrame(render);
}

onMounted(() => {
  nextTick(() => {
    setupCanvasSize();
    window.addEventListener('resize', setupCanvasSize);
    render();
  });
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', setupCanvasSize);
});
</script>

<style scoped>
.fullscreen-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  display: block;
  background: #001e2b;
  z-index: 1;
  touch-action: none;
}
</style>
