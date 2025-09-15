import { defineStore } from 'pinia';

export const useVehicleStore = defineStore('vehicleStore', {
  state: () => ({
    vehicles: {
      // 'car1': {
      //   id: '1',
      //   position: [x, y],
      //   time: '2025-06-27 15:40:00',
      //   cpu: 0,
      //   mem: 0,
      //   sd: 0,
      //   bandwidth: 0,
      //   battery: 0,
      //   temp: 0
      // }
    }
  }),
  actions: {
    updateVehicle(id, data) {
      // id 建议统一转为字符串，避免 key 1 和 '1' 混用
      const strId =  id.toString() ;
      const name = `car${strId}`; 
      if (!this.vehicles[name]) {
        this.vehicles[name] = { id: strId, ...data };
      } else {
        Object.assign(this.vehicles[name], data);
      }
    }
  }
});