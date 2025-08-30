<template>
  <div class="colla-identify-container">
    <!-- 上部分 -->
    <el-row class="top-section" :gutter="20" style="height: 520px;">
      <!-- 左侧：主视图 -->
      <el-col :span="16">
        <div class="main-video-box">
          <div class="main-video-title">主视图：实时目标跟踪</div>
          <div class="video-area">
            <div class="video-placeholder">主视图视频流</div>
          </div>
        </div>
      </el-col>

      <!-- 右侧：“田”字型4个视角 -->
      <el-col :span="8">
        <el-row :gutter="10" class="sub-views">
          <el-col :span="12" v-for="(view, index) in subViews" :key="view.name">
            <el-tooltip effect="dark" placement="top" :content="view.tooltip">
              <div class="sub-video-box">
                <div class="sub-video-title">{{ view.name }}</div>
                <div class="sub-video-placeholder">{{ view.name }}视频</div>
              </div>
            </el-tooltip>
          </el-col>
        </el-row>
      </el-col>
    </el-row>

    <!-- 下部分 -->
    <div class="bottom-section">
      <!-- 第一行：按钮 -->
      <div class="button-group">
        <el-button type="primary">暂停跟踪</el-button>
        <el-button type="primary">重置目标</el-button>
        <el-button type="primary">截图</el-button>
      </div>

      <!-- 第二行：Slider + Select -->
      <div class="slider-group">
        <el-slider v-model="speedValue" :min="0.5" :max="3" :step="0.1" show-input style="flex: 1;" />
        <el-select v-model="speedMode" style="margin-left: 20px; width: 120px;">
          <el-option label="速度 *1" value="1" />
          <el-option label="速度 *2" value="2" />
          <el-option label="速度 *3" value="3" />
        </el-select>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const speedValue = ref(1.0)
const speedMode = ref('1')

// 四个小视图 + 悬浮信息
const subViews = ref([
  {
    name: '左机视图',
    tooltip: `左机信息\n目标锁定:✅\n跟踪误差:0.1m\n连接:良好\n帧率:30fps\n电量:88%`
  },
  {
    name: '右机视图',
    tooltip: `右机信息\n目标锁定:✅\n跟踪误差:0.15m\n连接:良好\n帧率:29fps\n电量:79%`
  },
  {
    name: '前机视图',
    tooltip: `前机信息\n目标锁定:✅\n跟踪误差:0.05m\n连接:良好\n帧率:31fps\n电量:91%`
  },
  {
    name: '后机视图',
    tooltip: `后机信息\n目标锁定:✅\n跟踪误差:0.2m\n连接:良好\n帧率:30fps\n电量:85%`
  }
])
</script>

<style scoped>
.colla-identify-container {
  padding: 20px;
  background: #f5f5f5;
  background-image: url('/img/bg3.jpg');
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
  height: calc(100vh - 60px);
  overflow-y: auto;
  box-sizing: border-box;
}

/* 上部分 */
.main-video-box {
  padding: 10px;
  border-radius: 8px;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.main-video-title {
  font-weight: bold;
  margin-bottom: 10px;
  color: #87CEFA;
}

.video-area {
  flex: 1;
  background: #333;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  color: white;
}

.sub-views {
  height: 100%;
}

.sub-video-box {
  padding: 6px;
  border-radius: 6px;
  height: 150px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  background-color: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.sub-video-title {
  font-weight: 600;
  margin-bottom: 4px;
  color: #87CEFA;

}

.sub-video-placeholder {
  background: #222;
  color: white;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  font-size: 13px;
}

/* 下部分 */
.bottom-section {
  margin-top: 30px;
  padding: 20px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.button-group {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
}

.slider-group {
  display: flex;
  align-items: center;
}
</style>
