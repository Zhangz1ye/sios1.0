from flask import Blueprint, jsonify, request
# from flask_jwt_extended import jwt_required
from models.all import Cluster, Device, Task, Region, RegionTask, RealtimeInfo, TaskStatus, TaskType
from extensions import db
from flask_cors import CORS
bp = Blueprint('taskinfo', __name__)
CORS(bp, origins=["http://localhost:5173"])

# 获取任务信息
@bp.route('/tasks', methods=['GET'])
def get_tasks():
    tasks = Task.query.all()
    data = []
    for task in tasks:
        data.append({
            "TaskNo": task.TaskNo,
            "name": task.name,
            "completion": task.completion,
            "type": task.task_type.name if task.task_type else None,
            "cluster": task.cluster.name if task.cluster else None,
            "assigned_at": task.assigned_at.strftime("%Y-%m-%d %H:%M:%S") if task.assigned_at else None
        })
    return jsonify(data)


@bp.route('/devices', methods=['GET'])
def get_devices():
    """获取所有设备列表及其部分实时信息"""
    try:
        # 查询所有设备及其最新的实时信息
        # 注意：这里使用外连接，可能会为每个设备返回多条记录
        devices_with_info = db.session.query(
            Device,
            RealtimeInfo
        ).outerjoin(RealtimeInfo, Device.DNo == RealtimeInfo.DNo).all()

        device_map = {}
        for device, info in devices_with_info:
            # 使用字典来存储设备信息，键为设备ID（DNo）
            # 这样可以确保每个设备ID只对应一个数据项
            # 如果存在多条实时信息记录，最后一条将覆盖之前的数据
            device_data = {
                'id': device.DNo,
                'name': device.name,
                'model': device.model.ModelNumber if device.model else '未知型号',
                'ip': device.ipaddress,
                'team': device.team.name if device.team else '待分配',
                'status': '在线' if device.status == 1 else '离线',
                'online': True if device.status == 1 else False,
                'image': device.img if device.img else '/img/default.png',
                'x': device.X_coordinate,
                'y': device.Y_coordinate,
                'type': device.device_class.name if device.device_class else '未知类型',
                'taskid': device.TaskNo,
                # 获取实时信息
                'speed': info.Speed if info and info.Speed is not None else 0,
                'battery': info.Battery if info and info.Battery is not None else 0,
                'cpu_used': info.CPU_used if info and info.CPU_used is not None else 0,
                'mem_used': info.Mem_used if info and info.Mem_used is not None else 0,
                'sd_used': info.SD_used if info and info.SD_used is not None else 0,
                'bandwidth': info.Bandwidth if info and info.Bandwidth is not None  else 0,
                'temperature': info.Temperature if info and info.Temperature is not None else 0,
            }
            device_map[device.DNo] = device_data
        
        # 将字典的值转换为列表，最终返回给前端
        device_list = list(device_map.values())
        
        return jsonify(device_list), 200
    except Exception as e:
        print(f"Error fetching devices: {e}")
        return jsonify({"error": "Failed to fetch device data", "details": str(e)}), 500
    


@bp.route('/addtasks', methods=['POST'])
def create_task_and_assign_devices():
    """
    接受 JSON:
    {
      "name": "任务名称",                (必填)
      "type": "区域识别",                (必填，任务类型)
      "deviceIds": [1,2,3],             (必填或可为空数组)
      "force": false                    (可选, 若为 true 则覆盖已分配设备)
    }
    返回:
    201 { "taskId": 123, "name": "...", "completion": 0.0 }
    4xx/5xx 错误
    """
    payload = request.get_json() or {}
    name = payload.get('name')
    task_type_name = payload.get('type')
    # cluster_id = payload.get('clusterId')
    cluster_id = 1
    device_ids = payload.get('deviceIds', [])
    force = bool(payload.get('force', False))

    if not name or not str(name).strip():
        return jsonify({"error": "任务名称 (name) 必填"}), 400
    if not task_type_name or not str(task_type_name).strip():
        return jsonify({"error": "任务类型 (type) 必填"}), 400
    try:
        # 使用显式事务
        # （flush 后 task.TaskNo 会回填）
        # 如果得到的任务类型与所有已经创建的任务类型名称不符，则创建新的任务类型ID，任务类型名称为传入的type;否则使用已有的任务类型ID

        # 第1步：查找或创建任务类型
        task_type = TaskType.query.filter_by(name=task_type_name.strip()).first()
        if not task_type:
            # 如果任务类型不存在，则创建新的任务类型
            task_type = TaskType(name=task_type_name.strip())
            db.session.add(task_type)
            db.session.flush()  # 刷新会话，以便获取新创建的 TypeID    
        type_id = task_type.TypeID
         # 第2步：创建新任务
        task = Task(name=name.strip(), completion=0.0, TypeID=type_id , CNo=cluster_id)
        db.session.add(task)
        db.session.flush()  # 让 task.TaskNo 可用

        task_id = task.TaskNo

        # 绑定设备（如果有）
        if device_ids:
            # 把要修改的设备行锁定，防止并发冲突（在支持行锁的 DB 上有效）
            devices = db.session.query(Device).filter(Device.DNo.in_(device_ids)).with_for_update().all()

            found_ids = [d.DNo for d in devices]
            missing = list(set(device_ids) - set(found_ids))
            if missing:
                db.session.rollback()
                return jsonify({"error": "部分设备未找到", "missing": missing}), 404

            # 检查是否已有任务（可选行为）
            already_assigned = [d.DNo for d in devices if d.TaskNo and d.TaskNo != task_id]
            if already_assigned and not force:
                db.session.rollback()
                return jsonify({
                    "error": "请求的某些设备已被其他任务占用",
                    "assigned": already_assigned
                }), 409

            # 执行绑定：把设备的 TaskNo 设为新建任务号
            for d in devices:
                d.TaskNo = task_id
                if cluster_id:
                    d.CNo = cluster_id
                db.session.add(d)

                # 可选：创建一条任务状态记录（方便前端/日志）
                ts = TaskStatus(TaskNo=task_id, DNo=d.DNo, status='assigned')
                db.session.add(ts)

        db.session.commit()

        resp = {"taskId": task_id, "name": task.name, "completion": task.completion}
        return jsonify(resp), 201

    except Exception as e:
        db.session.rollback()
        # 打印日志方便调试
        import traceback; traceback.print_exc()
        return jsonify({"error": "创建任务失败", "details": str(e)}), 500