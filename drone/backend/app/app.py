import eventlet
eventlet.monkey_patch()
from flask import Flask
from flask_socketio import SocketIO
from flask_cors import CORS
from extensions import db
from api import dashboard, task, mapping, object_detect, swarm, setting,devicemanagement,taskinfo
from services import server
from services import server_new
from services.server import socketio_events
from flask_migrate import Migrate
from services.video_stream import register_video_events, video_stream_thread

# from routes.dashboard import dashboard_bp
import config
import threading

import os

stop_event = threading.Event()


app = Flask(__name__)
app.config.from_object(config.Config)

CORS(app, resources={r"/api/*": {"origins": "*"}})  # 或者指定 origins=["http://localhost:5173"]

static_img_path = os.path.join(app.root_path, 'static', 'img')
db.init_app(app)
migrate = Migrate(app, db)
# 初始化数据库
# with app.app_context():
#     db.create_all()

socketio = SocketIO(app, cors_allowed_origins="*")  # 允许跨域
print("SocketIO initialized")

register_video_events(socketio, static_img_path)
print("Video stream events registered")
socketio.start_background_task(video_stream_thread, socketio, static_img_path)

# video_thread = threading.Thread(
#     target=video_stream_thread, args=(socketio, static_img_path), daemon=True
# )
# video_thread.start()
print("Video stream thread started")

socketio_events(socketio)
print("SocketIO events registered")
# 启动一个线程定时发送车辆数据
# t = threading.Thread(target=send_vehicle_data, args=(socketio, stop_event), daemon=True)
# t.start()
# print("Routes registered")

# 注册蓝图
app.register_blueprint(dashboard.bp, url_prefix='/api/dashboard')
app.register_blueprint(task.bp, url_prefix='/api/task')
app.register_blueprint(mapping.bp, url_prefix='/api/map')
app.register_blueprint(object_detect.bp, url_prefix='/api/object')
app.register_blueprint(swarm.bp, url_prefix='/api/swarm')
app.register_blueprint(setting.bp, url_prefix='/api/setting')
app.register_blueprint(server.bp, url_prefix='/api/server')
app.register_blueprint(server_new.bp, url_prefix='/api/server_new')
app.register_blueprint(devicemanagement.bp, url_prefix='/api/devicemanagement')
app.register_blueprint(taskinfo.bp, url_prefix='/api/taskinfo')
pending_tasks = []  # 任务缓存池

@app.route("/test1")
def test1():
    return "我是后端的信息"

if __name__ == '__main__':
    import threading
    # 启动服务器的同时触发测试任务下发
    # threading.Thread(target=lambda: test_dispatch_task(socketio)).start()
    # 在所有初始化完成后启动状态检查器
    status_thread = server_new.start_status_checker(app)

    socketio.run(app, host='0.0.0.0', port=8000, debug=True, use_reloader=False)

