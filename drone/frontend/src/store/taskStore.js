import { defineStore } from 'pinia';

export const useTaskStore = defineStore('taskStore', {
  state: () => ({
    assignedDrones: [],  // 保存选中的无人机 ID 或完整对象
    assignedRegion: [],  // 保存选中的区域
    taskType: null,       // 可选：识别 / 侦察
    taskId: null,       // 任务 ID
    task_progress: 0, // 任务进度
  }),

  actions: {
    /**
     * 设置当前任务信息
     * @param {Array} drones - 选中的无人机
     * @param {Array} region - 选中的区域
     * @param {String} type - 任务类型（例如 'identify' 或 'recon'）
     * @param {String} taskId - 任务 ID
     * @param {Number} task_progress - 任务进度
     */
    setTask(drones, region, type = null, taskId = null, task_progress = 0) {
      this.assignedDrones = drones;
      this.assignedRegion = region;
      this.taskType = type;
      this.taskId = taskId;
      this.task_progress = task_progress;
    },
    setTaskId(taskId) {
      this.taskId = taskId;
    },
    setTaskProgress(task_progress) {
      this.task_progress = task_progress;
    },

    /**
     * 清空当前任务信息
     */
    clearTask() {
      this.assignedDrones = [];
      this.assignedRegion = [];
      this.taskType = null;
    }
  }
});
