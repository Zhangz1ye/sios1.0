from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from flask_cors import CORS

bp = Blueprint('setting', __name__)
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

@bp.route('/logs', methods=['GET'])
@jwt_required()
def get_logs():
    """获取所有系统日志"""
    logs = Log.query.order_by(Log.performed_at.desc()).all()
    return jsonify([model_to_dict(log) for log in logs])

@bp.route('/system/status', methods=['GET'])
#@jwt_required(optional=True)
def get_system_status():
    """获取系统状态"""
    # 实际应用中应该获取系统的实际状态信息
    return jsonify({
        'status': 'running',
        'uptime': '24d 12h 30m',
        'version': '1.0.0',
        'last_updated': '2025-05-15T08:00:00'
    })

@bp.route('/config', methods=['GET'])
@jwt_required()
def get_config():
    """获取系统配置"""
    # 实际应用中应该从配置文件或数据库获取配置
    config = {
        'drone_update_interval': 5,  # 秒
        'max_concurrent_tasks': 10,
        'battery_warning_threshold': 20,
        'api_version': 'v1'
    }
    
    return jsonify(config)    