<template>
  <div class="bg-scifi-grid min-h-screen font-orbitron text-white">
    <!-- 页面内容写在这里 -->
    <h1 class="text-3xl text-shadow-lg text-center mt-10">任务分配中枢</h1>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import Chart from 'chart.js/auto'
import gsap from 'gsap'
import * as THREE from 'three'

onMounted(() => {
  // 示例：初始化图表、GSAP动画或Three.js
  console.log('任务分配中枢组件已加载')
})
</script>

<style scoped>
@import url('https://cdn.jsdelivr.net/npm/font-awesome@4.7.0/css/font-awesome.min.css');
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700&family=Rajdhani:wght@300;400;500;600;700&display=swap');

@layer utilities {
  .content-auto {
    content-visibility: auto;
  }
  .text-shadow {
    text-shadow: 0 0 8px rgba(14, 165, 233, 0.8);
  }
  .text-shadow-lg {
    text-shadow: 0 0 12px rgba(14, 165, 233, 0.9);
  }
  .bg-scifi-grid {
    background-image: 
      linear-gradient(rgba(14, 165, 233, 0.1) 1px, transparent 1px),
      linear-gradient(90deg, rgba(14, 165, 233, 0.1) 1px, transparent 1px);
    background-size: 20px 20px;
  }
  .border-glow {
    box-shadow: 0 0 10px currentColor;
  }
  .scifi-button {
    position: relative;
    overflow: hidden;
    transition: all 0.3s ease;
  }
  .scifi-button::before {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    z-index: -1;
    background: linear-gradient(
      120deg,
      rgba(14, 165, 233, 0.3),
      rgba(139, 92, 246, 0.3),
      rgba(14, 165, 233, 0.3)
    );
    background-size: 300% 100%;
    animation: gradientMove 3s ease infinite;
  }
  .scifi-button:active {
    transform: translateY(2px);
  }
  @keyframes gradientMove {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
}
</style>

<!-- Tailwind 配置建议写入 tailwind.config.js 中 -->
