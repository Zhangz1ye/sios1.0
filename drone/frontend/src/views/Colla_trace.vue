<template>
  <div class="colla-trace-container">
    <!-- 上部分：两个视频视角 -->
    <el-row :gutter="20" class="top-section">
      <el-col :span="12">
        <div class="video-box">
          <div class="video-title">无人车协作视角</div>
          <div class="video-content"> <!-- 视频区域 -->
            <!-- <video src="..." controls /> 可替换为实际视频源 -->
            <div class="video-placeholder">视频流1</div>
          </div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="video-box">
          <div class="video-title">模拟协作视角</div>
          <div class="video-content">
            <!-- <div class="video-placeholder">视频流2</div> -->
            <video src="/videos/test2.mp4" controls autoplay muted
              style="width:100%;height:100%;object-fit:contain;background:#000;border-radius:8px;"></video>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 中部分：按钮 -->
    <el-row justify="center" class="middle-section">
      <el-button type="primary" @click="onStart">开始探索</el-button>
      <el-button type="warning" @click="onPause">暂停</el-button>
      <el-button type="danger" @click="onReset">重置视图</el-button>
    </el-row>

    <!-- 下部分：图表 -->
    <el-row :gutter="20" class="bottom-section">
      <el-col :span="8">
        <div class="chart-box">
          <div class="chart-title">速度曲线</div>
          <div ref="speedChart" class="chart"></div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="chart-box">
          <div class="chart-title">温度曲线</div>
          <div ref="tempChart" class="chart"></div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="chart-box">
          <div class="chart-title">电池电压曲线</div>
          <div ref="voltageChart" class="chart"></div>
        </div>
      </el-col>
    </el-row>
    <el-row :gutter="20" class="bottom-section">
      <el-col :span="12">
        <div class="chart-box">
          <div class="chart-title">CPU使用率曲线</div>
          <div ref="cpuChart" class="chart"></div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="chart-box">
          <div class="chart-title">通信时延曲线</div>
          <div ref="delayChart" class="chart"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import * as echarts from 'echarts'

// refs to DOM elements for charts
const speedChart = ref(null)
const tempChart = ref(null)
const voltageChart = ref(null)
const cpuChart = ref(null)
const delayChart = ref(null)

const initChart = (domRef, title) => {
  const chart = echarts.init(domRef)
  chart.setOption({
    backgroundColor: 'transparent', // 保持透明
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: ['0s', '1s', '2s', '3s'],
      axisLine: { lineStyle: { color: '#aaa' } }, // 坐标轴线颜色
      axisLabel: { color: '#ddd' } // 文字颜色
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#aaa' } },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }, // 网格线半透明
      axisLabel: { color: '#ddd' }
    },
    series: [
      {
        data: [0, 1, 2, 1],
        type: 'line',
        smooth: true,
        name: title,
        lineStyle: { color: '#00e0ff' }, // 曲线颜色（亮蓝色）
        itemStyle: { color: '#00e0ff' }, // 拐点颜色
      }
    ]
  })
  return chart
}


onMounted(() => {
  initChart(speedChart.value, '速度')
  initChart(tempChart.value, '温度')
  initChart(voltageChart.value, '电压')
  initChart(cpuChart.value, 'CPU')
  initChart(delayChart.value, '通信时延')
})

// 按钮响应逻辑
const onStart = () => {
  console.log('开始探索')
}
const onPause = () => {
  console.log('暂停')
}
const onReset = () => {
  console.log('重置试图')
}
</script>

<style scoped>
.colla-trace-container {
  padding: 20px;
  background-color: #f9f9f9;
  background-image: url('/img/bg3.jpg');
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
}

.top-section {
  margin-bottom: 20px;
}

.video-box {
  padding: 10px;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  background-color: rgba(255, 255, 255, 0.1);
  /* 半透明白色背景 */
  backdrop-filter: blur(10px);
  /* 毛玻璃效果 */
}

.video-title {
  font-weight: bold;
  margin-bottom: 10px;
  font-size: 16px;
  color: #87CEFA;
}

.video-content {
  height: 250px;
  background-color: #333;
  border-radius: 4px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
}

.video-placeholder {
  font-size: 18px;
}

.middle-section {
  margin: 30px 0;
  gap: 20px;
}

.bottom-section {
  margin-bottom: 20px;
}

.chart-box {
  background: transparent;
  padding: 10px;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.chart-title {
  font-weight: bold;
  margin-bottom: 8px;
  color: #87CEFA;
}

.chart {
  width: 100%;
  height: 250px;
}
</style>
