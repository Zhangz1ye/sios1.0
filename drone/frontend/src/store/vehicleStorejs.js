import { defineStore } from 'pinia';

export const useVehicleStore = defineStore('vehicleStore', {
  state: () => ({
    vehicles: {
      // car01: {
      //   id: 'car01',
      //   position: [x, y],
      //   objects: [[ox, oy], ...]
      // }
    }
  }),
  actions: {
    updateVehicle(id, position, objects = []) {
      if (!this.vehicles[id]) {
        this.vehicles[id] = { id, position, objects };
      } else {
        this.vehicles[id].position = position;
        this.vehicles[id].objects = objects;
      }
    }
  }
});