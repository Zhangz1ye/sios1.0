<template>
  <div class="flex flex-col gap-2 p-4 bg-[#1E293B] shadow rounded-lg w-fit text-sm border border-[#6EE7B7] text-[#6EE7B7]">
    <div class="flex items-center gap-2">
      <span class="w-4 h-4 rounded-full bg-red-500"></span>
      <span>控制车（Controller Vehicle）</span>
    </div>
    <div class="flex items-center gap-2">
      <span class="w-4 h-4 rounded-full bg-blue-500"></span>
      <span>任务车（Task Vehicle）</span>
    </div>
    <div class="flex items-center gap-2">
      <span class="w-4 h-0.5 bg-gray-400"></span>
      <span>通信链路（Comm Link）</span>
    </div>
  </div>
</template>

<script setup>
// 无需逻辑，纯展示组件
</script>

<style scoped>
/* 可选：美化线条图例 */
</style>