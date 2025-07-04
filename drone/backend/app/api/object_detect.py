from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
import json
from flask_cors import CORS

bp = Blueprint('object', __name__)
CORS(bp, origins=["http://localhost:5173"])
@bp.route('/detections', methods=['GET'])
#@jwt_required(optional=True)
def get_detections():
    """获取所有目标检测记录"""
    # 实际应用中需要从数据库或其他存储获取数据
    detections = [
        {
            'id': 1,
            'drone_id': 1,
            'region_id': 1,
            'timestamp': '2025-05-15T10:30:00',
            'objects': [
                {'type': 'person', 'confidence': 0.95, 'location': [116.4074, 39.9042]},
                {'type': 'vehicle', 'confidence': 0.88, 'location': [116.4174, 39.9142]}
            ]
        },
        {
            'id': 2,
            'drone_id': 2,
            'region_id': 1,
            'timestamp': '2025-05-15T10:35:00',
            'objects': [
                {'type': 'person', 'confidence': 0.92, 'location': [116.4274, 39.9242]}
            ]
        }
    ]
    
    return jsonify(detections)

@bp.route('/detections', methods=['POST'])
@jwt_required()
def add_detection():
    """添加新的目标检测记录"""
    data = request.json
    
    # 实际应用中应该验证数据并存储到数据库
    # 这里只是示例返回
    return jsonify({
        'message': 'Detection record added successfully',
        'data': data
    }), 201    