# drone/backend/app/api/car_data.py
from flask import request
from flask_socketio import emit
from datetime import datetime
from .. import db, socketio
from ..models.car_data import RealTimeInfo  # 导入修改后的模型
from . import api_bp

# API接收数据并存入数据库
@api_bp.route('/car/data', methods=['POST'])
def receive_car_data():
    try:
        data = request.json
        
        # 创建数据库对象
        realtime_info = RealTimeInfo.from_api_data(data)
        
        # 存储到数据库
        db.session.add(realtime_info)
        db.session.commit()
        
        
        return {'status': 'success', 'message': 'Data stored'}, 200
    
    except Exception as e:
        db.session.rollback()
        return {'status': 'error', 'message': str(e)}, 500

# 历史数据查询
@api_bp.route('/car/history', methods=['GET'])
def get_history_data():
    try:
        device_id = request.args.get('device_id')
        limit = request.args.get('limit', 10, type=int)
        
        # 查询最近数据
        history = RealTimeInfo.query.filter_by(DNo=device_id)\
            .order_by(RealTimeInfo.RecordTime.desc())\
            .limit(limit).all()
            
        return {
            'status': 'success',
            'data': [item.to_dict() for item in history]
        }
    
    except Exception as e:
        return {'status': 'error', 'message': str(e)}, 500