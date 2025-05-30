<template>
  <div class="command-hub-container hologram-effect rounded-lg p-6">
    <h2 class="text-xl font-orbitron mb-4 text-sciFiBlue text-shadow">中央指挥核心</h2>
    <div class="flex flex-col items-center justify-center my-8">
      <div class="command-hub relative">
        <div class="absolute inset-0 node-pulse"></div>
        <div class="absolute inset-0 node-pulse"></div>
        <div class="absolute inset-0 node-pulse"></div>
        <div class="absolute inset-0 bg-sciFiBlue/20 rounded-full flex items-center justify-center">
          <div class="w-10 h-10 bg-sciFiBlue rounded-full" :class="{ 'animate-pulse': isActive }"></div>
        </div>
      </div>
      <div class="mt-6 text-sm text-sciFiSilver/80">
        <div class="flex justify-between w-full max-w-xs">
          <span>系统状态:</span>
          <span :class="{ 'text-sciFiGreen': systemStatus === '就绪', 'text-sciFiRed': systemStatus !== '就绪' }">
            {{ systemStatus }}
          </span>
        </div>
        <div class="flex justify-between w-full max-w-xs">
          <span>连接节点:</span>
          <span class="text-sciFiBlue font-medium">{{ connectedNodes }}/{{ totalNodes }}</span>
        </div>
        <div class="flex justify-between w-full max-w-xs">
          <span>任务队列:</span>
          <span class="text-sciFiPurple font-medium">{{ missionQueue.length }}</span>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-2 gap-4 mt-4">
      <SciFiButton 
        @click="activateMission" 
        :color="'red'" 
        icon="fa-rocket" 
        label="激活任务链" 
      />
      <SciFiButton 
        icon="fa-cog" 
        label="系统配置" 
      />
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import SciFiButton from '../ui/SciFiButton.vue';

export default {
  components: { SciFiButton },
  computed: {
    ...mapState('mission', ['isActive', 'systemStatus', 'connectedNodes', 'totalNodes', 'missionQueue'])
  },
  methods: {
    ...mapActions('mission', ['initiateMissionFlow']),
    activateMission() {
      this.initiateMissionFlow();
    }
  }
}
</script>