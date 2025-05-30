<template>
  <div 
    class="mission-node bg-sciFiDark rounded-lg border p-2"
    :class="{
      'border-sciFiBlue/50 shadow-glow-blue': !isVoting,
      'border-sciFiGreen/80 shadow-glow-green': isVoting && voteResult === true,
      'border-sciFiRed/80 shadow-glow-red': isVoting && voteResult === false,
      'scale-80 opacity-50': isDormant
    }"
    @mouseenter="hoverNode(true)"
    @mouseleave="hoverNode(false)"
  >
    <div class="w-full h-full flex items-center justify-center">
      <span class="text-xs">{{ nodeId }}</span>
    </div>
    <div class="voting-terminal" :class="{ 'voting-yes': voteResult === true, 'voting-no': voteResult === false }"></div>
    
    <!-- 战术地图投影 -->
    <div v-if="showTacticalMap" class="absolute inset-0 bg-sciFiDark/90 rounded flex items-center justify-center z-10">
      <div class="text-center text-xs">
        <div class="font-medium">战术地图: {{ mapType }}</div>
        <div class="w-20 h-20 mx-auto mt-1 bg-sciFiBlue/20 rounded flex items-center justify-center">
          <i class="fa fa-map text-sciFiBlue"></i>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    nodeId: String,
    nodeType: String,
    isVoting: Boolean,
    voteResult: Boolean,
    isDormant: Boolean,
    showTacticalMap: Boolean,
    mapType: String
  },
  methods: {
    hoverNode(isHover) {
      this.$emit('node-hover', isHover);
    }
  }
}
</script>