<template>
  <div class="Cluster-control-container">
    <!-- 左侧：集群状态卡片 -->
    <div class="sidebar left-sidebar">
      <h3>Cluster Status</h3>
      <div v-for="Cluster in clusters" :key="Cluster.id" class="Cluster-card">
        <h4>{{ Cluster.name }}</h4>
        <p>Status: {{ Cluster.status }}</p>
        <p>Progress: {{ Cluster.progress }}%</p>
        <p>Lowest Battery: {{ Cluster.minBattery }}%</p>
        <p>Last Task: {{ Cluster.lastTask }}</p>
      </div>
    </div>

    <!-- 中央：集群简图 -->
    <div class="map-area">
      <ClusterMapView />
      <!-- 可在此集成路径绘制、任务交接轨迹 -->
    </div>

    <!-- 右侧：控制面板 -->
    <div class="sidebar right-sidebar">
      <h3>Control Panel</h3>
      <button @click="openSupportModal">Dispatch Support</button>
      <button @click="generatePath">Generate Path</button>
      <button @click="handoverTask">Handover Task</button>
    </div>

    <!-- 弹窗：支援派遣 -->
    <div v-if="showSupportModal" class="modal">
      <div class="modal-content">
        <h3>Dispatch Support Cluster</h3>
        <select v-model="selectedSupportCluster">
          <option v-for="Cluster in supportClusters" :key="Cluster.id" :value="Cluster.id">
            {{ Cluster.name }}
          </option>
        </select>
        <button @click="confirmSupport">Confirm</button>
        <button @click="closeSupportModal">Cancel</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ClusterMapView from '../components/ClusterMapView.vue';

const clusters = ref([
  { id: 1, name: 'Cluster Alpha', status: 'Active', progress: 80, minBattery: 45, lastTask: 'Recon Zone A' },
  { id: 2, name: 'Cluster Beta', status: 'Idle', progress: 0, minBattery: 67, lastTask: 'N/A' },
  { id: 3, name: 'Cluster Gamma', status: 'In Transit', progress: 60, minBattery: 32, lastTask: 'Delivery B' },
]);

const supportClusters = ref([
  { id: 4, name: 'Cluster Delta' },
  { id: 5, name: 'Cluster Epsilon' },
]);

const showSupportModal = ref(false);
const selectedSupportCluster = ref(null);

const openSupportModal = () => {
  showSupportModal.value = true;
};

const closeSupportModal = () => {
  showSupportModal.value = false;
  selectedSupportCluster.value = null;
};

const confirmSupport = () => {
  console.log('Dispatching support Cluster:', selectedSupportCluster.value);
  closeSupportModal();
};

const generatePath = () => {
  console.log('Generating path...');
};

const handoverTask = () => {
  console.log('Handover task...');
};
</script>

<style scoped>
.Cluster-control-container {
  display: flex;
  height: 100vh;
  background: #0d0d0d;
  color: #0ff;
  position: relative;
}

.sidebar {
  background: rgba(10, 10, 30, 0.6);
  padding: 1rem;
  border-radius: 12px;
  z-index: 5;
}

.left-sidebar {
  width: 20%;
  position: absolute;
  left: 2%;
  top: 2%;
  height: 96%;
  overflow-y: auto;
}

.right-sidebar {
  width: 20%;
  position: absolute;
  right: 2%;
  top: 2%;
  height: 96%;
}

.map-area {
  width: 100%;
  height: 100%;
  background: #111;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.map-placeholder {
  font-size: 2rem;
  color: #0ff;
}

.Cluster-card {
  background: rgba(0, 255, 255, 0.05);
  border-left: 2px solid #0ff;
  padding: 0.5rem;
  margin-bottom: 1rem;
  border-radius: 8px;
}

.modal {
  position: fixed;
  top: 20%;
  left: 35%;
  width: 30%;
  background: #1a1a1a;
  border: 2px solid #0ff;
  padding: 1rem;
  z-index: 100;
  border-radius: 10px;
}

.modal-content {
  display: flex;
  flex-direction: column;
}

.modal-content button {
  margin-top: 1rem;
  background: #0ff;
  color: #000;
  padding: 0.5rem;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.modal-content button:hover {
  background: #0cc;
}
</style>
