// sender.mjs
import WebSocket from 'ws';
import wrtc from 'wrtc'; // 默认导入 CommonJS 模块

const { RTCPeerConnection, nonstandard } = wrtc;
const { RTCVideoSource } = nonstandard;

console.log('Sender script started');

// 信令服务器地址
const WS_URL = 'wss://uavcluster.cn/ws/';
const DEVICE_ID = '11'; // 模拟小车 ID

// STUN / TURN 配置（和前端一致）
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  {
    urls: [
      'turn:uavcluster.cn:3478?transport=udp',
      'turn:uavcluster.cn:3478?transport=tcp',
      'turns:uavcluster.cn:5349'
    ],
    username: 'webrtc',
    credential: '123456'
  }
];

// 创建 WebSocket
const ws = new WebSocket(WS_URL);

let pc;

ws.on('open', () => {
  console.log('✅ 已连接信令服务器');

  // 注册为 sender
  ws.send(JSON.stringify({
    type: 'register',
    role: 'sender',
    deviceId: DEVICE_ID
  }));

  // 初始化 WebRTC
  initWebRTC();
});

ws.on('message', async (msg) => {
  const data = JSON.parse(msg);
  console.log('📩 收到消息:', data);

  if (data.type === 'offer') {
    await pc.setRemoteDescription(data.offer || data);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    ws.send(JSON.stringify({
      type: 'answer',
      deviceId: DEVICE_ID,
      target: 'viewer',
      answer
    }));
    console.log('📤 已发送 answer');
  } else if (data.type === 'ice-candidate' && data.candidate) {
    try {
      await pc.addIceCandidate(data.candidate);
      console.log('✅ 添加 ICE candidate');
    } catch (err) {
      console.error('❌ 添加 ICE candidate 失败', err);
    }
  }
});

// 初始化 WebRTC
function initWebRTC() {
  pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

  // 发送 ICE
  pc.onicecandidate = ({ candidate }) => {
    if (candidate) {
      ws.send(JSON.stringify({
        type: 'ice-candidate',
        deviceId: DEVICE_ID,
        target: 'viewer',
        candidate
      }));
    }
  };

  // 模拟视频流
  const videoSource = new RTCVideoSource();
  const track = videoSource.createTrack();
  pc.addTrack(track);

  console.log('📷 已添加模拟视频流');

  // 每秒生成黑帧
  setInterval(() => {
    const width = 640;
    const height = 480;
    const size = width * height;
    const data = Buffer.alloc(size * 3 / 2); // YUV420 = 1.5 bytes per pixel
    // Y 平面 (亮度)
    data.fill(0, 0, size);

    // U/V 平面 (色度)
    data.fill(128, size, size + size / 4);           // U
    data.fill(128, size + size / 4, size + size / 2); // V

    videoSource.onFrame({ width, height, data });
  }, 1000 / 30); // 30fps
}
