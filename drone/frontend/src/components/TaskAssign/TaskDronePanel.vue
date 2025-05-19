<template>
  <div class="sidebar right-panel">
    <h3>Drone Swarm Pool</h3>
    <div class="swarm-content">
      <ul class="swarm-list">
        <li class="swarm-card" v-for="swarm in sortedSwarms" :key="swarm.id">
          <input type="checkbox" v-model="selectedSwarms" :value="swarm">
          <div class="swarm-header">
            {{ swarm.name }} <span class="status">({{ swarm.status }})</span>
          </div>

          <ul class="drone-list">
            <li class="drone-card" v-for="drone in swarm.drones" :key="drone.id">
              <div class="drone-header">{{ drone.name }}</div>
              <div class="drone-info">
                <div><strong>Battery:</strong> {{ drone.battery }}%</div>
                <div><strong>Status:</strong> {{ drone.status }}</div>
              </div>
            </li>
          </ul>
        </li>
      </ul>
    </div>

    <!-- 固定在底部的按钮 -->
    <div class="fixed-button-container">
      <button class="assign-swarm-btn" @click="identifySelectedSwarms">
        识别
      </button>
      <button class="assign-swarm-btn" @click="reconnaissanceSelectedSwarms">
        侦察
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { fetchClusters } from '../../services/swarm';
import { assignIdentifyTask, assignDetectionnTask } from '../../services/task';

const props = defineProps({
  selectedRegion: {
    type: Array,
    required: true
  }
});

const swarms = ref([]);
const selectedSwarms = ref([]);

onMounted(async () => {
  async function loadSwarms() {
    try {
      const response = await fetchClusters();
      swarms.value = response;
    } catch (error) {
      console.error(error);
    }
  }
  await loadSwarms();
});

const sortedSwarms = computed(() =>
  [...swarms.value].sort((a, b) => {
    const priority = { 'Idle': 1, 'Charging': 2, 'In Mission': 3 };
    return priority[a.status] - priority[b.status];
  })
);

// 分配多个集群进行识别任务
const identifySelectedSwarms = async () => {
  if (props.selectedRegion.length === 0) {
    alert('请先选择区域！');
    return;
  }
  if (selectedSwarms.value.length === 0) {
    alert('请选择至少一个集群！');
    return;
  }
  try {
    for (const swarm of selectedSwarms.value) {
      await assignIdentifyTask(swarm.id, props.selectedRegion);
    }
    alert(`成功将 ${selectedSwarms.value.map(swarm => swarm.name).join(', ')} 部署进行识别任务！`);
  } catch (err) {
    console.error(err);
    alert('分配识别任务失败！');
  }
};

// 分配多个集群进行侦察任务
const reconnaissanceSelectedSwarms = async () => {
  if (props.selectedRegion.length === 0) {
    alert('请先选择区域！');
    return;
  }
  if (selectedSwarms.value.length === 0) {
    alert('请选择至少一个集群！');
    return;
  }
  try {
    for (const swarm of selectedSwarms.value) {
      await assignDetectionnTask(swarm.id, props.selectedRegion);

    }
    alert(`成功将 ${selectedSwarms.value.map(swarm => swarm.name).join(', ')} 分配至所选区域进行侦察任务！`);
  } catch (err) {
    console.error(err);
    alert('分配侦察任务失败！');
  }
};
</script>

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
}

h3 {
  text-align: center;
  color: #00ffe7;
  margin-bottom: 1rem;
}

.swarm-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.swarm-card {
  background: rgba(0, 40, 50, 0.95);
  border: 2px solid #00ffcc;
  border-radius: 10px;
  padding: 0.75rem;
  margin-bottom: 1rem;
  box-shadow: 0 0 12px #00ccff;
}

.swarm-header {
  font-weight: bold;
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  color: #00ffcc;
}

.status {
  font-size: 0.9rem;
  color: #0ff;
}

.drone-list {
  list-style: none;
  padding-left: 0.5rem;
}

.drone-card {
  background: rgba(0, 20, 30, 0.9);
  border: 1px solid #00ffcc;
  border-radius: 6px;
  padding: 0.5rem;
  margin-bottom: 0.5rem;
  box-shadow: 0 0 6px #00ccff;
  transition: transform 0.2s ease;
}

.drone-card:hover {
  transform: scale(1.02);
}

.drone-header {
  font-weight: bold;
  font-size: 1rem;
  margin-bottom: 0.25rem;
  color: #00ffcc;
}

.drone-info {
  font-size: 0.85rem;
  margin-bottom: 0.4rem;
}

.assign-btn {
  background-color: transparent;
  color: #00ffe7;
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