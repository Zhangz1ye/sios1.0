<template>
  <div class="colla-slam-container">
    <!-- 上部分：大区域 -->
    <el-row class="top-section" :gutter="20">
      <!-- 左侧：展示 html 页面 -->
      <el-col :span="14">
        <div class="html-display-box">
          <iframe src="/index.html" frameborder="0" class="iframe-box"></iframe>
        </div>
      </el-col>

      <!-- 右侧：视频与消息 -->
      <el-col :span="10">
        <div class="right-top">
          <div class="video-title">实时视频流</div>
          <div class="video-box">
            <!-- 可替换为真实视频流 -->
            <div class="video-box">
              <video src="/videos/test1.mp4" controls autoplay muted
                style="width:100%;height:100%;object-fit:contain;background:#000;border-radius:8px;"></video>
            </div>
          </div>
        </div>

        <div class="message-box">
          <div class="message-title">消息展示</div>
          <div class="message-scroll" ref="messageScroll">
            <div v-for="(msg, index) in messages" :key="index" class="message-item">
              {{ msg }}
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 下部分：数据展示 -->
    <el-row class="bottom-section">
      <el-col :span="24">
        <div class="data-box">
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="data-item">
                <span class="label">传感距离：</span>
                <span class="value">{{ sensorDistance }} m</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="data-item">
                <span class="label">通信距离：</span>
                <span class="value">{{ commDistance }} m</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="data-item">
                <span class="label">已探索比例：</span>
                <span class="value">{{ exploredPercent }}%</span>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'

// 消息内容
const messages = ref([
  '无人车 1 - 无人车 2 建立连接',
  '无人车 1 - 无人车 2 交换信息完毕',
  '无人车 1 - 无人车 2 断开连接'
])

// 自动滚动到底部
const messageScroll = ref(null)
onMounted(() => {
  nextTick(() => {
    const box = messageScroll.value
    if (box) box.scrollTop = box.scrollHeight
  })
})

// 数据展示
const sensorDistance = ref(12.5)
const commDistance = ref(30.0)
const exploredPercent = ref(47)
</script>

<style scoped>
.colla-slam-container {
  padding: 20px;
  overflow-y: auto;
    background-image: url('/img/bg3.jpg');
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
  height: calc(100vh - 60px);
  /* 若 header 高度为 60px */
  box-sizing: border-box;
  background-color: #f5f5f5;
}

/* 上部分 */
.top-section {
  margin-bottom: 20px;
}

/* HTML 嵌入 */
.html-display-box {
  height: 500px;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.iframe-box {
  width: 100%;
  height: 100%;
  border: none;
}

/* 视频区域 */
.right-top {
  margin-bottom: 20px;
}

.video-title {
  font-weight: bold;
  margin-bottom: 8px;
  color: #87CEFA; /* 浅蓝色 */
}

.video-box {
  height: 250px;
  background: #333;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.video-placeholder {
  font-size: 18px;
}

/* 消息框 */
.message-box {
  background: white;
  padding: 10px;
  border-radius: 8px;
  height: 220px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.message-title {
  font-weight: bold;
  margin-bottom: 10px;
}

.message-scroll {
  flex: 1;
  overflow-y: auto;
}

.message-item {
  padding: 4px 0;
  font-size: 14px;
  color: #333;
}

/* 下部分数据框 */
.bottom-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.08);
}

.data-box {
  width: 100%;
}

.data-item {
  font-size: 16px;
  margin-bottom: 10px;
}

.label {
  font-weight: bold;
  color: #666;
}

.value {
  color: #333;
}
</style>
