from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
import json
from flask_cors import CORS
import threading
import base64
from flask import current_app
import os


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


def image_to_base64():
    """将图片文件转换为 Base64 字符串"""
    try:
        # 获取当前文件所在目录的绝对路径
        current_dir = os.path.abspath(os.path.dirname(__file__)) 
        # 向上回退到 app 目录的父目录 (backend)
        backend_dir = os.path.dirname(current_dir)   
        # 构建完整的图片路径
        image_path = os.path.join(
            backend_dir, 
            "static", 
            "images", 
            "test.png"
        )
        # 打印路径用于调试（生产环境应移除）
        print(f"Image path: {image_path}")
        
        with open(image_path, "rb") as image_file:
            encoded_bytes = base64.b64encode(image_file.read())
            base64_string = encoded_bytes.decode("utf-8")
            return f"data:image/png;base64,{base64_string}"    
    except Exception as e:
        current_app.logger.error(f"Image load failed: {str(e)}")
        return None


camera_cache = {} # 全局变量，存储多个设备的图片
@bp.route('/image', methods=['POST'])
def handle_image():
    
    try:
        # 1. 解析JSON数据
        data = request.get_json()       
        # 2. 验证数据有效性
        if not data:
            return jsonify({"status": "error", "message": "Invalid Image JSON"}), 400
        # 3. 使用线程锁安全地更新缓存
        with threading.Lock():
            # 获取设备ID和Base64图片数据
            device_id = data['id']
            image_base64 = data['image']         
            # 更新全局缓存
            camera_cache[device_id] = image_base64
        # 4. 返回成功响应
        return jsonify({
            "status": "success", 
            "message": "Data received",
            "device_id": device_id
        }), 200   
    except Exception as e:
        # 5. 错误处理
        return jsonify({"status": "error", "message": str(e)}), 500
    
@bp.route('/image_get', methods=['GET'])
def get_image():
    try:
        device_id = request.args.get('device_id')
        if not device_id:
            return jsonify({"status": "error", "message": "Missing device_id"}), 400
        # 使用线程锁，安全读取
        with threading.Lock():
            return jsonify({
                "status": "success",
                "image": image_to_base64(),
                "device_id": device_id
            }), 200
            # if device_id in camera_cache and camera_cache[device_id]:
            #     return jsonify({
            #         "status": "success",
            #         "image": camera_cache[device_id],
            #         "device_id": device_id
            #     }), 200
            # else:
            #     return jsonify({"status": "error", "message": "No image data available"}), 404
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500
