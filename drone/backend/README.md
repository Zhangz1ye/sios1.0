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
cp .env.example .env
```
3. 启动服务：
```bash
uvicorn app.main:app --reload
```

## 项目结构

```
backend/
├── app/
│   ├── api/                # 路由模块
│   ├── core/               # 配置 & 初始化
│   ├── models/             # SQLAlchemy 模型
│   ├── schemas/            # Pydantic 模型
│   ├── services/           # 业务逻辑层
│   └── main.py             # FastAPI 启动入口
├── .env                    # 环境变量
├── requirements.txt
└── README.md
```