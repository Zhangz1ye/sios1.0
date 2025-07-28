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
    <div class="middle">
    </div>
    <div class="main">
       <div class="left_area">

       </div>
       <div class="right_area">
          <div class="large_screen">
            <div class="image_container">
              <img v-if="imageData" :src="imageData"  style="max-width:100%;max-height:100%;" />
              <div v-else class="placeholder">等待接收图片数据...</div>
            </div>
          </div>
          <div class="small_screens_container">
            <div class="small-screen" v-for="(item, index) in smallScreens" :key="index">
        
              <img v-if="imageData" :src="imageData"  style="max-width:100%;max-height:100%;" />  
              <div v-else class="placeholder">暂无图像</div>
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
      imageData: null, // 新增用于存储 base64 图像数据
      smallScreens: Array(6).fill({ imageData: null })
    };
  },
  mounted() {
  
    this.updateTime();
    this.timer = setInterval(this.updateTime, 1000);
    // 测试用：模拟3秒后接收图片
    setTimeout(() => {
      const testBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+if1MAAAAASUVORK5CYII="; // 1x1像素透明图片
      this.receiveImage(testBase64);
      this.smallScreens = this.smallScreens.map(() => ({
        imageData: `data:image/jpeg;base64,${testBase64}`
      }));
    }, 3000);
  },
  beforeUnmount() {
    clearInterval(this.timer);
   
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
   
    receiveImage(base64Data) {
    this.imageData = `data:image/jpeg;base64,${base64Data}`;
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
  background-image: url('./img/bg2.png');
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
  background: rgba(47, 11, 147, 0.5);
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
  background: rgba(219, 10, 10, 0.5);
  
  font-weight: bold;
}
/* 新增main区域 */
.main {
  flex: 1; 
  /* 占据剩余所有空间 */
  /* 你可以换成想要的背景 */
  background: rgba(255, 255, 255, 0.1); 
  display: flex;
  flex-direction: row; /* 确保子元素横向排列 */
  justify-content: space-between; /* 两端对齐 */
  gap: 2%; /* 在左右区域之间添加间距 */
  padding-top: 10px;
  padding-bottom:10px;
  padding-left: 20px;
  padding-right:20px;
  /* overflow-y: auto; */
  /* 内容多时允许滚动 */
}

.left_area{
  
  width: 17%;
  /* 左侧区域宽度 */
  height: 100%;
  /* 占满父容器高度 */
  background-color: rgba(255, 0, 0, 0.155);
  /* 半透明背景 */
  padding: 10px;
  /* 内边距 */
}

.right_area{
  display: flex;
  flex-direction: column; /* 确保子元素纵向排列 */
  justify-content: space-between; /* 两端对齐 */
  width: 81%;
  /* 右侧区域宽度 */
  height: 100%;
  /* 占满父容器高度 */
  /* background-color: rgba(0, 255, 0, 0.184); */
  /* 半透明背景 */
  padding: 8px;
  /* 内边距 */
}

/* 大屏幕样式 */
.large_screen {
  width:100%;
  height: 80%;
  /* background-color: rgba(19, 3, 250, 0.578); */
  border: 1px solid rgba(28, 3, 255, 0.645);
  box-shadow: 0 0 15px rgba(1, 17, 240, 0.973);
}



.image_container {
  width: 100%;
  height: 100%;
  /* background-color: rgba(250, 3, 246, 0.426); */
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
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
  height: 15%;
  /* 或者一个固定的高度, e.g., 150px */
  /* background-color: rgba(40, 250, 3, 0.493); */
  padding-bottom:10px;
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

</style>