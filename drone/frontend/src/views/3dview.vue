<template>
  <div class="real-time-map-view">
    <View />
  </div>
</template>

<script setup>
import View from '../components/3dmap/SceneViewer.vue'
</script>

<style scoped>
.real-time-map-view {
  display: flex;
  height: 100%;
  flex-direction: column;
}
</style>
