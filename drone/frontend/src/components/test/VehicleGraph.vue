<template>
  <div>
    <button @click="showModal = true" class="btn-task">任务分配</button>
    <transition name="fade">
      <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
        <div class="modal">
          <div class="diagram">
            <!-- 主控制节点 -->
            <div class="node controller">主控</div>

            <!-- 流动的线条代表数据流动 -->
            <svg class="flow-lines" width="600" height="400">
              <line v-for="(target, index) in taskNodes" 
                    :key="index"
                    :x1="controllerPosition.x"
                    :y1="controllerPosition.y"
                    :x2="target.x"
                    :y2="target.y"
                    stroke="#00f0ff" stroke-width="2">
                <animate attributeName="stroke-dashoffset" from="100" to="0" dur="2s" repeatCount="indefinite" />
              </line>
            </svg>

            <!-- 任务节点 -->
            <div v-for="(node, index) in taskNodes" :key="index"
                 class="node task-node" :style="{ top: node.y + 'px', left: node.x + 'px', backgroundColor: node.color }">
              节点{{ index + 1 }}
            </div>

            <!-- 集群控制节点 -->
            <div v-if="clusterNode" class="node cluster-controller" :style="{ top: clusterNode.y + 'px', left: clusterNode.x + 'px' }">
              集群控
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
export default {
  data() {
    return {
      showModal: false,
      controllerPosition: { x: 280, y: 50 },
      taskNodes: [
        { x: 100, y: 200, color: '#FF3B3B' },
        { x: 250, y: 220, color: '#3BFF68' },
        { x: 400, y: 200, color: '#3B9BFF' },
        { x: 180, y: 300, color: '#FF9B00' },
        { x: 320, y: 300, color: '#A23BFF' }
      ],
      clusterNode: null
    };
  },
  mounted() {
    // 模拟延迟投票选出集群控制节点
    setTimeout(() => {
      this.clusterNode = this.taskNodes[Math.floor(Math.random() * this.taskNodes.length)];
    }, 3000);
  }
};
</script>

<style scoped>
.btn-task {
  background-color: #00f0ff;
  color: black;
  padding: 10px 20px;
  border: none;
  font-size: 16px;
  cursor: pointer;
  border-radius: 8px;
}
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal {
  background: #111;
  padding: 20px;
  border-radius: 10px;
  width: 650px;
  height: 450px;
  position: relative;
  color: #fff;
  box-shadow: 0 0 20px #00f0ff;
}
.diagram {
  position: relative;
  width: 100%;
  height: 100%;
}
.node {
  position: absolute;
  padding: 6px 10px;
  border-radius: 6px;
  text-align: center;
  box-shadow: 0 0 10px #0ff;
  font-weight: bold;
  font-family: "Orbitron", sans-serif;
}
.controller {
  top: 50px;
  left: 280px;
  background-color: #0ff;
}
.task-node {
  transition: background-color 0.5s;
}
.cluster-controller {
  border: 2px solid yellow;
  background-color: #ff0 !important;
  color: black;
}
.flow-lines {
  position: absolute;
  top: 0;
  left: 0;
}
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}
</style>
