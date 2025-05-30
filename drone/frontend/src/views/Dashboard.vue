<template>
  <div class="container mx-auto px-4 py-6 relative z-10">
    <!-- <AppHeader /> -->
    
    <main class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- 左侧控制面板 -->
      <div class="lg:col-span-1 space-y-6">
        <CommandHub />
        <MissionStatus />
        <VehicleStatus />
      </div>
      
      <!-- 右侧任务分配和战术沙盘 -->
      <div class="lg:col-span-2 space-y-6">
        <div class="text-center py-6">
          <SciFiButton 
            @click="initiateMissionFlow" 
            :size="'xl'" 
            :color="'red'" 
            icon="fa-random" 
            label="任务分配" 
            subLabel="中枢" 
          />
          <div class="mt-4 text-sciFiSilver/70 text-sm">点击启动量子数据流跃迁</div>
        </div>
        
        <TaskNetwork />
        <TacticalMap />
      </div>
    </main>
    
    <!-- <AppFooter /> -->
  </div>
</template>

<script>
// import AppHeader from '@/components/layout/AppHeader.vue';
// import AppFooter from '@/components/layout/AppFooter.vue';
import CommandHub from '../components/Dashboard/CommandHub.vue';
import MissionStatus from '../components/Dashboard/MissionStatus.vue';
import VehicleStatus from '../components/Dashboard/VehicleStatus.vue';
import TaskNetwork from '../components/Dashboard/TaskNetwork.vue';
import TacticalMap from '../components/Dashboard/TacticalMap.vue';
import SciFiButton from '../components/ui/SciFiButton.vue';
import { mapActions } from 'vuex';

export default {
  components: {


    CommandHub,
    MissionStatus,
    VehicleStatus,
      TaskNetwork,
      TacticalMap,
    SciFiButton
  },
  methods: {
    ...mapActions('mission', ['initiateMissionFlow'])
  }
}
</script>