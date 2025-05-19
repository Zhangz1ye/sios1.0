from extensions import db
from datetime import datetime

# 任务模型
class Task(db.Model):
    __tablename__ = 'task'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    status = db.Column(db.String(20), nullable=False)
    priority = db.Column(db.Integer, default=1)
    
    # 关系定义
    assignments = db.relationship('ClusterTaskRegion', backref='task', lazy=True)

