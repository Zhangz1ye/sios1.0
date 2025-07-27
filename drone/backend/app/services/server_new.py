# -------------------------
# 负责接收ROS节点的数据上传
# -------------------------

from flask import Blueprint, request, jsonify
from models.all import RealtimeInfo, Device
from extensions import db
from datetime import datetime, timedelta
from sqlalchemy import func
import threading
import math
import random

bp = Blueprint('server_new', __name__)

# 存储接收数据的缓存
data_cache = {
    "latest": None,
    "history": [],
    "stats": {
        "total_received": 0,
        "last_received": None,
        "errors": 0
    }
}

def update_device_position(device_id, pos_x, pos_y):
    """更新device表中设备的坐标"""
    device = Device.query.get(device_id)
    if device:
        device.X_coordinate = pos_x
        device.Y_coordinate = pos_y
        db.session.commit()

@bp.route('/upload', methods=['POST'])
def handle_upload():
    """处理来自ROS节点的数据上传"""
    try:
        # 解析JSON数据
        data = request.get_json()
        if not data:
            return jsonify({"status": "error", "message": "Invalid JSON"}), 400
        
        # 更新数据缓存
        with threading.Lock():
            data_cache["latest"] = data
            data_cache["history"].append({
                "timestamp": datetime.now().isoformat(),
                "data": data
            })
            data_cache["stats"]["total_received"] += 1
            data_cache["stats"]["last_received"] = datetime.now().isoformat()
        
        # 保持最近100条记录
        if len(data_cache["history"]) > 100:
            data_cache["history"] = data_cache["history"][-100:]
            
        # 处理普通节点数据
        id = data.get('id')
        payload = data.get('data', {})
        
        # 转换时间戳
        try:
            timestamp_str = data['timestamp'].rstrip('Z')
            record_time = datetime.fromisoformat(timestamp_str)
        except (KeyError, ValueError) as e:
            return jsonify({"status": "error", "message": "Invalid timestamp format"}), 400
        
        # 更新设备位置
        if 'pos_x' in payload and 'pos_y' in payload:
            update_device_position(id, payload['pos_x'], payload['pos_y'])
        
        # 创建新的状态记录
        new_status = RealtimeInfo(
            DNo=id,
            RecordTime=record_time,
            pos_x=payload.get('lat'),
            pos_y=payload.get('lon'),
            CPU_used=payload.get('cpu_usage'), 
            Mem_used=payload.get('mem_usage'),
            SD_used=payload.get('disk_usage'),
            # Bandwidth=payload.get('Bandwidth'),
            Battery=payload.get('battery'),
            Temperature=payload.get('temperature'),
        )

        db.session.add(new_status)
        db.session.commit()
        
        return jsonify({"status": "success", "message": "Data received and stored"}), 200
    
    except Exception as e:
        with threading.Lock():
            data_cache["stats"]["errors"] += 1
        return jsonify({"status": "error", "message": str(e)}), 500

@bp.route('/data', methods=['GET'])
def get_data():
    """获取最新数据（API接口）"""
    return jsonify({
        "latest": data_cache["latest"],
        "stats": data_cache["stats"]
    })

@bp.route('/vehicle_data', methods=['GET'])
def handle_request_vehicle_data():
    """获取所有设备的最新状态数据"""
    current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # 查询每个设备的最新记录
    subquery = (
        db.session.query(
            RealtimeInfo.DNo,
            func.max(RealtimeInfo.RecordTime).label('latest_time')
        )
        .group_by(RealtimeInfo.DNo)
        .subquery()
    )
    
    latest_records = (
        db.session.query(RealtimeInfo)
        .join(
            subquery,
            (RealtimeInfo.DNo == subquery.c.DNo) &
            (RealtimeInfo.RecordTime == subquery.c.latest_time)
        )
        .all()
    )
    
    # 转换为JSON格式
    result = []
    for record in latest_records:
        result.append({
            'id': record.DNo,
            'time': record.RecordTime.strftime('%Y-%m-%d %H:%M:%S'),
            'position': [record.pos_x, record.pos_y],
            'cpu': record.CPU_used,
            'mem': record.Mem_used,
            'sd': record.SD_used,
            'bandwidth': record.Bandwidth,
            'battery': record.Battery,
            'temp': record.Temperature
        })
    
    return jsonify(result)




