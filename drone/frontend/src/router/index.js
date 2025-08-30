import { renderIf } from 'element-plus/es/utils/index.mjs';
import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  { path: '/', name: 'Dashboard', component: () => import('../views/Dashboard.vue') },
  // { path: '/task', name: 'TaskAllocation', component: () => import('../views/TaskAllocation.vue') },
  { path: '/task', name: 'Task', component: () => import('../views/TaskInfo.vue') },
  { path: '/mapping', name: 'Mapping', component: () => import('../views/Mapping.vue') },
  { path: '/object', name: 'ObjectDetecting', component: () => import('../views/ObjectDetecting.vue') },
  { path: '/swarm', name: 'SwarmControl', component: () => import('../views/SwarmControl.vue') },
  { path: '/setting', name: 'Setting', component: () => import('../views/Setting.vue') },
  // { path: '/test', name: 'Testing', component: () => import('../views/Test.vue') },
  { path: '/test', name: 'Testing', component: () => import('../components/video.vue') },
  { path: '/management', name: 'Management', component: () => import('../views/management.vue') },
  { path: '/devicemanagement', name: 'DeviceManagement', component: () => import('../views/DeviceManagement.vue') },
  { path: '/devicecluster', name: 'DeviceCluster', component: () => import('../views/DeviceCluster.vue') },
  
  {
    path: '/collaborate',
    name: 'Collaborate',
    component: () => import('../views/Collaborate.vue'),
    redirect: '/trace',
    children: [
      {
        path: '/trace',
        name: 'CollaborateTrace',
        component: () => import('../views/Colla_trace.vue')
      },
      {
        path: '/slam',
        name: 'CollaborateSlam',
        component: () => import('../views/Colla_slam.vue')
      },
      {
        path: '/identify',
        name: 'CollaborateIdentify',
        component: () => import('../views/Colla_identify.vue')
      },
      {
        path: '/explore',
        name: 'CollaborateExplore',
        component: () => import('../views/Colla_explore.vue')
      },
    ]
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
