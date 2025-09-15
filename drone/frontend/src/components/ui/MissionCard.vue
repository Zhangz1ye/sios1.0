<template>
  <div class="bg-sciFiDark/50 rounded p-3 border hover:border-sciFiBlue/60 transition-all">
    <div class="flex justify-between items-center mb-2">
      <span class="font-medium">{{ mission.name }}</span>
      <span class="px-2 py-1 rounded text-xs" :class="statusClass">{{ mission.status }}</span>
    </div>
    <ProgressBar :value="mission.progress" :max="100" />
    <div class="flex justify-between mt-1 text-xs text-sciFiSilver/70">
      <span>完成度: {{ mission.progress }}%</span>
      <span>优先级: {{ '★'.repeat(mission.priority) }}</span>
    </div>
  </div>
</template>

<script>
import ProgressBar from './ProgressBar.vue';

export default {
  props: {
    mission: {
      type: Object,
      required: true
    }
  },
  computed: {
    statusClass() {
      const statusMap = {
        '进行中': 'bg-sciFiGreen/20 text-sciFiGreen',
        '准备中': 'bg-sciFiPurple/20 text-sciFiPurple',
        '待命': 'bg-sciFiGold/20 text-sciFiGold',
        '已完成': 'bg-sciFiBlue/20 text-sciFiBlue',
        '失败': 'bg-sciFiRed/20 text-sciFiRed'
      };
      return statusMap[this.mission.status] || 'bg-sciFiSilver/20 text-sciFiSilver';
    }
  },
  components: { ProgressBar }
}
</script>