import requests
import time
import random
import threading
from datetime import datetime, timedelta ,UTC

# 服务器配置
SERVER_URL = "http://localhost:8000/api/server_new/upload"

# 模拟设备列表
DEVICES = [
    {"id": 1, "name": "Drone-1", "status": 1},
    {"id": 2, "name": "Drone-2", "status": 1},
    {"id": 3, "name": "UGV-1", "status": 1},
    {"id": 4, "name": "UGV-2", "status": 1},
    {"id": 5, "name": "BaseStation-1", "status": 1},
    {"id": 9, "name": "BaseStation-2", "status": 1}
]

# 位置基准点 (模拟设备在基准点附近移动)
BASE_LAT = 2232.0000  # 纬度基准 (度分格式)
BASE_LON = 11405.0000  # 经度基准 (度分格式)

def generate_device_data(device_id):
    """生成模拟设备数据"""
    # 在基准点附近生成位置偏移
    lat_offset = random.uniform(-0.2, 0.2)
    lon_offset = random.uniform(-0.2, 0.2)
    
    # 生成度分格式的位置
    current_lat = BASE_LAT + lat_offset
    current_lon = BASE_LON + lon_offset
    current_time = datetime.now(UTC)
    timestamp_str = current_time.strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3]  # 去掉最后3位微秒，保留毫秒
    print(f"发送时间: {timestamp_str}")
    return {
        "timestamp": timestamp_str,
        "id": device_id,
        "data": {
            "lat": f"{current_lat:.5f}",
            "lon": f"{current_lon:.5f}",
            "cpu_usage": random.uniform(0, 100),  # CPU使用率 %
            "mem_usage": random.uniform(0, 100),  # 内存使用率 %
            "disk_usage": random.uniform(0, 100),  # 磁盘使用率 %
            "bandwidth_rx": random.uniform(0, 10),  # 下载带宽 Mbps
            "bandwidth_tx": random.uniform(0, 5),  # 上传带宽 Mbps
            "battery": random.randint(10, 100),    # 电池电量 %
            "temperature": random.uniform(20, 50),  # 温度 ℃
            "speed": random.uniform(0, 30)         # 速度 km/h
        }
    }

def send_device_data(device_id, interval):
    """定期发送设备数据"""
    while True:
        # 检查设备是否"在线"
        device = next((d for d in DEVICES if d["id"] == device_id), None)
        if device and device["status"] == 1:
            try:
                data = generate_device_data(device_id)
                response = requests.post(SERVER_URL, json=data)
                
                if response.status_code == 200:
                    print(f"[设备 {device_id}] 数据发送成功")
                else:
                    print(f"[设备 {device_id}] 发送失败: {response.status_code} - {response.text}")
            except Exception as e:
                print(f"[设备 {device_id}] 发送错误: {str(e)}")
        
        # 等待下次发送
        time.sleep(interval)

def random_device_status():
    """随机改变设备状态（模拟设备上线/下线）"""
    while True:
        time.sleep(30)  # 每30秒切换一次状态
        
        # 随机选择一个设备
        device = random.choice(DEVICES)
        new_status = 1 if device["status"] == 0 else 0
        
        # 更新设备状态
        device["status"] = new_status
        status_text = "上线" if new_status == 1 else "下线"
        print(f"\n[状态变更] 设备 {device['id']} ({device['name']}) {status_text}\n")

def monitor_status():
    """监控设备状态"""
    while True:
        time.sleep(15)
        print("\n===== 当前设备状态 =====")
        for device in DEVICES:
            status = "在线" if device["status"] == 1 else "离线"
            print(f"设备 {device['id']} ({device['name']}): {status}")
        print("=======================\n")

if __name__ == "__main__":
    print("===== 设备数据模拟器启动 =====")
    
    # 启动设备发送线程
    for device in DEVICES:
        # 为每个设备分配不同的发送间隔 (3-8秒)
        interval = random.uniform(3, 8)
        threading.Thread(
            target=send_device_data, 
            args=(device["id"], interval),
            daemon=True
        ).start()
    
    # 启动设备状态变化线程
    threading.Thread(target=random_device_status, daemon=True).start()
    
    # 启动状态监控线程
    threading.Thread(target=monitor_status, daemon=True).start()
    
    # 主线程保持运行
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n模拟器已停止")