<template>
  <div class="hologram-effect rounded-lg p-6 relative overflow-hidden">
    <h2 class="text-xl font-orbitron mb-4 text-sciFiBlue text-shadow">战术沙盘</h2>
    
    <div class="relative w-full h-[300px] bg-sciFiDark/70 rounded-lg overflow-hidden" ref="mapContainer">
      <!-- 沙盘背景 -->
      <div class="absolute inset-0 bg-scifi-grid opacity-50"></div>
      
      <!-- 威胁区域 -->
      <div 
        v-for="(area, index) in threatAreas" 
        :key="index" 
        class="hazard-area"
        :style="{ width: `${area.size}px`, height: `${area.size}px`, left: `${area.x}%`, top: `${area.y}%` }"
      ></div>
      
      <!-- 缓冲区域 -->
      <div 
        v-for="(area, index) in bufferAreas" 
        :key="index" 
        class="buffer-area"
        :style="{ width: `${area.size}px`, height: `${area.size}px`, left: `${area.x}%`, top: `${area.y}%` }"
      ></div>
      
      <!-- 任务路径 -->
      <div 
        v-for="(path, index) in missionPaths" 
        :key="index" 
        class="mission-path"
        :style="{ 
          width: `${path.length}px`, 
          left: `${path.x}%`, 
          top: `${path.y}%`, 
          transform: `rotate(${path.angle}deg)` 
        }"
      ></div>
      
      <!-- 小车位置 -->
      <div 
        v-for="(vehicle, index) in vehicles" 
        :key="index" 
        class="absolute"
        :style="{ left: `${vehicle.x}%`, top: `${vehicle.y}%` }"
      >
        <div :class="['vehicle-icon', `vehicle-icon-${vehicle.type}`,{ 'animate-pulse': vehicle.active }]" ></div>
        <div class="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-center w-24">
          {{ vehicle.name }}
          <div class="text-[10px] text-sciFiSilver/70">电量: {{ vehicle.battery }}%</div>
        </div>
      </div>
      
      <!-- 任务目标 -->
      <div 
        v-for="(target, index) in missionTargets" 
        :key="index" 
        class="absolute"
        :style="{ left: `${target.x}%`, top: `${target.y}%` }"
      >
        <div class="w-6 h-6 bg-sciFiGold rounded-full border-2 border-sciFiGold/50 animate-pulse"></div>
      </div>
      
      <!-- 雷达扫描效果 -->
      <div class="radar-scan"></div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  computed: {
    ...mapState('mission', ['threatAreas', 'bufferAreas', 'missionPaths', 'vehicles', 'missionTargets'])
  },
  mounted() {
    this.animateMapElements();
  },
  methods: {
    animateMapElements() {
      // 使用GSAP创建沙盘动画效果
      // 例如：车辆移动、区域闪烁等
    }
  }
}
</script>