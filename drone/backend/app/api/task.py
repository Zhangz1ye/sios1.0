import json
from flask import Blueprint, jsonify, request
# from flask_jwt_extended import jwt_required
from models.all import Task, RegionTask, Cluster, Region, Device
from extensions import db
from datetime import datetime
from sqlalchemy.exc import SQLAlchemyError
from flask_cors import CORS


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
    assignments = RegionTask.query.filter_by(task_id=id).all()
    clusters = [assignment.cluster for assignment in assignments]
    return jsonify([model_to_dict(cluster, ['id', 'name']) for cluster in clusters])

@bp.route('/tasks/<int:id>/regions', methods=['GET'])
#@jwt_required(optional=True)
def get_task_regions(id):
    """获取任务关联的所有区域"""
    assignments = RegionTask.query.filter_by(task_id=id).all()
    regions = [assignment.region for assignment in assignments]
    return jsonify([model_to_dict(region, ['id', 'name']) for region in regions])

@bp.route('/assignments', methods=['GET'])
#@jwt_required(optional=True)
def get_assignments():
    """获取所有任务分配"""
    # 查询所有任务分配
    assignments = Task.query.all()
    # 将查询结果转换为字典格式并返回
    return jsonify([model_to_dict(assignment) for assignment in assignments])    

@bp.route('/regions', methods=['GET'])
#@jwt_required(optional=True)
def get_regions():
    """获取所有区域"""
    regions = Region.query.all()
    return jsonify([model_to_dict(region) for region in regions]) 


@bp.route('/identify_regions_with_drones', methods=['POST'])
def identify_regions_with_drones():
    """根据指定无人机ID创建集群、任务、区域，并建立任务区域关联"""
    data = request.json
    drone_ids = data.get('drone_ids')  # 一组 drone ID
    regions = data.get('regions')      # 一组 GeoJSON 区域
    print(f"Received drone_ids: {drone_ids}, regions: {regions}")

    if not drone_ids or not regions:
        return jsonify({'error': 'Missing drone_ids or regions'}), 400

    try:
        # 1. 创建新集群
        new_cluster = Cluster(
            name=f"临时集群_{datetime.now().strftime('%Y%m%d%H%M%S')}",
            numUAV=len(drone_ids),
            numUGV=0,  # 可按需调整
            TeamNo=None
        )
        db.session.add(new_cluster)
        db.session.flush()  # 获取 new_cluster.CNo

        # 2. 绑定设备到集群
        devices = Device.query.filter(Device.DNo.in_(drone_ids)).all()
        for d in devices:
            d.ClusterID = new_cluster.CNo

        # 3. 创建任务
        new_task = Task(
            name=f"区域识别任务_{datetime.now().strftime('%Y%m%d%H%M%S')}",
            completion=0,
            TypeID=None,  # 可填写识别任务类型ID
            CNo=new_cluster.CNo
        )
        db.session.add(new_task)
        db.session.flush()  # 获取 new_task.TaskNo

        # 4. 创建区域和 RegionTask 关系
        assigned_count = 0
        for region_data in regions:
            geojson_str = json.dumps(region_data)
            region = Region(
                name=f"区域_{assigned_count+1}",
                geojson=geojson_str
            )
            db.session.add(region)
            db.session.flush()  # 获取 RegionID

            mapping = RegionTask(
                RegionID=region.RegionID,
                TaskNo=new_task.TaskNo
            )
            db.session.add(mapping)
            assigned_count += 1

        # 6. 提交事务
        db.session.commit()

        return jsonify({
            'message': '任务与区域创建成功',
            'task_id': new_task.TaskNo,
            'cluster_id': new_cluster.CNo,
            'assigned_regions': assigned_count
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