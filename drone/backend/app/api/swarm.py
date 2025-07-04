from flask import Blueprint, jsonify, request
from flask_cors import CORS
from flask_jwt_extended import jwt_required
# from models import Cluster, ClusterTaskRegion,Device
from models.all import Cluster, Device, Task, Region, RegionTask
from sqlalchemy.orm import joinedload

bp = Blueprint('swarm', __name__)
# 为蓝图启用CORS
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

@bp.route('/clusters', methods=['GET'])
#@jwt_required(optional=True)
def get_clusters():
    """获取所有集群，包含每个集群下的无人机信息"""
    # 使用joinedload进行预加载，减少数据库查询次数
    clusters = Cluster.query.options(joinedload(Cluster.devices)).all()
    result = []
    
    for cluster in clusters:
        cluster_dict = model_to_dict(cluster)
        
        # 添加devices字段，包含每个无人机的name、battery和status
        devices_data = []
        for device in cluster.devices:
            devices_data.append({
                'name': device.name,
                'battery': device.battery,
                'status': device.status
            })
            
        cluster_dict['devices'] = devices_data
        result.append(cluster_dict)
    
    return jsonify(result)

@bp.route('/clusters/<int:id>', methods=['GET'])
#@jwt_required(optional=True)
def get_cluster(id):
    """获取单个集群"""
    cluster = Cluster.query.get_or_404(id)
    return jsonify(model_to_dict(cluster))

@bp.route('/clusters/<int:id>/devices', methods=['GET'])
#@jwt_required(optional=True)
def get_cluster_devices(id):
    """获取集群下的所有无人机"""
    cluster = Cluster.query.get_or_404(id)
    devices = cluster.devices
    return jsonify([model_to_dict(device) for device in devices])

@bp.route('/clusters/<int:id>/tasks', methods=['GET'])
#@jwt_required(optional=True)
def get_cluster_tasks(id):
    """获取集群分配的所有任务"""
    print(f"Fetching tasks for cluster ID: {id}")
    assignments = RegionTask.query.filter_by(cluster_id=id).all()
    tasks = [assignment.task for assignment in assignments]
    return jsonify([model_to_dict(task, ['id', 'name']) for task in tasks])

@bp.route('/devices', methods=['GET'])
#@jwt_required(optional=True)
def get_devices():
    """获取所有无人机"""
    devices = Device.query.all()
    return jsonify([model_to_dict(device) for device in devices])

@bp.route('/devices/<int:id>', methods=['GET'])
#@jwt_required(optional=True)
def get_device(id):
    """获取单个无人机"""
    device = Device.query.get_or_404(id)
    return jsonify(model_to_dict(device))   



