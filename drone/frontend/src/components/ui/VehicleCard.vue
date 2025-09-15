<template>
  <div :class="[
    vehicleClass,
    'rounded',
    'p-3',
    'border',
    'hover:border-sciFiBlue/80',
    'transition-all'
  ]">
    <div class="vehicle-icon" :class="`vehicle-icon-${vehicle.type} mb-2`"></div>
    <div class="text-center text-sm">
      <div class="font-medium">{{ vehicle.name }}</div>
      <div class="text-xs text-sciFiSilver/70">电量: {{ vehicle.battery }}%</div>
      <div class="text-xs text-sciFiSilver/70">状态: {{ vehicle.active ? '活跃' : '待命' }}</div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    vehicle: {
      type: Object,
      required: true
    }
  },
  computed: {
    vehicleClass() {
      const typeMap = {
        'recon': 'vehicle-recon',
        'attack': 'vehicle-attack',
        'support': 'vehicle-support',
        'command': 'vehicle-command'
      };
      return typeMap[this.vehicle.type] || 'border border-sciFiBlue/50';
    }
  }
}
</script>