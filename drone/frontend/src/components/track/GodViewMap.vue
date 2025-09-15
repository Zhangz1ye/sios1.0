<template>
  <canvas ref="canvas" class="fullscreen-canvas" style="background: #001e2b; cursor: grab; display: block;"
    @click="handleCanvasClick" @wheel.prevent="handleWheel" @mousedown="handleMouseDown" @mousemove="handleMouseMove"
    @mouseup="handleMouseUp" @mouseleave="handleMouseUp"></canvas>
</template>

<script setup>
import { emitter } from '../../store/info.js';
import { onMounted, ref, onBeforeUnmount, nextTick } from 'vue';
import { useVehicleStore } from '../../store/vehicleStorejs';
import { useTaskStore } from '../../store/taskStore';

const taskStore = useTaskStore();//任务信息
const drones = taskStore.assignedDrones;
const region = taskStore.assignedRegion;
const type = taskStore.taskType;
const taskId = taskStore.taskId;
console.log("无人机列表:", drones);
console.log("任务区域:", region);
console.log("任务类型:", type);
console.log("任务ID:", taskId);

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
//迁移动画
const migrationFlashMap = new Map();
const migrationLines = []; // 存储任务迁移动画线
const offloadLines = []; // 用于任务卸载的双向连线动画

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

function handleTaskMigration({ taskid, from, to, reason }) {
  console.log(`任务 ${taskid} 从 ${from} 迁移到 ${to}，原因：${reason}`);

  // 更新任务状态
  // taskStore.updateTaskAssignment(taskId, to);

  // 播放任务迁移动画
  playMigrationAnimation(from, to);
}

function handleTaskOffload({ taskid, from, to, reason }) {
  console.log(`任务 ${taskid} 从 ${from} 卸载给 ${to}`);

  offloadLines.push({
    from,
    to,
    stage: 'sending',       // 'sending' | 'processing' | 'returning'
    progress: 0,
    maxProgress: 80,
    resultWait: 30,         // 处理等待帧数
    resultWaitCounter: 0,
  });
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
    // ✅ 只绘制在任务中选中的无人车

    if (!drones.includes(Number(car.id))) return;

    let shouldFlash = false;
    const flashInfo = migrationFlashMap.get(car.id || id);
    if (flashInfo) {
      shouldFlash = flashInfo.flashCount % 2 === 0;
      flashInfo.flashCount++;
      if (flashInfo.flashCount >= flashInfo.maxFlash) {
        migrationFlashMap.delete(car.id || id);
      }
    }

    if (shouldFlash) {
      ctx.globalAlpha = 0.3;
    }
    ctx.drawImage(carImage, -carSize / 2, -carSize / 2, carSize, carSize);
    ctx.globalAlpha = 1.0;

    const [targetX, targetY] = car.position;
    // console.log(`Rendering car ${id} at position:`, targetX, targetY);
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
  // console.log('smoothPositions2', smoothPositions)


  // 绘制任务迁移动态线
  migrationLines.forEach((line, index) => {
    // console.log(line)

    const from = smoothPositions['car' + line.from];
    const to = smoothPositions['car' + line.to];

    if (!from || !to) return;
    // console.log(`绘制任务迁移线 ${line.id}：${line.fromId} -> ${line.toId}`);

    const ctx = ctxRef.value;

    // 计算动态线上的移动光点位置
    const t = line.progress / line.maxProgress;
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;

    // 主连线（虚线）
    ctx.strokeStyle = 'rgba(0, 255, 204, 0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // 光点
    ctx.fillStyle = 'rgba(0, 255, 204, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2 * Math.PI);
    ctx.fill();

    // 进度推进
    line.progress += 2;
    if (line.progress >= line.maxProgress) {
      migrationLines.splice(index, 1); // 移除已完成的动画
    }
  });

  // ctx.setTransform(1, 0, 0, 1, 0, 0);
  // ctx.strokeStyle = '#0ff';
  // ctx.lineWidth = 2;
  // ctx.strokeRect(0, 0, mapWidth.value, mapHeight.value);

  // 绘制卸载动态线
  offloadLines.forEach((line, index) => {
    const from = smoothPositions['car' + line.from];
    const to = smoothPositions['car' + line.to];
    if (!from || !to) return;

    const ctx = ctxRef.value;

    // 动态光点位置
    let x, y;
    const t = line.progress / line.maxProgress;
    if (line.stage === 'sending') {
      x = from.x + (to.x - from.x) * t;
      y = from.y + (to.y - from.y) * t;
    } else if (line.stage === 'returning') {
      x = to.x + (from.x - to.x) * t;
      y = to.y + (from.y - to.y) * t;
    }

    // 主连线
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)'; // 金黄色
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // 光点
    ctx.fillStyle = line.stage === 'returning' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 215, 0, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2 * Math.PI);
    ctx.fill();

    // 进度推进
    line.progress += 2;
    if (line.progress >= line.maxProgress) {
      if (line.stage === 'sending') {
        line.stage = 'processing';
        line.progress = 0;
        line.resultWaitCounter = 0;
      } else if (line.stage === 'processing') {
        line.resultWaitCounter++;
        if (line.resultWaitCounter >= line.resultWait) {
          line.stage = 'returning';
          line.progress = 0;
        }
      } else if (line.stage === 'returning') {
        offloadLines.splice(index, 1); // 完整动画结束
      }
    }
  });


  requestAnimationFrame(render);
}

function playMigrationAnimation(fromId, toId) {
  migrationFlashMap.set(toId, {
    flashCount: 0,
    maxFlash: 10,
  });

  // 添加迁移连线动画
  migrationLines.push({
    'from': fromId,
    'to': toId,
    'progress': 0,
    'maxProgress': 100, // 可以调节为持续时长
  });
  // console.log(`Playing migration animation from ${fromId} to ${toId}`);
}



onMounted(() => {
  nextTick(() => {
    setupCanvasSize();
    window.addEventListener('resize', setupCanvasSize);
    render();
    emitter.on('task_migrated', handleTaskMigration); // ✅ 监听任务迁移事件
    emitter.on('task_offloaded', handleTaskOffload); // ✅ 监听卸载事件
  });
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', setupCanvasSize);
  emitter.off('task_migrated', handleTaskMigration); // ✅ 移除监听器
  emitter.off('task_offloaded', handleTaskOffload); // ✅ 清理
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
