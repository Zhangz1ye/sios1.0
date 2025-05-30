from flask import Blueprint, jsonify
# from flask_jwt_extended import jwt_required
from models import  Cluster, Drone, Task, Region, Log, ClusterTaskRegion

bp = Blueprint('dashboard', __name__)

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
    drone_count = Drone.query.count()
    task_count = Task.query.count()
    region_count = Region.query.count()
    
    active_clusters = Cluster.query.filter_by(status='active').count()
    in_progress_tasks = Task.query.filter_by(status='in_progress').count()
    
    latest_logs = Log.query.order_by(Log.performed_at.desc()).limit(5).all()
    
    return jsonify({
        'cluster_count': cluster_count,
        'drone_count': drone_count,
        'task_count': task_count,
        'region_count': region_count,
        'active_clusters': active_clusters,
        'in_progress_tasks': in_progress_tasks,
        'latest_logs': [model_to_dict(log) for log in latest_logs]
    })

@bp.route('/stats', methods=['GET'])
#@jwt_required(optional=True)
def get_dashboard_stats():
    """获取仪表盘统计数据"""
    battery_stats = db.session.query(
        db.func.avg(Drone.battery),
        db.func.min(Drone.battery),
        db.func.max(Drone.battery)
    ).first()
    
    return jsonify({
        'battery_avg': battery_stats[0],
        'battery_min': battery_stats[1],
        'battery_max': battery_stats[2]
    })    