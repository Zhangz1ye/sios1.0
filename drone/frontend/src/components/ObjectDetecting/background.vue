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
        <router-link to="/swarm"><button class="niceButton5"><span>集群控制</span></button></router-link>
        <router-link to="/object"><button class="niceButton5"><span>目标监测</span></button></router-link>
        <router-link to="/setting"><button class="niceButton5"><span>系统设置</span></button></router-link>
      </div>
    </div>
    <div class="main">
      
    </div>
  </div>
</template>


<script>

import * as echarts from 'echarts';
import { onMounted, onBeforeUnmount, defineEmits, ref } from 'vue';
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
      

    };
  },
  mounted() {
   
    this.updateTime();

  },
  beforeUnmount() {
    clearInterval(this.timer);
   
  },
  methods: {
    updateTime() {
      this.currentTime = this.formatTime(new Date());
    },

}
}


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

/* 新增main区域 */
.main {
  flex-grow: 1;
  /* 占据剩余所有空间 */
  /* 你可以换成想要的背景 */
  /* background: rgba(255, 255, 255, 0.1);  */
  padding: 20px;
  overflow-y: auto;
  /* 内容多时允许滚动 */
}
</style>