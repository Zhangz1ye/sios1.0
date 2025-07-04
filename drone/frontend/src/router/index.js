import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  { path: '/', name: 'Dashboard', component: () => import('../views/Dashboard.vue') },
  { path: '/task', name: 'TaskAllocation', component: () => import('../views/TaskAllocation.vue') },
  { path: '/mapping', name: 'Mapping', component: () => import('../views/Mapping.vue') },
  { path: '/object', name: 'ObjectDetecting', component: () => import('../views/ObjectDetecting.vue') },
  { path: '/swarm', name: 'SwarmControl', component: () => import('../views/SwarmControl.vue') },
  { path: '/setting', name: 'Setting', component: () => import('../views/Setting.vue') },
  // { path: '/test', name: 'Testing', component: () => import('../views/Test.vue') },
  { path: '/test', name: 'Testing', component: () => import('../components/video.vue') },
  {path: '/management', name: 'Management', component: () => import('../views/management.vue') },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
