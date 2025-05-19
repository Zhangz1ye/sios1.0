<template>
  <div id="app">
    <NavigationBar />
    <router-view />
  </div>
</template>

<script setup>
import NavigationBar from './components/NavigationBar.vue';
</script>

<style>
#app {
  height: 100vh;
  background-color: #0d0d0d;
  overflow: hidden;
}
</style>
