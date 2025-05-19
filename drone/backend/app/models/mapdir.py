# 地图目录模型
from extensions import db

class MapDir(db.Model):
    __tablename__ = 'mapdir'
    id = db.Column(db.Integer, primary_key=True)
    dir = db.Column(db.String(100), nullable=False)
    region_id = db.Column(db.Integer, db.ForeignKey('region.id'), nullable=False)   