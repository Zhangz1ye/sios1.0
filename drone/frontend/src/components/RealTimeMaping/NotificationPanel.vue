<!-- NotificationPanel.vue -->
<template>
  <div :class="['notification-panel', { expanded }]">
    <div class="header">
      <span>任务通知面板</span>
      <button class="expand-btn" @click="toggleExpand">
        <i :class="expanded ? 'icon-compress' : 'icon-expand'"></i>
      </button>
    </div>

    <ul class="notification-list">
      <li v-for="item in visibleMessages" :key="item.id"
          :class="{ active: item.status === 'active', fading: item.status === 'done' }">
        {{ item.text }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { emitter } from '../../store/info';

const maxVisible = 5;
const messages = ref([]);
const expanded = ref(false);

let messageId = 0;

function toggleExpand() {
  expanded.value = !expanded.value;
}

function addMessage(text, status = 'active') {
  const id = messageId++;
  const newMsg = { id, text, status };
  messages.value.push(newMsg);

  // 控制最大保留数量（从前面移除旧的）
  if (messages.value.length > maxVisible) {
    messages.value.shift();
  }

  // 标记为已完成（显示变淡但不删除）
  setTimeout(() => {
    const msg = messages.value.find(m => m.id === id);
    if (msg) msg.status = 'done';
  }, 3000);
}

// 外部事件绑定
emitter.on('device_alert', ({ deviceId, reason }) => {
  addMessage(`🚨 设备 ${deviceId} 故障：${reason}`);
});
emitter.on('task_migrated', ({ taskid, from, to }) => {
  addMessage(`🔄 任务 ${taskid} 从 ${from} 迁移到 ${to}`);
});
emitter.on('task_offloaded', ({ taskid, from, to  }) => { 
  addMessage(`⚠️ 任务 ${taskid} 从 ${from} 卸载到 ${to}`);
});

// 只展示最近的（限制 maxVisible 条）
const visibleMessages = computed(() => {
  return messages.value.slice(-maxVisible);
});
</script>

<style scoped>
.notification-panel {
  /* position: fixed; */
  /* right: 20px; */
  /* bottom: 20px; */
  width: 100%;
  height: 100%;
  background: rgba(0, 30, 43, 0.9);
  color: #00ffcc;
  border-radius: 12px;
  box-shadow: 0 0 12px rgba(0, 255, 204, 0.3);
  padding: 10px;
  font-family: monospace;
  transition: all 0.3s ease;
  z-index: 1000;
  max-height: 280px;
  overflow: hidden;
}

.notification-panel.expanded {
  width: 500px;
  height: 60vh;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  bottom: auto;
  right: auto;
  overflow-y: auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.expand-btn {
  background: none;
  border: none;
  color: #0ff;
  cursor: pointer;
  font-size: 18px;
}

.notification-list {
  list-style: none;
  padding: 0;
  margin: 10px 0 0 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.notification-list li {
  padding: 6px 10px;
  background: rgba(0, 255, 204, 0.1);
  border-left: 4px solid #0ff;
  border-radius: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: opacity 1s ease, background-color 1s ease;
}

.notification-list li.active {
  font-weight: bold;
  border-color: #ffa500;
  background-color: rgba(255, 165, 0, 0.15);
}

.notification-list li.fading {
  opacity: 0.5;
  font-style: italic;
}
</style>
