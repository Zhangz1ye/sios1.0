#### 介绍
前端代码

#### 软件架构
src/router  存放路由跳转逻辑
src/assets 存放css
src/views 存放主要页面
src/store 存放数据和数据请求脚本
    /info.js   使用websocket，请求基本信息，并监听来自服务器的通知
    /vehicleStorejs.js 存储设备信息 
    /taskStore.js 存储任务信息 (未使用)
src/services 存放api请求脚本
    /api.js 整体初始化
    /task.js 存放任务api
    /swarm.js 存放设备api
    /errorHandler.js 错误处理
src/components 存放组件
    /RealtimeMap 存放地图
    /NavigationBar 导航栏
    /Taskassign 任务分配

    




vue + pinji
