<template>
  <div class="colla-slam-container">
    <!-- 上部分：大区域 -->
    <el-row class="top-section" :gutter="20">
      <!-- 左侧：展示 html 页面 + 数据框 -->
      <el-col :span="14">
        <div class="html-display-box">
          <!-- <iframe src="/Slam.html" frameborder="0" class="iframe-box"></iframe> -->
          <video src="/videos/temp3.mp4" controls autoplay muted loop
            style="width:100%;height:100%;object-fit:contain;background:#000;border-radius:8px;"></video>
        </div>

        <!-- 数据展示（半透明深蓝色框） -->
        <div class="data-box-overlay">
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="data-item">
                <span class="label">传感距离：</span>
                <span class="value">{{ sensorDistance }} m</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="data-item">
                <span class="label">通信距离：</span>
                <span class="value">{{ commDistance }} m</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="data-item">
                <span class="label">已探索比例：</span>
                <span class="value">{{ exploredPercent }}%</span>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-col>

      <!-- 右侧：主机视角 + 旁机视角 -->
      <el-col :span="10">
        <div class="image-section">
          <div class="image-title">主机视角</div>
          <div class="image-box" :class="{ 'no-image': !hostStream }">
            <!-- <video ref="hostVideo" autoplay playsinline muted class="video-element" v-show="hostStream"></video>
            <span v-if="!hostStream" class="no-data-text">没有视频传输</span> -->
            <video src="/videos/temp1.mp4" controls autoplay muted loop
              style="width:100%;height:100%;object-fit:contain;background:#000;border-radius:8px;"></video>
            <div class="device-tag">设备 1</div>
          </div>
        </div>

        <div class="image-section">
          <div class="image-title">旁机视角</div>
          <div class="image-box" :class="{ 'no-image': !subStream }">
            <!-- <video ref="subVideo" autoplay playsinline muted class="video-element" v-show="subStream"></video>
            <span v-if="!subStream" class="no-data-text">没有视频传输</span> -->
            <video src="/videos/temp2.mp4" controls autoplay muted loop
              style="width:100%;height:100%;object-fit:contain;background:#000;border-radius:8px;"></video>
            <div class="device-tag">设备 2</div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const hostVideo = ref(null)
const subVideo = ref(null)

// 视频流数据
const hostStream = ref(null)
const subStream = ref(null)

// 数据
const sensorDistance = ref(12.5)
const commDistance = ref(30.0)
const exploredPercent = ref(47)

// WebSocket 信令服务器地址（你的 Node.js 信令服务器）
const SIGNALING_SERVER_URL = 'wss://uavcluster.cn/ws/'

// 公共 TURN 服务器配置
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  {
    urls: [
      'turn:47.242.61.67:3478?transport=udp',
      'turn:47.242.61.67:3478?transport=tcp',
      'turns:47.242.61.67:5349'
    ],
    username: 'webrtc',
    credential: '123456'
  }
];
onMounted(() => {
  console.log('🚀 前端启动，开始连接信令服务器:', SIGNALING_SERVER_URL)
  const ws = new WebSocket(SIGNALING_SERVER_URL)
  const pcHost = new RTCPeerConnection({ iceServers: ICE_SERVERS })
  const pcSub = new RTCPeerConnection({ iceServers: ICE_SERVERS })

  pcHost.addTransceiver('video', { direction: 'recvonly' })
  pcSub.addTransceiver('video', { direction: 'recvonly' })

  ws.onopen = async () => {
    console.log('✅ WebSocket 已连接，发送订阅请求')
    ws.send(JSON.stringify({ type: 'subscribe', role: 'viewer', deviceId: '11' }))
    ws.send(JSON.stringify({ type: 'subscribe', role: 'viewer', deviceId: '12' }))

    // 创建并发送 offer (给设备11)
    const offerHost = await pcHost.createOffer()
    await pcHost.setLocalDescription(offerHost)
    console.log('📤 发送 offer 给设备11:', offerHost.sdp.slice(0, 60), '...')
    ws.send(JSON.stringify({ type: 'offer', deviceId: '11', target: 'sender', offer: offerHost }))

    // 创建并发送 offer (给设备12)
    const offerSub = await pcSub.createOffer()
    await pcSub.setLocalDescription(offerSub)
    console.log('📤 发送 offer 给设备12:', offerSub.sdp.slice(0, 60), '...')
    ws.send(JSON.stringify({ type: 'offer', deviceId: '12', target: 'sender', offer: offerSub }))
  }





  // 当收到远程流时绑定到对应 <video>
  pcHost.ontrack = (event) => {
    console.log('🎥 收到设备11的视频流')
    hostStream.value = event.streams[0]
    if (hostVideo.value) {
      hostVideo.value.srcObject = hostStream.value;
      hostVideo.value.play().catch(e => console.error("主机视角视频播放失败:", e));
    }
  }
  pcSub.ontrack = (event) => {
    console.log('🎥 收到设备12的视频流')
    subStream.value = event.streams[0]
    if (subVideo.value) {
      subVideo.value.srcObject = subStream.value;
      subVideo.value.play().catch(e => console.error("旁机视角视频播放失败:", e));
    }
  }

  // 收到本地 ICE candidate 后发给对端
  pcHost.onicecandidate = (event) => {
    if (event.candidate) {
      console.log('📤 发送 ICE candidate -> 设备11:', event.candidate.candidate)
      ws.send(JSON.stringify({ type: 'ice-candidate', deviceId: '11', target: 'sender', candidate: event.candidate }))
    } else {
      console.log('✅ ICE candidate 收集完成 -> 设备11')
    }
  }
  pcSub.onicecandidate = (event) => {
    if (event.candidate) {
      console.log('📤 发送 ICE candidate -> 设备12:', event.candidate.candidate)
      ws.send(JSON.stringify({ type: 'ice-candidate', deviceId: '12', target: 'sender', candidate: event.candidate }))
    } else {
      console.log('✅ ICE candidate 收集完成 -> 设备12')
    }
  }

  ws.onmessage = async (msg) => {
    const data = JSON.parse(msg.data)
    console.log('📩 收到信令消息:', data)
    if (data.type === 'answer') {
      const pc = data.deviceId === '11' ? pcHost : pcSub
      console.log('📥 收到 answer <- 设备', data.deviceId)
      await pc.setRemoteDescription(new RTCSessionDescription(data.answer))
    }

    // 对方发来的 ICE candidate
    if (data.type === 'ice-candidate') {
      const pc = data.deviceId === '11' ? pcHost : pcSub
      if (data.candidate) {
        console.log('📥 收到 ICE candidate <- 设备', data.deviceId, data.candidate.candidate)
        await pc.addIceCandidate(new RTCIceCandidate(data.candidate))
      }
    }
  }

  setInterval(async () => {
    const stats = await pcSub.getStats();
    stats.forEach(r => {
      if (r.type === 'inbound-rtp' && r.kind === 'video') {
        console.log('video bytes', r.bytesReceived, 'packets', r.packetsReceived,
          'framesDecoded', r.framesDecoded, 'fps', r.framesPerSecond);
      }
    });
  }, 2000);
})


</script>

<style scoped>
.colla-slam-container {
  padding: 20px;
  overflow-y: auto;
  background-image: url('/img/bg3.jpg');
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
  height: calc(100vh - 60px);
  box-sizing: border-box;
}

.top-section {
  margin-bottom: 0;
  /* background: rgba(244, 12, 12, 0.8);  */
}

/* SLAM 区域 */
.html-display-box {
  height: 510px;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.iframe-box {
  width: 100%;
  height: 100%;
  border: none;
}

/* 半透明数据框 */
.data-box-overlay {
  margin-top: 20px;
  background: rgba(0, 51, 102, 0.6);
  /* 深蓝色半透明 */
  padding: 15px 20px;
  border-radius: 8px;
  color: white;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.data-item {
  font-size: 16px;
  margin-bottom: 10px;
}

.label {
  font-weight: bold;
}

.value {
  font-weight: normal;
}

/* 右侧图片区域 */
.image-section {
  height: 290px;
  margin-bottom: 20px;
}

.image-title {
  font-weight: bold;
  margin-bottom: 8px;
  color: #87CEFA;
}

.image-box {
  height: 250px;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-box.no-image {
  background-color: transparent;
  border: 2px solid #003366;
}

.image-box img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.no-data-text {
  color: #ccc;
  font-size: 16px;
  font-style: italic;
}

.device-tag {
  position: absolute;
  bottom: 6px;
  right: 8px;
  background: rgba(0, 51, 102, 0.7);
  color: #fff;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
}

.image-box {
  position: relative;
  /* 为了定位右下角标签 */
  height: 250px;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-element {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
