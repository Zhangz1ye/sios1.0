from flask import Blueprint, jsonify
# from flask_jwt_extended import jwt_required
from models.all import Cluster, Device, Task, Region, RegionTask, RealtimeInfo
from extensions import db
from flask_cors import CORS
bp = Blueprint('devicemanagement', __name__)
CORS(bp, origins=["http://localhost:5173"])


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
                'x': info.pos_x if info and info.pos_x is not None else 50,
                'y': info.pos_y if info and info.pos_y is not None else 50,
                'type': device.device_class.name if device.device_class else '未知类型',
                # 假设数据
                'size': '0.8m*0.4m*0,4m',
                'brand': '中山重工',
                # 获取实时信息
                'speed': info.Speed if info and info.Speed is not None else 0,
                'battery': info.Battery if info and info.Battery is not None else 0,
            }
            device_map[device.DNo] = device_data
        
        # 将字典的值转换为列表，最终返回给前端
        device_list = list(device_map.values())
        
        return jsonify(device_list), 200
    except Exception as e:
        print(f"Error fetching devices: {e}")
        return jsonify({"error": "Failed to fetch device data", "details": str(e)}), 500
    

