<template>
  <div>
    <button @click="showModal = true" class="btn-sci-fi">任务分配</button>
    <TaskAssignModal v-if="showModal" @close="showModal = false" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TaskAssignModal from '../components/TaskAssignModal.vue'

const showModal = ref(false)
</script>