class WebSocketManager {
  constructor(url) {
    this.url = url
    this.socket = null
    this.reconnectInterval = 5000
    this.listeners = {}  // { type: [callback1, callback2, ...] }
    this.connect()
  }

  connect() {
    this.socket = new WebSocket(this.url)

    this.socket.onopen = () => {
      console.log('[WebSocket] Connected:', this.url)
    }

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type && this.listeners[data.type]) {
          this.listeners[data.type].forEach((cb) => cb(data))
        }
      } catch (e) {
        console.error('[WebSocket] JSON Parse Error:', e)
      }
    }

    this.socket.onerror = (error) => {
      console.error('[WebSocket] Error:', error)
    }

    this.socket.onclose = () => {
      console.warn('[WebSocket] Disconnected. Reconnecting in 5s...')
      setTimeout(() => this.connect(), this.reconnectInterval)
    }
  }

  /**
   * 监听某种类型的数据，比如 'trajectory' 或 'pointcloud'
   * @param {string} type 数据类型
   * @param {function} callback 回调函数
   */
  
  subscribe(type, callback) {
    if (!this.listeners[type]) {
      this.listeners[type] = []
    }
    this.listeners[type].push(callback)
  }

  /**
   * 取消订阅
   * @param {string} type 数据类型
   * @param {function} callback 回调函数
   */
  unsubscribe(type, callback) {
    if (this.listeners[type]) {
      this.listeners[type] = this.listeners[type].filter(cb => cb !== callback)
    }
  }

  /**
   * 向服务器发送消息
   * @param {Object} message 
   */
  send(message) {
    if (this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message))
    } else {
      console.warn('[WebSocket] Socket not ready. Message not sent.')
    }
  }
}

// 单例模式
let managerInstance = null

export function getWebSocketManager(url) {
  if (!managerInstance) {
    managerInstance = new WebSocketManager(url)
  }
  return managerInstance
}
