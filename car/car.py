import socketio
import pyrealsense2 as rs
import time
import psutil
import threading
import os
from datetime import datetime
from flask import Flask
import websockets
import asyncio
import json

# =====================
# Global Configurations
# =====================
server_url = "http://47.242.61.67:8000/"    # 中央服务器地址
id = 1                                  # 当前设备的唯一标识符
local_ip = "192.168.1.2"                           # 当前设备的IP地址
sidenode_port = 9000                    # 边缘节点服务器端口
is_sidenode_server = False              # 是否作为边缘节点服务器        
subnode_data = {}                       # 存储子节点上报的数据
current_task = None                     # 当前任务


# GPS 配置
gps_latest_position = {"lat": 0.0, "lon": 0.0}
gps_lock = threading.Lock()
gps_websocket_url = "ws://localhost:8887"  # 文件2提供的WebSocket地址
gps_available = False

# =====================
# GPS Client Functions
# =====================
async def gps_client():
    """连接GPS WebSocket服务器获取位置数据"""
    global gps_latest_position, gps_available
    
    while True:
        try:
            async with websockets.connect(gps_websocket_url) as websocket:
                print("[GPS] Connected to GPS server")
                gps_available = True
                
                while True:
                    try:
                        data = await websocket.recv()
                       
                        position = json.loads(data)
                        
                        with gps_lock:
                            # 从文件2的原始数据中提取位置信息
                            if 'latitude' in position and 'longitude' in position:
                                try:
                                    # 转换字符串为浮点数
                                    gps_latest_position = {
                                        'lat': float(position['latitude']),
                                        'lon': float(position['longitude'])
                                    }
                                except (TypeError, ValueError):
                                    print("[GPS] Invalid position format")
                    except websockets.ConnectionClosed:
                        print("[GPS] Connection closed, reconnecting...")
                        break
                    except Exception as e:
                        print(f"[GPS ERROR] {e}")
                        time.sleep(1)
                        
        except Exception as e:
            gps_available = False
            print(f"[GPS] Failed to connect: {e}, retrying in 5 seconds...")
            await asyncio.sleep(5)

def run_gps_client():
    """在单独线程中运行GPS客户端"""
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    loop.run_until_complete(gps_client())

    
# =====================
# SocketIO Setup
# =====================
sio = socketio.Client()     # 创建连接主服务器的客户端                             
sidenode_sio = socketio.Server(cors_allowed_origins='*')# 边缘节点服务器的SocketIO实例
app = socketio.WSGIApp(sidenode_sio) # 将SocketIO服务器包装成WSGI应用




# =====================
# SocketIO Client Events
# =====================
@sio.event
def connect():
    print("[INFO] Connected to server")

@sio.event
def disconnect():
    print("[INFO] Disconnected from server")

@sio.on("connect_to_sidenode")
def on_connect_to_sidenode(data):
    global is_sidenode_server
    sidenode_id = data.get("id")
    sidenode_address = data.get("address")
    print(f"[INFO] Received connect_to_sidenode -> {sidenode_address}, ID: {sidenode_id}")
    # 判断是否自己被指定为边缘节点
    if sidenode_id == id:
        is_sidenode_server = True
        print("[INFO] Acting as side node server...")
        # 启动边缘服务器线程
        threading.Thread(target=start_sidenode_server).start()
    else:
        try:
            # 连接到指定的边缘节点
            side_client = socketio.Client()
            side_client.connect(f"http://{sidenode_address}:9000")
            print(f"[INFO] Connected to side node server at {sidenode_address}")
            # 启动上报线程
            threading.Thread(target=report_to_sidenode, args=(side_client,)).start()
        except Exception as e:
            print(f"[ERROR] Failed to connect to side node server: {e}")

@sio.on("assign_task")
def on_assign_task(data):
    global current_task
    print(f"[TASK] Received: {data}")
    current_task = data

@sidenode_sio.on("report_status")
def on_report_status(sid, data):
    node_id = data.get("id")
    subnode_data[node_id] = data
    print(f"[INFO] Received report from node {node_id}")

# =====================
# Sidenode Server  边缘节点服务器实现
# =====================
def start_sidenode_server():
    import eventlet
    import eventlet.wsgi
    print("[INFO] Side node server started on port 9000")
    # 启动服务器监听9000端口
    eventlet.wsgi.server(eventlet.listen(('', 9000)), app)

# =====================
# Reporting to Sidenode  向边缘节点上报数据
# =====================
def report_to_sidenode(client):
    while True:
        data = collect_status_data()
        try:
            client.emit("report_status", data)
            print("[INFO] Reported to side node")
        except Exception as e:
            print(f"[WARN] Failed to report: {e}")
        time.sleep(3)

# =====================
# RealSense Setup RealSense深度摄像头配置
# =====================
# pipeline = rs.pipeline()
# config = rs.config()
# config.enable_stream(rs.stream.color, 424, 240, rs.format.bgr8, 15)
# config.enable_stream(rs.stream.depth, 424, 240, rs.format.z16, 15)
# pipeline.start(config)
# align = rs.align(rs.stream.color)
# spatial = rs.spatial_filter()
# spatial.set_option(rs.option.holes_fill, 3)
# device = pipeline.get_active_profile().get_device()
# depth_sensor = device.first_depth_sensor()
# depth_sensor.set_option(rs.option.emitter_enabled, 1)
# DEPTH_THRESHOLD = 3000

# =====================
# System Info Functions  系统信息获取函数
# =====================
def get_status(): return 'online'
# =====================
# Position Functions
# =====================
def get_position():
    """获取当前位置（优先使用GPS数据）"""
    if gps_available:
        with gps_lock:
            return gps_latest_position['lat'], gps_latest_position['lon']
    else:
        # 模拟位置数据
        return 0, 0
def get_battery(): return psutil.sensors_battery().percent if psutil.sensors_battery() else -1
def get_cpu_usage(): return psutil.cpu_percent(interval=1)
def get_mem_usage(): return round(psutil.virtual_memory().percent, 1)
def get_disk_space(): return round(psutil.disk_usage('/').percent, 1)
def get_bandwidth():
    old = psutil.net_io_counters().bytes_sent + psutil.net_io_counters().bytes_recv
    time.sleep(1)
    new = psutil.net_io_counters().bytes_sent + psutil.net_io_counters().bytes_recv
    return new - old

def get_temperature():
    try:
        with open("/sys/class/thermal/thermal_zone0/temp") as f:
            return round(float(f.read()) / 1000, 2)
    except:
        return -1

# =====================
# Data Collection
# =====================
def collect_status_data():
    pos_x, pos_y = get_position()
    return {
        'id': id,
        'timestamp': datetime.now().astimezone().isoformat(),  # 转换为本地时间
        'data': {
            'pos_x': pos_x,
            'pos_y': pos_y,
            'CPU_used': get_cpu_usage(),
            'Mem_used': get_mem_usage(),
            'SD_used': get_disk_space(),
            'Bandwidth': get_bandwidth(),
            'Battery': get_battery(),
            'Temperature': get_temperature(),
        }
        
    }

# =====================
# Task Migration/Offload Logic
# =====================
def check_and_handle_tasks():
    global current_task
    while True:
        if current_task:
            mem = get_mem_usage()
            battery = get_battery()
            if battery != -1 and battery < 20:
                print("[WARN] Battery too low, requesting migration...")
                sio.emit("migration_request", {"id": id, "task": current_task, "reason": "low_battery"})
                current_task = None
            elif mem > 90:
                print("[WARN] Memory too high, offloading task...")
                sio.emit("offload_request", {"id": id, "task": current_task, "reason": "high_memory_usage"})
                current_task = None
        time.sleep(5)
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
# =====================
# Main Heartbeat Loop
# =====================
def run():
    while True:
        base_data = collect_status_data()
        if is_sidenode_server:
            merged = {
                'id': id,
                'timestamp': base_data['timestamp'],
                'sidenode': True,
                'self_data': base_data['data'],
                'sub_nodes': subnode_data
            }
            sio.emit("heartbeat", merged)
        else:
            sio.emit("heartbeat", base_data)
        print("[INFO] Data sent to server")
        time.sleep(3)

# =====================
# Main Entry
# =====================
if __name__ == "__main__":
    # 启动GPS客户端线程
    threading.Thread(target=run_gps_client, daemon=True).start()
     # 等待GPS初始化
    time.sleep(2)
    try:
        sio.connect(server_url)
        print("[INFO] Connected to main server")
        print("[INFO] Starting heartbeat thread...")
        threading.Thread(target=run).start()
        threading.Thread(target=check_and_handle_tasks).start()
        # 保持主线程运行
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        pass
    except Exception as e:
        print(f"[FATAL] Main error: {e}")