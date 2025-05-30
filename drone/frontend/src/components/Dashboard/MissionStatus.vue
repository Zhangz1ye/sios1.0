<template>
  <div class="hologram-effect rounded-lg p-6 relative overflow-hidden">
    <h2 class="text-xl font-orbitron mb-4 text-sciFiBlue text-shadow">任务状态</h2>
    
    <div class="space-y-4">
      <MissionCard 
        v-for="mission in missionQueue" 
        :key="mission.id" 
        :mission="mission" 
      />
    </div>
    
    <SciFiButton 
      @click="showAllMissions" 
      class="w-full mt-4" 
      icon="fa-list" 
      label="查看所有任务" 
    />
  </div>
</template>

<script>
import { mapState } from 'vuex';
import MissionCard from '../ui/MissionCard.vue';
import SciFiButton from '../ui/SciFiButton.vue';

export default {
  components: { MissionCard, SciFiButton },
  computed: {
    ...mapState('mission', ['missionQueue'])
  },
  methods: {
    showAllMissions() {
      // 触发查看所有任务事件
      this.$emit('show-all-missions');
    }
  }
}
</script>