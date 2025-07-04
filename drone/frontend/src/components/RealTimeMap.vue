<template>
  <div class="real-time-map-container">
    <!-- Header -->
    <div class="header-container">
      <div class="header-title">
        <h1 class="glow-title">无人集群实时任务执行</h1>
      </div>
      <button class="toggle-video-btn" @click="toggleVideoPlayer">
        {{ showVideoPlayer ? '隐藏视频' : '显示视频' }}
      </button>
    </div>

    <!-- 视频播放组件 -->
    <div class="video-player-container" :class="{ expanded: showVideoPlayer }">
      <div class="video-placeholder">
        <CarVideoGallery />
      </div>
    </div>

    <!-- 主内容区域 -->
    <div class="main-content">
      <!-- 左侧栏 -->
      <div class="left-sidebars-container">
        <div class="sidebar left-top-sidebar">
          <DroneInfoCard name="侦察机 A1" :battery="78" bandwidth="5Mbps" imageSrc="/detect_car.png" status="normal" />
        </div>
        <div class="sidebar left-bottom-sidebar">
          <FleetStatusCircle :battery="75" :availableDrones="8" :totalDrones="10" :recognitionAccuracy="92"
            :communicationSuccess="87" :workRate="65" :taskCompletion="58" />
        </div>
      </div>

      <!-- 地图区域 -->
      <div class="map-area">
        <GodViewMap />
      </div>

      <!-- 右侧栏 -->
      <div class="right-sidebars-container">

        <div class="sidebar right-top-sidebar slam-dashboard">
          <Process :completion="completion" :buildRate="buildRate" />
        </div> <!-- 右下角新边栏 -->

        <div class="sidebar right-bottom-sidebar">
          <!-- 这里插入你要添加的新组件，比如： -->
          <!-- <TaskAssignModal /> -->
          <NotificationPanel />
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect, onMounted } from 'vue';
import Process from './RealTimeMaping/Process.vue';
import DroneInfoCard from './RealTimeMaping/DroneInfoCard.vue';
import FleetStatusCircle from './RealTimeMaping/FleetStatus.vue';
import GodViewMap from './track/GodViewMap.vue';
import CarVideoGallery from './RealTimeMaping/CarVideoGallery.vue';
import TaskAssignModal from './TaskAssignModal.vue'
import NotificationPanel from './RealTimeMaping/NotificationPanel.vue';
import { useTaskStore } from '../store/taskStore';

const taskStore = useTaskStore();
const drones = taskStore.assignedDrones;
const region = taskStore.assignedRegion;
const type = taskStore.taskType;

console.log('任务类型：', type);
console.log('无人机列表：', drones);
console.log('目标区域：', region);


const completion = ref(0.42);
const buildRate = ref(312);

// 视频控制
const showVideoPlayer = ref(false);
const toggleVideoPlayer = () => {
  showVideoPlayer.value = !showVideoPlayer.value;
};

// 定时更新
setInterval(() => {
  completion.value = Math.min(1, completion.value + Math.random() * 0.01);
  buildRate.value = 300 + Math.random() * 10;
}, 1000);

// 侧边栏数据
const droneSwarm = ref([
  { id: 1, name: 'Drone 1', status: 'Active' },
  { id: 2, name: 'Drone 2', status: 'Idle' },
  { id: 3, name: 'Drone 3', status: 'Active' },
  { id: 4, name: 'Drone 4', status: 'Charging' },
]);

const activeDronesCount = computed(() =>
  droneSwarm.value.filter(d => d.status === 'Active').length
);
const idleDronesCount = computed(() =>
  droneSwarm.value.filter(d => d.status === 'Idle').length
);
const chargingDronesCount = computed(() =>
  droneSwarm.value.filter(d => d.status === 'Charging').length
);

// 视频高度偏移控制变量
const videoOffset = computed(() => (showVideoPlayer.value ? '16vh' : '0px'));
onMounted(() => {
  watchEffect(() => {
    document.documentElement.style.setProperty('--video-offset', videoOffset.value);
  });
});
</script>

<style scoped>
.bottom-right-sidebar {
  position: absolute;
  right: 2%;
  bottom: calc(2% + var(--video-offset, 0px));
  width: 22%;
  height: 20vh;
  padding: 1rem;
  background-color: rgba(0, 20, 30, 0.6);
  border: 1px solid #00ffff88;
  border-radius: 12px;
  box-shadow: 0 0 12px #00ffff44;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.3s ease-in-out;
  max-width: 360px;
}

/* 左侧边栏 */
.left-sidebars-container {
  position: absolute;
  left: 2%;
  top: calc(15% + var(--video-offset, 0px));
  height: 65%;
  width: 18%;
  display: flex;
  flex-direction: column;
  z-index: 10;
  transition: top 0.5s ease-in-out;
}

/* 左侧边栏 */
.right-sidebars-container {
  position: absolute;
  right: 2%;
  top: calc(15% + var(--video-offset, 0px));
  height: 65%;
  width: 18%;
  display: flex;
  flex-direction: column;
  z-index: 10;
  transition: top 0.5s ease-in-out;
}

.real-time-map-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  position: relative;
  z-index: 1;
  overflow: hidden;
}

/* 背景地图全屏 */
.map-area {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: #111;
  border: #0ff 2px solid;
  z-index: 0;
}

/* 视频播放器 */
.video-player-container {
  width: 100%;
  height: 0;
  /* background-color: rgba(10, 10, 30, 0.8); */
  z-index: 15;
  display: flex;
  align-items: center;
  overflow: hidden;
  transition: all 0.5s ease-in-out;
  margin: 10px 0;
}

.video-player-container.expanded {
  height: 15vh;
  padding: 10px;
  overflow: hidden;
  /* 防止滚动 */
}

/* 视频排列容器，横向滚动、一行不换行 */
.video-placeholder {
  display: flex;
  justify-content: space-between;
  /* 均匀分布 */
  align-items: center;
  height: 100%;
  gap: 10px;
}

.header-container {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 20;
  padding-top: 2%;
}

.header-title {
  text-align: center;
  color: #0ff;
}

.glow-title {
  font-size: 2.8 rem;
  background: linear-gradient(45deg, #00ffff, #00ccff);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: 0 0 12px rgba(0, 255, 255, 0.6);
  letter-spacing: 2px;
  margin-top: 0;
  margin-bottom: 0;

}

.toggle-video-btn {
  position: absolute;
  right: 2%;
  top: 2%;
  background-color: rgba(0, 255, 255, 0.2);
  border: 1px solid #0ff;
  color: #0ff;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  z-index: 25;
}

.toggle-video-btn:hover {
  background-color: rgba(0, 255, 255, 0.4);
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.6);
}

/* 左侧边栏 */
.left-sidebars-container {
  position: absolute;
  left: 2%;
  top: calc(15% + var(--video-offset, 0px));
  height: 65%;
  width: 18%;
  display: flex;
  flex-direction: column;
  z-index: 10;
  transition: top 0.5s ease-in-out;
}

.sidebar {
  padding: 1rem;
  border-radius: 12px;
  color: #0ff;
}

.left-top-sidebar {
  height: 35%;
  margin-bottom: 5%;
}

.left-bottom-sidebar {
  height: 60%;
  margin-bottom: 10%;
}

/* 右侧边栏 */
.right-top-sidebar {
  height: 70%;
  /* margin-bottom: 5%; */
}

.right-bottom-sidebar {
  height: 40%;
  margin-bottom: 10%;
}

.right-sidebar {
  position: absolute;
  right: 2%;
  top: calc(15% + var(--video-offset, 0px));
  width: 22%;
  height: 55vh;
  z-index: 10;
  transition: top 0.5s ease-in-out;
}

.slam-dashboard {
  padding: 24px;
  display: flex;
  justify-content: center;
}

/* 粒子背景动画 */
.real-time-map-container::before {
  content: "";
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='4' fill='%230ff' opacity='0.3'/%3E%3C/svg%3E");
  background-repeat: repeat;
  z-index: -1;
  animation: particle-float 3s linear infinite;
}

@keyframes particle-float {
  0% {
    transform: translate(0, 0);
  }

  50% {
    transform: translate(16px, 24px);
  }

  100% {
    transform: translate(0, 48px);
  }
}
</style>
