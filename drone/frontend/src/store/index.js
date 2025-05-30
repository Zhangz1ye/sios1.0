import { createStore } from 'vuex';
import mission from './modules/missions';
// 可选：导入其他模块
// import vehicles from './modules/vehicles';

export default createStore({
  modules: {
    mission,  // 注册 mission 模块
    // vehicles  // 注册其他模块 (如果有)
  },
  strict: process.env.NODE_ENV !== 'production'  // 开发环境启用严格模式
});