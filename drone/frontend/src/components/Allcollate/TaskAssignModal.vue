<template>
  <div class="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center">
    <div class="relative w-[90vw] h-[90vh] bg-gradient-to-b from-gray-900 to-black border border-cyan-500 rounded-xl shadow-xl overflow-hidden">
      <!-- 主控节点 -->
      <NodeIcon id="master" type="master" :style="{ top: '5%', left: '45%' }" />

      <!-- 子节点 -->
      <NodeIcon id="sub0" type="sub" :style="{ top: '30%', left: '15%' }" />
      <NodeIcon id="sub1" type="sub" :style="{ top: '30%', left: '75%' }" />
      <NodeIcon id="sub2" type="sub" :style="{ top: '45%', left: '35%' }" />
      <NodeIcon id="sub3" type="sub" :style="{ top: '45%', left: '55%' }" />

      <!-- 小车节点 -->
      <NodeIcon type="scout" :style="{ top: '70%', left: '20%' }" />
      <NodeIcon type="transport" :style="{ top: '75%', left: '50%' }" />
      <NodeIcon type="strike" :style="{ top: '70%', left: '80%' }" />

      <!-- 动画阶段文字 -->
      <div class="absolute top-2 left-1/2 -translate-x-1/2 text-cyan-300 text-lg font-semibold">{{ phaseText }}</div>

      <!-- 动画线条 -->
      <DataFlowLine v-if="phase >= 1" from="master" to="sub0" />
      <DataFlowLine v-if="phase >= 1" from="master" to="sub1" />
      <DataFlowLine v-if="phase >= 1" from="master" to="sub2" />
      <DataFlowLine v-if="phase >= 1" from="master" to="sub3" />

      <DataFlowLine v-if="phase >= 2" from="sub1" to="sub2" vote color="yellow" />
      <DataFlowLine v-if="phase >= 2" from="sub3" to="sub2" vote color="yellow" />

      <DataFlowLine v-if="phase >= 3" from="sub2" to="scout" task color="lime" />
      <DataFlowLine v-if="phase >= 3" from="sub2" to="transport" task color="lime" />
      <DataFlowLine v-if="phase >= 3" from="sub2" to="strike" task color="lime" />

      <!-- 关闭按钮 -->
      <button @click="$emit('close')" class="absolute top-4 right-4 text-cyan-400 hover:text-white text-xl">✕</button>
    </div>
  </div>
</template>

<script setup>
import NodeIcon from './NodeIcon.vue'
import DataFlowLine from './DataFlowLine.vue'
import { ref, onMounted } from 'vue'

const phase = ref(0)
const phaseText = ref('初始化任务流程...')

onMounted(() => {
  setTimeout(() => { phase.value = 1; phaseText.value = '主控节点下发任务' }, 1000)
  setTimeout(() => { phase.value = 2; phaseText.value = '任务节点投票选出集群控制节点' }, 3000)
  setTimeout(() => { phase.value = 3; phaseText.value = '集群控制节点分发任务至小车' }, 5000)
})
</script>