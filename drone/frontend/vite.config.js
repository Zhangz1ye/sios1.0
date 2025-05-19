import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
})

// export default defineConfig({
// plugins: [vue()],
// server: {
//   proxy: {
//     '/api': {
//       target: 'http://localhost:5000', // 后端地址
//       changeOrigin: true,
//       rewrite: (path) => path.replace(/^\/api/, ''), // 移除请求路径中的 /api 前缀
//     },
//   },
// },
// });