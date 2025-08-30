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
        <router-link to="/"><button class="niceButton5"><span>主界面</span></button></router-link>
        <router-link to="/task"><button class="niceButton5"><span>任务分配</span></button></router-link>
        <router-link to="/management"><button class="niceButton5"><span>资源监测</span></button></router-link>
      </div>
      <div class="center-zone">
      </div>
      <div class="right-zone">
        <router-link to="/collaborate"><button class="niceButton5"><span>场景应用</span></button></router-link>
        <router-link to="/object"><button class="niceButton5"><span>目标监测</span></button></router-link>
        <router-link to="/devicemanagement"><button class="niceButton5"><span>设备管理</span></button></router-link>
      </div>
    </div>
    <div class="middle">
    </div>
    <div class="main">
       <div class="left_area">
        <div class="button-group">
          <button @click="switchDataType('video')" class="data-type-button" :class="{active: currentDataType === 'video'}">
            <span>视频监控</span>
          </button>
          <button @click="switchDataType('thermal')" class="data-type-button" :class="{active: currentDataType === 'thermal'}">
            <span>热成像</span>
          </button>
          <button @click="switchDataType('sonic')" class="data-type-button" :class="{active: currentDataType === 'sonic'}">
            <span>声波</span>
          </button>
        </div>
       </div>
       <div class="right_area">
          <div class="large_screen">
            <div class="image_container">
              <img v-if="largeScreenImage" :src="largeScreenImage"  style="max-width:100%;max-height:100%;" />
              <div v-else class="placeholder">等待接收数据...</div>
            </div>
          </div>
          <div class="small_screens_container">
            <div class="small-screen" v-for="(item, index) in smallScreens" :key="index" @click="switchToBigScreen(index)">
        
              <img v-if="item.imageData" :src="item.imageData"  style="max-width:100%;max-height:100%;" />  
              <div v-else class="placeholder">暂无数据</div>
              <div class="screen-title">设备 {{ index + 1 }}</div>
            </div>
          </div>
       </div>
    </div>
  </div>
</template>


<script>
import { ref, reactive } from 'vue';


export default {
  data() {
    return {
      currentTime: '',
      timer: null,
      pollInterval: null, // 图片轮询定时器
      activeDeviceIndex: 0, // 当前激活的设备索引
      currentDataType: 'video', // 当前显示的数据类型
      largeScreenImage: null,   // 大屏幕显示的图片
      smallScreens: Array(6).fill().map((_, i) => ({
        deviceId: `${i + 1}`, // 为每个设备分配唯一ID
        imageData: null,
        type: 'video'
      })),
      // 不同类型的数据源
      
    };
  },
  mounted() {
  
    this.updateTime();
    this.timer = setInterval(this.updateTime, 1000);
    // 启动图片轮询
    this.startImagePolling();
    // 初始加载第一台设备的图片
    this.fetchDeviceImage(this.smallScreens[0].deviceId);
  },
  beforeUnmount() {
    clearInterval(this.timer);
    clearInterval(this.pollInterval);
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

    // 启动图片轮询
    startImagePolling() {
      this.pollInterval = setInterval(() => {
        // 轮询所有设备
        this.smallScreens.forEach(device => {
          this.fetchDeviceImage(device.deviceId);
        });
      }, 1000); // 每秒轮询一次
    },


    // 从后端获取设备图片
    async fetchDeviceImage(deviceId) {
      try {
        // 调用后端API获取图片
        
        const response = await fetch(`/api/object/image_get?device_id=${deviceId}`);
        // 检查HTTP响应状态
        if (!response.ok) {
          throw new Error(`HTTP错误! 状态: ${response.status}`);
        }
        // 检查内容类型是否为JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          throw new Error('响应不是JSON格式');
        }

        const data = await response.json();
        if (data.status === 'success' && data.image) {
          // 找到设备索引
          const deviceIndex = this.smallScreens.findIndex(d => d.deviceId === deviceId);
          
          if (deviceIndex !== -1) {
            const imageWithPrefix = `data:image/png;base64,${data.image}`;
            // 更新小屏幕图片
            this.smallScreens[deviceIndex].imageData = imageWithPrefix;
            
            // 如果这是当前激活的设备，更新大屏幕
            if (this.activeDeviceIndex === deviceIndex) {
              this.largeScreenImage = imageWithPrefix;
            }
          }
        }
      } catch (error) {
        console.error('获取图片失败:', error);
      }
    },


     // 切换数据类型（左侧按钮）
    async switchDataType(type) {
      this.currentDataType = type;
      // 然后重新获取所有设备图片
      this.smallScreens.forEach(device => {
        this.fetchDeviceImage(device.deviceId);
      });
    },
    // 点击小屏幕切换到大屏幕显示
    switchToBigScreen(index) {
      if (index >= 0 && index < this.smallScreens.length) {
        this.activeDeviceIndex = index;
        this.largeScreenImage = this.smallScreens[index].imageData;
      }
    }

  },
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
    height: 36px;
    justify-content: center;
    line-height: 1;
    list-style: none;
    overflow: hidden;
    padding: 0 16px;
    margin-right: 8px;
    position: relative;
    text-align: center;
    text-decoration: none;
    text-shadow: 0 0 5px rgba(100, 200, 255, 0.8);
    transition: all 0.3s ease;
    user-select: none;
    white-space: nowrap;
}

.niceButton5:hover {
    background: linear-gradient(145deg, rgba(30, 150, 255, 0.9), rgba(3, 30, 120, 0.7));
    box-shadow:
        0 0 10px rgba(0, 220, 255, 0.7),
        0 4px 15px rgba(0, 120, 255, 0.4),
        inset 0 0 12px rgba(0, 170, 255, 0.5);
    transform: translateY(-2px);
}

.niceButton5:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
    box-shadow:
        0 0 4px rgba(0, 200, 255, 0.3),
        0 2px 6px rgba(0, 100, 255, 0.2),
        inset 0 0 5px rgba(0, 150, 255, 0.2);
}
.oldniceButton5 {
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

.middle {
  height: 2%;
  display: flex;
  align-items: center;
  justify-content: center;
  /* 半透明背景，如果想要 */
  /* background: rgba(219, 10, 10, 0.5); */
  
  font-weight: bold;
}
/* 新增main区域 */
.main {
  flex: 1; 
  /* 占据剩余所有空间 */
  /* 你可以换成想要的背景 */
  /* background: rgba(255, 255, 255, 0.1);  */
  display: flex;
  flex-direction: row; /* 确保子元素横向排列 */
  justify-content: space-between; /* 两端对齐 */
  gap: 2%; /* 在左右区域之间添加间距 */
  padding-top: 10px;
  padding-bottom:10px;
  padding-left: 20px;
  padding-right:20px;
  overflow-y: hidden;
  /* 内容多时允许滚动 */
}

.left_area{
  
  width: 17%;
  /* 左侧区域宽度 */
  height: 100%;
  /* 占满父容器高度 */
  /* background-color: rgba(255, 0, 0, 0.155); */
  /* 半透明背景 */
  padding: 10px;
  /* 内边距 */
}

.right_area{
  display: flex;
  flex-direction: column; /* 确保子元素纵向排列 */
  /* justify-content: space-between;  */
  width: 81%;
  /* 右侧区域宽度 */
  height: 100%;
  /* 占满父容器高度 */
  /* background-color: rgba(0, 255, 0, 0.184); */
  /* 半透明背景 */
  padding: 2px;
  /* 内边距 */
  box-sizing: border-box; /* 确保内边距包含在高度内 */
}

/* 大屏幕样式 */
.large_screen {
  flex: 1; /* 弹性填充剩余空间 */
  min-height: 0; /* 关键：防止flex溢出 */
  width:100%;
  height: 75%;
  /* background-color: rgba(19, 3, 250, 0.578); */
  border: 1px solid rgba(28, 3, 255, 0.645);
  box-shadow: 0 0 15px rgba(1, 17, 240, 0.973);
}



.image_container {
  width: 100%;
  height: 100%;
  /* background-color: rgba(250, 3, 246, 0.426); */
  display: flex;
  /* justify-content: center;
  align-items: center; */
  overflow: hidden;

  flex: 0 0 auto;   /* 禁止伸缩 */
  flex-direction: column;
}

.placeholder {
  color: rgba(255, 255, 255, 0.6);
  font-size: 1.2rem;
  font-style: italic;
}

/* 小屏幕容器 */
.small_screens_container {
  display: flex;
  justify-content: space-between;
  flex-wrap: nowrap; /* 禁止换行 */
  overflow-y: hidden; /* 新增：隐藏纵向滚动条 */
  overflow-x: auto;  /* 横向滚动 */
  gap: 20px;
  height: 16%;
  /* 或者一个固定的高度, e.g., 150px */
  /* background-color: rgba(40, 250, 3, 0.493); */
  padding-top:4.5px;
  padding-bottom:4px;
  align-items: center; /* 新增：垂直居中内容 */
}

/* 小屏幕样式 */
.small-screen {
  flex: 0 0 auto;   /* 禁止伸缩 */
  width: 220px;      /* 固定宽度 */
  height: 100%;      /* 占满父容器高度 */
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(100, 200, 255, 0.5);
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 0 8px rgba(0, 200, 255, 0.6);
  background: rgba(16, 136, 231, 0.2);
}

/* 小屏幕标题 */
.screen-title {
  text-align: center;
  padding: 3px 0;
  font-size: 12px;
  color: white;
  background: rgba(1, 19, 92, 0.6);
}

/* 滚动条样式 */
.small_screens_container::-webkit-scrollbar {
  height: 8px;
}

.small_screens_container::-webkit-scrollbar-track {
  background: rgba(0, 50, 100, 0.3);
  border-radius: 4px;
}

.small_screens_container::-webkit-scrollbar-thumb {
  background: linear-gradient(90deg, rgba(16, 136, 231, 0.8), rgba(1, 19, 92, 0.6));
  border-radius: 4px;
}

/* 新增左侧按钮样式 */
.left_area {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 20px;
}

.button-group {
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 100%;
}

.data-type-button {
  width: 100%;
  padding: 12px 0;
  background: linear-gradient(145deg, rgba(16, 136, 231, 0.6), rgba(1, 19, 92, 0.4));
  border: 1px solid rgba(100, 200, 255, 0.3);
  border-radius: 4px;
  color: #FFF;
  font-family: "Orbitron", sans-serif;
  font-size: 16px;
  font-weight: 500;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  text-shadow: 0 0 5px rgba(100, 200, 255, 0.8);
}

.data-type-button:hover {
  background: linear-gradient(145deg, rgba(16, 136, 231, 0.8), rgba(1, 19, 92, 0.6));
  box-shadow: 0 0 10px rgba(0, 200, 255, 0.8);
}

.data-type-button.active {
  background: linear-gradient(145deg, rgba(231, 136, 16, 0.8), rgba(92, 19, 1, 0.6));
  box-shadow: 0 0 15px rgba(255, 150, 0, 0.8);
}

/* 小屏幕添加悬停效果 */
.small-screen {
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.small-screen:hover {
  transform: translateY(-5px);
  box-shadow: 0 0 15px rgba(0, 200, 255, 0.8);
}

</style>