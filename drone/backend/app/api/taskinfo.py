from flask import Blueprint, jsonify
# from flask_jwt_extended import jwt_required
from models.all import Cluster, Device, Task, Region, RegionTask, RealtimeInfo
from extensions import db
from flask_cors import CORS
bp = Blueprint('taskinfo', __name__)
CORS(bp, origins=["http://localhost:5173"])

# 获取任务信息
@bp.route('/tasks', methods=['GET'])
def get_tasks():
    tasks = Task.query.all()
    data = []
    for task in tasks:
        data.append({
            "TaskNo": task.TaskNo,
            "name": task.name,
            "completion": task.completion,
            "type": task.task_type.name if task.task_type else None,
            "cluster": task.cluster.name if task.cluster else None,
            "assigned_at": task.assigned_at.strftime("%Y-%m-%d %H:%M:%S") if task.assigned_at else None
        })
    return jsonify(data)


@bp.route('/devices', methods=['GET'])
def get_devices():
    """获取所有设备列表及其部分实时信息"""
    try:
        # 查询所有设备及其最新的实时信息
        # 注意：这里使用外连接，可能会为每个设备返回多条记录
        devices_with_info = db.session.query(
            Device,
            RealtimeInfo
        ).outerjoin(RealtimeInfo, Device.DNo == RealtimeInfo.DNo).all()

        device_map = {}
        for device, info in devices_with_info:
            # 使用字典来存储设备信息，键为设备ID（DNo）
            # 这样可以确保每个设备ID只对应一个数据项
            # 如果存在多条实时信息记录，最后一条将覆盖之前的数据
            device_data = {
                'id': device.DNo,
                'name': device.name,
                'model': device.model.ModelNumber if device.model else '未知型号',
                'ip': device.ipaddress,
                'team': device.team.name if device.team else '待分配',
                'status': '在线' if device.status == 1 else '离线',
                'online': True if device.status == 1 else False,
                'image': device.img if device.img else '/img/default.png',
                'x': device.X_coordinate,
                'y': device.Y_coordinate,
                'type': device.device_class.name if device.device_class else '未知类型',
                'taskid': device.TaskNo,
                # 获取实时信息
                'speed': info.Speed if info and info.Speed is not None else 0,
                'battery': info.Battery if info and info.Battery is not None else 0,
                'cpu_used': info.CPU_used if info and info.CPU_used is not None else 0,
                'mem_used': info.Mem_used if info and info.Mem_used is not None else 0,
                'sd_used': info.SD_used if info and info.SD_used is not None else 0,
                'bandwidth': info.Bandwidth if info and info.Bandwidth is not None  else 0,
                'temperature': info.Temperature if info and info.Temperature is not None else 0,
            }
            device_map[device.DNo] = device_data
        
        # 将字典的值转换为列表，最终返回给前端
        device_list = list(device_map.values())
        
        return jsonify(device_list), 200
    except Exception as e:
        print(f"Error fetching devices: {e}")
        return jsonify({"error": "Failed to fetch device data", "details": str(e)}), 500