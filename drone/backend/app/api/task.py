import json
from flask import Blueprint, jsonify, request
# from flask_jwt_extended import jwt_required
from models.log import Log
from models import Task, ClusterTaskRegion, Cluster, Region
from extensions import db
from datetime import datetime
from sqlalchemy.exc import SQLAlchemyError


bp = Blueprint('task', __name__)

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

#获取所有任务
@bp.route('/tasks', methods=['GET'])
#@jwt_required(optional=True)
def get_tasks():
    """获取所有任务"""
    tasks = Task.query.all()
    return jsonify([model_to_dict(task) for task in tasks])

#获取所有任务分配
@bp.route('/tasks/<int:id>', methods=['GET'])
#@jwt_required(optional=True)
def get_task(id):
    """获取单个任务"""
    task = Task.query.get_or_404(id)
    return jsonify(model_to_dict(task))

@bp.route('/tasks/<int:id>/clusters', methods=['GET'])
#@jwt_required(optional=True)
def get_task_clusters(id):
    """获取分配到任务的所有集群"""
    assignments = ClusterTaskRegion.query.filter_by(task_id=id).all()
    clusters = [assignment.cluster for assignment in assignments]
    return jsonify([model_to_dict(cluster, ['id', 'name']) for cluster in clusters])

@bp.route('/tasks/<int:id>/regions', methods=['GET'])
#@jwt_required(optional=True)
def get_task_regions(id):
    """获取任务关联的所有区域"""
    assignments = ClusterTaskRegion.query.filter_by(task_id=id).all()
    regions = [assignment.region for assignment in assignments]
    return jsonify([model_to_dict(region, ['id', 'name']) for region in regions])

@bp.route('/assignments', methods=['GET'])
#@jwt_required(optional=True)
def get_assignments():
    """获取所有任务分配"""
    # 查询所有任务分配
    assignments = ClusterTaskRegion.query.all()
    # 将查询结果转换为字典格式并返回
    return jsonify([model_to_dict(assignment) for assignment in assignments])    

@bp.route('/regions', methods=['GET'])
#@jwt_required(optional=True)
def get_regions():
    """获取所有区域"""
    regions = Region.query.all()
    return jsonify([model_to_dict(region) for region in regions]) 

@bp.route('/identify_regions_with_swarm', methods=['POST'])
#@jwt_required(optional=True)
def identify_regions_with_swarm():
    """根据无人机识别区域，并创建相关任务和关联"""
    data = request.json
    swarm_id = data.get('swarm_id')
    regions = data.get('regions')  # 假设这是一个GeoJSON数组
    
    if not swarm_id or not regions:
        return jsonify({'error': 'Missing swarm_id or regions'}), 400
    
    try:
        # 验证集群是否存在
        cluster = Cluster.query.get(swarm_id)
        if not cluster:
            return jsonify({'error': 'Cluster not found'}), 404
        
        # 创建新任务
        new_task = Task(
            name=f"区域识别任务_{datetime.now().strftime('%Y%m%d%H%M%S')}",
            description="无人机集群区域识别任务",
            status="pending",
            priority=1
        )
        db.session.add(new_task)
        db.session.flush()  # 获取新任务的ID
        
        # 处理每个区域
        assigned_count = 0
        for region_data in regions:
            # 创建新区域
            geojson_str = json.dumps(region_data)
            new_region = Region(
                geojson=geojson_str,
                build_status="pending",
                progress=0
            )
            db.session.add(new_region)
            db.session.flush()  # 获取新区域的ID
            
            # 创建集群-任务-区域关联
            assignment = ClusterTaskRegion(
                cluster_id=swarm_id,
                task_id=new_task.id,
                region_id=new_region.id,
                note="自动分配的识别任务"
            )
            db.session.add(assignment)
            assigned_count += 1
        
        # 创建操作日志
        log_entry = Log(
            action="任务分配",
            action_details=f"集群 {swarm_id} 被分配了一个识别任务，包含 {assigned_count} 个区域"
        )
        db.session.add(log_entry)
        
        # 提交所有更改
        db.session.commit()
        
        # 更新集群状态为执行任务中
        cluster.status = "In Mission"
        db.session.commit()
        
        return jsonify({
            'message': 'Regions identified and assigned successfully',
            'task_id': new_task.id,
            'assigned_count': assigned_count
        }), 201
    
    except SQLAlchemyError as e:
        db.session.rollback()
        print(f"Database error: {str(e)}")
        return jsonify({'error': 'Database operation failed'}), 500
    except Exception as e:
        db.session.rollback()
        print(f"Unexpected error: {str(e)}")
        return jsonify({'error': 'An unexpected error occurred'}), 500



@bp.route('/detect_regions_with_swarm', methods=['POST'])
#@jwt_required(optional=True)
def detect_regions_with_swarm():
    """根据无人机侦察区域，并创建相关任务和关联"""
    data = request.json
    swarm_id = data.get('swarm_id')
    regions = data.get('regions')  # 假设这是一个GeoJSON数组
    
    if not swarm_id or not regions:
        return jsonify({'error': 'Missing swarm_id or regions'}), 400
    
    try:
        # 验证集群是否存在
        cluster = Cluster.query.get(swarm_id)
        if not cluster:
            return jsonify({'error': 'Cluster not found'}), 404
        
        # 创建新任务
        new_task = Task(
            name=f"区域3维重建任务_{datetime.now().strftime('%Y%m%d%H%M%S')}",
            description="无人机集群区域3维重建任务",
            status="pending",
            priority=1
        )
        db.session.add(new_task)
        db.session.flush()  # 获取新任务的ID
        
        # 处理每个区域
        assigned_count = 0
        for region_data in regions:
            # 创建新区域
            geojson_str = json.dumps(region_data)
            new_region = Region(
                geojson=geojson_str,
                build_status="pending",
                progress=0
            )
            db.session.add(new_region)
            db.session.flush()  # 获取新区域的ID
            
            # 创建集群-任务-区域关联
            assignment = ClusterTaskRegion(
                cluster_id=swarm_id,
                task_id=new_task.id,
                region_id=new_region.id,
                note="自动分配的3维重建任务"
            )
            db.session.add(assignment)
            assigned_count += 1
        
        # 创建操作日志
        log_entry = Log(
            action="任务分配",
            action_details=f"集群 {swarm_id} 被分配了一个3维重建任务，包含 {assigned_count} 个区域"
        )
        db.session.add(log_entry)
        
        # 提交所有更改
        db.session.commit()
        
        # 更新集群状态为执行任务中
        cluster.status = "In Mission"
        db.session.commit()
        
        return jsonify({
            'message': 'Regions detected and assigned successfully',
            'task_id': new_task.id,
            'assigned_count': assigned_count
        }), 201
    
    except SQLAlchemyError as e:
        db.session.rollback()
        print(f"Database error: {str(e)}")
        return jsonify({'error': 'Database operation failed'}), 500
    except Exception as e:
        db.session.rollback()
        print(f"Unexpected error: {str(e)}")
        return jsonify({'error': 'An unexpected error occurred'}), 500