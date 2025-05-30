<template>
  <div class="fleet-status-wrapper scanning-border-container">
    <div class="title">任务集群状态总览</div>
    <div class="fleet-status-container">
      <div class="status-ring" v-for="item in statusItems" :key="item.label">
        <canvas :ref="el => canvasRefs[item.label] = el" class="ring-canvas"></canvas>
        <div class="center-text">
          <div class="percent">{{ item.percent }}%</div>
          <div class="label">{{ item.label }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, watch, nextTick } from 'vue';

const props = defineProps({
  battery: Number,
  availableDrones: Number,
  totalDrones: Number,
  recognitionAccuracy: Number, // 目标识别准确率
  communicationSuccess: Number, // 通信成功率
  workRate: Number, // 单位时间作业量（百分比）
  taskCompletion: Number, // 任务完成率
});

const canvasRefs = reactive({});

const statusItems = reactive([
  {
    label: '电量',
    get percent() { return Math.round(props.battery); },
    color: '#00ffaa',
  },
  {
    label: '可用率',
    get percent() { return Math.round((props.availableDrones / props.totalDrones) * 100); },
    color: '#33ccff',
  },
  {
    label: '识别准确率',
    get percent() { return Math.round(props.recognitionAccuracy); },
    color: '#ffaa00',
  },
  {
    label: '通信成功率',
    get percent() { return Math.round(props.communicationSuccess); },
    color: '#ff6699',
  },
  {
    label: '作业量',
    get percent() { return Math.round(props.workRate); },
    color: '#66ff66',
  },
  {
    label: '完成率',
    get percent() { return Math.round(props.taskCompletion); },
    color: '#ffcc00',
  },
]);

function drawRing(canvas, percent, color) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = 100;
  canvas.width = canvas.height = size;
  const center = size / 2;
  const radius = center - 6;
  const start = -0.5 * Math.PI;
  const end = start + (2 * Math.PI * percent) / 100;

  ctx.clearRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(center, center, radius, 0, 2 * Math.PI);
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(center, center, radius, start, end);
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function updateAllRings() {
  statusItems.forEach(item => {
    const canvas = canvasRefs[item.label];
    drawRing(canvas, item.percent, item.color);
  });
}

onMounted(async () => {
  await nextTick();
  updateAllRings();
});

watch(props, updateAllRings);
</script>

<style scoped>
.scanning-border-container {
  position: relative;
  width: fit-content;
  padding: 10px;
}

.scanning-border-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 2px solid transparent;
  background: linear-gradient(90deg, #0ff 0%, transparent 25%, transparent 75%, #0ff 100%) 
              border-box;
  background-size: 200% 100%;
  animation: scanning 2s infinite linear;
  -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: destination-out;
  mask-composite: exclude;
  border-radius: 8px;
}

@keyframes scanning {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.fleet-status-wrapper {
  padding: 10px;
  text-align: center;
  color: #00ffaa;
}

.title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 16px;
  text-shadow: 0 0 6px #00ffaa;
}

.fleet-status-container {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
}

.status-ring {
  position: relative;
  width: 80px;
  height: 80px;
}

.ring-canvas {
  width: 80px;
  height: 80px;
  display: block;
}

.center-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #00ffaa;
  font-family: 'Share Tech Mono', monospace;
}

.center-text .percent {
  font-size: 18px;
  font-weight: bold;
  text-shadow: 0 0 5px #00ffaa;
}

.center-text .label {
  font-size: 12px;
  margin-top: 2px;
  opacity: 0.8;
}
</style>
