<template>
  <div ref="container" class="w-full h-full"></div>
</template>

<script setup>
import { onMounted, ref, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { TrajectoryManager } from '../utils/TrajectoryManager'
import { loadPLYPointCloud } from '../utils/PointCloudLoader'
import { getWebSocketManager } from '../utils/WebSocketManager'

const container = ref()
let scene, camera, renderer, controls, trajectoryManager

onMounted(() => {
  initScene()
  animate()
  setupWebSocket()
})

onBeforeUnmount(() => {
  if (renderer) renderer.dispose()
})

function initScene() {
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(75, container.value.clientWidth / container.value.clientHeight, 0.1, 1000)
  camera.position.set(0, 2, 5)

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(container.value.clientWidth, container.value.clientHeight)
  container.value.appendChild(renderer.domElement)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true

  const light = new THREE.DirectionalLight(0xffffff, 1)
  light.position.set(5, 10, 7.5)
  scene.add(light)

  scene.add(new THREE.AxesHelper(5))

  trajectoryManager = new TrajectoryManager(scene)
}

function animate() {
  requestAnimationFrame(animate)
  controls.update()
  renderer.render(scene, camera)
}

function setupWebSocket() {
  const ws = getWebSocketManager('ws://localhost:8000/ws')

  ws.subscribe('trajectory', (data) => {
    const { robot_id, x, y, z } = data
    trajectoryManager.updateTrajectory(robot_id, new THREE.Vector3(x, y, z))
  })

  ws.subscribe('pointcloud', async (data) => {
    // 假设服务端发来的 data.url 是点云的 Blob URL 或静态地址
    const cloud = await loadPLYPointCloud(data.url)
    scene.add(cloud)
  })
}
</script>

<style scoped>
div {
  width: 100%;
  height: 100%;
}
</style>
