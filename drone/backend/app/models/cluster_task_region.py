from extensions import db
from datetime import datetime

# 集群-任务-区域关系模型
class ClusterTaskRegion(db.Model):
    __tablename__ = 'cluster_task_region'
    id = db.Column(db.Integer, primary_key=True)
    cluster_id = db.Column(db.Integer, db.ForeignKey('clusters.id'), nullable=False)
    task_id = db.Column(db.Integer, db.ForeignKey('task.id'), nullable=False)
    region_id = db.Column(db.Integer, db.ForeignKey('region.id'), nullable=False)
    assigned_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    note = db.Column(db.Text)
