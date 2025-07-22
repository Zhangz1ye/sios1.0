<template>
  <div id="app">
    <NavigationBar />
    <router-view />
  </div>
</template>

<script setup>
import NavigationBar from './components/NavigationBar.vue';

import { onMounted } from 'vue';
import { useVehicleStore } from './store/vehicleStorejs';
import { initWebSocket } from './store/info.js';
import Collaborate from './views/Collaborate.vue';


onMounted(() => {
  initWebSocket();
});

// //模拟获取小车坐标
// const store = useVehicleStore();
// let t = 0;
// setInterval(() => {
//   ['car01', 'car02'].forEach((id, i) => {
//     const x = 100 + i * 150 + 50 * Math.cos(t + i);
//     const y = 100 + i * 150 + 50 * Math.sin(t + i);

//     const objects = Math.random() < 0.1
//       ? [[x + Math.random() * 10, y + Math.random() * 10]]
//       : [];

//     store.updateVehicle(id, [x, y], objects);
//   });
//   t += 0.05;
//   console.log('update', t);
// }, 1000);

</script>

<style>
#app {
  height: 100vh;
  background-color: #ffffff;
  overflow: hidden;
}
html {
  font-size: 16px;
}
</style>
