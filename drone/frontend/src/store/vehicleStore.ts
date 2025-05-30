import { defineStore } from 'pinia'

export const useVehicleStore = defineStore('vehicle', {
  state: () => ({
    nodes: [
      { id: 'controller', name: '控制车', role: 'controller' },
      { id: 'task1', name: '任务车1', role: 'task' },
      { id: 'task2', name: '任务车2', role: 'task' },
    ],
    links: [
      { source: 'controller', target: 'task1' },
      { source: 'controller', target: 'task2' }
    ]
  }),
})
