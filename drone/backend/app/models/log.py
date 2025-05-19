from extensions import db
from datetime import datetime

# 操作日志模型
class Log(db.Model):
    __tablename__ = 'logs'
    id = db.Column(db.Integer, primary_key=True)
    action = db.Column(db.String(100))
    action_details = db.Column(db.Text)
    performed_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)