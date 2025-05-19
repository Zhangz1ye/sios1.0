<template>
  <div class="real-time-map-container">
    <!-- Left Sidebar: Drone Swarm Info -->
    <div class="sidebar left-sidebar">
      <h3>Drone Swarm Information</h3>
      <div v-for="drone in droneSwarm" :key="drone.id" class="drone-info">
        <span>{{ drone.name }}</span>
        <span>{{ drone.status }}</span>
      </div>
    </div>

    <!-- Right Sidebar: Map Build Progress & Speed -->
    <div class="sidebar right-sidebar">
      <h3>Map Build Progress</h3>
      <div class="progress">
        <p>Speed: {{ buildSpeed }} km/h</p>
        <p>Progress: {{ buildProgress }}%</p>
      </div>
    </div>

    <!-- Map View -->
    <div class="map-area" @mousemove="handleMapHover">
      <div class="map-overlay">
        <!-- Map content here, for example using a third-party mapping library like Leaflet or OpenLayers -->
        <div class="map-placeholder">[ Real-Time Map ]</div>
      </div>
    </div>

    <!-- Tooltip on Hover -->
    <div v-if="hoveredTile" class="tooltip" :style="tooltipStyle">
      <p>Drone: {{ hoveredTile.drone }}</p>
      <p>Data Quality: {{ hoveredTile.dataQuality }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

// Left Sidebar Data
const droneSwarm = ref([
  { id: 1, name: 'Drone 1', status: 'Active' },
  { id: 2, name: 'Drone 2', status: 'Idle' },
  { id: 3, name: 'Drone 3', status: 'Active' },
  { id: 4, name: 'Drone 4', status: 'Charging' },
]);

// Right Sidebar Data
const buildSpeed = ref(45); // km/h
const buildProgress = ref(70); // %

const hoveredTile = ref(null); // Holds data of the hovered map tile

// Handle mouse hover over the map
const handleMapHover = (event) => {
  // Simulate tile data when hovering (In reality, this would be fetched dynamically)
  hoveredTile.value = {
    drone: 'Drone 1', // Example: dynamically change based on the tile
    dataQuality: 'High', // Example: dynamically change based on the tile
  };

  // Position the tooltip based on mouse position
  tooltipStyle.value = {
    top: `${event.clientY + 10}px`,
    left: `${event.clientX + 10}px`,
  };
};

// Tooltip Style binding
const tooltipStyle = ref({
  position: 'absolute',
  backgroundColor: '#000',
  color: '#fff',
  padding: '5px',
  borderRadius: '5px',
  display: 'none',
});
</script>

<style scoped>
.real-time-map-container {
  display: flex;
  justify-content: space-between;
  height: 100vh;
  position: relative;
}

.sidebar {
  position: absolute;
  top: 2%;
  padding: 1rem;
  background: rgba(10, 10, 30, 0.6);
  border-radius: 12px;
  color: #0ff;
  z-index: 10;
}

.left-sidebar {
  left: 2%;
  width: 18%;
}

.right-sidebar {
  right: 2%;
  width: 22%;
}

.map-area {
  width: 100%;
  height: 100%;
  background-color: #111;
  position: relative;
  z-index: 1;
}

.map-placeholder {
  color: #0ff;
  font-size: 2rem;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

.tooltip {
  background: rgba(0, 255, 255, 0.6);
  border-radius: 5px;
  padding: 5px;
  position: absolute;
  z-index: 100;
}

.drone-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.progress p {
  font-size: 1rem;
}
</style>
