from extensions import db
from datetime import datetime

# 区域模型
class Region(db.Model):
    __tablename__ = 'region'
    id = db.Column(db.Integer, primary_key=True)
    geojson = db.Column(db.Text, nullable=False)
    build_status = db.Column(db.String(20), nullable=False)
    progress = db.Column(db.Integer, default=0)
    completed_at = db.Column(db.TIMESTAMP)
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    
    # 关系定义
    assignments = db.relationship('ClusterTaskRegion', backref='region', lazy=True)
    map_directories = db.relationship('MapDir', backref='region', lazy=True)