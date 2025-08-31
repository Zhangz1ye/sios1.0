<script setup>
import { ref, onMounted } from 'vue'

const currentTime = ref('')
const updateTime = () => {
  const now = new Date();
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).replace(',', '');
}
onMounted(() => {
  updateTime()
  setInterval(updateTime, 1000)
})

</script>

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
    <div class="buttonzone" style="margin:17px 0;">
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
    <div class="common-layout">
      <el-container>
        <!-- Header 区域 -->
        <!-- <el-header class="header"> -->
        <!-- <div style="width:120px;display:inline-block;"></div>
        <span class="title">无人车探索管理平台</span> -->

        <!-- </el-header> -->

        <el-container>
          <!-- 左侧菜单 -->
          <el-aside width="200px" class="aside">
            <el-menu router>
              <!-- 首页菜单 -->
              <el-menu-item index="/trace">
                <el-icon>
                  <Promotion />
                </el-icon> 动态目标协同跟踪
              </el-menu-item>
              <el-menu-item index="/explore">
                <el-icon>
                  <Promotion />
                </el-icon> 未知地图探索
              </el-menu-item>
              <el-menu-item index="/identify">
                <el-icon>
                  <Promotion />
                </el-icon> 协同目标识别
              </el-menu-item>

              <!-- 班级管理菜单 -->
              <el-sub-menu index="slam-menu">
                <template #title>
                  <el-icon>
                    <Promotion />
                  </el-icon>
                  协同slam构建
                </template>
                <el-menu-item index="/slam">
                  <el-icon>
                    <Promotion />
                  </el-icon>
                  森林火灾救援
                </el-menu-item>
                <el-menu-item index="/slam">
                  <el-icon>
                    <Promotion />
                  </el-icon>
                  地震救援
                </el-menu-item>
              </el-sub-menu>
              <el-sub-menu index="/manage">
                <template #title>
                  <el-icon>
                    <Menu />
                  </el-icon> 总览
                </template>
                <el-menu-item>
                  <el-icon>
                    <HomeFilled />
                  </el-icon>系统状态
                </el-menu-item>
                <el-menu-item>
                  <el-icon>
                    <UserFilled />
                  </el-icon>关键指标
                </el-menu-item>
              </el-sub-menu>

              <!-- 系统信息管理 -->
              <el-sub-menu index="/system">
                <template #title>
                  <el-icon>
                    <Tools />
                  </el-icon>地图
                </template>
                <el-menu-item index="/">
                  <el-icon>
                    <HelpFilled />
                  </el-icon>实时地图
                </el-menu-item>
                <el-menu-item>
                  <el-icon>
                    <Avatar />
                  </el-icon>热力图
                </el-menu-item>
                <el-menu-item>
                  <el-icon>
                    <Avatar />
                  </el-icon>历史轨迹
                </el-menu-item>
              </el-sub-menu>

              <!-- 数据统计管理 -->
              <el-sub-menu index="/report">
                <template #title>
                  <el-icon>
                    <Histogram />
                  </el-icon>探索
                </template>
                <el-menu-item>
                  <el-icon>
                    <InfoFilled />
                  </el-icon>任务列表
                </el-menu-item>
                <el-menu-item>
                  <el-icon>
                    <Share />
                  </el-icon>手动下发
                </el-menu-item>
                <el-menu-item>
                  <el-icon>
                    <Document />
                  </el-icon>自动算法
                </el-menu-item>
              </el-sub-menu>
            </el-menu>

          </el-aside>

          <!-- 主展示区域 -->
          <el-main style="height: 760px;">
            <el-scrollbar>
              <router-view></router-view>
            </el-scrollbar>
          </el-main>

        </el-container>
      </el-container>
    </div>
  </div>
</template>

<style scoped>
/* .header {
  background-color: rgb(30, 144, 255);
} */

.title {
  font-size: 36px;
  font-weight: bold;
}

.right_tool {
  float: right;
  line-height: 60px;
}

a {
  color: white;
  text-decoration: none;
}

.aside {
  width: 220px;
  border-right: 1px solid #ccc;
  height: 730px;
  background-color: transparent !important;
}

/* 如果上述方法不起作用，可以尝试直接针对 el-aside 组件 */
.el-aside.aside {
  background-color: transparent !important;
}

.el-menu {
  background-color: transparent !important;
  border-right: none;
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: white;
  font-size: 28px;
  font-weight: bold;
  padding: 0 20px;
  /* background: rgba(30, 171, 222, 0.8);  */
}

.left-zone {
  flex: 0 0 25%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
}

.right-zone {
  flex: 0 0 25%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: nowrap;
}

.center-zone {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.el-menu-item {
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
.time {
  line-height: .75rem;
  color: rgba(255, 255, 255, .9);
  font-size: 19px;
  font-family: electronicFont;
  padding-right: .1rem;
  /* 右侧留白 */

}
.aside :deep(.el-sub-menu__title) {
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

.aside :deep(.el-sub-menu__title) {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  /* 左对齐文字和图标 */
  gap: 6px;
  /* 图标和文字间距 */
  padding: 12px;
  background: linear-gradient(145deg, rgba(16, 136, 231, 0.6), rgba(1, 19, 92, 0.4));
  border: 1px solid rgba(100, 200, 255, 0.3);
  border-radius: 4px;
  color: #FFF;
  font-family: "Orbitron", sans-serif;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-shadow: 0 0 5px rgba(100, 200, 255, 0.8);
}

.aside :deep(.el-sub-menu__icon-arrow) {
  margin-left: auto;
  /* 让箭头自动靠右 */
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

</style>