<template>
  <div class="container mx-auto px-4 py-6 relative z-10">
    //头部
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
            <router-link to="/"><button class="niceButton5"><span>主界面</span></button></router-link>
            <router-link to="/mapping"><button class="niceButton5"><span>地图构建</span></button></router-link>
            <router-link to="/management"><button class="niceButton5"><span>资源监测</span></button></router-link>
        </div>
        <div class="center-zone">
        </div>
        <div class="right-zone">
            <router-link to="/swarm"><button class="niceButton5"><span>集群控制</span></button></router-link>
            <router-link to="/object"><button class="niceButton5"><span>目标监测</span></button></router-link>
            <router-link to="/setting"><button class="niceButton5"><span>设备管理</span></button></router-link>
        </div>
    </div>
    
    <!-- 主体 -->
    <div class="main">
      <div class="task-map-container">
        <!-- 左侧 -->
        <div v-if="showLeft" class="overlay left-overlay">
          <div class="section top-section">
            <div class="section_header">
              切换设备
            </div>
            <div class="section_main">
              <table class="device-table">
                <thead>
                  <tr>
                    <th>编号</th>
                    <th>名称</th>
                    <th>状态</th>
                    <th>类型</th>
                    <th>角色</th>
                  </tr>
                </thead>
                <tbody>
                  <tr 
                    v-for="device in deviceList" 
                    :key="device.id"
                    :class="{ 'active': selectedDeviceId === device.id }"
                    @click="selectDevice(device.id)"
                  >
                    <td>{{ device.id }}</td>
                    <td>{{ device.name }}</td>
                    <td>{{ device.status }}</td>
                    <td>{{ device.device_class }}</td>
                    <td>{{ device.role }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div class="section middle-section">
            <div class="section_header">
              筛选列表
            </div>
            <div class="filter-controls">
              <div class="filter-group">
                <label>状态:</label>
                <select v-model="filterStatus">
                  <option value="">全部</option>
                  <option value="在线">在线</option>
                  <option value="离线">离线</option>
                  <option value="故障">故障</option>
                </select>
              </div>
              <div class="filter-group">
                <label>电量:</label>
                <select v-model="filterBattery">
                  <option value="">全部</option>
                  <option value="高">高(>70%)</option>
                  <option value="中">中(30%-70%)</option>
                  <option value="低">低(&lt;30%)</option>
                </select>
              </div>
              <div class="filter-group">
                <label>CPU负载:</label>
                <select v-model="filterCpu">
                  <option value="">全部</option>
                  <option value="低">低(&lt;30%)</option>
                  <option value="中">中(30%-70%)</option>
                  <option value="高">高(>70%)</option>
                </select>
              </div>
              <button class="niceButton5" @click="applyFilters">应用筛选</button>
            </div>
            <div class="section_main">
              <table class="device-table">
                <thead>
                  <tr>
                    <th>编号</th>
                    <th>名称</th>
                    <th>状态</th>
                    <th>电量</th>
                    <th>CPU负载</th>
                  </tr>
                </thead>
                <tbody>
                  <tr 
                    v-for="device in filteredDevices" 
                    :key="device.id"
                    @click="selectDevice(device.id)"
                  >
                    <td>{{ device.id }}</td>
                    <td>{{ device.name }}</td>
                    <td>{{ device.status }}</td>
                    <td>{{ device.battery }}%</td>
                    <td>{{ device.cpu_load }}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div class="section bottom-section">
            <div class="section_header">
              在线执行任务列表
            </div>
            <div class="section_main">
              <table class="device-table">
                <thead>
                  <tr>
                    <th>任务ID</th>
                    <th>任务名称</th>
                    <th>执行设备</th>
                    <th>进度</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="task in runningTasks" :key="task.id">
                    <td>{{ task.id }}</td>
                    <td>{{ task.name }}</td>
                    <td>{{ task.device }}</td>
                    <td>
                      <el-progress :percentage="task.progress" :color="progressColor(task.progress)" />
                    </td>
                    <td>{{ task.status }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>
    
        <!-- 右侧 -->
        <!-- 右侧 -->
        <div class="overlay right-overlay" v-if="showRight">
          <!-- 第一板块：CPU与存储 -->
          <div class="section">
            <div class="section_header">CPU 与存储</div>
            <div class="chart-container">
              <div class="bar-chart">
                <div class="bar-label">CPU</div>
                <div class="bar">
                  <div class="bar-fill" style="width: 65%"></div>
                </div>
                <div class="bar-label">存储</div>
                <div class="bar">
                  <div class="bar-fill" style="width: 80%"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 第二板块：网络带宽与电量 -->
          <div class="section middle-section">
            <div class="section_header">网络带宽与电量</div>
            <div class="chart-container">
              <div class="circle-container">
                <div class="circle-label">电量</div>
                <div class="circle">
                  <div class="circle-inner">85%</div>
                </div>
                <div class="circle-label">网络</div>
                <div class="circle">
                  <div class="circle-inner">85%</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 第三板块：实时数据检测 -->
          <div class="section bottom-section">
            <div class="section_header">实时数据监测</div>
            <div class="chart-container">
              <div class="line-chart">
                <div class="line-background">
                  <svg viewBox="0 0 100 30" preserveAspectRatio="none">
                    <polyline
                      fill="none"
                      stroke="#409EFF"
                      stroke-width="2"
                      points="0,25 20,20 40,15 60,10 80,12 100,8"
                    />
                  </svg>
                </div>
                <div class="line-caption">单位时间内负载变化</div>
              </div>
            </div>
          </div>
        </div>


        <!-- 中间 -->
        <div class="overlay bottom-overlay" v-if="showBottom">
          <div class="section top-section" style="flex: 2;">
            <div class="section_header">
              设备信息
            </div>
            <div class="device-info-content">
              <div class="device-image">
                <img 
                  src="https://ts2.tc.mm.bing.net/th/id/OIP-C.8TZjTKULx_AwHkZcU4MjxQHaEo?r=0&rs=1&pid=ImgDetMain&o=7&rm=3" 
                  alt="设备图片" 
                  class="device-img"
                >
              </div>
              <div class="device-details">
                <div class="detail-row">
                  <span class="detail-label">设备ID:</span>
                  <span class="detail-value">{{ selectedDevice.id || '-' }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">状态:</span>
                  <span class="detail-value" 
                        :class="{ 'status-online': selectedDevice.status === '在线', 
                                 'status-offline': selectedDevice.status === '离线',
                                 'status-fault': selectedDevice.status === '故障' }">
                    {{ selectedDevice.status || '-' }}
                  </span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">电量:</span>
                  <span class="detail-value">
                    <el-progress 
                      :percentage="selectedDevice.battery || 50" 
                      :color="batteryColor(selectedDevice.battery || 50)"
                      :stroke-width="12"
                    ></el-progress>
                  </span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">CPU负载:</span>
                  <span class="detail-value">
                    <el-progress 
                      :percentage="selectedDevice.cpu_load || 75" 
                      :color="cpuLoadColor(selectedDevice.cpu_load || 75)"
                      :stroke-width="12"
                    ></el-progress>
                  </span>
                </div>
                <div class="device-description">
                  {{ selectedDevice.description || '暂无设备描述信息' }}
                </div>
              </div>
            </div>
          </div>
          
          <div class="section bottom-section" style="flex: 1;">
            <div class="section_header">
              任务执行详情
            </div>
            <div class="task-visualization-container">
              <!-- 左侧饼图 -->
              <div class="pie-charts">
                <div class="pie-chart">
                  <img src="https://quickchart.io/chart?c={type:'pie',data:{labels:['完成','未完成'],datasets:[{data:[75,25]}]}}" alt="任务完成率" />
                  <div class="chart-label">任务完成率</div>
                </div>
              </div>

              <!-- 右侧折线图 -->
              <div class="line-chart">
                <img src="https://quickchart.io/chart?c={
                  type:'line',
                  data:{
                    labels:['测试一','测试二','测试三','测试四','测试五'],
                    datasets:[
                      {label:'任务总数',data:[12,19,14,17,21],borderColor:'rgba(75,192,192,1)',fill:false},
                      {label:'完成任务',data:[10,15,13,14,19],borderColor:'rgba(54,162,235,1)',fill:false},
                      {label:'未完成',data:[2,4,1,3,2],borderColor:'rgba(255,99,132,1)',fill:false}
                    ]
                  }
                }" alt="任务趋势图" />
                <div class="chart-label">任务变化趋势</div>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  </div>
</template>

<script>
import { Check } from '@element-plus/icons-vue'
import * as echarts from 'echarts';
import { onMounted, defineEmits, ref } from 'vue';
import L from 'leaflet';
import 'leaflet-draw';
import axios from 'axios';

const emit = defineEmits(['region-selected', 'regions-changed']);
const selectedRegions = ref([]);


export default {
  data() {
    return {
      currentTime: '',
    timer: null,
    showLeft: true,
    showRight: true,
    showBottom: true,
    deviceList: [], // 由后端获取
    selectedDeviceId: null,
    selectedDevice: {},
    filterStatus: '',
    filterBattery: '',
    filterCpu: '',
    runningTasks: [],
    };
  },
  mounted() {
    this.updateTime();
    this.timer = setInterval(this.updateTime, 1000);
    // 加载设备数据
    this.fetchDevices();

    const map = L.map('task-map').setView([22.2559, 113.5411], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 22,
    }).addTo(map);

    // 初始化 echarts
    this.$nextTick(() => {
      this.initCpuStorageChart();
      this.initNetBatteryChart();
      this.initRealtimeLineChart();
      this.initTaskDetailCharts();
    })

    
  },
  beforeUnmount() {
    clearInterval(this.timer);
  },

  computed: {
    signalColor() {
      if (this.signalDelay < 100) return 'limegreen';
      if (this.signalDelay < 200) return 'gold';
      return 'red';
    },
     filteredDevices() {
      return this.deviceList.filter(device => {
        const statusMatch = !this.filterStatus || device.status === this.filterStatus;
        const batteryMatch = !this.filterBattery || 
          (this.filterBattery === '高' && device.battery > 70) ||
          (this.filterBattery === '中' && device.battery >= 30 && device.battery <= 70) ||
          (this.filterBattery === '低' && device.battery < 30);
        const cpuMatch = !this.filterCpu ||
          (this.filterCpu === '低' && device.cpu_load < 30) ||
          (this.filterCpu === '中' && device.cpu_load >= 30 && device.cpu_load <= 70) ||
          (this.filterCpu === '高' && device.cpu_load > 70);
        
        return statusMatch && batteryMatch && cpuMatch;
      });
    },

    selectDevice(id) {
      this.selectedDeviceId = id;
      const device = this.deviceList.find(d => d.id === id);
      this.selectedDevice = device || {};
    },
  },

  methods: {
    async fetchDevices() {
    try {
      const res = await axios.get('http://localhost:5000/devicemanagement/devices');
      if (res.status === 200) {
        this.deviceList = res.data.map(device => ({
          id: device.id,
          name: device.name,
          status: device.status,
          device_class: device.type,
          role: device.team,
          battery: device.battery,
          cpu_load: device.cpu || 0, // 后端可以增加cpu字段
          description: device.description || '',
        }));
      }
    } catch (error) {
      console.error('获取设备数据失败:', error);
    }
    },

    updateTime() {
      this.currentTime = this.formatTime(new Date());
    },

    selectDevice(id) {
        this.selectedDeviceId = id;
        const device = this.deviceList.find(d => d.id === id);
        this.selectedDevice = device || {};
    },

    formatTime(dt) {
      const y = dt.getFullYear();
      const mt = dt.getMonth() + 1;
      const day = dt.getDate();
      const h = dt.getHours();
      const m = dt.getMinutes();
      const s = dt.getSeconds();
      return (
        y + "/" +
        this.appendZero(mt) + "/" +
        this.appendZero(day) + " " +
        this.appendZero(h) + ":" +
        this.appendZero(m) + ":" +
        this.appendZero(s)
      );
    },

    appendZero(num) {
      return num < 10 ? "0" + num : num;
    },
    
    applyFilters() {
      console.log('应用筛选条件:', {
        status: this.filterStatus,
        battery: this.filterBattery,
        cpu: this.filterCpu
      });
      // 筛选逻辑已在计算属性中实现
    },
    
    progressColor(percentage) {
      if (percentage < 30) return '#ff4d4f';
      if (percentage < 70) return '#faad14';
      return '#52c41a';
    },

    // 设备详情相关方法
    batteryColor(battery) {
      if (battery < 20) return '#ff4d4f';
      if (battery < 50) return '#faad14';
      return '#52c41a';
    },
    
    cpuLoadColor(load) {
      if (load > 80) return '#ff4d4f';
      if (load > 50) return '#faad14';
      return '#52c41a';
    },

    initCpuStorageChart() {
      const chart = echarts.init(document.getElementById('cpu-storage-chart'));
      chart.setOption({
        title: { text: 'CPU 与存储使用率', left: 'center' },
        tooltip: {},
        legend: { data: ['使用率'], top: '10%' },
        xAxis: {
          type: 'category',
          data: ['CPU', '存储']
        },
        yAxis: {
          type: 'value',
          max: 100
        },
        series: [{
          name: '使用率',
          type: 'bar',
          data: [65, 80],
          itemStyle: { color: '#409EFF' }
        }]
      });
    },

    initNetBatteryChart() {
      const chart = echarts.init(document.getElementById('net-battery-chart'));
      chart.setOption({
        title: { text: '网络与电量', left: 'center' },
        series: [
          {
            name: '电量',
            type: 'pie',
            radius: ['40%', '55%'],
            center: ['30%', '60%'],
            label: { formatter: '{b}: {d}%' },
            data: [
              { value: 85, name: '已用电量' },
              { value: 15, name: '剩余电量' }
            ]
          },
          {
            name: '网络',
            type: 'pie',
            radius: ['40%', '55%'],
            center: ['75%', '60%'],
            label: { formatter: '{b}: {d}%' },
            data: [
              { value: 50, name: '带宽使用' },
              { value: 50, name: '剩余带宽' }
            ]
          }
        ]
      });
    },

    initRealtimeLineChart() {
      const chart = echarts.init(document.getElementById('realtime-line-chart'));
      const option = {
        title: { text: '实时负载', left: 'center' },
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: Array.from({ length: 10 }, (_, i) => `T-${10 - i}`)
        },
        yAxis: {
          type: 'value',
          max: 100
        },
        series: [{
          name: '负载',
          type: 'line',
          data: [30, 35, 40, 55, 60, 50, 65, 70, 68, 75],
          areaStyle: {},
          smooth: true,
          itemStyle: { color: '#67C23A' }
        }]
      };

      chart.setOption(option);
    }
  },
  initTaskDetailCharts() {
    // 四个饼图数据（可换成动态数据）
    const pieConfigs = [
      { id: 'pie1', name: '已完成', value: 70, color: '#67C23A' },
      { id: 'pie2', name: '执行中', value: 20, color: '#409EFF' },
      { id: 'pie3', name: '失败任务', value: 10, color: '#F56C6C' },
      { id: 'pie4', name: '等待中', value: 5, color: '#E6A23C' }
    ];

    pieConfigs.forEach(cfg => {
      const chart = echarts.init(document.getElementById(cfg.id));
      chart.setOption({
        series: [{
          name: cfg.name,
          type: 'pie',
          radius: ['60%', '80%'],
          avoidLabelOverlap: false,
          label: {
            show: true,
            position: 'center',
            formatter: `{b}\n{c}%`,
            fontSize: 12
          },
          labelLine: { show: false },
          data: [
            { value: cfg.value, name: cfg.name, itemStyle: { color: cfg.color } },
            { value: 100 - cfg.value, name: '', itemStyle: { color: '#f0f0f0' } }
          ]
        }]
      });
    });

    // 折线图
    const lineChart = echarts.init(document.getElementById('line-chart'));
    lineChart.setOption({
      title: {
        text: '任务负载趋势',
        left: 'center',
        textStyle: { fontSize: 14 }
      },
      tooltip: { trigger: 'axis' },
      legend: {
        data: ['CPU使用', '内存使用', '任务数'],
        top: 20
      },
      xAxis: {
        type: 'category',
        data: ['T-5', 'T-4', 'T-3', 'T-2', 'T-1', '当前']
      },
      yAxis: { type: 'value', max: 100 },
      series: [
        {
          name: 'CPU使用',
          type: 'line',
          data: [50, 60, 55, 70, 65, 75],
          smooth: true,
          lineStyle: { color: '#67C23A' }
        },
        {
          name: '内存使用',
          type: 'line',
          data: [40, 45, 50, 55, 60, 65],
          smooth: true,
          lineStyle: { color: '#409EFF' }
        },
        {
          name: '任务数',
          type: 'line',
          data: [10, 15, 12, 18, 20, 22],
          smooth: true,
          lineStyle: { color: '#E6A23C' }
        }
      ]
    });
  }
};


</script>

<style scoped>
a {
  text-decoration: none;
  color: #399bff;
}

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
  height: 20px;
  justify-content: center;
  line-height: 1;
  list-style: none;
  overflow: hidden;
  padding: 0 16px;
  margin-right: 4px;
  position: relative;
  text-align: center;
  text-decoration: none;
  text-shadow: 0 0 5px rgba(100, 200, 255, 0.8);
  transition: all 0.3s ease;
  user-select: none;
  white-space: nowrap;
}

.imageButton {
  align-items: center;
  appearance: none;
  background-image: url('/img/header-4.png');
  background-size: cover;
  /* 图片填满整个按钮区域 */
  background-repeat: no-repeat;
  /* 不重复 */
  background-position: center;
  /* 居中对齐 */

  border: none;
  /* 去掉边框 */
  background-color: rgba(1, 19, 92, 0.4);
  /* background-color: #1288e7; */
  /* border-radius: 4px; */
  border-width: 0;
  /* box-shadow: rgba(45, 35, 66, 0.2) 0 2px 4px, rgba(45, 35, 66, 0.15) 0 7px 13px -3px, #27408B 0 -3px 0 inset; */
  box-sizing: border-box;
  color: #FFF;
  cursor: pointer;
  display: inline-flex;
  font-family: "JetBrains Mono", monospace;
  height: 20px;
  justify-content: center;
  line-height: 1;
  list-style: none;
  overflow: hidden;
  padding-left: 16px;
  padding-right: 16px;
  margin-right: 4px;
  position: relative;
  text-align: left;
  text-decoration: none;
  transition: box-shadow .15s, transform .15s;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  white-space: nowrap;
  will-change: box-shadow, transform;
  font-size: 15px;
}

.niceButton6 {
  align-items: center;
  appearance: none;
  background-color: #1288e7;
  border-radius: 4px;
  border-width: 0;
  box-shadow: rgba(45, 35, 66, 0.2) 0 2px 4px, rgba(45, 35, 66, 0.15) 0 7px 13px -3px, #27408B 0 -3px 0 inset;
  box-sizing: border-box;
  color: #FFF;
  cursor: pointer;
  display: inline-flex;
  font-family: "JetBrains Mono", monospace;
  height: 120px;
  justify-content: center;
  line-height: 1;
  list-style: none;
  overflow: hidden;
  padding-left: 4px;
  padding-right: 4px;
  margin-right: 4px;
  position: relative;
  text-align: left;
  text-decoration: none;
  transition: box-shadow .15s, transform .15s;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  white-space: nowrap;
  will-change: box-shadow, transform;
  font-size: 15px;
}

.niceButton7 {
  align-items: center;
  appearance: none;
  background-color: #1288e7;
  border-radius: 4px;
  border-width: 0;
  box-shadow: rgba(45, 35, 66, 0.2) 0 2px 4px, rgba(45, 35, 66, 0.15) 0 7px 13px -3px, #27408B 0 -3px 0 inset;
  box-sizing: border-box;
  color: #FFF;
  cursor: pointer;
  display: inline-flex;
  font-family: "JetBrains Mono", monospace;
  height: 16px;
  justify-content: center;
  line-height: 1;
  list-style: none;
  overflow: hidden;
  padding-left: 60px;
  padding-right: 60px;
  margin-right: 4px;
  position: relative;
  text-align: left;
  text-decoration: none;
  transition: box-shadow .15s, transform .15s;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  white-space: nowrap;
  will-change: box-shadow, transform;
  font-size: 15px;
}

.edge-button {
  position: absolute;
  z-index: 3;
}

.left-btn {
  top: 50%;
  left: 0;
  transform: translateY(-50%);
}

.right-btn {
  top: 50%;
  right: 0;
  transform: translateY(-50%);
}

.bottom-btn {
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
}

.time {
  line-height: .75rem;
  color: rgba(255, 255, 255, .9);
  font-size: 19px;
  font-family: electronicFont;
  padding-right: .1rem;
  /* 右侧留白 */

}

.container {
  display: flex;
  flex-direction: column;
  background-image: url('/img/bg2.png');
  background-size: 100% 100%;
  background-position: center center;
  background-repeat: no-repeat;
  height: 100vh;
}

.head {
  height: 4%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* background: rgba(30, 171, 222, 0.8);  */
  color: white;
  font-size: 28px;
  font-weight: bold;
  padding: 0 20px;
}

.left-zone {
  flex: 0 0 25%;
  display: flex;
  align-items: center;
  justify-content: center;
  /* 右区域内容居中 */
}

.right-zone {
  flex: 0 0 25%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.center-zone {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* .title {
  font-family: 'Orbitron', sans-serif;
  font-size: 42px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase; 
  background: linear-gradient(90deg, #00ffe0, #008cff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 10px #00ffe0, 0 0 20px #008cff;
} */

.title {
  font-size: 36px;
  font-weight: bold;
}

.main {
  flex-grow: 1;
  /* background: rgba(52, 4, 247, 0.96);  */
  padding: 20px;
  overflow-y: auto;
}

.task-map-container {
  position: relative;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
.overlay {
  position: absolute;
  display: flex;
  flex-direction: column;
  color: rgba(125, 183, 237, 0.96);
  padding: 10px;
  border-radius: 8px;
  z-index: 3;
  height: 100%;
}

.left-overlay {
  top: 0px;
  left: 0px;
  width: 24%;
  height: 100%;
}

.right-overlay {
  top: 0px;
  right: 0px;
  width: 24%;
  height: 100%;
}

.bottom-overlay {
  display: flex;
  bottom: 0px;
  left: 24.3%;
  width: 50%;
  height: 100%;
  top: 0px;
  right: 0px;
  height: 100%;
}

.section {
  flex: 1;
  display: block;
  padding: 15px;
  text-align: left;
  vertical-align: top;
  margin: 3px 0;
  background-image: url('/img/kuang4.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  overflow: hidden;
}

.section_header {
  display: flex;
  align-items: center;
  padding: 10px;
  font-size: 16px;
  margin-bottom: 2px;
  height: 9%;
}

.section_main {
   max-height: 200px;
  display: flex;
  padding: 5px;
  height: 80%;
  overflow-y: auto;
}

.section_main2 {
  display: flex;
  padding: 0px;
  height: 87%;
}

.section_main_left,
.section_main_right {
  flex: 6;
  box-sizing: border-box;
  padding: 5px;
  height: 100%;
}

.section_main_left {
  flex: 4;
}

.middle-section {
  height: 33.3%;
}

.top-section {
  height: 33.3%;
}

.button-section {
  height: 33.3%;
}

.alltitle {
  font-size: .3rem;
  color: #fff;
  line-height: .5rem;
  position: relative;
  padding-left: .15rem
}

.alltitle:before {
  position: absolute;
  height: .2rem;
  width: 4px;
  background: #49bcf7;
  border-radius: 5px;
  content: "";
  left: 0;
  top: 50%;
  margin-top: -.1rem;
}

.device-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  color: #fff;
  table-layout: fixed;
}

.device-table th,
.device-table td {
  border: 1px solid rgba(255, 255, 255, 0.9);
  padding: 1px 2px;
  text-align: center;
  word-wrap: break-word;
  word-break: break-word;
  height: 21px;
}

.device-table th {
  background-color: rgba(34, 0, 255, 0.3);
}

.device-table thead th {
  position: sticky;
  top: 0;
  background-color: rgba(34, 0, 255, 1);
  z-index: 1;
}

.percentage-value {
  display: block;
  margin-top: 10px;
  font-size: 28px;
}

.percentage-label {
  display: block;
  margin-top: 10px;
  font-size: 12px;
}

.filter-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 5px;
}

.filter-group label {
  color: white;
  min-width: 60px;
}

.filter-group select {
  background-color: rgba(1, 19, 92, 0.6);
  color: white;
  border: 1px solid #1c3ddf;
  border-radius: 4px;
  padding: 2px 5px;
}

.device-table tr.active {
  background-color: #409EFF;
  color: white;
  cursor: pointer;
}

.device-table tr:hover {
  background-color: rgba(34, 0, 255, 0.5);
}
/* 保持原有样式... */

.device-info-content {
  justify-content: center;
  align-items: center;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.device-image {
  flex: 0.25;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
}

.device-img {
  max-width: 90%;
  max-height: 100%;
  object-fit: contain;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
}

.device-details {
  width: 100%;
  max-width: 600px; /* 限制最大宽度 */
  background-color: rgba(1, 19, 92, 0.3);
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.1);
}

.detail-row {
  display: flex;
  margin-bottom: 8px;
  max-width: 100%;
  max-height: 100%;
}

.detail-label {
  width: 100px;
  color: rgba(255, 255, 255, 0.7);
}

.detail-value {
  flex: 1;
}

.status-online {
  color: #52c41a;
}

.status-offline {
  color: #8c8c8c;
}

.status-fault {
  color: #ff4d4f;
}

.device-description {
  margin-top: 10px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  line-height: 1.5;
}

/*右侧*/
.chart-container {
  padding: 10px;
}

.bar-chart .bar-label {
  font-size: 14px;
  margin: 6px 0 2px;
  color: rgba(255, 255, 255, 0.8);
}

.bar-chart .bar {
  width: 100%;
  height: 12px;
  background-color: #e0e0e0;
  border-radius: 6px;
  margin-bottom: 10px;
}

.bar-fill {
  height: 100%;
  background-color: rgba(172, 52, 196, 0.8);
  border-radius: 6px;
}

.circle-container {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding-top: 10px;
}

.circle-label {
  text-align: center;
  font-size: 14px;
  margin-top: 5px;
  color: rgba(255, 255, 255, 0.8);
}

.circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: conic-gradient(#67C23A 0% 85%, #f0f0f0 85% 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.circle-inner {
  font-size: 16px;
  font-weight: bold;
  color: rgba(53, 139, 197, 0.8);
}

.line-chart {
  position: relative;
  width: 100%;
  height: 100px;
}

.line-background svg {
  width: 100%;
  height: 100%;
}

.line-caption {
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 5px;
}

/*中间下部*/
.task-visualization-container {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  height: 100%;
}

.pie-charts {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
  max-width: 240px;
  overflow-y: auto;
}

.pie-chart {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pie-chart img {
  width: 100px;
  height: 100px;
  object-fit: contain;
}

.line-chart {
  flex: 2;
  max-width: calc(100% - 200px); /* 避免挤出 */
  padding-left: 0px;
  overflow: auto;
}

.line-chart img {
  width: 100%;
  height: auto;
  max-height: 400px;
  object-fit: contain;
}

.chart-label {
  font-size: 13px;
  margin-top: 4px;
  color: #555;
  text-align: center;
}

/*按钮*/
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

</style>