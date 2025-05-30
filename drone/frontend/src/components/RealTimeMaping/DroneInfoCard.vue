<template>
  <div class="drone-card corner-border-container">
    <div class="drone-title">{{ name }}</div>

    <div class="drone-image-container">
      <img :src="imageSrc" alt="Drone" class="drone-image" />
      <div class="status-light" :class="statusColor"></div>
    </div>

    <!-- 状态信息移出图像层 -->
    <div class="status-badge">
      <div>🔋 {{ battery }}%</div>
      <div>📶 {{ bandwidth }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  name: String,
  battery: [String, Number],
  bandwidth: String,
  imageSrc: String,
  status: {
    type: String,
    default: 'normal', // 'normal' | 'error' | 'low_battery'
  },
});

const statusColor = computed(() => {
  switch (props.status) {
    case 'error':
      return 'red';
    case 'low_battery':
      return 'yellow';
    default:
      return 'green';
  }
});
</script>

<style scoped>
.corner-border-container {
  position: relative;
  width: fit-content;
  padding: 20px;
}

.corner-border-container::before,
.corner-border-container::after {
  content: '';
  position: absolute;
  width: 50px;
  height: 50px;
  border-color: #0ff;
  border-style: solid;
}

.corner-border-container::before {
  top: 0;
  left: 0;
  border-width: 2px 0 0 2px;
}

.corner-border-container::after {
  bottom: 0;
  right: 0;
  border-width: 0 2px 2px 0;
}

.drone-card {
  width: 100%;
  /* background: linear-gradient(145deg, #0a1015, #111820); */
  border: 2px solid #00ffaa88;
  border-radius: 12px;
  box-shadow: 0 0 12px #00ffcc33;
  padding: 12px;
  font-family: 'Share Tech Mono', monospace;
  color: #00ffaa;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.drone-title {
  font-size: 16px;
  text-align: center;
  margin-bottom: 10px;
  font-weight: bold;
  text-shadow: 0 0 4px #00ffcc;
}

.drone-image-container {
  position: relative;
  width: 100%;
  height: 120px;
  overflow: hidden;
  border-radius: 8px;
  /* background: #001010; */
  box-shadow: inset 0 0 6px #00ffaa33;
}

.drone-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: brightness(1.1) drop-shadow(0 0 4px #00ffaa55);
}

.status-light {
  position: absolute;
  top: 6px;
  left: 6px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: 0 0 6px currentColor;
}

.status-light.green {
  background-color: #00ff66;
  color: #00ff66;
}

.status-light.yellow {
  background-color: #ffee00;
  color: #ffee00;
}

.status-light.red {
  background-color: #ff0033;
  color: #ff0033;
}

.status-badge {
  margin-top: 0px;
  /* background: rgba(0, 255, 204, 0.08); */
  border: 0px solid #00ffaa66;
  border-radius: 6px;
  font-size: 12px;
  padding: 6px 8px;
  color: #00ffaa;
  display: flex;
  justify-content: space-between;
  backdrop-filter: blur(3px);
  flex-direction: column;
}
</style>
