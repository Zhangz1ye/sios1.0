<template>
  <div class="sidebar right-panel">
    <h3>Drone List</h3>
    <div class="swarm-content">
      <ul class="drone-list">
        <li
          class="drone-card"
          v-for="drone in drones"
          :key="drone.DNo"
          :class="{ selected: selectedDrones.includes(drone.DNo) }"
          @click="toggleDroneSelection(drone.DNo)"
        >
          <img :src="defaultImage" alt="Drone Image" class="drone-image" />
          <div class="drone-info">
            <div class="drone-name">{{ drone.name }}</div>
            <div><strong>Battery:</strong> {{ drone.battery }}%</div>
            <div><strong>Status:</strong> {{ drone.status }}</div>
            <div><strong>Memory:</strong> {{ drone.memory }} MB</div>
          </div>
        </li>
      </ul>
    </div>

    <!-- 固定底部按钮 -->
    <div class="fixed-button-container">
      <button class="assign-swarm-btn" @click="identifySelectedDrones">识别</button>
      <button class="assign-swarm-btn" @click="reconnaissanceSelectedDrones">侦察</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { fetchDevices } from '../../services/swarm';
import { assignIdentifyTask, assignDetectionnTask } from '../../services/task';
import { useRouter } from 'vue-router';
import { useTaskStore } from '../../store/taskStore';
const router = useRouter();
const taskStore = useTaskStore();

const props = defineProps({
  selectedRegion: {
    type: Array,
    required: true
  }
});

const drones = ref([]);
const selectedDrones = ref([]);  // 保存 drone.id
const defaultImage = '/car1.png';

onMounted(async () => {
  try {
    const response = await fetchDevices();
    drones.value = response;
    console.log("获取无人机成功", drones.value);
  } catch (error) {
    console.error("获取无人机失败", error);
  }
});

// 多选无人机：根据 id 增删
const toggleDroneSelection = (droneId) => {
  console.log("切换无人机选择状态", droneId);
  const index = selectedDrones.value.indexOf(droneId);
  if (index === -1) {
    selectedDrones.value.push(droneId);
  } else {
    selectedDrones.value.splice(index, 1);
  }
};


// 分配识别任务
const identifySelectedDrones = async () => {
  if (props.selectedRegion.length === 0) {
    alert('请先选择区域！');
    return;
  }
  if (selectedDrones.value.length === 0) {
    alert('请选择至少一台无人机！');
    return;
  }
  try {
    let task = await assignIdentifyTask(selectedDrones.value, props.selectedRegion);
    alert(`成功分配识别任务给 ${selectedDrones.value.length} 台无人机`);
    taskStore.setTask(selectedDrones.value, props.selectedRegion, 'identify', task.task_id);
    router.push('/mapping');  // 修改为你目标页的路由路径
  } catch (err) {
    console.error(err);
    alert('分配识别任务失败！');

  }
};

// 分配侦察任务
const reconnaissanceSelectedDrones = async () => {
  if (props.selectedRegion.length === 0) {
    alert('请先选择区域！');
    return;
  }
  if (selectedDrones.value.length === 0) {
    alert('请选择至少一台无人机！');
    return;
  }
  try {
    let task = await assignDetectionnTask(selectedDrones.value, props.selectedRegion);
    alert(`成功分配侦察任务给 ${selectedDrones.value.length} 台无人机`);
    taskStore.setTask(selectedDrones.value, props.selectedRegion, 'recon', task.task_id);

    router.push('/mapping');  // 修改为你目标页的路由路径

  } catch (err) {
    console.error(err);
    alert('分配侦察任务失败！');
  }
};
</script>

<style scoped>
/* 省略未改动的样式，仅保留关键样式 */
.drone-card.selected {
  background: rgba(229, 6, 40, 0.95);
  border-color: #00ffff;
  box-shadow: 0 0 15px #00ffff;
}
</style>
<style scoped>
.fixed-button-container {
  display: flex;
  justify-content: space-between;
  padding: 1rem;
  background: rgba(10, 20, 30, 0.9);
  border-top: 1px solid #00ffe7;
}

.right-panel {
  position: absolute;
  right: 2%;
  top: 10%;
  width: 200px;
  background: rgba(10, 20, 30, 0.8);
  border: 2px solid #00ffe7;
  box-shadow: 0 0 15px #00ffe7;
  padding: 1rem;
  color: #0ff;
  border-radius: 12px;
  z-index: 20;
  font-family: 'Orbitron', sans-serif;
  overflow-y: auto;
  max-height: 80vh;
  scrollbar-width: none;
}

h3 {
  text-align: center;
  color: #00ffe7;
  margin-bottom: 1rem;
}


.status {
  font-size: 0.9rem;
  color: #0ff;
}
.drone-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}


.drone-image {
  width: 80px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
  margin-right: 1rem;
  border: 1px solid #00ffe7;
}

.drone-info {
  display: flex;
  flex-direction: column;
  font-size: 0.85rem;
  color: #0ff;
}

.drone-name {
  font-weight: bold;
  font-size: 1rem;
  margin-bottom: 0.3rem;
  color: #00ffcc;
}

.drone-card {
  display: flex;
  align-items: center;
  background: rgba(0, 40, 50, 0.95);
  border: 2px solid #00ffcc;
  border-radius: 10px;
  padding: 0.5rem;
  box-shadow: 0 0 12px #00ccff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.drone-card:hover {
  transform: scale(1.02);
  box-shadow: 0 0 16px #00faff;
}

.drone-card.selected {
  background: rgba(229, 6, 40, 0.95);
  border-color: #00ffff;
  box-shadow: 0 0 15px #00ffff;
}

.assign-btn {
  background-color: transparent;
  color: #232827;
  border: 1px solid #00ffe7;
  padding: 0.3rem 0.6rem;
  border-radius: 5px;
  cursor: pointer;
  width: 100%;
}

.assign-btn:hover {
  background-color: #00ffe7;
  color: black;
}

.assign-swarm-btn {
  margin-top: 0.5rem;
  background-color: transparent;
  color: #00ffe7;
  border: 2px solid #00ffe7;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  cursor: pointer;
  width: 48%;
  font-weight: bold;
  box-shadow: 0 0 6px #00ffe7;
  transition: all 0.2s ease-in-out;
}

.assign-swarm-btn:hover {
  background-color: #00ffe7;
  color: black;
}

.button-container {
  display: flex;
  justify-content: space-between; /* 使按钮之间有间距 */
}

/* 新增固定按钮样式 */
.fixed-buttons {
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  right: 1rem;
  background: rgba(10, 20, 30, 0.8);
  padding-top: 0.5rem;
}
</style>