<template>
    <div class="container">
        <!-- 顶部导航 -->
        <div class="head">
            <div class="left-zone">
            </div>
            <div class="center-zone">
                <div class="title">无人集群协同管理系统</div>
            </div>
            <div class="right-zone">
                <div class="time">{{ currentTime }}</div>
            </div>
        </div>
        <div class="buttonzone">
            <div class="left-zone">
                <router-link to="/task"><button class="niceButton5"><span>任务分配</span></button></router-link>
                <router-link to="/mapping"><button class="niceButton5"><span>地图构建</span></button></router-link>
                <router-link to="/management"><button class="niceButton5"><span>资源监测</span></button></router-link>
            </div>
            <div class="center-zone">
            </div>
            <div class="right-zone">
                <router-link to="/swarm"><button class="niceButton5"><span>集群控制</span></button></router-link>
                <router-link to="/object"><button class="niceButton5"><span>目标监测</span></button></router-link>
                <router-link to="/setting"><button class="niceButton5"><span>系统设置</span></button></router-link>
            </div>
        </div>

        <div class="main">
            <!-- 任务列表（可隐藏） -->
            <aside class="task-list" :class="{ 'task-list-collapsed': !showTasks }">
                <div class="task-header">
                    <h3>任务列表（正在执行）</h3>
                    <button class="toggle-btn" @click="showTasks = !showTasks">
                        {{ showTasks ? '隐藏' : '显示' }}
                    </button>
                </div>

                <div class="task-list-content" v-if="showTasks">
                    <div v-for="task in runningTasks" :key="task.id" class="task-card">
                        <div class="task-name">{{ task.name }}</div>
                        <div class="progress-bar">
                            <div class="progress"
                                :style="{ width: task.progress + '%', backgroundColor: getProgressColor(task.progress) }">
                            </div>
                        </div>
                        <div class="progress-label">{{ task.progress }}%</div>
                    </div>
                </div>

                <div class="task-list-placeholder" v-else>
                    <i class="icon-task"></i>
                </div>
            </aside>

            <!-- 中间新任务信息 -->
            <section class="task-info card">
                <h3>新任务信息</h3>
                <div class="task-detail">
                    <div class="info-item">
                        <span class="info-label">任务名称：</span>
                        <span class="info-value">{{ newTask.name }}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">数据量大小：</span>
                        <span class="info-value">{{ newTask.dataSize }}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">预计计算量大小：</span>
                        <span class="info-value">{{ newTask.computeSize }}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">优先级：</span>
                        <span class="info-value priority-high">高</span>
                    </div>
                </div>
                <button class="confirm-btn" @click="confirmAllocation">
                    <i class="icon-check"></i> 确认分配
                </button>
            </section>

            <!-- 右侧设备列表 -->
            <aside class="device-list">
                <h3>可用设备列表</h3>
                <p class="desc">显示可用算力、电量和内存</p>
                <div class="device-grid">
                    <div v-for="device in devices" :key="device.id" class="device-card card">
                        <div class="device-header">
                            <span class="device-name">{{ device.name }}</span>
                            <span class="battery-indicator" :class="getBatteryClass(device.battery)">
                                {{ device.battery }}%
                            </span>
                        </div>
                        <div class="device-stats">
                            <div class="stat-item">
                                <!-- <i class="icon-microchip"></i> -->
                                <span class="stat-label">算力</span>
                                <span class="stat-value">{{ device.power }}</span>
                            </div>
                            <div class="stat-item">
                                <!-- <i class="icon-battery"></i> -->
                                <span class="stat-label">电量</span>
                                <span class="stat-value">{{ device.battery }}%</span>
                            </div>
                            <div class="stat-item">
                                <!-- <i class="icon-memory"></i> -->
                                <span class="stat-label">内存</span>
                                <span class="stat-value">{{ device.memory }}GB</span>
                            </div>
                        </div>
                        <div class="device-actions">
                            <label class="checkbox-container">
                                <input type="checkbox" v-model="device.selected">
                                <span class="checkmark"></span>
                                <span class="checkbox-label">选择设备</span>
                            </label>
                        </div>
                    </div>
                </div>
            </aside>
        </div>

        <!-- 通知提示 -->
        <div class="notification" v-if="showNotification">
            {{ notificationMessage }}
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const currentTime = ref('')
const showTasks = ref(true)
const showNotification = ref(false)
const notificationMessage = ref('')

const runningTasks = ref([
    { id: 1, name: '环境数据采集分析', progress: 25 },
    { id: 2, name: '集群节点同步', progress: 60 },
    { id: 3, name: '负载均衡优化', progress: 90 },
    { id: 4, name: '图像识别预处理', progress: 45 }
])

const newTask = ref({
    name: '图像识别任务',
    dataSize: '5GB',
    computeSize: '40TFLOPS'
})

const devices = ref([
    { id: 1, name: '边缘计算节点-1', power: '15TFLOPS', battery: 80, memory: 32, selected: false },
    { id: 2, name: '边缘计算节点-2', power: '12TFLOPS', battery: 65, memory: 16, selected: false },
    { id: 3, name: '移动计算单元-A', power: '8TFLOPS', battery: 90, memory: 8, selected: false },
    { id: 4, name: '移动计算单元-B', power: '10TFLOPS', battery: 35, memory: 16, selected: false }
])

// 根据进度获取颜色
const getProgressColor = (progress) => {
    if (progress < 30) return 'rgba(0, 191, 255, 0.8)';
    if (progress < 70) return 'rgba(0, 255, 213, 0.8)';
    return 'rgba(255, 215, 0, 0.8)';
}

// 根据电池电量获取样式类
const getBatteryClass = (level) => {
    if (level > 70) return 'battery-high';
    if (level > 30) return 'battery-medium';
    return 'battery-low';
}

// 确认分配任务
const confirmAllocation = () => {
    const selectedDevices = devices.value.filter(d => d.selected);

    if (selectedDevices.length === 0) {
        showNotificationMessage('请至少选择一个设备进行分配');
        return;
    }

    showNotificationMessage(`任务 "${newTask.name}" 已成功分配到 ${selectedDevices.length} 个设备`);

    // 添加新任务到任务列表
    runningTasks.value.unshift({
        id: Date.now(),
        name: newTask.name,
        progress: 0
    });
}

// 显示通知消息
const showNotificationMessage = (message) => {
    notificationMessage.value = message;
    showNotification.value = true;

    setTimeout(() => {
        showNotification.value = false;
    }, 3000);
}

// 更新时间
const updateTime = () => {
    const now = new Date();
    currentTime.value = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    }).replace(',', '');
}

onMounted(() => {
    updateTime();
    setInterval(updateTime, 1000);

    // 模拟任务进度更新
    setInterval(() => {
        runningTasks.value = runningTasks.value.map(task => {
            if (task.progress < 100) {
                return {
                    ...task,
                    progress: Math.min(100, task.progress + Math.floor(Math.random() * 3))
                };
            }
            return task;
        });
    }, 2000);
});
</script>

<style scoped>
/* 基础样式与布局 */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

/* 科技感蓝色按钮样式 */
.niceButton5 {
  align-items: center;
  appearance: none;
  background: linear-gradient(145deg, rgba(16, 136, 231, 0.8), rgba(1, 19, 92, 0.6));
  border: 1px solid rgba(100, 200, 255, 0.5);
  border-radius: 4px;
  box-shadow:
    0 0 8px rgba(0, 200, 255, 0.6),
    0 4px 12px rgba(0, 100, 255, 0.3),
    inset 0 0 10px rgba(0, 150, 255, 0.4);
  box-sizing: border-box;
  color: #FFF;
  cursor: pointer;
  display: inline-flex;
  font-family: "Orbitron", sans-serif;
  font-size: 15px;
  font-weight: 500;
  height: 36px;
  justify-content: center;
  line-height: 1;
  list-style: none;
  overflow: hidden;
  padding: 0 16px;
  margin-right: 8px;
  position: relative;
  text-align: center;
  text-decoration: none;
  text-shadow: 0 0 5px rgba(100, 200, 255, 0.8);
  transition: all 0.3s ease;
  user-select: none;
  white-space: nowrap;
}

.niceButton5:hover {
  background: linear-gradient(145deg, rgba(30, 150, 255, 0.9), rgba(3, 30, 120, 0.7));
  box-shadow:
    0 0 10px rgba(0, 220, 255, 0.7),
    0 4px 15px rgba(0, 120, 255, 0.4),
    inset 0 0 12px rgba(0, 170, 255, 0.5);
  transform: translateY(-2px);
}


.container {
  display: flex;
  flex-direction: column;
  background-image: url('/img/bg2.png');
  /* 替换为你的图片路径 */
  background-size: 100% 100%;
  /* 覆盖整个容器 */
  background-position: center center;
  /* 居中显示 */
  background-repeat: no-repeat;
  /* 不重复平铺 */
  height: 100vh;
  /* 占满整屏（如果需要） */

}

/* 顶部标题样式 */
.head {
  height: 7%;
  /* 占容器高度的 10%，你可以根据需求调，比如 8%、12% */
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* 半透明背景，如果想要 */
  /* background: rgba(30, 171, 222, 0.8);  */
  color: white;
  font-size: 28px;
  font-weight: bold;
  padding: 0 20px;
  /* 给左右留点空隙 */
}

.title {
  font-family: 'Orbitron', sans-serif;
  font-size: 32px;
  font-weight: 700;
  letter-spacing: 2px;
  background: linear-gradient(90deg, #00e5ff, #4dabff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 10px rgba(0, 229, 255, 0.6), 0 0 20px rgba(77, 171, 255, 0.4);
}


.time {
  line-height: .75rem;
  color: rgba(255, 255, 255, .9);
  font-size: 19px;
  font-family: electronicFont;
  padding-right: .1rem;
  /* 右侧留白 */

}

/* 按钮区域样式 */
.buttonzone {
  height: 1%;
  /* 占容器高度的 10%，你可以根据需求调，比如 8%、12% */
  display: flex;
  align-items: center;
  justify-content: center;
  /* 半透明背景，如果想要 */
  /* background: rgba(47, 11, 147, 0.5); */
  color: white;
  font-size: 28px;
  font-weight: bold;
}

.left-zone {
  flex: 0 0 25%;
  /* 固定宽度 25%，可根据需要修改 */
  display: flex;
  align-items: center;
  justify-content: center;
  /* 右区域内容居中 */
}

.right-zone {
  flex: 0 0 25%;
  /* 固定宽度 25%，可根据需要修改 */
  display: flex;
  justify-content: center;
  /* 右区域内容居中 */
  align-items: center;
}

.center-zone {
  flex: 1;
  /* 自动填充剩余空间 */
  display: flex;
  justify-content: center;
  /* 内部居中 */
  align-items: center;
}




/* 主内容区域布局 */
.main {
  display: flex;
  gap: 20px;
  height: calc(100vh - 18%);
  padding: 40px;
}

aside, section {
  border-radius: 8px;
  transition: all 0.3s ease;
  border: 1px solid rgba(0, 180, 255, 0.3);
  box-shadow: 0 0 15px rgba(0, 180, 255, 0.15);
}

/* 任务列表样式 - 半透明蓝色背景 */
.task-list {
  width: 25%;
  background: rgba(10, 40, 80, 0.65);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.task-list-collapsed {
  width: 70px;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(90deg, rgba(0, 120, 255, 0.3), rgba(0, 80, 200, 0.3));
  border-bottom: 1px solid rgba(0, 180, 255, 0.3);
}

.task-header h3 {
  font-size: 1.1rem;
  font-weight: 500;
  color: #b3e0ff;
  text-shadow: 0 0 5px rgba(0, 180, 255, 0.5);
}

.task-list-collapsed .task-header h3 {
  display: none;
}

.toggle-btn {
  background: rgba(0, 180, 255, 0.2);
  color: #e6f7ff;
  border: 1px solid rgba(0, 180, 255, 0.4);
  border-radius: 4px;
  padding: 5px 10px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.toggle-btn:hover {
  background: rgba(0, 180, 255, 0.3);
  box-shadow: 0 0 8px rgba(0, 180, 255, 0.5);
}

.task-list-content {
  padding: 15px;
  overflow-y: auto;
  flex-grow: 1;
}

.task-card {
  padding: 12px 15px;
  background: rgba(20, 50, 100, 0.5);
  border-radius: 6px;
  margin-bottom: 12px;
  border-left: 3px solid rgba(0, 180, 255, 0.7);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  transition: all 0.2s ease;
}

.task-card:hover {
  transform: translateX(3px);
  box-shadow: 0 2px 8px rgba(0, 180, 255, 0.3);
}

.task-name {
  font-weight: 500;
  margin-bottom: 8px;
  color: #e6f7ff;
}

.progress-bar {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 5px;
  border: 1px solid rgba(0, 180, 255, 0.3);
}

.progress {
  height: 100%;
  transition: width 1s ease-in-out;
  box-shadow: 0 0 8px rgba(0, 255, 213, 0.6);
}

.progress-label {
  font-size: 0.8rem;
  text-align: right;
  color: #b3e0ff;
}

.task-list-placeholder {
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(0, 180, 255, 0.7);
  padding: 20px;
}

.icon-task::before {
  content: "📋";
  font-size: 2rem;
  text-shadow: 0 0 10px rgba(0, 180, 255, 0.5);
}

/* 中间任务信息区域 - 半透明蓝色背景 */
.task-info {
  flex-grow: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
  text-align: center;
  background: rgba(10, 40, 80, 0.65);
}

.task-info h3 {
  font-size: 1.2rem;
  color: #b3e0ff;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(0, 180, 255, 0.3);
  text-shadow: 0 0 5px rgba(0, 180, 255, 0.5);
}

.task-detail {
  text-align: left;
  margin-bottom: 30px;
}

.info-item {
  margin-bottom: 15px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(0, 180, 255, 0.15);
}

.info-label {
  display: inline-block;
  width: 120px;
  color: #80c8ff;
  font-weight: 500;
}

.info-value {
  color: #e6f7ff;
}

.priority-high {
  color: #ff6b6b;
  font-weight: 500;
  text-shadow: 0 0 5px rgba(255, 107, 107, 0.5);
}

.confirm-btn {
  background: linear-gradient(90deg, rgba(0, 180, 100, 0.6), rgba(0, 140, 80, 0.6));
  color: white;
  border: 1px solid rgba(0, 255, 150, 0.5);
  border-radius: 6px;
  padding: 10px 20px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  box-shadow: 0 0 8px rgba(0, 255, 150, 0.4);
}

.confirm-btn:hover {
  background: linear-gradient(90deg, rgba(0, 200, 120, 0.7), rgba(0, 160, 100, 0.7));
  transform: translateY(-2px);
  box-shadow: 0 0 12px rgba(0, 255, 150, 0.6);
}

.icon-check::before {
  content: "✓";
  margin-right: 8px;
}

/* 设备列表样式 - 半透明蓝色背景 */
.device-list {
  width: 30%;
  background: rgba(10, 40, 80, 0.65);
  padding: 20px;
  overflow-y: auto;
}

.device-list h3 {
  font-size: 1.1rem;
  color: #b3e0ff;
  margin-bottom: 8px;
  text-shadow: 0 0 5px rgba(0, 180, 255, 0.5);
}

.desc {
  font-size: 0.8rem;
  color: #80c8ff;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(0, 180, 255, 0.3);
}

.device-grid {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.device-card {
  padding: 15px;
  background: rgba(20, 50, 100, 0.5);
  border: 1px solid rgba(0, 180, 255, 0.2);
  transition: all 0.2s ease;
}

.device-card:hover {
  border-color: rgba(0, 180, 255, 0.5);
  box-shadow: 0 0 10px rgba(0, 180, 255, 0.3);
  transform: translateY(-2px);
}

.device-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.device-name {
  font-weight: 600;
  color: #e6f7ff;
}

.battery-indicator {
  font-size: 0.8rem;
  padding: 3px 8px;
  border-radius: 12px;
  font-weight: 500;
}

.battery-high {
  background: rgba(0, 255, 150, 0.2);
  color: #00ff96;
  border: 1px solid rgba(0, 255, 150, 0.3);
}

.battery-medium {
  background: rgba(255, 215, 0, 0.2);
  color: #ffe680;
  border: 1px solid rgba(255, 215, 0, 0.3);
}

.battery-low {
  background: rgba(255, 100, 100, 0.2);
  color: #ff9999;
  border: 1px solid rgba(255, 100, 100, 0.3);
}

.device-stats {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 15px;
}

.stat-item {
  display: flex;
  align-items: center;
  font-size: 0.9rem;
}

.stat-item i {
  width: 20px;
  margin-right: 10px;
  opacity: 0.8;
  color: #80c8ff;
}

.icon-microchip::before { content: "💻"; }
.icon-battery::before { content: "🔋"; }
.icon-memory::before { content: "🧠"; }

.stat-label {
  display: inline-block;
  width: 60px;
  color: #80c8ff;
}

.stat-value {
  color: #e6f7ff;
  font-weight: 500;
}

.device-actions {
  padding-top: 10px;
  border-top: 1px solid rgba(0, 180, 255, 0.15);
}

.checkbox-container {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 0.9rem;
  color: #e6f7ff;
}

.checkbox-container input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}

.checkmark {
  position: relative;
  height: 18px;
  width: 18px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(0, 180, 255, 0.5);
  border-radius: 4px;
  margin-right: 8px;
  transition: all 0.2s ease;
}

.checkbox-container:hover input~.checkmark {
  background: rgba(0, 180, 255, 0.2);
}

.checkbox-container input:checked~.checkmark {
  background: rgba(0, 180, 255, 0.4);
  box-shadow: 0 0 5px rgba(0, 180, 255, 0.7);
}

.checkmark:after {
  content: "";
  position: absolute;
  display: none;
  left: 6px;
  top: 2px;
  width: 5px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.checkbox-container input:checked~.checkmark:after {
  display: block;
}

.checkbox-label {
  font-size: 0.85rem;
  color: #80c8ff;
}

/* 通知样式 */
.notification {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: rgba(10, 40, 80, 0.8);
  border: 1px solid rgba(0, 180, 255, 0.5);
  color: #e6f7ff;
  padding: 12px 20px;
  border-radius: 6px;
  box-shadow: 0 0 15px rgba(0, 180, 255, 0.3);
  transform: translateY(100px);
  opacity: 0;
  transition: all 0.3s ease;
  z-index: 1000;
}

.notification[v-if="showNotification"] {
  transform: translateY(0);
  opacity: 1;
}

/* 滚动条样式 - 科技感蓝色 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(20, 50, 100, 0.3);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: rgba(0, 180, 255, 0.4);
  border-radius: 4px;
  border: 1px solid rgba(0, 180, 255, 0.2);
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 180, 255, 0.6);
  box-shadow: 0 0 5px rgba(0, 180, 255, 0.5);
}

/* 响应式调整 */
@media (max-width: 1200px) {
  .main {
      flex-direction: column;
      height: auto;
  }

  .task-list, .device-list, .task-info {
      width: 100%;
      margin-bottom: 20px;
  }

  .task-info {
      max-width: 100%;
  }
}
</style>