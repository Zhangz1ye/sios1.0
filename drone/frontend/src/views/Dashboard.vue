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
          <router-link to="/task"><button class="niceButton5"><span>任务分配</span></button></router-link>
          <router-link to="/mapping"><button class="niceButton5"><span>地图构建</span></button></router-link>
          <router-link to="/management"><button class="niceButton5"><span>资源监测</span></button></router-link>
        </div>
        <div class="center-zone">
        </div>
        <div class="right-zone">
         <router-link to="/swarm"><button
                class="niceButton5"><span>集群控制</span></button></router-link>
        <router-link to="/object"><button class="niceButton5"><span>目标监测</span></button></router-link>
        <router-link to="/setting"><button class="niceButton5"><span>系统设置</span></button></router-link>
        </div>
      </div>
      <div class="main">
        <div class="task-map-container">
          <div id="task-map"></div>
          
          <div v-show="showLeft" class="overlay left-overlay">
            <div class="section top-section">
              <div class="section_header warning-info">
                监控视频
              </div>
              <div class="section_main">
              <div class="video-grid">
                <video src="/videos/test1.mp4" controls autoplay muted></video>
                <video src="/videos/test2.mp4" controls autoplay muted></video>
                <video src="/videos/test1.mp4" controls autoplay muted></video>
                <video src="/videos/test2.mp4" controls autoplay muted></video>
              </div>
            </div>
            </div>
            <div class="section2 middle-section">
              <div class = "table-container"> 

                <table class="device-table">
                  <thead>
                    <tr>
                      <th>编号</th>
                      <th>名称</th>
                      <th>类型</th>
                      <th>角色</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="device in deviceList" :key="device.id">
                      <td>{{ device.id }}</td>
                      <td>{{ device.name }}</td>
                      
                      <td>{{ device.device_class }}</td>
                      <td>{{ device.role }}</td>
                      <td>
                        <span class="status-indicator" :class="{'online': device.status == 1}"></span>

            
                      </td>
                    </tr>
                  </tbody>
                </table>

              </div>


            </div>
            <div class="section bottom-section">
              <div class="section_header warning-info">
                异常预警
              </div>
               <div class="section_main2">
                <div class="section_main_left1">
                  <div id="echart3" style="width: 100%; height: 120px; margin-top: 20px;"></div>
                </div>
                <div class="section_main_right1 warning-info">
                  <span class="warning-label"> 当前预警数 </span>
                  
                  <span class="warning-number">{{ currentWarningCount }}</span>
                  <span class="warning-label">累计预警数</span>
                  <span class="warning-number">{{ totalWarningCount }}</span>
                </div>
              </div>
            </div>
          </div>
          <button class="niceButton6 edge-button left-btn" @click="toggleLeft">
          {{ showLeft ? '←' : '→' }}
          </button>
          <div class="overlay right-overlay" v-show="showRight">
            
            <div class="section top-section">
              <div class="section_header warning-info">
                地图全景缩略图

              </div>
                <div class="section_main">
                  <div id="mini-map"></div>
                </div>
            </div>
            <div class="section middle-section">
              <div class="section_header warning-info">
                任务进度
              </div>

              <div class="section_main2">
                <div class="section_main_left">
                  <div id="echart1" style="width: 100%; height: 70%;"></div>
                  <span class="warning-label" style="text-align: center;margin-top: 50x;"> 总任务完成度 </span>
                </div>
                <div class="section_main_right">
                  <div class="scroll-container">
                    <div id="echart2" style="width: 100%; height:200px;"></div>
                  </div>
                </div>
              </div>
            </div>
            <div class="section bottom-section warning-info">
              任务效能分析
              <div id="echart6" style="width: 100%; height:100%; margin-top: 10px;"></div>
            </div>
          </div>
          <button class="niceButton6 edge-button right-btn" @click="toggleRight">
          {{ showRight ? '→' : '←' }}
          </button>
          <div class="overlay bottom-overlay" v-show="showBottom">
            
            <div class="section">
              <div class="section_header warning-info">
                算力与存储
              </div>
              <div class="section_main2">
                <div class="section_main_left2 warning-info">
                   <div id="echart4" style="width: 100%; height:100%; margin-top: 10px;"></div>
                    <span class="warning-label" style="text-align: center;margin-top: 0px;"> CPU使用率(%) </span>
                </div>
                <div class="section_main_right2 warning-info">
                  <div id="echart5" style="width: 100%; height: 100%;"></div>
                    <span class="warning-label" style="text-align: center;margin-top: 0px;"> 内存占用 </span>
            
                </div>
              </div>
            </div>
            <div class="section">
              <div class="section_header warning-info">
              电量与信号
              </div>
              <div class="section_main2">
                <div class="section_main_left3 warning-info">

                  <div style="height:90px;">
                    <el-progress type="dashboard" :percentage="80" status="success">
                      <template #default="{ percentage }">
                        <span class="percentage-value">{{ percentage }}%</span>
                      </template>
                    </el-progress>
                  </div>
                  <span class="warning-label" style="text-align: center;margin-top: 15px;"> 电量 </span>
                </div>
                <div class="section_main_right3 warning-info">


                  <div id="delayChart" style="width: 100%; height: 70%; "></div>
                  <span class="warning-label" style="text-align: center;margin-top: -5px;"> 带宽延迟 </span>

                </div>
              </div>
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
      //设备列表
      deviceList: [],
      currentWarningCount: 0,
      totalWarningCount: 13,
      vehiclePositions: [
        [10,20],
        [30,40],
        [15,11],
        [77,34]
      ],
      
      signalDelay: 0, // 当前延迟
      delayData: [], // 记录20s内延迟
      timeStamps: [], // 对应时间戳
      delayChart: null,

      //任务名称以及任务完成度
      taskList: [],
    };
  },
  mounted() {
    this.initDelayChart(); // ✅ 初始化 delay 折线图
    this.startUpdatingDelayChart();    
    this.updateTime();
    this.timer = setInterval(this.updateTime, 1000);
    const map = L.map('task-map').setView([22.3495, 113.5863], 15);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 22,
      attribution: 'Tiles © Esri'
    }).addTo(map);

    const miniMap = L.map('mini-map').setView([22.3495, 113.5863], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 22,
      
    }).addTo(miniMap);
     // 加载设备列表
    this.fetchDeviceList();
    //加载任务列表
    this.fetchTaskList();
    // 初始化 echarts
    this.$nextTick(()=>{
      this.initEchart1();
      // this.initEchart2();
      this.initEchart3();
      this.initEchart4();
      this.initEchart5();
      this.initEchart6();

      // this.initEchart8();
      // this.initEchart9();
      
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
    if (this.echart3) {
      window.removeEventListener('resize', this.echart3.resize);
      this.echart3.dispose();
    }
    if (this.echart4) {
      window.removeEventListener('resize', this.echart4.resize);
      this.echart4.dispose();
    }
    if (this.echart5) {
      window.removeEventListener('resize', this.echart5.resize);
      this.echart5.dispose();
    }
    if (this.echart6) {
      window.removeEventListener('resize', this.echart6.resize);
      this.echart6.dispose();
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
        this.$nextTick(()=>{
          this.resizeEcharts();
        });
      }
    },
    toggleBottom() {
      this.showBottom = !this.showBottom;
      if(this.showRight){
        this.$nextTick(()=>{
          this.resizeEcharts();
        });
      }
    },
    // 使用axios获取设备列表
    fetchDeviceList() {
      
        axios.get('/api/dashboard/device_list') //这里是后端实际接口
        .then(response => {
          
            if (response.headers['content-type'].includes('application/json')) {

                if (response.data.code === 0) {  // 检查业务状态码
                    this.deviceList = response.data.data;
                    // console.log("设备数据：", this.deviceList);
                } else {
                    console.error("业务逻辑错误：", response.data.msg);
                }
            } else {
                console.error("非JSON响应：", response.data);
            }
        })
        .catch(error => {
            if (error.response) {
                console.error(`HTTP错误 ${error.response.status}:`, 
                            error.response.data);
            } else {
                console.error("网络错误：", error.message);
            }
        });
    },
    // 使用axios获取任务列表
    fetchTaskList() {
        axios.get('/api/dashboard/task_list') //这里是后端实际接口
        .then(response => {
            if (response.headers['content-type'].includes('application/json')) {
                if (response.data.code === 0) {  // 检查业务状态码
                    this.taskList = response.data.data;
                    this.$nextTick(() => {
                      this.initEchart2(); // 数据获取后初始化
                    });
                    console.log("任务数据：", this.taskList);
                } else {
                    console.error("业务逻辑错误：", response.data.msg);
                }
            } else {
                console.error("非JSON响应：", response.data);
            }
        })
        .catch(error => {
            if (error.response) {
                console.error(`HTTP错误 ${error.response.status}:`, 
                            error.response.data);
            } else {
                console.error("网络错误：", error.message);
            }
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
      const chartDom = document.getElementById('echart2');
      this.echart2 = echarts.init(chartDom);
      if (!this.taskList || this.taskList.length === 0) {
        console.warn("任务数据未就绪，延迟初始化");
        return;
      }
      
      var names = this.taskList.map(task => task.name);
       

      var completion = this.taskList.map(task => task.completion_rate);
      console.log("Completion:",completion)
      const backgroundData = new Array(completion.length).fill(100);
     
      const option = {
           
              grid: {
                  left: '5%',
                  top:'10%',
                  right: '5%',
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
                      data: names,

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
                  data: completion,
                 
                  label:{
                        normal:{
                          show:true,
                          position: [10, 5], // x偏移10px，y偏移-10px（向上）
                          // position:'right',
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
                  data: backgroundData,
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
    },
    initEchart3(){
      this.echart3 = echarts.init(document.getElementById('echart3'));
      const option = {
  //  backgroundColor: '#00265f',
          tooltip: {
              trigger: 'axis',
              axisPointer: {
                  type: 'shadow'
              }
          },
          grid: {
              left: '0%',
          top:'10px',
              right: '0%',
              bottom: '4%',
            containLabel: true
          },
          xAxis: [{
              type: 'category',
                data: ['设备故障', '通信中断', '电量不足', '任务超时'],
              axisLine: {
                  show: true,
              lineStyle: {
                      color: "rgba(255,255,255,.1)",
                      width: 1,
                      type: "solid",
                    
                  },
              },
          
              axisTick: {
                  show: false,
              },
          axisLabel:  {
                      interval: 0,
                    // rotate:50,
                      show: true,
                      splitNumber: 15,
                      textStyle: {
                color: "rgba(255,255,255,.6)",
                          fontSize: '9',
                      },
                  },
          }],
          yAxis: [{
              type: 'value',
              name: '预警数量',
              nameTextStyle:{
                color: "rgba(255,255,255,.1)",
                fontSize: '10',
              },
              nameLocation: 'middle',
              nameGap: 10,
              axisLabel: {
                //formatter: '{value} %'
            show:true,
            textStyle: {
                color: "rgba(255,255,255,.6)",
                          fontSize: '12',
                      },
              },
              axisTick: {
                  show: false,
              },
              axisLine: {
                  show: true,
                  lineStyle: {
                      color: "rgba(255,255,255,.1	)",
                      width: 1,
                      type: "solid"
                  },
              },
              splitLine: {
                  lineStyle: {
                    color: "rgba(255,255,255,.1)",
                  }
              }
          }],
          series: [
          {
              type: 'bar',
              data: [1, 6, 2, 4],
              barWidth:'60%', //柱子宽度
            // barGap: 1, //柱子之间间距
              itemStyle: {
                  normal: {
                      color:'#2f89cf',
                      opacity: 1,
              barBorderRadius: 5,
                  }
              }
          }
          
        ]
      };
      this.echart3.setOption(option);
      window.addEventListener('resize', () => this.echart3.resize());
    },
    initEchart4(){
      this.echart4 = echarts.init(document.getElementById('echart4'));
      const option = {
        title: {

            x: "center",
            bottom: 0,
            text: 30,
            subtext: '',
            textStyle: {
              fontWeight: 'normal',
              fontSize: 18,
              color: "#fff"
            },
          },
          tooltip: {
            show: true,
          
          
          },
          series: [
              {
                  type: 'gauge',
                  radius:'110%',  
                  center: ['50%', '55%'],
                  splitNumber: 10, //刻度数量
                  min: 0,
                  max:100,
                  startAngle: 225,
            endAngle: -45,
                  axisLine: {
                      show: true,
                      lineStyle: {
                          width: 5,
                          shadowBlur: 0,
                          color: [
                              [1, '#2ea7ff']
                          ]
                      }
                  },
                  axisTick: {
                      show: false,
                      lineStyle: {
                          color: '#8f8f8f',
                          width: 1
                      },
                      length: -7,
                      splitNumber: 5
                  },
                  splitLine: {
                      show: true,
                      length: -7,
                      lineStyle: {
                          color: "rgba(255,255,255,.2)",
                      }
                  },
                  axisLabel: {
                      distance:5,
                show:false,
              textStyle: {
                
                fontSize: 5,
                color: "rgba(255,255,255,.6)",
              }

                  },
                  pointer: { //仪表盘指针
                      show: 0
                  },
                  detail: {
                      show: false
                  },
                  data: [{
                      name: "",
                      value: 100
                  }]
              } ,
              
          {
            name: 'CPU',
            type: 'gauge',
            startAngle: 225,
            endAngle: -45,
            radius: '80%',
          center: ['50%', '55%'], // 默认全局居中  
            
            min: 0,
            max: 100,

            axisLine: {
              show: false,
              lineStyle: {
                width:10,
                shadowBlur: 0,
                color: [
                
                  [1, '#2ea7ff']
                ]
              }
            },
            axisTick: {
                      show: false,
                      
                  },
            splitLine: {
              show: false,
              length: 20,

            },

            axisLabel: {
                show:false
            },
            pointer: {
              show: true,
              length: '75%',
                      width: 4
            },
            detail: {
                      show:false,
              offsetCenter: [0, 0],
              textStyle: {
                fontSize: 10
              }
            },
            itemStyle: {
                  normal: {
                      color: "#2ea7ff",
                      
                  }
              },
            data: [{
              name: "",
              value: Math.floor(30)
            }]
          }]
      };
      this.echart4.setOption(option);
      window.addEventListener('resize', () => this.echart4.resize());
    },
    initEchart5(){
      this.echart5 = echarts.init(document.getElementById('echart5'));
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
      this.echart5.setOption(option);
      window.addEventListener('resize', () => this.echart5.resize());
    },
    initEchart6(){
      this.echart6 = echarts.init(document.getElementById('echart6'));
      const option = {
        grid: {
          top: 45,
          bottom: "15%"
        },
        legend: {
          data: ["任务完成次数", "任务完成率"],
          right: "20%",
          itemWidth: 18,
          itemHeight: 12,
          textStyle: {
            color: "#fff"
          }
        },
        xAxis: {
          data: [
            "1月",
            "2月",
            "3月",
            "4月",
            "5月",
            "6月",
            "7月",
            "8月",
            "9月",
            "10月",
            "11月",
            "12月"
          ],
          axisLine: {
            show: false,
            lineStyle: {
              color: "#07bffb"
            }
          },
          axisTick: {
            show: false
          },
          axisLabel: {

            interval: 0,
            fontSize: 10, // 设置字体大小为12像素
          }
        },
        yAxis: [
          {
            name: "次数",
            axisLine: {
              show: false,
              lineStyle: {
                color: "#07bffb"
              }
            },
            splitLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            interval: 5,
            min: 0,
            max: 20,
            position: "left"
          },
          {
            name: "完成率(%)",
            max: 100,
            min: 0,
            axisLabel: {
              formatter: "{value}"
            },
            axisLine: {
              show: false,
              lineStyle: {
                color: "#07bffb"
              }
            },
            splitLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            position: "right"
          }
        ],
        series: [
          {
            name: "任务完成次数",
            type: "bar",
            barWidth: "40%",
            barGap: 5,
            itemStyle: {
              normal: {
                color: new echarts.graphic.LinearGradient(
                  0,
                  0,
                  0,
                  1,
                  [
                    {
                      offset: 0,
                      color: "#00fecc"
                    },
                    {
                      offset: 0.8,
                      color: "#2690cf"
                    }
                  ],
                  false
                )
              }
            },
            data: [2.5, 5.4, 6.4, 4.4, 5.7, 11, 12, 10, 8, 14, 18, 19]
          },
          {
            name: "任务完成率",
            type: "line",
            itemStyle: {
              color: "#fff"
            },
            yAxisIndex: 1,
            data: [10, 8, 36, 12, 24, 16, 48, 32, 18, 14, 66, 70]
          }
        ]
      };
      this.echart6.setOption(option);
      window.addEventListener('resize', () => this.echart6.resize());
    },

//     initEchart8(){
//       this.echart8 = echarts.init(document.getElementById('echart8'));
//       var value = 85;
//       const option = {
        
//         title: {
//             //text: `${value}万辆`,
//             text: `今日上线`,
//             subtext: '',
//             left: 'center',
//             top: 'center',//top待调整
//             textStyle: {
//                 color: '#fff',
//                 fontSize: 16,
//                 fontFamily: 'PingFangSC-Regular'
//             },
//             subtextStyle: {
//                 color: '#ff',
//                 fontSize: 14,
//                 fontFamily: 'PingFangSC-Regular',
//                 top: 'center'
//             },
//             itemGap: -1//主副标题间距
//         },

//         series: [{
//             name: 'pie1',
//             type: 'pie',
//             clockWise: true,
//             radius: ['65%', '70%'],
//             itemStyle: {
//                 normal: {
//                     label: {
//                         show: false
//                     },
//                     labelLine: {
//                         show: false
//                     }
//                 }
//             },
//             hoverAnimation: false,
//             data: [{
//                 value: value,
//                 name: 'completed',
//                 itemStyle: {
//                     normal: {
//                         borderWidth: 8,
//                         borderColor: { 
//                             colorStops: [{
//                                 offset: 0,
//                                 color: '#02df94' || '#25d6bc' // 0% 处的颜色
//                             }, {
//                                 offset: 1,
//                                 color: '#28d3d0' || '#14dbaa' // 100% 处的颜色
//                             }]
//                         },
//                         color: { // 完成的圆环的颜色
//                             colorStops: [{
//                                 offset: 0,
//                                 color: '#02df94' || '#25d6bc' // 0% 处的颜色
//                             }, {
//                                 offset: 1,
//                                 color: '#28d3d0' || '#14dbaa' // 100% 处的颜色
//                             }]
//                         },
//                         label: {
//                             show: false
//                         },
//                         labelLine: {
//                             show: false
//                         }
//                     }
//                 }
//             }, {
//                 name: 'gap',
//                 value: 100 - value,
//                 itemStyle: {
//                     normal: {
//                         label: {
//                             show: false
//                         },
//                         labelLine: {
//                             show: false
//                         },
//                         color: 'rgba(0, 0, 0, 0)',
//                         borderColor: 'rgba(0, 0, 0, 0)',
//                         borderWidth: 0
//                     }
//                 }
//             }]
//         }]
//       }
//       this.echart8.setOption(option);
//       window.addEventListener('resize', () => this.echart8.resize());
//     },
    // initEchart9(){
    //   const echart9Dom = document.getElementById('echart9');
    //   if(!echart9Dom){
    //     console.error("No Echart9");
    //     return;
    //   }
    //   console.log("Succrss!");
    //   this.echart9 = echarts.init(echart9Dom);
    //   const option = {
    //     grid: {
    //       top: 45,
    //       bottom: "15%"
    //     },
    //     legend: {
    //       data: ["任务完成次数", "任务完成率"],
    //       right: "20%",
    //       itemWidth: 18,
    //       itemHeight: 12,
    //       textStyle: {
    //         color: "#fff"
    //       }
    //     },
    //     xAxis: {
    //       data: [
    //         "1月",
    //         "2月",
    //         "3月",
    //         "4月",
    //         "5月",
    //         "6月",
    //         "7月",
    //         "8月",
    //         "9月",
    //         "10月",
    //         "11月",
    //         "12月"
    //       ],
    //       axisLine: {
    //         show: false,
    //         lineStyle: {
    //           color: "#07bffb"
    //         }
    //       },
    //       axisTick: {
    //         show: false
    //       },
    //       axisLabel: {
    //         interval: 0
    //       }
    //     },
    //     yAxis: [
    //       {
    //         name: "次数",
    //         axisLine: {
    //           show: false,
    //           lineStyle: {
    //             color: "#07bffb"
    //           }
    //         },
    //         splitLine: {
    //           show: false
    //         },
    //         axisTick: {
    //           show: false
    //         },
    //         interval: 5,
    //         min: 0,
    //         max: 20,
    //         position: "left"
    //       },
    //       {
    //         name: "完成率(%)",
    //         max: 100,
    //         min: 0,
    //         axisLabel: {
    //           formatter: "{value}"
    //         },
    //         axisLine: {
    //           show: false,
    //           lineStyle: {
    //             color: "#07bffb"
    //           }
    //         },
    //         splitLine: {
    //           show: false
    //         },
    //         axisTick: {
    //           show: false
    //         },
    //         position: "right"
    //       }
    //     ],
    //     series: [
    //       {
    //         name: "任务完成次数",
    //         type: "bar",
    //         barWidth: "40%",
    //         barGap: 5,
    //         itemStyle: {
    //           normal: {
    //             color: new echarts.graphic.LinearGradient(
    //               0,
    //               0,
    //               0,
    //               1,
    //               [
    //                 {
    //                   offset: 0,
    //                   color: "#00fecc"
    //                 },
    //                 {
    //                   offset: 0.8,
    //                   color: "#2690cf"
    //                 }
    //               ],
    //               false
    //             )
    //           }
    //         },
    //         data: [2.5, 5.4, 6.4, 4.4, 5.7, 11, 12, 10, 8, 14, 18, 19]
    //       },
    //       {
    //         name: "任务完成率",
    //         type: "line",
    //         itemStyle: {
    //           color: "#fff"
    //         },
    //         yAxisIndex: 1,
    //         data: [10, 8, 36, 12, 24, 16, 48, 32, 18, 14, 66, 70]
    //       }
    //     ]
    //   };
    //   this.echart9.setOption(option);
    //   window.addEventListener('resize', () => this.echart9.resize());
    // },
    initDelayChart() {
      const chartDom = document.getElementById('delayChart');
      if (!chartDom) {
        return;
      }

      this.delayChart = echarts.init(chartDom);
      this.delayChart.resize({ width: '210px', height: '120px' });
      this.updateDelayChart();
    },

    updateDelayChart() {

      const option = {
        grid: { left: 30, right: 20, top: 10, bottom: 30 },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: this.timeStamps,
          axisLabel: { color: '#ccc' }
        },
        yAxis: {
          type: 'value',
          axisLabel: { color: '#ccc' }
        },
        series: [
          {
            data: this.delayData,
            type: 'line',
            areaStyle: {},
            smooth: true,
            showSymbol: false,
            lineStyle: {
              color: '#00ffff'
            }
          }
        ],
        backgroundColor: 'transparent'
      };
      this.delayChart.setOption(option);
    },

    startUpdatingDelayChart() {
      setInterval(() => {
        const newDelay = this.getMockDelay(); // 你可以换成真实接口返回值
        const now = new Date().toLocaleTimeString();

        this.signalDelay = newDelay;

        if (this.delayData.length >= 20) {
          this.delayData.shift();
          this.timeStamps.shift();
        }

        this.delayData.push(newDelay);
        this.timeStamps.push(now);

        this.updateDelayChart();
      }, 1000);
    },

    getMockDelay() {
      return Math.floor(50 + Math.random() * 300); // 50~350ms 模拟
    }

  },

  resizeEcharts(){
        if(this.echart1){
          this.echart1.resize();
        }
        if(this.echart2){
          this.echart2.resize();
        }
        if(this.echart3){
          this.echart3.resize();
        }
        if(this.echart4){
          this.echart4.resize();
        }
        if(this.echart5){
          this.echart5.resize();
        }
        if(this.echart6){
          this.echart6.resize();
        }

        // if(this.echart8){
        //   this.echart8.resize();
        // }
        // if(this.echart9){
        //   this.echart9.resize();
        // }

  },

  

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
    height: 100px;
    justify-content: center;
    line-height: 1;
    list-style: none;
    overflow: hidden;
    padding: 0 4px;
    margin-right: 4px;
    position: relative;
    text-align: center;
    text-decoration: none;
    text-shadow: 0 0 5px rgba(100, 200, 255, 0.8);
    transition: all 0.3s ease;
    user-select: none;
    white-space: nowrap;
}
.niceButton7 {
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
    font-size: 15px;
    font-weight: 500;
    height: 15px;
    justify-content: center;
    line-height: 1;
    list-style: none;
    overflow: hidden;
    padding: 0 60px;
    margin-right: 4px;
    position: relative;
    text-align: center;
    text-decoration: none;
    text-shadow: 0 0 5px rgba(100, 200, 255, 0.8);
    transition: all 0.3s ease;
    user-select: none;
    white-space: nowrap;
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
  bottom: -20px;
  left:24.3%;
  /* left: 22%;
  right:22%; */
  width: 50%;
  height:33%;
}
.section {
  flex: 1;  /* 不允许在垂直方向上拉伸 */
  display: block; 
  padding: 15px; /* 根据需要调整 */
  text-align: left; /* 确保文字靠左 */
  vertical-align: top; /* 对于内联元素，垂直顶部 */
 
  margin: 5px 0; /* 每个区域上下间隔 */
  /* background: rgba(1, 19, 92, 0.4); */
  background-image: url('/img/kuang10.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  overflow: hidden;  /* 避免内容溢出 */
}
.section2 {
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
  flex: 7; /* 右部分占 6/10 的宽度 */
  box-sizing: border-box; /* 避免 padding 或 border 撑大 */
  padding: 5px; /* 内容区域的内边距 */
  /* 主体区域的背景 */
  /* background-color: rgba(255, 0, 0, 0.4);  */
  height: 100%; /* 主体区域的高度 */
}
.section_main_left{
  flex: 3; /* 左部分占 4/10 的宽度 */
  /* background-color: rgba(72, 0, 255, 0.4);  */
}
.section_main_left1,
.section_main_right1{
  flex: 4; /* 右部分占 6/10 的宽度 */
  box-sizing: border-box; /* 避免 padding 或 border 撑大 */
  padding: 5px; /* 内容区域的内边距 */
  /* 主体区域的背景 */
  /* background-color: rgba(255, 0, 0, 0.4);  */
  height: 100%; /* 主体区域的高度 */
}
.section_main_left1{
  flex: 6; /* 左部分占 4/10 的宽度 */
  /* background-color: rgba(72, 0, 255, 0.4);  */
}
.section_main_left2,
.section_main_right2{
  flex: 1; /* 右部分占 6/10 的宽度 */
  box-sizing: border-box; /* 避免 padding 或 border 撑大 */
  padding: 0px; /* 内容区域的内边距 */
  /* 主体区域的背景 */
  /* background-color: rgba(255, 0, 0, 0.4);  */
  height: 100%; /* 主体区域的高度 */
}
.section_main_left2{
  /* background-color: rgba(72, 0, 255, 0.4);  */
}

.section_main_left3,
.section_main_right3{
  flex: 7; /* 右部分占 6/10 的宽度 */
  box-sizing: border-box; /* 避免 padding 或 border 撑大 */
  padding: 0px; /* 内容区域的内边距 */
  /* 主体区域的背景 */
  /* background-color: rgba(255, 0, 0, 0.4);  */
  height: 100%; /* 主体区域的高度 */
}
.section_main_left3{
   flex: 3;
  /* background-color: rgba(72, 0, 255, 0.4);  */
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
.table-container {
  height: 100%; /* 使用父容器高度 */
  overflow: hidden; /* 隐藏外部滚动 */
}
/* 设备表格样式 - 添加滚动功能 */
.device-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 10px; /* 缩小字体大小 */
  color: #fff;
  table-layout: fixed;
  background: rgba(10, 25, 70, 0.4);
  border: 1px solid rgba(0, 167, 255, 0.5);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 0 15px rgba(0, 200, 255, 0.3);
}
.device-table thead {
  display: block; /* 使表头独立 */
  width:100%;
}
.device-table tbody {
  display: block; /* 使表格体独立 */
  max-height: 160px; /* 减小高度 */
  overflow-y: auto; /* 垂直滚动 */
  overflow-x: hidden; /* 隐藏水平滚动条 */
  width: 100%; /* 确保宽度一致 */
  height: 90%;
}
/* 滚动条占位区域 - 解决宽度不一致问题 */
/* 为滚动条添加样式 */
.device-table tbody::-webkit-scrollbar {
  width: 8px;
}


.device-table tbody::-webkit-scrollbar-track {
  background: rgba(0, 50, 100, 0.3);
  border-radius: 4px;
}

.device-table tbody::-webkit-scrollbar-thumb {
  background: rgba(0, 150, 255, 0.6);
  border-radius: 4px;
}

.device-table tbody::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 200, 255, 0.8);
}

/* 表头样式 */
.device-table th {
  background: linear-gradient(
    to bottom, 
    rgba(0, 80, 150, 0.8), 
    rgba(0, 40, 100, 0.9)
  );
  padding: 8px 6px; /* 减小内边距 */
  text-align: center;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  border-bottom: 1px solid rgba(0, 200, 255, 0.5);
  text-shadow: 0 0 5px rgba(100, 200, 255, 0.8);
  position: sticky;
  top: 0;
  z-index: 10;
  font-size: 11px; /* 表头字体稍小 */
}
/* 表格内容样式 */
.device-table td {
  padding: 6px 6px; /* 减小内边距 */
  text-align: center;
  border-bottom: 1px solid rgba(0, 150, 255, 0.2);
  word-wrap: break-word;
  font-size: 12px; /* 单元格字体大小 */
  line-height: 1.3; /* 减小行高 */
}
/* 行样式 */
.device-table tbody tr:nth-child(odd) {
  background: rgba(0, 30, 70, 0.3);
}

.device-table tbody tr:nth-child(even) {
  background: rgba(0, 50, 100, 0.3);
}

.device-table tbody tr:hover {
  background: rgba(0, 100, 200, 0.4);
  box-shadow: inset 0 0 10px rgba(0, 200, 255, 0.5);
}

/* 列宽调整 */
.device-table th:nth-child(1),
.device-table td:nth-child(1) {
  width: 10%; /* 编号列更窄 */
}

.device-table th:nth-child(2),
.device-table td:nth-child(2) {
  width: 25%; /* 名称列稍宽 */
}

.device-table th:nth-child(3),
.device-table td:nth-child(3) {
  width: 25%; /* 类型列 */
}

.device-table th:nth-child(4),
.device-table td:nth-child(4) {
  width: 25%; /* 角色列 */
}

.device-table th:nth-child(5),
.device-table td:nth-child(5) {
  width: 15%; /* 角色列 */
}


/* 状态指示灯样式 */
.status-indicator {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 8px;
  background: rgba(100, 100, 100, 0.5); /* 默认灰色（离线状态） */
  box-shadow: 0 0 5px rgba(100, 100, 100, 0.5);
  vertical-align: middle;
}
.status-indicator.online {
  background: #00ff00; /* 在线绿色 */
  box-shadow: 0 0 10px #0f0, 0 0 20px rgba(0, 255, 0, 0.5); /* 发光效果 */
  animation: pulse 1.5s infinite alternate;
}

@keyframes pulse {
  from {
    box-shadow: 0 0 5px #0f0, 0 0 10px rgba(0, 255, 0, 0.5);
  }
  to {
    box-shadow: 0 0 15px #0f0, 0 0 30px rgba(0, 255, 0, 0.8);
  }
}
.warning-info{
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.warning-label{
  font-size:14px;
  color : rgba(255,255,255,0.6);
  margin-bottom: 5px;
}

.warning-number{
  font-size: 24px;
  font-weight:bold;
  color :#FF4500;
  margin-bottom:18px;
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

/* 视频区域美化 */
.video-section {
  background: linear-gradient(135deg, #1a2a6c 0%, #1e3c72 50%, #2a5298 100%);
  box-shadow: 0 4px 24px 0 rgba(0, 40, 120, 0.25), 0 1.5px 6px 0 rgba(0, 0, 0, 0.10);
  border-radius: 18px;
  border: 1.5px solid #3bbcff;
  padding: 18px 12px 12px 12px;
  transition: box-shadow 0.3s;
}

.video-section:hover {
  box-shadow: 0 8px 32px 0 rgba(0, 120, 255, 0.35), 0 2px 8px 0 rgba(0, 0, 0, 0.15);
  border-color: #6fd6ff;
}

.dashboard-video {
  width: 100%;
  max-height: 200px;
  border-radius: 12px;
  border: 2px solid #3bbcff;
  box-shadow: 0 2px 12px 0 rgba(0, 120, 255, 0.15);
  background: #000;
  margin-top: 10px;
  transition: border-color 0.3s, box-shadow 0.3s;
}

.dashboard-video:hover {
  border-color: #6fd6ff;
  box-shadow: 0 4px 24px 0 rgba(0, 120, 255, 0.25);
}
/* 新增视频区域滚动样式 */
.left-overlay .top-section .section_main {
  overflow-y: auto; /* 启用垂直滚动 */
  max-height: 100%; /* 限制最大高度 */
}

/* 视频网格区域滚动条样式 */
.left-overlay .top-section .section_main::-webkit-scrollbar {
  width: 8px;
}

.left-overlay .top-section .section_main::-webkit-scrollbar-track {
  background: rgba(0, 50, 100, 0.3);
  border-radius: 4px;
}

.left-overlay .top-section .section_main::-webkit-scrollbar-thumb {
  background: rgba(0, 150, 255, 0.6);
  border-radius: 4px;
}

.left-overlay .top-section .section_main::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 200, 255, 0.8);
}
/* 视频网格布局调整 */
.video-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 8px;
  height: 100%; /* 填满父容器高度 */
  padding-right: 5px; /* 为滚动条留出空间 */
}

.video-grid video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* 保持视频比例填充 */
  border-radius: 8px;
  max-height: 180px;
  /* 可选：限制最大高度 */
}

#mini-map {
  height: 98%;
  width: 100%;
  border-radius: 12px;
  /* 圆角 */
  overflow: hidden;
  /* 避免子元素超出圆角 */
  border: 1px solid #ccc;
  /* 可选：浅灰边框 */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  /* 可选：柔和阴影 */
}

/* 添加滚动容器 */
.scroll-container {
  max-height: 100%; /* 设置最大高度 */
  overflow-y: auto;  /* 添加垂直滚动条 */
  width: 98%;
  padding-right: 5px; /* 为滚动条留出空间 */
  /* background-color: rgba(255, 0, 0, 0.4); */
}
/* 美化滚动条 */
.scroll-container::-webkit-scrollbar {
  width: 8px;
}
.scroll-container::-webkit-scrollbar-track {
  background: rgba(0, 30, 60, 0.5);
  border-radius: 4px;
}
.scroll-container::-webkit-scrollbar-thumb {
  background: rgba(0, 150, 255, 0.7);
  border-radius: 4px;
}
/* 调整图表容器高度 */
#echart2 {
  width: 100%;
  height: auto; /* 让图表自适应容器高度 */
  min-height: 200px; /* 确保最小高度 */
  /* 移除固定高度 */
}
/* 调整任务进度区域高度 */
.middle-section .section_main2 {
  height: 90%; /* 增加高度比例 */
}
/* 任务进度图表留出更多空间 */
.section_main_right {
  height: 100%; /* 填充可用空间 */
}


</style>