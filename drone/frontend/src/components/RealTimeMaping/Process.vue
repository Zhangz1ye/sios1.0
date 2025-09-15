<template>
  <div class="map-progress-container">
    <div class="title">SLAM 构建状态</div>

    <!-- 粒子进度条 Canvas -->
    <canvas ref="progressCanvas" class="progress-canvas" width="320" height="40" />

    <!-- 数值显示 -->
    <div class="info">
      <div>完成度: <span>{{ completionPercent.toFixed(1) }}%</span></div>
      <div>构建速率: <span>{{ currentRate.toFixed(1) }}</span> pts/s</div>
    </div>

    <!-- 速率历史图 -->
    <Line :data="chartData" :options="chartOptions" class="chart" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  Tooltip,
  Filler,
  CategoryScale,
} from 'chart.js';

ChartJS.register(LineElement, PointElement, LinearScale, TimeScale, Tooltip, Filler, CategoryScale);

const props = defineProps({
  completion: Number,
  buildRate: Number,
});

const currentRate = ref(props.buildRate);
const completionPercent = computed(() => Math.min(Math.max(props.completion * 100, 0), 100));

const chartData = ref({
  labels: [],
  datasets: [
    {
      label: '构建速率',
      data: [],
      fill: true,
      backgroundColor: 'rgba(0,255,204,0.08)',
      borderColor: '#00ffcc',
      tension: 0.25,
      pointRadius: 0,
    },
  ],
});

watch(
  () => props.buildRate,
  (newRate) => {
    const now = new Date().toLocaleTimeString();
    const newRates = [...chartData.value.datasets[0].data, newRate];
    const newLabels = [...chartData.value.labels, now];

    if (newRates.length > 40) {
      newRates.shift();
      newLabels.shift();
    }

    chartData.value = {
      labels: newLabels,
      datasets: [
        {
          ...chartData.value.datasets[0],
          data: newRates,
        },
      ],
    };

    currentRate.value = newRate;
  }
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: { display: false },
    y: {
      ticks: { color: '#00ffaa' },
      grid: { color: '#003333' },
    },
  },
  plugins: { legend: { display: false } },
};

const progressCanvas = ref(null);
const particles = [];
const particleCount = 100;
let animationFrame;

function initParticles() {
  particles.length = 0;
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * 320,
      y: Math.random() * 40,
      alpha: Math.random(),
      speed: 0.5 + Math.random(),
    });
  }
}

function renderParticles() {
  const canvas = progressCanvas.value;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const barWidth = (completionPercent.value / 100) * canvas.width;

  particles.forEach((p) => {
    if (p.x < barWidth) {
      ctx.fillStyle = `rgba(0,255,180,${p.alpha})`;
      ctx.fillRect(p.x, p.y, 2, 2);
    }
    p.x += p.speed;
    if (p.x > canvas.width) {
      p.x = 0;
      p.y = Math.random() * canvas.height;
      p.alpha = Math.random();
      p.speed = 0.5 + Math.random();
    }
  });

  animationFrame = requestAnimationFrame(renderParticles);
}

onMounted(() => {
  initParticles();
  renderParticles();
});
</script>

<style scoped>
.map-progress-container {
  width: 100%;
  max-width: 360px;
  /* background: #080e13; */
  border: 2px solid #00ffaa;
  border-radius: 10px;
  padding: 16px;
  font-family: 'Share Tech Mono', 'Consolas', monospace;
  color: #00ffcc;
  box-shadow: 0 0 14px #00ffcc66;
  display: flex;
  flex-direction: column;
}

.title {
  font-size: 18px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 14px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #00ffaa;
  text-shadow: 0 0 5px #00ffcc;
}

.progress-canvas {
  display: block;
  width: 100%;
  margin-bottom: 12px;
  background: radial-gradient(#001010 0%, #000000 100%);
  border: 1px solid #004444;
  box-shadow: inset 0 0 6px #00ffcc33;
  border-radius: 6px;
}

.info {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 10px;
}

.info span {
  color: #00ffaa;
  font-weight: 600;
}

.chart {
  height: 120px;
  max-width: 100%;
  overflow: hidden;
}
</style>
