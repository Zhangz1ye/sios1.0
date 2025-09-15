from flask import Blueprint, jsonify, request
# from flask_jwt_extended import jwt_required
from models.all import Region,  RegionTask
from flask_cors import CORS
bp = Blueprint('map', __name__)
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

@bp.route('/regions', methods=['GET'])
#@jwt_required(optional=True)
def get_regions():
    """获取所有区域"""
    regions = Region.query.all()
    return jsonify([model_to_dict(region) for region in regions])

@bp.route('/regions/<int:id>', methods=['GET'])
#@jwt_required(optional=True)
def get_region(id):
    """获取单个区域"""
    region = Region.query.get_or_404(id)
    return jsonify(model_to_dict(region))

@bp.route('/regions/<int:id>/tasks', methods=['GET'])
#@jwt_required(optional=True)
def get_region_tasks(id):
    """获取区域内的所有任务"""
    assignments = ClusterTaskRegion.query.filter_by(region_id=id).all()
    tasks = [assignment.task for assignment in assignments]
    return jsonify([model_to_dict(task, ['id', 'name']) for task in tasks])

@bp.route('/regions/<int:id>/mapdirs', methods=['GET'])
#@jwt_required(optional=True)
def get_region_mapdirs(id):
    """获取区域关联的所有地图目录"""
    mapdirs = MapDir.query.filter_by(region_id=id).all()
    return jsonify([model_to_dict(mapdir) for mapdir in mapdirs])

@bp.route('/mapdirs', methods=['GET'])
#@jwt_required(optional=True)
def get_mapdirs():
    """获取所有地图目录"""
    mapdirs = MapDir.query.all()
    return jsonify([model_to_dict(mapdir) for mapdir in mapdirs])    