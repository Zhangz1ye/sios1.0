# Drone 后端项目

## 概述

本项目是基于FastAPI框架开发的无人机管理系统后端服务，提供API接口供前端调用。

## 功能模块

- 无人机管理
- 集群管理
- 任务分配
- 事件处理
- 检测数据管理

## 快速开始

1. 安装依赖：
```bash
pip install -r requirements.txt
```
2. 配置环境变量：
```bash
```
3. 启动服务：
```bash
python app.py
```

## 项目结构

```
backend/
├── app/
│   ├── api/                # api请求模块
│   ├── models/             # SQLAlchemy 模型
│   ├── schemas/            # 预留
│   ├── services/           # websocket 服务层
│   │   ├── server.py       # 整体websocket服务，管理设备的接入和使用
│   │   └── video_stream.py # 测试视频传输
│   ├── static/             # 静态文件
│   ├── config.py           # 整体参数配置
│   ├── extension.py        # 数据库初始化
│   └── app.py              # FastAPI 启动入口
├── .env                    # 环境变量
├── requirements.txt
└── README.md
```