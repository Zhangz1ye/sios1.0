import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
// export default defineConfig({
//   plugins: [vue()],
// })

// module.exports = {
//   css: {
//     loaderOptions: {
//       postcss: {
//         postcssOptions: require('./tailwind.config.js'), // 关联 Tailwind 配置
//       },
//     },
//   },
// };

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

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',  // 你的后端地址
        changeOrigin: true,
        // 去掉请求路径中的 /api 前缀
        // rewrite: (path) => path.replace(/^\/api/, ''),  
      }
    }
  }
})