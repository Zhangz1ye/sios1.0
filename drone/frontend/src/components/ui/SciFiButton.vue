<template>
  <button
    class="scifi-button relative overflow-hidden transition-all"
    :class="[
      sizeClass,
      colorClass,
      { 'animate-pulse-slow': isPulsing },
      { 'animate-vibrate': isVibrating }
    ]"
    :disabled="isDisabled"
    @click="handleClick"
  >
    <div class="absolute inset-0 bg-gradient-to-r" :style="gradientStyle"></div>
    <div class="relative flex items-center justify-center">
      <i v-if="icon" :class="['fa', icon, 'mr-2']"></i>
      <span>{{ label }}</span>
      <span v-if="subLabel" class="text-xs block mt-[-2px]">{{ subLabel }}</span>
    </div>
  </button>
</template>

<script>
export default {
  props: {
    label: {
      type: String,
      required: true
    },
    subLabel: {
      type: String,
      default: ''
    },
    icon: {
      type: String,
      default: ''
    },
    size: {
      type: String,
      default: 'md',
      validator: value => ['sm', 'md', 'lg', 'xl'].includes(value)
    },
    color: {
      type: String,
      default: 'blue',
      validator: value => ['blue', 'purple', 'red', 'green', 'gold'].includes(value)
    },
    isPulsing: {
      type: Boolean,
      default: false
    },
    isVibrating: {
      type: Boolean,
      default: false
    },
    isDisabled: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    sizeClass() {
      const sizes = {
        sm: 'px-3 py-1 rounded text-sm',
        md: 'px-4 py-2 rounded',
        lg: 'px-6 py-3 rounded-lg',
        xl: 'w-32 h-32 rounded-full flex flex-col items-center justify-center text-lg'
      };
      return sizes[this.size];
    },
    colorClass() {
      const colors = {
        blue: 'bg-sciFiBlue/20 border border-sciFiBlue/50 text-sciFiSilver hover:bg-sciFiBlue/30',
        purple: 'bg-sciFiPurple/20 border border-sciFiPurple/50 text-sciFiSilver hover:bg-sciFiPurple/30',
        red: 'bg-sciFiRed/20 border border-sciFiRed/50 text-sciFiSilver hover:bg-sciFiRed/30',
        green: 'bg-sciFiGreen/20 border border-sciFiGreen/50 text-sciFiSilver hover:bg-sciFiGreen/30',
        gold: 'bg-sciFiGold/20 border border-sciFiGold/50 text-sciFiSilver hover:bg-sciFiGold/30'
      };
      return colors[this.color];
    },
    gradientStyle() {
      return {
        backgroundImage: `linear-gradient(120deg, rgba(14, 165, 233, 0.3), rgba(139, 92, 246, 0.3), rgba(14, 165, 233, 0.3))`,
        backgroundSize: '300% 100%',
        animation: 'gradientMove 3s ease infinite'
      };
    }
  },
  methods: {
    handleClick() {
      if (!this.isDisabled) {
        // 播放按钮点击音效
        const clickSound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-metallic-click-1127.mp3');
        clickSound.play();
        
        // 触发点击事件
        this.$emit('click');
      }
    }
  }
}
</script>