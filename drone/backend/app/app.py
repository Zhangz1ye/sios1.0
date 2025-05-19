from flask import Flask
from flask_socketio import SocketIO
from extensions import db
from api import dashboard, task, mapping, object_detect, swarm, setting
import config
from flask_jwt_extended import JWTManager
from flask_cors import CORS

app = Flask(__name__)
app.config.from_object(config.Config)


# 初始化 JWT,安全访问，使用登陆功能时开启
# jwt = JWTManager(app)

CORS(app)

db.init_app(app)
socketio = SocketIO(app, cors_allowed_origins="*")  # 允许跨域

# 注册蓝图
app.register_blueprint(dashboard.bp, url_prefix='/api/dashboard')
app.register_blueprint(task.bp, url_prefix='/api/task')
app.register_blueprint(mapping.bp, url_prefix='/api/map')
app.register_blueprint(object_detect.bp, url_prefix='/api/object')
app.register_blueprint(swarm.bp, url_prefix='/api/swarm')
app.register_blueprint(setting.bp, url_prefix='/api/setting')



if __name__ == '__main__':
    app.run(debug=True)
