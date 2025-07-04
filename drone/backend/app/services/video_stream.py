# services/video_stream.py
#视频传输
import cv2
import base64
import time
import threading
from flask import request
import numpy as np

# 保存所有连接的客户端（可以按需维护多路连接）
clients = set()
stop_event = threading.Event()
import os

def video_stream_thread(socketio, static_img_path):
    
    print(f"Video stream started, reading from: {static_img_path}")

    frame_files = sorted([
        os.path.join(static_img_path, f)
        for f in os.listdir(static_img_path)
        if f.lower().endswith(('.jpg', '.jpeg', '.png'))
    ])

    if not frame_files:
        print("Error: No image files found in directory.")
        return

    index = 0
    total_frames = len(frame_files)

    while stop_event:
        frame_path = frame_files[index]
        # print(f"Reading frame: {frame_path}")

        try:
            with open(frame_path, 'rb') as f:
                img_bytes = f.read()
            img_array = np.frombuffer(img_bytes, dtype=np.uint8)
            frame = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

            if frame is None:
                print(f"Warning: Failed to decode image: {frame_path}")
                index = (index + 1) % total_frames
                continue

        except Exception as e:
            print(f"Error reading image {frame_path}: {e}")
            index = (index + 1) % total_frames
            continue

        # 编码成 JPEG
        _, jpeg = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
        jpeg_bytes = jpeg.tobytes()

        # 发送给所有客户端
        for sid in list(clients):
            # socketio.emit('video_frame', jpeg_bytes, namespace='/video', room=sid)
            socketio.emit('video_frame', jpeg_bytes, namespace='/video')

        index = (index + 1) % total_frames
        time.sleep(1)



def register_video_events(socketio,static_img_path):

    @socketio.on('connect', namespace='/video')
    def connect():
        print(f'Video Client connected: {request.sid}')
        clients.add(request.sid)
            # 发送一帧测试图像（比如 logo 或第一帧）
        test_image_path = os.path.join(static_img_path, 'frame_0001.jpg')
        with open(test_image_path, 'rb') as f:
            img_bytes = f.read()
        img_array = np.frombuffer(img_bytes, dtype=np.uint8)
        frame = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
        _, jpeg = cv2.imencode('.jpg', frame)
        socketio.emit('video_frame', jpeg.tobytes(), namespace='/video')
        # video_stream_thread(socketio, static_img_path)

        # video_stream_thread(socketio, static_img_path)
        # video_thread = threading.Thread(
        #     target=video_stream_thread, args=(socketio, static_img_path), daemon=True
        # )
        # video_thread.start()

    @socketio.on('disconnect', namespace='/video')
    def disconnect():
        print(f'Video Client disconnected: {request.sid}')
        clients.discard(request.sid)

    # 可添加更多事件，如选择车、暂停等
