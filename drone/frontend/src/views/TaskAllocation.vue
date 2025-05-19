<template>
  <div class="real-time-map-view">
    <RealTimeMap />
  </div>
</template>

<script setup>
import RealTimeMap from '../components/TaskAssign/TaskAssignView.vue'
</script>

<style scoped>
.real-time-map-view {
  display: flex;
  height: 100%;
  flex-direction: column;
}
</style>
