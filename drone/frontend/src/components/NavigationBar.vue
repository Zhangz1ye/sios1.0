<template>
  <div
    class="nav-wrapper"
    @mouseenter="isExpanded = true"
    @mouseleave="isExpanded = false"
  >
    <nav class="nav" :class="{ expanded: isExpanded }">
      <div class="nav-header" v-if="isExpanded">
        <h2>Drone Swarm Center</h2>
      </div>

      <ul v-if="isExpanded">
        <li v-for="item in navItems" :key="item.name">
          <router-link :to="item.path">
            <img :src="item.icon" class="icon" />
            {{ item.label }}
          </router-link>
        </li>
      </ul>

      <!-- 折叠图标，仅在折叠状态显示 -->
      <div v-else class="collapsed-icon">
        <img src="/src/assets/icons/menu.png" class="icon-large" />
      </div>
    </nav>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const isExpanded = ref(false);

const navItems = [
  { path: '/', label: 'Dashboard', icon: '/src/assets/icons/dashboard.png' },
  { path: '/task', label: 'Task Allocation', icon: '/src/assets/icons/task.png' },
  { path: '/mapping', label: 'Mapping', icon: '/src/assets/icons/map.png' },
  { path: '/object', label: 'Object Detecting', icon: '/src/assets/icons/object.png' },
  { path: '/swarm', label: 'Swarm Control', icon: '/src/assets/icons/swarm.png' },
  { path: '/setting', label: 'Setting', icon: '/src/assets/icons/setting.png' },
  {  path: '/test', label: 'Test',icon:'/test-tube.svg'},
  { path: '/management', label: 'Management', icon: '/src/assets/icons/management.png' },
  { path: '/collaborate', label: 'Collaborate', icon: '/src/assets/icons/dashboard.png' }
];
</script>

<style scoped>
.nav-wrapper {
  position: fixed;
  top: 3%;
  left: 2%;
  z-index: 20;
}

.nav {
  background: rgba(10, 10, 30, 0.7);
  border-radius: 12px;
  padding: 1rem;
  color: #0ff;
  transition: width 0.3s ease, padding 0.3s ease;
  overflow: hidden;
  width: 60px;
}

.nav.expanded {
  width: 200px;
  padding: 1rem;
}

.nav-header {
  text-align: center;
  margin-bottom: 1rem;
  font-size: 1rem;
}

ul {
  list-style: none;
  padding: 0;
}

li {
  margin-bottom: 1rem;
}

.router-link-active {
  color: #0ff;
  font-weight: bold;
}

.icon {
  width: 18px;
  height: 18px;
  margin-right: 8px;
  vertical-align: middle;
}

.collapsed-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

.icon-large {
  width: 28px;
  height: 28px;
}
</style>
