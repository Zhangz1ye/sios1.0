<template>
  <div class="task-assign-view">
    <!-- 左侧：地图区域选择 -->
    <div class="left-panel">
      <TaskRegionSelector @region-selected="handleRegionSelected" @regions-changed="handleRegionsChanged" />
    </div>

    <!-- 右侧：无人机资源池与任务指派 -->
    <div class="right-panel">
      <TaskDronePanel :selectedRegion="selectedRegions" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import TaskRegionSelector from './TaskRegionSelector.vue';
import TaskDronePanel from './TaskDronePanel.vue';

const selectedRegions = ref([]);

function handleRegionSelected(regionGeoJSON) {
  selectedRegions.value.push(regionGeoJSON);
}

function handleRegionsChanged(regions) {
  selectedRegions.value = regions;
}
</script>

<style scoped>
.task-assign-view {
  display: flex;
  height: 100vh;
  width: 100%;
  background-color: #0a0a1e;
}

.left-panel {
  width: 70%;
}

/* .right-panel {
  width: 30%;
  background: rgba(5, 10, 20, 0.6);
  padding: 1rem;
  border: 2px solid #00ffe0;
  color: #00ffe0;
  z-index: 10;
} */
</style>