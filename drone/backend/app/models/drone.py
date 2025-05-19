from extensions import db
from datetime import datetime

# 无人机模型
class Drone(db.Model):
    __tablename__ = 'drone'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    battery = db.Column(db.Integer, nullable=False)
    status = db.Column(db.String(20), nullable=False)
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    
    # 外键关联
    cluster_id = db.Column(db.Integer, db.ForeignKey('clusters.id'), nullable=True)