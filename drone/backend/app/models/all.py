from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON, Text
from sqlalchemy.orm import relationship, backref
from sqlalchemy.sql import func
from datetime import datetime

from extensions import db

class Team(db.Model):
    __tablename__ = 'team'
    TeamNo = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(20))
    
    # 反向关系：集群属于该团队
    clusters = relationship("Cluster", backref="team")
    # 反向关系：设备属于该团队
    devices = relationship("Device", backref="team")


class TaskType(db.Model):
    __tablename__ = 'tasktype'
    TypeID = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(30))
    description = Column(Text)
    
    # 反向关系：任务使用该类型
    tasks = relationship("Task", backref="task_type")


class Cluster(db.Model):
    __tablename__ = 'cluster'
    CNo = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(20))
    numUAV = Column(Integer)
    numUGV = Column(Integer)
    TeamNo = Column(Integer, ForeignKey('team.TeamNo'))
    
    # 反向关系：任务分配给该集群
    tasks = relationship("Task", backref="cluster")
    # 关系：该集群包含的设备
    devices = relationship("Device", backref="cluster")


class Task(db.Model):
    __tablename__ = 'task'
    TaskNo = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(30))
    completion = Column(Float)
    TypeID = Column(Integer, ForeignKey('tasktype.TypeID'))
    CNo = Column(Integer, ForeignKey('cluster.CNo'), nullable=True)
    assigned_at = Column(DateTime, default=func.current_timestamp())
    
    # 关系：任务关联的区域
    regions = relationship("Region", secondary="region_task", backref="tasks")
    # 关系：SLAM结果属于该任务
    slam_results = relationship("SlamResult", backref="task")
    # 关系：识别结果属于该任务
    identifications = relationship("Identification", backref="task")
    # 关系：任务状态记录
    status_records = relationship("TaskStatus", backref="task")


class DeviceClass(db.Model):
    __tablename__ = 'deviceclass'
    DCNo = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(20))
    
    # 反向关系：设备属于该分类
    devices = relationship("Device", backref="device_class")


class Model(db.Model):
    __tablename__ = 'model'
    ModelNo = Column(Integer, primary_key=True)
    ModelNumber = Column(String(20))
    Memory = Column(Float)
    Calculation = Column(Float)
    BatteryCapacity = Column(Float)
    
    # 反向关系：设备使用该型号
    devices = relationship("Device", backref="model")


class Role(db.Model):
    __tablename__ = 'role'
    RNo = Column(Integer, primary_key=True)
    name = Column(String(20))
    
    # 反向关系：设备拥有该角色
    devices = relationship("Device", backref="role")


class Device(db.Model):
    __tablename__ = 'device'
    DNo = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(20))
    X_coordinate = Column(Float)
    Y_coordinate = Column(Float)
    ipaddress = Column(String(20))
    img = Column(String(100))
    status = Column(Integer)  # TINYINT(1) 在Python中用Integer表示
    DCNo = Column(Integer, ForeignKey('deviceclass.DCNo'))
    ModelNo = Column(Integer, ForeignKey('model.ModelNo'))
    RNo = Column(Integer, ForeignKey('role.RNo'))
    TeamNo = Column(Integer, ForeignKey('team.TeamNo'))
    CNo = Column(Integer, ForeignKey('cluster.CNo'), nullable=True)
    last_active = db.Column(db.DateTime)
    # ⭐ 新增：设备正在执行的任务编号
    TaskNo = Column(Integer, ForeignKey('task.TaskNo'), nullable=True)

    # 关系：设备 ↔ 任务
    current_task = relationship("Task", backref="devices")
    # 关系：设备实时信息
    realtime_info = relationship("RealtimeInfo", backref="device", cascade="all, delete-orphan")
    # 关系：SLAM结果由该设备生成
    slam_results = relationship("SlamResult", backref="device")
    # 关系：识别结果由该设备生成
    identifications = relationship("Identification", backref="device")
    # 关系：任务状态记录与该设备相关
    status_records = relationship("TaskStatus", backref="device")


class NumRecord(db.Model):
    __tablename__ = 'numrecord'
    NRNO = Column(DateTime(6), primary_key=True)
    UAV = Column(String(20))
    UGV = Column(String(20))


class RealtimeInfo(db.Model):
    __tablename__ = 'realtimeinfo'
    DNo = Column(Integer, ForeignKey('device.DNo'), primary_key=True)
    RecordTime = Column(DateTime, primary_key=True)
    pos_x = Column(Float)
    pos_y = Column(Float)
    CPU_used = Column(Float)
    Mem_used = Column(Float)
    SD_used = Column(Float)
    Bandwidth = Column(Float)
    Battery = Column(Float)
    Temperature = Column(Float)
    Speed = Column(Float)


class Region(db.Model):
    __tablename__ = 'region'
    RegionID = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50))
    geojson = Column(JSON)
    created_at = Column(DateTime, default=func.current_timestamp())
    
    # 关系：SLAM结果属于该区域
    slam_results = relationship("SlamResult", backref="region")


class RegionTask(db.Model):
    __tablename__ = 'region_task'
    RegionID = Column(Integer, ForeignKey('region.RegionID'), primary_key=True)
    TaskNo = Column(Integer, ForeignKey('task.TaskNo'), primary_key=True)


class SlamResult(db.Model):
    __tablename__ = 'slam_result'
    SlamID = Column(Integer, primary_key=True, autoincrement=True)
    TaskNo = Column(Integer, ForeignKey('task.TaskNo'))
    DNo = Column(Integer, ForeignKey('device.DNo'))
    file_path = Column(String(255))
    finished_at = Column(DateTime, default=func.current_timestamp())
    AreaID = Column(Integer, ForeignKey('region.RegionID'), nullable=True)


class Identification(db.Model):
    __tablename__ = 'identification'
    Identity_ID = Column(Integer, primary_key=True, autoincrement=True)
    TaskNo = Column(Integer, ForeignKey('task.TaskNo'))
    DNo = Column(Integer, ForeignKey('device.DNo'))
    TargetName = Column(String(255))
    finished_at = Column(DateTime, default=func.current_timestamp())
    X_coordinate = Column(Float)
    Y_coordinate = Column(Float)


class TaskStatus(db.Model):
    __tablename__ = 'task_status'
    RecordID = Column(Integer, primary_key=True, autoincrement=True)
    TaskNo = Column(Integer, ForeignKey('task.TaskNo'))
    DNo = Column(Integer, ForeignKey('device.DNo'))
    status = Column(String(30))
    updated_at = Column(DateTime, default=func.current_timestamp())
    note = Column(Text)