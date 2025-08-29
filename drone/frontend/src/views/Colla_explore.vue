<template>
  <div class="colla-explore-container">
    <!-- 上部分 -->
    <el-row :gutter="20" class="top-section">
      <!-- 左侧地图 -->
      <el-col :span="14">
        <div class="map-box">
          <div class="map-placeholder">地图展示区域</div>
        </div>
      </el-col>

      <!-- 右侧性能监控 + 饼图 -->
      <el-col :span="10">
        <!-- 性能监控 -->
        <div class="monitor-box">
          <div class="monitor-header">
            <span class="chart-title">性能监控</span>

            <el-select v-model="selectedDrone" placeholder="选择无人车" style="width: 150px;">
              <el-option v-for="drone in drones" :key="drone" :label="drone" :value="drone" />
            </el-select>
          </div>
          <div class="monitor-content">
            <p><strong>Name:</strong> {{ selectedDrone }}</p>
            <p><strong>位置:</strong> x: {{ position.x }}, y: {{ position.y }}, z: {{ position.z }}</p>
            <p><strong>Yaw:</strong> {{ yaw }}°</p>
            <p><strong>Battery:</strong> {{ battery }}%</p>
          </div>
        </div>

        <!-- 探索示意图 -->
        <div class="pie-chart-box">
          <div class="chart-title">探索示意图</div>
          <div ref="pieChart" class="chart"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 下部分 -->
    <div class="bottom-section">
      <h3 class="section-title">无人车画面</h3>
      <div class="drone-buttons">
        <el-button type="primary"><el-icon>
            <VideoPlay />
          </el-icon></el-button>
        <el-button type="primary"><el-icon>
            <VideoPause />
          </el-icon></el-button>
        <el-button v-for="n in 5" :key="n" type="primary" plain>
          无人车{{ n }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'

const selectedDrone = ref('Drone 2')
const drones = ['Drone 1', 'Drone 2', 'Drone 3', 'Drone 4']

// 监控数据模拟
const position = ref({ x: 5.2, y: -1.8, z: 0.5 })
const yaw = ref(-90)
const battery = ref(88)

// 饼图初始化
const pieChart = ref(null)

onMounted(() => {
  const chart = echarts.init(pieChart.value)
  chart.setOption({
    tooltip: {
      trigger: 'item',
      textStyle: {
        color: '#ffffff' // 提示框文字颜色
      }
    },
    legend: {
      top: 'bottom',
      textStyle: {
        color: '#ffffff' // 图例文字颜色
      }
    },
    series: [
      {
        name: '探索比例',
        type: 'pie',
        radius: '65%',
        data: [
          { value: 20, name: 'Drone 1' },
          { value: 30, name: 'Drone 2' },
          { value: 30, name: 'Drone 3' },
          { value: 40, name: '未探索' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          color: '#ffffff' // 饼图上标签文字颜色
        },
        labelLine: {
          lineStyle: {
            color: '#ffffff' // 标签连线颜色
          }
        }

      }
    ]
  })
})
</script>

<style scoped>
.colla-explore-container {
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
.top-section {
  margin-bottom: 30px;
}

.map-box {
  height: 500px;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.1);
}

.map-placeholder {
  width: 100%;
  height: 100%;
  background: #333;
  color: white;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.monitor-box {
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  background-color: rgba(255, 255, 255, 0.1);
  /* 半透明白色背景 */
  backdrop-filter: blur(10px);
  /* 毛玻璃效果 */
}

.monitor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  margin-bottom: 10px;
}

.monitor-content p {
  margin: 6px 0;
  color: #e0e0e0;
}

.pie-chart-box {
  padding: 16px;
  border-radius: 8px;
  height: 260px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  background-color: rgba(255, 255, 255, 0.1);
  /* 半透明白色背景 */
  backdrop-filter: blur(10px);
  /* 毛玻璃效果 */
}

.chart-title {
  font-weight: bold;
  margin-bottom: 10px;
  color: #87CEFA;
}

.chart {
  width: 100%;
  height: 200px;
}

/* 下部分 */
.bottom-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.1);
  background-color: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.section-title {
  text-align: center;
  margin-bottom: 20px;
  color: #87CEFA;
}

.drone-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  justify-content: center;
}
</style>
