from extensions import db

from datetime import datetime

class Cluster(db.Model):
    __tablename__ = 'clusters'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    status = db.Column(db.String(20), nullable=False)
    mission_progress = db.Column(db.Float, default=100.0)
    lowest_battery = db.Column(db.Float, default=100.0)
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    
    # 关系定义
    drones = db.relationship('Drone', backref='Cluster', lazy=True)
    task_assignments = db.relationship('ClusterTaskRegion', backref='Cluster', lazy=True)