<template>
  <div>
    <CarVideoGallery />
    <!-- <GodViewMap /> -->
    
    <!-- <button @click="showModal = true" class="btn-sci-fi">任务分配</button> -->
    <!-- <TaskAssignModal v-if="showModal" @close="showModal = false" /> -->
  </div>
</template>

<script setup>
import { ref } from 'vue'
import GodViewMap from '../components/track/GodViewMap.vue';
import CarVideoGallery from '../components/RealTimeMaping/CarVideoGallery.vue';

</script>