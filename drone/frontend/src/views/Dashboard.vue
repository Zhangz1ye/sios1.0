<template>
    <div class="container mx-auto px-4 py-6 relative z-10">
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
          <router-link to="/sys/front/map"><button class="niceButton5"><span>任务分配</span></button></router-link>
          <router-link to="/CSP/task"><button class="niceButton5"><span>地图构建</span></button></router-link>
        </div>
        <div class="center-zone">
        </div>
        <div class="right-zone">
         <router-link to="/CSP/front/result_page"><button
                class="niceButton5"><span>集群控制</span></button></router-link>
        <router-link to="/sys"><button class="niceButton5"><span>目标监测</span></button></router-link>
        </div>
      </div>
      <div class="main">
        <div class="task-map-container">
          <div id="task-map"></div>
          
          <div v-if="showLeft" class="overlay left-overlay">
            <div class="section top-section">
              监控视频
            </div>
            <div class="section middle-section">
              <div class="section_header">
                设备列表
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
                    <tr v-for="device in deviceList" :key="device.id">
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
            <div class="section bottom-section">
              <div class="section_header">
                异常预警
              </div>
              <div class="section_main2">
                <div class="section_main_left1">
                  
                </div>
                <div class="section_main_right1">
                  
                </div>
              </div>
            </div>
          </div>
          <button class="niceButton6 edge-button left-btn" @click="toggleLeft">
          {{ showLeft ? '←' : '→' }}
          </button>
          <div class="overlay right-overlay" v-if="showRight">
            
            <div class="section top-section">
              地图全景缩略图
            </div>
            <div class="section middle-section">
              <div class="section_header">
                任务进度
              </div>
              <div class="section_main2">
                <div class="section_main_left">
                  <div id="echart1" style="width: 120px; height: 120px;"></div>
                  <p style="text-align: center; color:#FFF;; margin-top: 0px;">总任务完成度</p>
                </div>
                <div class="section_main_right">
                  <div id="echart2" style="width: 100%; height: 120px; margin-top: 20px;"></div>
                </div>
              </div>
            </div>
            <div class="section bottom-section">
              任务效能分析
            </div>
          </div>
          <button class="niceButton6 edge-button right-btn" @click="toggleRight">
          {{ showRight ? '→' : '←' }}
          </button>
          <div class="overlay bottom-overlay" v-if="showBottom">
            
            <div class="section">
              算力与存储
            </div>
            <div class="section">
              电量与信号
            </div>
          </div> 
          <button class="niceButton7 edge-button bottom-btn" @click="toggleBottom">
          {{ showBottom ? '↓' : '↑' }}
          </button>
        </div>
      </div>  
    </div>
</template>

<script>
// import AppHeader from '@/components/layout/AppHeader.vue';
// import AppFooter from '@/components/layout/AppFooter.vue';
// import CommandHub from '../components/Dashboard/CommandHub.vue';
// import MissionStatus from '../components/Dashboard/MissionStatus.vue';
// import VehicleStatus from '../components/Dashboard/VehicleStatus.vue';
// import TaskNetwork from '../components/Dashboard/TaskNetwork.vue';
// import TacticalMap from '../components/Dashboard/TacticalMap.vue';
// import SciFiButton from '../components/ui/SciFiButton.vue';
// import RealTimeMap from '../components/TaskAssign/TaskAssignView.vue';
// import { mapActions } from 'vuex';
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
      showBottom: true ,
      deviceList: [],
    };
  },
  mounted() {
    this.updateTime();
    this.timer = setInterval(this.updateTime, 1000);
    const map = L.map('task-map').setView([22.2559, 113.5411], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 22,
    }).addTo(map);
     // 加载设备列表
    this.fetchDeviceList();
    // 初始化 echarts
    this.$nextTick(()=>{
      this.initEchart1();
      this.initEchart2();
    })
  },
  beforeUnmount() {
    clearInterval(this.timer);
    if (this.echart1) {
    window.removeEventListener('resize', this.echart1.resize);
    this.echart1.dispose();
    }
    if (this.echart2) {
      window.removeEventListener('resize', this.echart2.resize);
      this.echart2.dispose();
    }
  },
  methods: {
    updateTime() {
      this.currentTime = this.formatTime(new Date());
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
    toggleLeft() {
      this.showLeft = !this.showLeft;
    },
    toggleRight() {
      this.showRight = !this.showRight;
      if(this.showRight){
        if(this.echart1){
          this.echart1.resize();
        }
        if(this.echart2){
          this.echart2.resize();
        }
      }
    },
    toggleBottom() {
      this.showBottom = !this.showBottom;
    },
    // 使用axios获取设备列表
    fetchDeviceList() {
        axios
          .get('/device_list') //这里是后端实际接口
          .then(response => {
            this.deviceList = response.data; // 假设后端返回是数组
            console.log("Success!")
          })
          .catch(error => {
            console.error("获取设备列表失败：", error);
          });
    },
    initEchart1(){
    this.echart1 = echarts.init(document.getElementById('echart1'));
    const option = {
      title: {
        text: '14%',
        x: 'center',
        y: 'center',
        textStyle: {
          fontWeight: 'normal',
          color: '#0580f2',
          fontSize: 24
        }
      },
      color: ['rgba(176, 212, 251, .1)'],
      series: [
        {
          name: 'Line 1',
          type: 'pie',
          clockWise: true,
          radius: ['75%', '85%'],
          itemStyle: {
            normal: {
              label: { show: false },
              labelLine: { show: false }
            }
          },
          hoverAnimation: false,
          data: [
            {
              value: 14,
              name: '01',
              itemStyle: {
                normal: {
                  color: {
                    colorStops: [
                      {
                        offset: 0,
                        color: '#00cefc'
                      },
                      {
                        offset: 1,
                        color: '#367bec'
                      }
                    ]
                  },
                  label: { show: false },
                  labelLine: { show: false }
                }
              }
            },
            {
              name: '86',
              value: 86 // 注意：这里原来是20，应该是补足剩余的百分比
            }
          ]
        }
      ],
    };
    this.echart1.setOption(option);
    window.addEventListener('resize', () => this.echart1.resize());
    },
    initEchart2(){
      this.echart2 = echarts.init(document.getElementById('echart2'));
      const option = {
           
              grid: {
                  left: '4%',
                  top:'1%',
                  right: '15%',
                  bottom: '0%',
                  containLabel: true
              },
              xAxis: [{
                  show: false,
              }],
              yAxis: [{
                      axisTick:'none',
                      axisLine:'none',
                      offset:'7',
                      axisLabel: {
                              textStyle: {
                                  color: 'rgba(255,255,255,.6)',
                                  fontSize:'10',
                              }
                          },
                      data: ['侦察1','营救1','探测','侦察2','营救2']

                  }, {
                      axisTick:'none',
                      axisLine:'none',
                      axisLabel: {
                              textStyle: {
                                color: 'rgba(255,255,255,.6)',
                                  fontSize:'14',
                              }
                          },
                      data: []

                       },{
                      name:'单位：件',
                          nameGap:'50',
                          nameTextStyle:{
                            color: 'rgba(255,255,255,.6)',
                              fontSize:'16',
                          },
                      axisLine:{
                        lineStyle:{
                          color:'rgba(0,0,0,0)'
                        }
                      },
                      data: [],
              }],
              series: [{
                  name: '条',
                  type: 'bar',
                  yAxisIndex: 0,
                  data: [100,45,79,21,55],
                  label:{
                        normal:{
                          show:true,
                          position:'right',
                          formatter:function(param){
                            return param.value + '%';
                          },
                          textStyle:{
                            color: 'rgba(255,255,255,.8)',
                             fontSize:'8',
                          }
                        }
                  },
                  barWidth: 15,
                  itemStyle: {
                      normal: {
                          color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [{
                                  offset: 0,
                                  color: '#03c893'
                              },
                              {
                                  offset: 1,
                                  color: '#0091ff'
                              }
                          ]),
                          barBorderRadius: 15,
                      }
                  },
                  z: 2
              }, {
                  name: '白框',
                  type: 'bar',
                  yAxisIndex: 1,
                  barGap: '-100%',
                  data: [99.5,99.5,99.5,99.5,99.5],
                  barWidth: 15,
                  itemStyle: {
                      normal: {
                        color:'rgba(0,0,0,.2)',
                          barBorderRadius:15,
                      }
                  },
                  z: 1
              }]
     };
      this.echart2.setOption(option);
      window.addEventListener('resize', () => this.echart2.resize());
    }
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

    border: none; /* 去掉边框 */

    background-color: #1288e7;
    border-radius: 4px;
    border-width: 0;
    box-shadow: rgba(45, 35, 66, 0.2) 0 2px 4px, rgba(45, 35, 66, 0.15) 0 7px 13px -3px, #27408B 0 -3px 0 inset;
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


.imageButton {
    align-items: center;
    appearance: none;
    background-image: url('/img/header-4.png');
    background-size: cover; /* 图片填满整个按钮区域 */
    background-repeat: no-repeat; /* 不重复 */
    background-position: center; /* 居中对齐 */

    border: none; /* 去掉边框 */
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
  padding-right: .1rem;     /* 右侧留白 */
  
}

.container {
  display: flex;
  flex-direction: column;
  background-image: url('/img/bg2.png'); /* 替换为你的图片路径 */
  background-size: 100% 100%;  /* 覆盖整个容器 */
  background-position: center center; /* 居中显示 */
  background-repeat: no-repeat; /* 不重复平铺 */
  height: 100vh; /* 占满整屏（如果需要） */

}

.head {
  height: 7%; /* 占容器高度的 10%，你可以根据需求调，比如 8%、12% */
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* 半透明背景，如果想要 */
  /* background: rgba(30, 171, 222, 0.8);  */
  color: white;
  font-size: 28px;
  font-weight: bold;
  padding: 0 20px; /* 给左右留点空隙 */
}
.left-zone {
  flex: 0 0 25%; /* 固定宽度 25%，可根据需要修改 */
  display: flex;
  align-items: center;
  justify-content: center; /* 右区域内容居中 */
}
.right-zone {
  flex: 0 0 25%; /* 固定宽度 25%，可根据需要修改 */
  display: flex;
  justify-content: center; /* 右区域内容居中 */
  align-items: center;
}
.center-zone {
  flex: 1; /* 自动填充剩余空间 */
  display: flex;
  justify-content: center; /* 内部居中 */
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

.buttonzone {
  height: 1%; /* 占容器高度的 10%，你可以根据需求调，比如 8%、12% */
  display: flex;
  align-items: center;
  justify-content: center;
   /* 半透明背景，如果想要 */
  /* background: rgba(47, 11, 147, 0.5); */
  color: white;
  font-size: 28px;
  font-weight: bold;
}

/* 新增main区域 */
.main {
  flex-grow: 1; /* 占据剩余所有空间 */
  /* 你可以换成想要的背景 */
  /* background: rgba(255, 255, 255, 0.1);  */
  padding: 20px;
  overflow-y: auto; /* 内容多时允许滚动 */
}
.task-map-container {
  position: relative;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

#task-map {
  height: 100%;
  width: 100%;
  filter: brightness(0.9) contrast(1.2);
  border: 2px solid #1c3ddf;
  box-shadow: 0 0 15px #0e4ad7;
  z-index: 1;
}
.overlay {
  position: absolute;
  display: flex;
  flex-direction: column; /* 垂直排列 */
  /* 半透明背景，可以根据需求修改 */
  /* background: rgba(0, 0, 0, 0.6);  */
  color: white;
  padding: 10px;
  border-radius: 8px;
  z-index: 3;
  height: 100%; 
}

.left-overlay {
  top: 0px;
  left: 0px;
  width: 24%;
  height:100%;
}

.right-overlay {
  top: 0px;
  right: 0px;
  width: 24%;
  height:100%;
}

.bottom-overlay {
  display: flex;
  flex-direction: row;  
  bottom: 0px;
  left:24.3%;
  /* left: 22%;
  right:22%; */
  width: 50%;
  height:30%;
}
.section {
  flex: 1;  /* 不允许在垂直方向上拉伸 */
  display: block; 
  padding: 15px; /* 根据需要调整 */
  text-align: left; /* 确保文字靠左 */
  vertical-align: top; /* 对于内联元素，垂直顶部 */
 
  margin: 5px 0; /* 每个区域上下间隔 */
  /* background: rgba(1, 19, 92, 0.4); */
  background-image: url('/img/kuang8.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  overflow: hidden;  /* 避免内容溢出 */
}
.section_header {
  display: flex;
  align-items: center;
  /* 可自定义背景 */
  /* background-color: rgba(255, 0, 0, 0.3);  */
  padding: 10px;  /* 标题区域的内边距 */
  font-size: 16px; /* 标题文字大小 */
  margin-bottom: 2px; /* 与 main 区域的间隔 */
  height:2%;
}
.section_main{
  display: flex;
  padding: 5px; /* 内容区域的内边距 */
  /* 主体区域的背景 */
  /* background-color: rgba(34, 255, 0, 0.4);  */
  height: 80%; /* 主体区域的高度 */
  overflow-y: auto; /* 让内容部分在超出时可以滚动 */
}
.section_main2{
  display: flex;
  padding: 0px; /* 内容区域的内边距 */
  /* 主体区域的背景 */
  /* background-color: rgba(34, 255, 0, 0.4);  */
  height: 87%; /* 主体区域的高度 */
}
.section_main_left,
.section_main_right{
  flex: 6; /* 右部分占 6/10 的宽度 */
  box-sizing: border-box; /* 避免 padding 或 border 撑大 */
  padding: 5px; /* 内容区域的内边距 */
  /* 主体区域的背景 */
  background-color: rgba(255, 0, 0, 0.4); 
  height: 100%; /* 主体区域的高度 */
}
.section_main_left{
  flex: 4; /* 左部分占 4/10 的宽度 */
  background-color: rgba(72, 0, 255, 0.4); 
}
.section_main_right1,
.section_main_left1{
  flex: 6; /* 右部分占 6/10 的宽度 */
  box-sizing: border-box; /* 避免 padding 或 border 撑大 */
  padding: 5px; /* 内容区域的内边距 */
  /* 主体区域的背景 */
  background-color: rgba(255, 0, 0, 0.4); 
  height: 100%; /* 主体区域的高度 */
}
.section_main_right1{
  flex: 4; /* 左部分占 4/10 的宽度 */
  background-color: rgba(72, 0, 255, 0.4); 
}
.middle-section {
  height: 33.3%; 
}
.top-section{
  height: 33.3%; 
}
.button-section{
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
  table-layout: fixed; /* 使表格列宽自适应 */
}

.device-table th,
.device-table td {
  border: 1px solid rgba(255, 255, 255, 0.9);
  padding: 1px 2px;
  text-align: center;
  word-wrap: break-word; /* 防止内容过长溢出 */
  word-break: break-word;
  height: 21px;
}

.device-table th {
  background-color: rgba(34, 0, 255, 0.3);
}


</style>