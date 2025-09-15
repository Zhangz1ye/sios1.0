# -------------------------
# 负责接收ROS节点的数据上传
# -------------------------

from flask import Blueprint, request, jsonify
from models.all import RealtimeInfo, Device
from extensions import db
from datetime import datetime, timedelta, timezone
from sqlalchemy import func
import threading
import math
import random
from datetime import datetime, timedelta, timezone , UTC
import threading
import time
from flask import current_app

bp = Blueprint('server_new', __name__)
last_active = {}


# -------------------------
# 状态检查线程函数
# -------------------------
def status_checker(app):
    """定期检查设备状态，超时设为离线"""
    while True:
        try:
            now = datetime.now(UTC)
            timeout = timedelta(seconds=30)  # 30秒无数据视为离线
            
            with app.app_context():
                # 获取所有需要检查的设备
                devices = Device.query.all()
                for device in devices:
                    # 从未活跃或超时的设备设为离线
                    if device.DNo not in last_active or now - last_active[device.DNo] > timeout:
                        device.status = 0
                db.session.commit()
            
        except Exception as e:
            print(f"Status checker error: {str(e)}")
        
        time.sleep(10)  # 每10秒检查一次

#提供启动函数
def start_status_checker(app):
    """启动状态检查线程（在应用上下文中）"""
    thread = threading.Thread(target=status_checker, args=(app,), daemon=True)
    thread.start()
    return thread
    thread.start()
    return thread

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
def convert_dm_to_dd(dm_str, is_latitude=False):
    """
    将度分格式(ddmm.mmmm)转换为十进制度格式(dd.dddddd)
    
    参数:
    dm_str: 度分格式的字符串(如"2232.12345")
    is_latitude: 是否是纬度(纬度使用2位度，经度使用3位度)
    
    返回:
    float: 十进制度坐标
    """
    if dm_str == "N/A":
        return None
    
    try:
        # 纬度: 前2位是度，其余是分
        # 经度: 前3位是度，其余是分
        degree_digits = 2 if is_latitude else 3
        
        # 提取度和分部分
        degrees = float(dm_str[:degree_digits])
        minutes = float(dm_str[degree_digits:])
        
        # 转换公式: 十进制 = 度 + 分/60
        return degrees + (minutes / 60.0)
    except (ValueError, TypeError) as e:
        # 转换失败时记录错误并返回None
        print(f"坐标转换错误: {dm_str}, 错误: {str(e)}")
        return None
    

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
        # 更新设备状态为在线 (添加以下代码)
        device = Device.query.get(id)
        if not device:
            # 创建新设备记录
            device = Device(
                DNo=id,
                name=f"Device_{id}",  # 默认设备名称
                status=1,  # 设为在线状态
                # 其他字段使用默认值
                X_coordinate=None,
                Y_coordinate=None,
                ipaddress="0.0.0.0",
                img="default.png",
                DCNo=1,   # 默认设备分类ID
                ModelNo=1, # 默认型号ID
                RNo=1,    # 默认角色ID
                TeamNo=1  # 默认团队ID
            )
            db.session.add(device)
            print(f"Registered new device: ID={id}")
        device.status = 1  # 设为在线状态
        last_active[id] = datetime.now(UTC)  # 更新最后活跃时间
        db.session.commit()
        # 处理时间戳（新格式）
        try:
            timestamp_str = data['timestamp']
            
            # 检查并确保格式一致
            if '.' in timestamp_str and timestamp_str.count('.') == 1:
                # 解析为datetime对象（无时区）
                naive_time = datetime.strptime(timestamp_str, "%Y-%m-%dT%H:%M:%S.%f")
            else:
                # 尝试其他可能的格式
                naive_time = datetime.strptime(timestamp_str, "%Y-%m-%dT%H:%M:%S")
            
            # 标记为UTC时间
            utc_time = naive_time.replace(tzinfo=timezone.utc)
            
            # 转换为北京时间（UTC+8）
            beijing_tz = timezone(timedelta(hours=8))
            beijing_time = utc_time.astimezone(beijing_tz)
            
            # 存储为北京时间（无时区）
            record_time = beijing_time.replace(tzinfo=None)
            
        except (KeyError, ValueError) as e:
            # 添加详细错误日志
            print(f"时间解析错误: {e}")
            print(f"接收的时间字符串: {data['timestamp']}")
            return jsonify({"status": "error", "message": "Invalid timestamp format"}), 400
        

        lat = payload.get('lat')
        lon = payload.get('lon')

        # 将度分格式转换为十进制度格式
        pos_x = convert_dm_to_dd(lat, is_latitude=True)  # 纬度转换
        pos_y = convert_dm_to_dd(lon, is_latitude=False)  # 经度转换
        # 更新设备位置
        if pos_x is not None and pos_y is not None:
            update_device_position(id, pos_x, pos_y)
        
        # 计算总带宽（下载 + 上传）  # <--- 这里是关键修改点
        bandwidth_rx = float(payload.get('bandwidth_rx', 0.0))
        bandwidth_tx = float(payload.get('bandwidth_tx', 0.0))
        total_bandwidth = bandwidth_rx + bandwidth_tx


        # 创建新的状态记录
        new_status = RealtimeInfo(
            DNo=id,
            RecordTime=record_time,
            pos_x=pos_x,
            pos_y=pos_y,
            CPU_used=payload.get('cpu_usage'), 
            Mem_used=payload.get('mem_usage'),
            SD_used=payload.get('disk_usage'),
            Bandwidth=total_bandwidth,
            Battery=payload.get('battery'),
            Temperature=payload.get('temperature'),
            Speed=payload.get('speed') 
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




