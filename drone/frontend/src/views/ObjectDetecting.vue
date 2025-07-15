<template>
  <div class="resource-monitoring-page">
    <el-container>
      <el-header class="page-header">
        资源监测
      </el-header>

      <el-main class="page-main">
        <el-row :gutter="20">
          <el-col :span="18">
            <div class="display-area">
              <div class="large-screen">
                <div class="content-placeholder">
                  <span v-if="activeDisplay.type === 'video'">
                    <video :src="cameraFeeds[activeDisplay.source - 1].url" controls autoplay muted
                      class="video-player"></video>
                  </span>
                  <span v-else-if="activeDisplay.type === 'acoustic'">
                    正在显示：声波数据可视化
                  </span>
                  <span v-else-if="activeDisplay.type === 'thermal'">
                    正在显示：热成像数据可视化
                  </span>
                </div>
              </div>

              <div class="small-screens-container">
                <div v-for="cam in cameraFeeds" :key="cam.id" class="small-screen"
                  :class="{ 'active': activeDisplay.type === 'video' && activeDisplay.source === cam.id }"
                  @click="selectVideo(cam.id)">
                  <video :src="cam.url" muted autoplay loop class="small-video"></video>
                </div>
              </div>
            </div>
          </el-col>

          <el-col :span="6">
            <div class="data-cards-area">
              <el-collapse v-model="activeCollapse" @change="handleCollapseChange" accordion>
                <el-collapse-item title="声波数据" name="acoustic">
                  <div class="card-content">这里是声波数据的具体内容或图表。</div>
                </el-collapse-item>
                <el-collapse-item title="热成像数据" name="thermal">
                  <div class="card-content">这里是热成像数据的具体内容或图表。</div>
                </el-collapse-item>
              </el-collapse>
            </div>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';

// 模拟摄像头数据
const cameraFeeds = reactive([
  { id: 1, name: '前向摄像头', url: '/videos/test1.mp4' },
  { id: 2, name: '后向摄像头', url: '/videos/test2.mp4' },
  { id: 3, name: '左侧摄像头', url: '/videos/test1.mp4' },
  { id: 4, name: '右侧摄像头', url: '/videos/test2.mp4' },
]);

// 追踪当前大屏显示的内容 { type: 'video' | 'acoustic' | 'thermal', source: id | name }
// 默认显示第一个摄像头
const activeDisplay = ref({ type: 'video', source: 1 });

// 追踪折叠面板的激活状态
const activeCollapse = ref('');

// 点击小屏幕的事件处理
const selectVideo = (cameraId) => {
  activeDisplay.value = { type: 'video', source: cameraId };
  // 当选择视频时，应关闭折叠面板
  activeCollapse.value = '';
};

// 折叠面板变化的事件处理
const handleCollapseChange = (activeName) => {
  if (activeName) {
    activeDisplay.value = { type: activeName, source: activeName };
  } else {
    // 如果用户关闭了所有折叠项，可以默认回到第一个视频
    // 如果不希望它变回视频，可以注释掉下面这行
    activeDisplay.value = { type: 'video', source: 1 };
  }
};
</script>

<style>
/* 全局样式，不带 scoped */
:root {
  --main-bg-color: #0a1929;
  /* 深蓝背景 */
  --panel-bg-color: #0f2340;
  /* 面板背景 */
  --border-color: #00aaff;
  /* 边框和高亮颜色 */
  --text-color: #c0c4cc;
  /* 主要文字颜色 */
  --primary-color: #409eff;
  /* Element Plus 主色 */
  --active-glow-color: rgba(0, 170, 255, 0.7);
  /* 激活辉光 */
}

body,
html {
  margin: 0;
  padding: 0;
  background-color: var(--main-bg-color);
  /* 将页面背景设为深蓝色 */
  width: 100%;
  height: 100%;
  overflow: hidden;
  /* 防止出现不必要的滚动条 */
}
</style>

<style scoped>
/* 定义深蓝色主题的 CSS 变量 */
:root {
  --main-bg-color: #0a1929;
  --panel-bg-color: #0f2340;
  --border-color: #00aaff;
  --text-color: #c0c4cc;
  --primary-color: #409eff;
  --active-glow-color: rgba(0, 170, 255, 0.7);
}

.resource-monitoring-page {
  background-color: var(--main-bg-color);
  color: var(--text-color);
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.page-header {
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 2rem;
  font-weight: bold;
  color: var(--border-color);
  border-bottom: 2px solid var(--panel-bg-color);
  height: 8vh;
  letter-spacing: 4px;
}

.page-main {
  height: 92vh;
  padding: 20px;
}

/* 左侧显示区域 */
.display-area {
  display: flex;
  flex-direction: column;
  height: calc(92vh - 40px);
  /* 减去 main 的 padding */
}

/* 大屏幕样式 */
.large-screen {
  flex-grow: 1;
  background-color: #000;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 1.5rem;
  box-shadow: 0 0 20px var(--active-glow-color);
  transition: all 0.3s ease;
}

.content-placeholder {
  color: #e5e9f0;
  text-shadow: 0 0 10px var(--primary-color);
}

/* 小屏幕容器 */
.small-screens-container {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  height: 20%;
  /* 或者一个固定的高度, e.g., 150px */
}

/* 小屏幕样式 */
.small-screen {
  flex: 1;
  background-color: var(--panel-bg-color);
  border: 2px solid #3a5b82;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s ease;
}

.small-screen:hover {
  border-color: var(--primary-color);
  box-shadow: 0 0 10px rgba(64, 158, 255, 0.5);
}

/* 激活的小屏幕样式 */
.small-screen.active {
  border-color: var(--border-color);
  color: var(--border-color);
  box-shadow: 0 0 15px var(--active-glow-color);
  transform: scale(1.05);
}

/* 右侧数据卡片区域 */
.data-cards-area {
  height: calc(92vh - 40px);
}

/* 重写 Element Plus Collapse 组件的样式以匹配主题 */
.data-cards-area .el-collapse {
  border: none;
  background-color: transparent;
}

.data-cards-area :deep(.el-collapse-item__header) {
  background-color: var(--panel-bg-color);
  color: var(--text-color);
  font-size: 1rem;
  border: 1px solid #3a5b82;
  border-bottom: none;
}

.data-cards-area :deep(.el-collapse-item__header.is-active) {
  border-left: 4px solid var(--border-color);
  color: var(--border-color);
}


.data-cards-area :deep(.el-collapse-item__wrap) {
  background-color: transparent;
  border: none;
}

.data-cards-area :deep(.el-collapse-item__content) {
  padding: 15px;
  color: var(--text-color);
  background-color: rgba(15, 35, 64, 0.8);
  border: 1px solid #3a5b82;
  border-top: none;
}

.card-content {
  font-size: 0.9rem;
}

.video-player {
  width: auto;
  height: 550px;
  object-fit: cover;
  /* 保持视频比例并填满容器 */
  border-radius: 8px;
}

.small-video {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 4px;
}





</style>