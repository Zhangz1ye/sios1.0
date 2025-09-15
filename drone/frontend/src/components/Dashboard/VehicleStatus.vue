<template>
  <div class="hologram-effect rounded-lg p-6 relative overflow-hidden">
    <h2 class="text-xl font-orbitron mb-4 text-sciFiBlue text-shadow">小车状态</h2>
    
    <div class="grid grid-cols-2 gap-4">
      <VehicleCard 
        v-for="vehicle in vehicles" 
        :key="vehicle.id" 
        :vehicle="vehicle" 
      />
    </div>
    
    <SciFiButton 
      @click="showAllVehicles" 
      class="w-full mt-4" 
      icon="fa-car" 
      label="查看所有载具" 
    />
  </div>
</template>

<script>
import { mapState } from 'vuex';
import VehicleCard from '../../components/ui/VehicleCard.vue';
import SciFiButton from '../ui/SciFiButton.vue';

export default {
  components: { VehicleCard, SciFiButton },
  computed: {
    ...mapState('mission', ['vehicles'])
  },
  methods: {
    showAllVehicles() {
      // 触发查看所有载具事件
      this.$emit('show-all-vehicles');
    }
  }
}
</script>