<template>
  <div class="modal-sci-fi">
    <div class="canvas-container" ref="stageContainer" />
    <div class="status-label">{{ statusText }}</div>
    <button @click="$emit('close')" class="close-btn">关闭</button>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import Konva from 'konva'

const stageContainer = ref(null)
const statusText = ref('阶段：任务初始化')

onMounted(() => {
  const stage = new Konva.Stage({
    container: stageContainer.value,
    width: 800,
    height: 600,
  })

  const layer = new Konva.Layer()
  stage.add(layer)

  const connectionLines = []
  const animations = []

  const masterNode = new Konva.Circle({
    x: 400,
    y: 100,
    radius: 20,
    fill: '#0ff',
    stroke: '#00f',
    strokeWidth: 4,
    shadowColor: '#0ff',
    shadowBlur: 20,
  })
  layer.add(masterNode)

  const masterLabel = new Konva.Text({
    x: 360,
    y: 60,
    text: '主控节点',
    fontSize: 16,
    fill: '#0ff',
    fontStyle: 'bold',
  })
  layer.add(masterLabel)

  const taskNodes = []
  const count = 5
  const roles = ['侦察', '护卫', '运输', '支援', '突击']
  for (let i = 0; i < count; i++) {
    const angle = ((i + 1) / (count + 1)) * Math.PI
    const x = 400 + 200 * Math.cos(angle)
    const y = 300 + 100 * Math.sin(angle)

    const carIcon = new Konva.Image({ x: x - 25, y: y - 25, width: 50, height: 50 })
    const imageObj = new Image()
    imageObj.onload = () => {
      carIcon.image(imageObj)
      layer.draw()
    }
    imageObj.src = '/car.svg'
    layer.add(carIcon)

    // 呼吸光动画
    const glowAnim = new Konva.Animation((frame) => {
      const scale = 1 + 0.05 * Math.sin(frame.time * 0.005)
      carIcon.scale({ x: scale, y: scale })
    }, layer)
    glowAnim.start()
    animations.push(glowAnim)

    taskNodes.push({ icon: carIcon, x, y, role: roles[i] })

    const label = new Konva.Text({
      x: x - 30,
      y: y + 30,
      text: roles[i],
      fontSize: 14,
      fill: '#0ff',
      align: 'center',
      width: 60,
    })
    layer.add(label)

    const line = new Konva.Line({
      points: [400, 100, x, y],
      stroke: '#0ff',
      strokeWidth: 2,
      lineCap: 'round',
      lineJoin: 'round',
    })
    connectionLines.push(line)
    layer.add(line)
  }

  statusText.value = '阶段：任务初始化'

  let leader = null
  setTimeout(() => {
    statusText.value = '阶段：投票选举控制节点'

    const chosen = Math.floor(Math.random() * taskNodes.length)
    leader = taskNodes[chosen]
    leader.icon.stroke('#ff0')
    leader.icon.shadowColor('#ff0')
    leader.icon.shadowBlur(20)

    connectionLines.forEach(line => line.destroy())

    const lineToLeader = new Konva.Line({
      points: [400, 100, leader.x, leader.y],
      stroke: '#0ff',
      strokeWidth: 2,
    })
    layer.add(lineToLeader)

    taskNodes.forEach(node => {
      if (node !== leader) {
        const line = new Konva.Line({
          points: [leader.x, leader.y, node.x, node.y],
          stroke: '#0f0',
          strokeWidth: 1.5,
          dash: [4, 4],
        })
        layer.add(line)

        const dotToLeader = new Konva.Circle({ radius: 4, fill: '#0f0' })
        layer.add(dotToLeader)
        let p1 = { x: node.x, y: node.y }, p2 = { x: leader.x, y: leader.y }, prog = 0
        const a1 = new Konva.Animation(() => {
          prog += 0.02
          if (prog > 1) prog = 0
          dotToLeader.x(p1.x + (p2.x - p1.x) * prog)
          dotToLeader.y(p1.y + (p2.y - p1.y) * prog)
        }, layer)
        a1.start()
        animations.push(a1)
      }
    })

    const dotToMaster = new Konva.Circle({ radius: 4, fill: '#0ff' })
    layer.add(dotToMaster)
    let p3 = { x: leader.x, y: leader.y }, p4 = { x: 400, y: 100 }, prog2 = 0
    const a2 = new Konva.Animation(() => {
      prog2 += 0.015
      if (prog2 > 1) prog2 = 0
      dotToMaster.x(p3.x + (p4.x - p3.x) * prog2)
      dotToMaster.y(p3.y + (p4.y - p3.y) * prog2)
    }, layer)
    a2.start()
    animations.push(a2)

    layer.draw()
  }, 3000)

  setTimeout(() => {
    statusText.value = '阶段：任务执行中'

    taskNodes.forEach((node, idx) => {
      const car = new Konva.Circle({
        x: node.x,
        y: node.y,
        radius: 10,
        fill: idx % 2 === 0 ? 'red' : 'green',
        shadowBlur: 10,
        shadowColor: idx % 2 === 0 ? 'red' : 'green',
      })
      layer.add(car)
    })
    layer.draw()
  }, 4000)

  layer.draw()
})
</script>

<style scoped>
.modal-sci-fi {
  background: radial-gradient(#001, #000);
  border: 2px solid #0ff;
  box-shadow: 0 0 20px #0ff;
  border-radius: 20px;
  padding: 20px;
  position: relative;
  width: 820px;
  height: 620px;
}
.canvas-container {
  width: 800px;
  height: 600px;
}
.status-label {
  position: absolute;
  bottom: 10px;
  left: 20px;
  font-size: 16px;
  color: #0ff;
  font-family: 'Orbitron', sans-serif;
}
.close-btn {
  position: absolute;
  top: 10px;
  right: 10px;
}
.btn-sci-fi {
  background: #222;
  color: #0ff;
  border: 1px solid #0ff;
  padding: 10px 20px;
  font-family: 'Orbitron', sans-serif;
  border-radius: 8px;
}
</style>
