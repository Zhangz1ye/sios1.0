# config.py
import os
class Config:
    DEBUG = True
    SQLALCHEMY_DATABASE_URI = (
        "mysql+pymysql://root:123456@127.0.0.1:3306/distributed_sys?charset=utf8mb4"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    # JWT 配置
    # JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-default-jwt-secret')
    # JWT_TOKEN_LOCATION = ["headers"]
    # JWT_HEADER_NAME = "Authorization"
    # JWT_HEADER_TYPE = "Bearer"

