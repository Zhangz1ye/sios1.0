<template>
  <div class="hologram-effect rounded-lg p-6 relative overflow-hidden min-h-[400px]">
    <h2 class="text-xl font-orbitron mb-4 text-sciFiBlue text-shadow">任务节点网络</h2>
    
    <div class="relative w-full h-[300px]" ref="networkContainer">
      <!-- 主控制节点 -->
      <div id="main-node" class="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-sciFiBlue/30 rounded-full border border-sciFiBlue/50 flex items-center justify-center shadow-glow-blue">
        <div class="w-8 h-8 bg-sciFiBlue rounded-full" :class="{ 'animate-pulse': isActive }"></div>
        <div class="absolute -bottom-6 text-center text-xs text-sciFiSilver/80">中央指挥核心</div>
      </div>
      
      <!-- 任务节点 -->
      <TaskNode
        v-for="node in nodes"
        :key="node.id"
        :node-id="node.id"
        :node-type="node.type"
        :is-voting="node.isVoting"
        :vote-result="node.voteResult"
        :is-dormant="node.isDormant"
        :show-tactical-map="node.showTacticalMap"
        :map-type="node.mapType"
        :style="{ left: node.position.x, top: node.position.y }"
        @node-hover="handleNodeHover(node.id, $event)"
      />
      
      <!-- 粒子光线将通过JS动态生成 -->
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex';
import TaskNode from './TaskNode.vue';
import { gsap } from 'gsap';

export default {
  components: { TaskNode },
  computed: {
    ...mapState('mission', ['isActive', 'nodes'])
  },
  mounted() {
    // 监听任务流启动事件
    this.$store.watch(
      state => state.mission.isActive,
      (newVal, oldVal) => {
        if (newVal && !oldVal) {
          this.createParticleLines();
        }
      }
    );
  },
  methods: {
    handleNodeHover(nodeId, isHover) {
      // 处理节点悬停事件
      console.log(`${nodeId} hover: ${isHover}`);
    },
    createParticleLines() {
      // 清除现有的粒子光线
      this.clearParticleLines();
      
      const mainNode = document.getElementById('main-node');
      const container = this.$refs.networkContainer;
      
      // 为主节点添加更强烈的发光效果
      mainNode.classList.add('shadow-glow-purple');
      
      // 为每个节点创建粒子光线
      this.nodes.forEach((node, index) => {
        const nodeElement = document.getElementById(node.id);
        
        if (mainNode && nodeElement) {
          // 计算主节点和任务节点之间的距离和角度
          const mainRect = mainNode.getBoundingClientRect();
          const nodeRect = nodeElement.getBoundingClientRect();
          const containerRect = container.getBoundingClientRect();
          
          const dx = nodeRect.left + nodeRect.width/2 - (mainRect.left + mainRect.width/2);
          const dy = nodeRect.top + nodeRect.height/2 - (mainRect.top + mainRect.height/2);
          const distance = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx) * 180 / Math.PI;
          
          // 创建粒子光线
          const particleLine = document.createElement('div');
          particleLine.classList.add('particle-line');
          particleLine.style.width = `${distance}px`;
          particleLine.style.transform = `rotate(${angle}deg)`;
          particleLine.style.left = `${mainRect.left + mainRect.width/2 - containerRect.left}px`;
          particleLine.style.top = `${mainRect.top + mainRect.height/2 - containerRect.top}px`;
          
          // 将粒子光线添加到容器中
          container.appendChild(particleLine);
          
          // 播放数据流动音效
          setTimeout(() => {
            const dataFlowSound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-data-transfer-tone-2817.mp3');
            dataFlowSound.play();
          }, 500 + index * 300);
        }
      });
    },
    clearParticleLines() {
      const container = this.$refs.networkContainer;
      const lines = container.querySelectorAll('.particle-line');
      lines.forEach(line => line.remove());
    }
  }
}
</script>