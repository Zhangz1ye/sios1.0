import socketio
import time
import psutil
import os
import threading
import multiprocessing
from datetime import datetime
import random
import argparse
from flask import Flask

# ============================ 小车节点逻辑 ============================
def run_node(node_id, local_ip, server_url, sidenode_port):
    is_sidenode = False # 标识当前节点是否为边缘节点
    subnode_data = {}    # 存储子节点上报的数据

    # 主服务器客户端
    sio = socketio.Client()   #创建Socket.IO客户端实例
    
    @sio.event
    def connect():
        print(f"[Node {node_id}] Connected to server")

    @sio.event
    def disconnect():
        print(f"[Node {node_id}] Disconnected")

    @sio.on("connect_to_sidenode")
    def connect_to_sidenode(data):
        nonlocal is_sidenode   # 声明使用外层变量

        target_ip = data.get("address")
        print(f"[Node {node_id}] connect_to_sidenode -> {target_ip}")

        if target_ip == local_ip:
            print(f"[Node {node_id}] Acting as sidenode server on port {sidenode_port}")
            is_sidenode = True
            # 启动边缘节点服务器线程
            threading.Thread(target=start_sidenode_server, args=(sidenode_port, subnode_data)).start()
        else:
            # 连接到边缘节点服务器
            try:
                side_client = socketio.Client()
                side_client.connect(f"http://{target_ip}:{sidenode_port}")
                print(f"[Node {node_id}] Connected to side node {target_ip}")

                def report_loop():
                    while True:
                        # 获取状态数据
                        data = get_status_payload(node_id, local_ip)
                        # 向边缘节点上报
                        side_client.emit("report_status", data)
                        print(f"[Node {node_id}] Reported to sidenode")
                        time.sleep(3)
                threading.Thread(target=report_loop).start()

            except Exception as e:
                print(f"[Node {node_id}] Failed to connect to side node: {e}")

    sio.connect(server_url)

    # 启动心跳线程
    def heartbeat_loop():
        while True:
            data = get_status_payload(node_id, local_ip)
            # 如果是边缘节点
            if is_sidenode:
                # 构建包含自身和子节点的完整数据
                data = {
                    'id': node_id,
                    'timestamp': datetime.utcnow().isoformat() + 'Z',
                    'sidenode': True,
                    # 自身数据
                    'self_data': data['data'], 
                    # 子节点数据
                    'sub_nodes': subnode_data
                }
            # 向主服务器发送心跳
            sio.emit("heartbeat", data)
            print(f"[Node {node_id}] Sent heartbeat")
            time.sleep(3)

    threading.Thread(target=heartbeat_loop).start()


# ============================ 模拟边缘节点服务器 ============================
def start_sidenode_server(port, subnode_data):
    app = Flask(__name__)
    sio = socketio.Server(cors_allowed_origins="*")
    app_wrapped = socketio.WSGIApp(sio, app)

    @sio.on("report_status")
    def report_status(sid, data):
        node_id = data.get("id")
        subnode_data[node_id] = data
        print(f"[Sidenode Server] Received data from node {node_id}")

    import eventlet
    print(f"[Sidenode Server] Running on port {port}")
    eventlet.wsgi.server(eventlet.listen(('', port)), app_wrapped)


# ============================ 主服务器逻辑 ============================
def run_server():
    app = Flask(__name__)
    sio = socketio.Server(cors_allowed_origins="*")
    app_wrapped = socketio.WSGIApp(sio, app)

    @sio.on("heartbeat")
    def heartbeat(sid, data):
        print(f"[SERVER] Heartbeat from Node {data['id']}")

    @sio.event
    def connect(sid, environ):
        print(f"[SERVER] Node connected: {sid}")

    import eventlet
    print("[SERVER] Running on port 8000")
    eventlet.wsgi.server(eventlet.listen(('0.0.0.0', 8000)), app_wrapped)


# ============================ 状态信息采集 ============================
def get_status_payload(node_id, ip):
    return {
        'id': node_id,
        'ip': ip,
        'timestamp': datetime.utcnow().isoformat() + 'Z',
        'data': {
            'status': 'online',
            'position': [random.uniform(0, 100), random.uniform(0, 100), 0],
            'CPU_used_percent': random.randint(10, 90),
            'mem_used_percent': round(0.2, 1),
            'bandwidth': random.randint(10000, 50000),
            'temperature': round(random.uniform(40, 60), 2),
            'Disk_used': random.randint(10, 90),
        }
    }

# ============================ 主入口 ============================
if __name__ == "__main__":
    multiprocessing.freeze_support()  # Windows multiprocessing fix

    # 启动主服务器
    server_proc = multiprocessing.Process(target=run_server)
    server_proc.start()

    # 等待主服务器启动
    print("[MAIN] Waiting for server to be ready...")
    time.sleep(5)  # 增加启动延迟

    # 启动多个小车节点
    nodes = []
    num_nodes = 3
    base_ip = "127.0.0."
    for i in range(num_nodes):
        node_proc = multiprocessing.Process(
            target=run_node,
            args=(
                i + 1,
                base_ip + str(i + 1),
                "http://127.0.0.1:8000",
                9001 + i  # 每个边缘节点不同端口
            )
        )
        node_proc.start()
        nodes.append(node_proc)

    # 等待所有子进程结束
    server_proc.join()
    for proc in nodes:
        proc.join()
