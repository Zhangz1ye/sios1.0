<template>
  <div class="colla-slam-container">
    <!-- 上部分：大区域 -->
    <el-row class="top-section" :gutter="20">
      <!-- 左侧：展示 html 页面 + 数据框 -->
      <el-col :span="14">
        <div class="html-display-box">
          <iframe src="/index.html" frameborder="0" class="iframe-box"></iframe>
        </div>

        <!-- 数据展示（半透明深蓝色框） -->
        <div class="data-box-overlay">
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

      <!-- 右侧：主机视角 + 旁机视角 -->
      <el-col :span="10">
        <div class="image-section">
          <div class="image-title">主机视角</div>
          <div class="image-box" :class="{ 'no-image': !hostImage }">
            <img v-if="hostImage" :src="hostImage" alt="主机视角" />
            <span v-else class="no-data-text">没有数据传输</span>
            <div class="device-tag">设备 1</div>
          </div>
        </div>

        <div class="image-section">
          <div class="image-title">旁机视角</div>
          <div class="image-box" :class="{ 'no-image': !subImage }">
            <img v-if="subImage" :src="subImage" alt="旁机视角" />
            <span v-else class="no-data-text">没有数据传输</span>
            <div class="device-tag">设备 2</div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// Base64 图片数据
const hostImage = ref('')
const subImage = ref('')

// 数据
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
  box-sizing: border-box;
}

.top-section {
  margin-bottom: 0;
  /* background: rgba(244, 12, 12, 0.8);  */
}

/* SLAM 区域 */
.html-display-box {
  height: 510px;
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

/* 半透明数据框 */
.data-box-overlay {
  margin-top: 20px;
  background: rgba(0, 51, 102, 0.6); /* 深蓝色半透明 */
  padding: 15px 20px;
  border-radius: 8px;
  color: white;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.data-item {
  font-size: 16px;
  margin-bottom: 10px;
}

.label {
  font-weight: bold;
}

.value {
  font-weight: normal;
}

/* 右侧图片区域 */
.image-section {
  height:290px;
  margin-bottom: 20px;
}

.image-title {
  font-weight: bold;
  margin-bottom: 8px;
  color: #87CEFA;
}

.image-box {
  height: 250px;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-box.no-image {
  background-color: transparent;
  border: 2px solid #003366;
}

.image-box img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.no-data-text {
  color: #ccc;
  font-size: 16px;
  font-style: italic;
}
.device-tag {
  position: absolute;
  bottom: 6px;
  right: 8px;
  background: rgba(0, 51, 102, 0.7);
  color: #fff;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
}
.image-box {
  position: relative; /* 为了定位右下角标签 */
  height: 250px;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
