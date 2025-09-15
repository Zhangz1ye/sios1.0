from flask import Blueprint, jsonify
# from flask_jwt_extended import jwt_required
from models.all import Cluster, Device, Task, Region, RegionTask, RealtimeInfo
from extensions import db
from flask_cors import CORS
bp = Blueprint('dashboard', __name__)
CORS(bp, origins=["http://localhost:5173"])
def model_to_dict(obj, fields=None):
    """将SQLAlchemy模型转换为字典"""
    if not obj:
        return None
    data = {}
    for column in obj.__table__.columns:
        if fields and column.name not in fields:
            continue
        data[column.name] = getattr(obj, column.name)
    return data

@bp.route('/summary', methods=['GET'])
#@jwt_required(optional=True)
def get_dashboard_summary():
    """获取仪表盘概览数据"""
    cluster_count = Cluster.query.count()
    device_count = Device.query.count()
    task_count = Task.query.count()
    region_count = Region.query.count()
    
    active_clusters = Cluster.query.filter_by(status='active').count()
    in_progress_tasks = Task.query.filter_by(status='in_progress').count()
    
    # latest_logs = Log.query.order_by(Log.performed_at.desc()).limit(5).all()
    
    return jsonify({
        'cluster_count': cluster_count,
        'device_count': device_count,
        'task_count': task_count,
        'region_count': region_count,
        'active_clusters': active_clusters,
        'in_progress_tasks': in_progress_tasks,
        # 'latest_logs': [model_to_dict(log) for log in latest_logs]
    })

@bp.route('/stats', methods=['GET'])
#@jwt_required(optional=True)
def get_dashboard_stats():
    """获取仪表盘统计数据"""
    battery_stats = db.session.query(
        db.func.avg(Device.battery),
        db.func.min(Device.battery),
        db.func.max(Device.battery)
    ).first()
    
    return jsonify({
        'battery_avg': battery_stats[0],
        'battery_min': battery_stats[1],
        'battery_max': battery_stats[2]
    })    

@bp.route('/device_list', methods=['GET'])
# @jwt_required(optional=True)   
def get_device_list():
    """获取设备列表"""
    try:
        devices = Device.query.all()
        device_list = []
        for dev in devices:
            device_list.append({
                "id":dev.DNo,
                "name": dev.name,
                "status": dev.status,
                "device_class": dev.device_class.name if dev.device_class else None,
                "role": dev.role.name if dev.role else None,
                "x-coordinate": dev.X_coordinate,
                "y-coordinate": dev.Y_coordinate,
                "team": dev.team.name if dev.team else None,
            })
       
        return jsonify({
            "code":0,
            "msg":"success",
            "data": device_list
        })
    except Exception as e:
        return jsonify({
            "code":1,
            "msg":f"获取设备列表失败: {str(e)}"
        }), 500

@bp.route('/task_list', methods=['GET'])
# @jwt_required(optional=True)
def get_task_list():
    """获取任务列表"""
    try:

         # 按编号升序排列，限制返回5条
        tasks = Task.query.order_by(Task.TaskNo.asc()).limit(5).all()
        task_list = []
        for task in tasks:
            task_list.append({
                "name": task.name,
                "completion_rate": task.completion,
            })
        
        return jsonify({
            "code": 0,
            "msg": "success",
            "data": task_list
        })
    except Exception as e:
        return jsonify({
            "code": 1,
            "msg": f"获取任务列表失败: {str(e)}"
        }), 500

# 在dashboard.py中添加新的API端点
@bp.route('/realtime_info/<int:device_id>', methods=['GET'])
def get_realtime_info(device_id):
    """获取指定设备的实时信息"""
    try:
        # 获取设备最新的实时信息
        latest_info = RealtimeInfo.query.filter_by(DNo=device_id)\
            .order_by(RealtimeInfo.RecordTime.desc()).first()
        
        if not latest_info:
            return jsonify({
                "code": 2,
                "msg": "未找到设备实时信息"
            }), 404
        
        return jsonify({
            "code": 0,
            "msg": "success",
            "data": {
                "CPU_used": latest_info.CPU_used,
                "Mem_used": latest_info.Mem_used,
                "Battery": latest_info.Battery,
                "Bandwidth": latest_info.Bandwidth,
                "RecordTime": latest_info.RecordTime.isoformat(),
                "Speed": latest_info.Speed,
            }
        })
    except Exception as e:
        return jsonify({
            "code": 1,
            "msg": f"获取实时信息失败: {str(e)}"
        }), 500