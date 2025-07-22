<script setup>

</script>

<template>
  <div class="common-layout">
    <el-container>
      <!-- Header 区域 -->
      <el-header class="header">
        <div style="width:120px;display:inline-block;"></div>
        <span class="title">无人车探索管理平台</span>

      </el-header>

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
            <el-menu-item index="/slam">
              <el-icon>
                <Promotion />
              </el-icon> 协同slam构建
            </el-menu-item>

            <!-- 班级管理菜单 -->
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
</template>

<style scoped>
.header {
  background-color: rgb(30, 144, 255);
}

.title {
  color: white;
  font-size: 40px;
  font-family: 楷体;
  line-height: 60px;
  font-weight: bolder;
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
}
</style>