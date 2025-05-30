// stores/vehicles.js
import { defineStore } from 'pinia';

export const useVehicleStore = defineStore('vehicles', {
  state: () => ({
    vehicles: {
      // id: { id, position: [lng, lat], history: [[lng, lat], ...], route: [[lng, lat], ...] }
    },
    selectedVehicleId: null,
  }),
  actions: {
    updateVehiclePosition(id, position) {
      if (!this.vehicles[id]) {
        this.vehicles[id] = { id, position, history: [], route: [] };
      }
      // 更新历史轨迹
      this.vehicles[id].history.push(position);
      this.vehicles[id].position = position;
    },
    updateVehicleRoute(id, route) {
      if (this.vehicles[id]) {
        this.vehicles[id].route = route;
      }
    },
    selectVehicle(id) {
      this.selectedVehicleId = id;
    }
  }
});
