import socketio
import pyrealsense2 as rs
import time
import psutil
import threading
import os
from datetime import datetime
from flask import Flask

# =====================
# Global Configurations
# =====================
server_url = "http://192.168.11.9:8000"
id = 1
local_ip = ""
is_sidenode_server = False
subnode_data = {}
current_task = None

# =====================
# SocketIO Setup
# =====================
sio = socketio.Client()
sidenode_sio = socketio.Server(cors_allowed_origins='*')
app = socketio.WSGIApp(sidenode_sio)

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

    if sidenode_id == id:
        is_sidenode_server = True
        print("[INFO] Acting as side node server...")
        threading.Thread(target=start_sidenode_server).start()
    else:
        try:
            side_client = socketio.Client()
            side_client.connect(f"http://{sidenode_address}:9000")
            print(f"[INFO] Connected to side node server at {sidenode_address}")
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
# Sidenode Server
# =====================
def start_sidenode_server():
    import eventlet
    import eventlet.wsgi
    print("[INFO] Side node server started on port 9000")
    eventlet.wsgi.server(eventlet.listen(('', 9000)), app)

# =====================
# Reporting to Sidenode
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
# RealSense Setup
# =====================
pipeline = rs.pipeline()
config = rs.config()
config.enable_stream(rs.stream.color, 424, 240, rs.format.bgr8, 15)
config.enable_stream(rs.stream.depth, 424, 240, rs.format.z16, 15)
pipeline.start(config)
align = rs.align(rs.stream.color)
spatial = rs.spatial_filter()
spatial.set_option(rs.option.holes_fill, 3)
device = pipeline.get_active_profile().get_device()
depth_sensor = device.first_depth_sensor()
depth_sensor.set_option(rs.option.emitter_enabled, 1)
DEPTH_THRESHOLD = 3000

# =====================
# System Info Functions
# =====================
def get_status(): return 'online'
def get_position(): return 123.45, 67.89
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
        'timestamp': datetime.utcnow().isoformat() + 'Z',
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
    try:
        sio.connect(server_url)
        threading.Thread(target=run).start()
        threading.Thread(target=check_and_handle_tasks).start()
    except KeyboardInterrupt:
        pass
