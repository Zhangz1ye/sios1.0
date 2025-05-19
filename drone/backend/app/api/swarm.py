from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from models import Cluster, Drone, ClusterTaskRegion
from sqlalchemy.orm import joinedload

bp = Blueprint('swarm', __name__)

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
    clusters = Cluster.query.options(joinedload(Cluster.drones)).all()
    result = []
    
    for cluster in clusters:
        cluster_dict = model_to_dict(cluster)
        
        # 添加drones字段，包含每个无人机的name、battery和status
        drones_data = []
        for drone in cluster.drones:
            drones_data.append({
                'name': drone.name,
                'battery': drone.battery,
                'status': drone.status
            })
            
        cluster_dict['drones'] = drones_data
        result.append(cluster_dict)
    
    return jsonify(result)

@bp.route('/clusters/<int:id>', methods=['GET'])
#@jwt_required(optional=True)
def get_cluster(id):
    """获取单个集群"""
    cluster = Cluster.query.get_or_404(id)
    return jsonify(model_to_dict(cluster))

@bp.route('/clusters/<int:id>/drones', methods=['GET'])
#@jwt_required(optional=True)
def get_cluster_drones(id):
    """获取集群下的所有无人机"""
    cluster = Cluster.query.get_or_404(id)
    drones = cluster.drones
    return jsonify([model_to_dict(drone) for drone in drones])

@bp.route('/clusters/<int:id>/tasks', methods=['GET'])
#@jwt_required(optional=True)
def get_cluster_tasks(id):
    """获取集群分配的所有任务"""
    assignments = ClusterTaskRegion.query.filter_by(cluster_id=id).all()
    tasks = [assignment.task for assignment in assignments]
    return jsonify([model_to_dict(task, ['id', 'name']) for task in tasks])

@bp.route('/drones', methods=['GET'])
#@jwt_required(optional=True)
def get_drones():
    """获取所有无人机"""
    drones = Drone.query.all()
    return jsonify([model_to_dict(drone) for drone in drones])

@bp.route('/drones/<int:id>', methods=['GET'])
#@jwt_required(optional=True)
def get_drone(id):
    """获取单个无人机"""
    drone = Drone.query.get_or_404(id)
    return jsonify(model_to_dict(drone))    