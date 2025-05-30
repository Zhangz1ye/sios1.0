<template>
  <div class="w-full bg-sciFiDark/70 rounded-full h-2.5">
    <div :class="colorClass" class="h-2.5 rounded-full" :style="{ width: `${value}%` }"></div>
  </div>
</template>

<script>
export default {
  props: {
    value: {
      type: Number,
      required: true
    },
    max: {
      type: Number,
      default: 100
    },
    color: {
      type: String,
      default: 'blue',
      validator: value => ['blue', 'purple', 'red', 'green', 'gold'].includes(value)
    }
  },
  computed: {
    colorClass() {
      const colors = {
        blue: 'bg-sciFiBlue',
        purple: 'bg-sciFiPurple',
        red: 'bg-sciFiRed',
        green: 'bg-sciFiGreen',
        gold: 'bg-sciFiGold'
      };
      return colors[this.color];
    }
  }
}
</script>