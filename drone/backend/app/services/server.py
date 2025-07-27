# -------------------------
# api/server.py
# -------------------------
#负责和任务节点进行联系
from flask import Blueprint, request, jsonify
from flask_socketio import emit
# from models import db, Task
# from app_context import socketio, edge_clients
import threading
import time
from models.all import RealtimeInfo
from extensions import db
from datetime import datetime, timedelta
from models.all import RealtimeInfo
from models.all import Device
from sqlalchemy import func
import uuid
import random

import math
bp = Blueprint('server', __name__)


clients = {
    'edge': [],     # 边缘设备 socket id
    'terminal': []    # 终端设备 socket id 列表
}
# 全局存储客户端任务的标志，键是sid，值是控制线程停止的Event
client_stop_flags = {}
# 任务线程存储
client_threads = {}
data_lock = threading.Lock()

# 任务和节点数据存储
tasks = {}  # task_id -> task_info
control_nodes = {}  # control_node_id -> {'sid': ..., 'status': ..., 'last_heartbeat': ...}
task_nodes = {}  # 任务节点ID映射到控制节点ID，用于调度（需维护）
TASK_STATUS_PENDING = 'pending'
TASK_STATUS_ASSIGNED = 'assigned'
TASK_STATUS_COMPLETED = 'completed'
TASK_STATUS_FAILED = 'failed'


# -------------------------
# WebSocket 边缘通知
# -------------------------

def socketio_events(socketio):
    @socketio.on('connect')
    def handle_connect():
        clients['terminal'].append(request.sid)
        print(f"Client connected: {request.sid}")

    @socketio.on('heartbeat')
    def handle_heartbeat(data):
        print(f"[HEARTBEAT] Received heartbeat from {data['id']}")

        # 转换时间戳字符串为 datetime 对象
        try:
        # 去掉 'Z' 并解析 ISO 格式
            timestamp_str = data['timestamp'].rstrip('Z')
            record_time = datetime.fromisoformat(timestamp_str)
        except (KeyError, ValueError) as e:
            print(f"[ERROR] Invalid timestamp format: {data.get('timestamp')}")
            return

        def update_device_position(device_id, pos_x, pos_y):
            """更新device表中设备的坐标"""
            device = Device.query.get(device_id)
            if device:
                device.X_coordinate = pos_x
                device.Y_coordinate = pos_y

        
        # 处理边缘节点心跳
        if data.get('sidenode', False):
            if 'pos_x' in data['self_data'] and 'pos_y' in data['self_data']:
                update_device_position(
                    data['id'],
                    data['self_data']['pos_x'],
                    data['self_data']['pos_y']
                )
            id = data['id']
            payload = data.get('self_data', {})
            new_status = RealtimeInfo(
                DNo=id,
                RecordTime=record_time,
                pos_x=payload.get('pos_x'),
                pos_y=payload.get('pos_y'),
                CPU_used=payload.get('CPU_used'), 
                Mem_used=payload.get('Mem_used'),
                SD_used=payload.get('SD_used'),
                Bandwidth=payload.get('Bandwidth'),
                Battery=payload.get('Battery'),
                Temperature=payload.get('Temperature'),
            )

            db.session.add(new_status)
            #处理子节点
            for node in data.get('sub_nodes', []):
                try:
                    # 转换子节点时间戳
                    node_timestamp_str = node['timestamp'].rstrip('Z')
                    node_record_time = datetime.fromisoformat(node_timestamp_str)
                except (KeyError, ValueError):
                    continue
        
                node_data = node.get('data', {})
                if 'pos_x' in node_data and 'pos_y' in node_data:
                    update_device_position(
                        node['id'],
                        node_data['pos_x'],
                        node_data['pos_y']
                    )
                new_status = RealtimeInfo(
                    DNo=node['id'],
                    RecordTime=node_record_time,
                    pos_x=node_data.get('pos_x'),
                    pos_y=node_data.get('pos_y'),
                    CPU_used=node_data.get('CPU_used'), 
                    Mem_used=node_data.get('Mem_used'),
                    SD_used=node_data.get('SD_used'),
                    Bandwidth=node_data.get('Bandwidth'),
                    Battery=node_data.get('Battery'),
                    Temperature=node_data.get('Temperature'),
                )
                db.session.add(new_status)
            db.session.commit()
        # 处理普通节点心跳     
        else:
            id = data['id']
            payload = data.get('data', {})
            if 'pos_x' in payload and 'pos_y' in payload:
                update_device_position(
                    data['id'],
                    payload['pos_x'],
                    payload['pos_y']
                )
            new_status = RealtimeInfo(
                DNo=id,
                RecordTime=record_time,
                pos_x=payload.get('pos_x'),
                pos_y=payload.get('pos_y'),
                CPU_used=payload.get('CPU_used'), 
                Mem_used=payload.get('Mem_used'),
                SD_used=payload.get('SD_used'),
                Bandwidth=payload.get('Bandwidth'),
                Battery=payload.get('Battery'),
                Temperature=payload.get('Temperature'),
            )

            db.session.add(new_status)
            db.session.commit()
            print("[Success] Device status stored to DB")

    #收到前端请求后，向前端传输设备实时数据
    @socketio.on('subscribe_device')
    def handle_subscribe(data):
        dno = data.get('DNo')
        if not dno:
            emit('error', {'msg': '缺少DNo'})
            return

        sid = request.sid  # 获取当前客户端 session id
        # 1. 如果已有旧任务，设置停止标志
        if sid in client_stop_flags:
            client_stop_flags[sid].set()  # 通知旧任务退出
        # 2. 新建停止标志 Event
        stop_event = threading.Event()
        client_stop_flags[sid] = stop_event
        
        def send_fake_realtime_data(sid, stop_event):
            t = 0
            while not stop_event.is_set():
                now = datetime.utcnow()
                time_list = []
                cpu_list = []
                mem_list = []
                sd_list = []
                bw_list = []
                battery_list = []
                temp_list = []

                for i in range(60):
                    timestamp = (now - timedelta(seconds=59 - i)).strftime('%H:%M:%S')
                    time_list.append(timestamp)
                    cpu_list.append(round(50 + 20 * math.sin((t + i) * 0.1), 2))
                    mem_list.append(round(40 + 10 * math.cos((t + i) * 0.05), 2))
                    sd_list.append(round(60 + 5 * math.sin((t + i) * 0.07), 2))
                    bw_list.append(round(30 + random.uniform(-5, 5), 2))
                    battery_list.append(round(80 - (t + i) * 0.05, 2))
                    temp_list.append(round(45 + random.uniform(-2, 2), 2))

                result = {
                    "time": time_list,
                    "CPU使用率": cpu_list,
                    "内存使用率": mem_list,
                    "SD卡存储使用率": sd_list,
                    "带宽": bw_list,
                    "电量": battery_list,
                    "温度": temp_list
                }

                # ✅ 使用 socketio.emit 而非 emit，并指定目标客户端 sid
                socketio.emit('realtime_data', result, to=sid)
                t += 2
                socketio.sleep(2)
            # 任务退出时清理
            client_stop_flags.pop(sid, None)
            client_threads.pop(sid, None)

        # 启动后台任务发送模拟数据
        thread = socketio.start_background_task(send_fake_realtime_data, sid, stop_event)
        client_threads[sid] = thread

    #以下是真实连接，在实机运行时，请取消注释
    # 客户端连接后，订阅无人机数据
    # @socketio.on('subscribe_device')
    # def handle_subscribe(data):
    #     dno = data.get('DNo')
    #     if not dno:
    #         emit('error', {'msg': '缺少DNo'})
    #         return

    #     # 可以启动一个后台循环给该客户端推送数据
    #     def send_realtime_data():
    #         while True:
    #             # 查询最近1分钟的数据，或自定义逻辑
    #             now = datetime.utcnow()
    #             start_time = now - timedelta(minutes=1)

    #             records = RealtimeInfo.query.filter(
    #                 RealtimeInfo.DNo == dno,
    #                 RealtimeInfo.RecordTime >= start_time,
    #                 RealtimeInfo.RecordTime <= now
    #             ).order_by(RealtimeInfo.RecordTime.asc()).all()

    #             # 组装数据
    #             time_list = []
    #             cpu_list = []
    #             mem_list = []
    #             sd_list = []
    #             bw_list = []
    #             battery_list = []
    #             temp_list = []

    #             for r in records:
    #                 time_list.append(r.RecordTime.strftime('%H:%M:%S'))
    #                 cpu_list.append(r.CPU_used)
    #                 mem_list.append(r.Mem_used)
    #                 sd_list.append(r.SD_used)
    #                 bw_list.append(r.Bandwidth)
    #                 battery_list.append(r.Battery)
    #                 temp_list.append(r.Temperature)

    #             result = {
    #                 "time": time_list,
    #                 "CPU使用率": cpu_list,
    #                 "内存使用率": mem_list,
    #                 "SD卡存储使用率": sd_list,
    #                 "带宽": bw_list,
    #                 "电量": battery_list,
    #                 "温度": temp_list
    #             }

    #             emit('realtime_data', result)

    #             socketio.sleep(5)  # 每5秒推送一次数据

    #     # 使用socketio.start_background_task启动后台任务推送数据
    #     socketio.start_background_task(send_realtime_data)
    
    
    # @socketio.on('request_vehicle_data')
    # def handle_request_vehicle_data():
    #     current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    #         # 查询每个 DNo 的最新记录
    #     subquery = (
    #         db.session.query(
    #             RealtimeInfo.DNo,
    #             func.max(RealtimeInfo.RecordTime).label('latest_time')
    #         )
    #         .group_by(RealtimeInfo.DNo)
    #         .subquery()
    #     )
    #     latest_records = (
    #         db.session.query(RealtimeInfo)
    #         .join(
    #             subquery,
    #             (RealtimeInfo.DNo == subquery.c.DNo) &
    #             (RealtimeInfo.RecordTime == subquery.c.latest_time)
    #         )
    #         .all()
    #     )
        
    #     # 转换为 JSON 可序列化格式
    #     result = []
    #     for record in latest_records:
    #         result.append({
    #             'id': record.DNo,
    #             'time': record.RecordTime.strftime('%Y-%m-%d %H:%M:%S'),
    #             'position': [record.pos_x, record.pos_y],
    #             'cpu': record.CPU_used,
    #             'mem': record.Mem_used,
    #             'sd': record.SD_used,
    #             'bandwidth': record.Bandwidth,
    #             'battery': record.Battery,
    #             'temp': record.Temperature
    #         })
    #     emit('vehicle_data', result, room=request.sid)


    @socketio.on('request_vehicle_data')
    def handle_request_vehicle_data():
        current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        # print(f"[{current_time}] Mock vehicle data request from {request.sid}")

        # 假设我们有3台无人机，ID 1-3
        num_drones = 10
        base_x, base_y = 100.0, 200.0

        mock_data = []
        for drone_id in range(1, num_drones + 1):
            data = {
                'id': drone_id,
                'time': current_time,
                'position': [
                    base_x*drone_id + random.uniform(0, 5) + drone_id * 10,
                    base_y*drone_id + random.uniform(0, 5) + drone_id * 10
                ],
                'cpu': round(random.uniform(10, 90), 2),
                'mem': random.randint(512, 4096),
                'sd': round(random.uniform(5, 95), 2),
                'bandwidth': round(random.uniform(1, 10), 2),
                'battery': random.randint(30, 100),
                'temp': round(random.uniform(35, 75), 2)
            }
            mock_data.append(data)

        emit('vehicle_data', mock_data, room=request.sid)

    #下面的函数用于模拟迁移和卸载任务
    @socketio.on('get_migration')
    def handle_get_migration():
        # 假设我们正在处理迁移任务，并返回迁移结果
        result = {
            'taskid': 12345,
            'from': 1,
            'to' :2,
            'reason' : "low_battery"
        }
        emit('task_migrated', result)

    @socketio.on('get_offload')
    def handle_get_offload():
        # 假设我们正在处理卸载任务，并返回卸载结果
        result = {
            'taskid': 12345,
            'from': 3,
            'to' :4,
            'reason' : "high_memory_usage"
        }
        emit('task_offloaded', result)

    @socketio.on('disconnect')
    def handle_disconnect():
        print(f"Client disconnected: {request.sid}")
        # 清理已断开连接的客户端
        for role, sids in clients.items():
            if request.sid in sids:
                sids.remove(request.sid)
                print(f"Removed {request.sid} from {role} clients")

    