import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { createPinia } from 'pinia';
import store from './store'; // 导入 Vuex store
import './assets/style.css'; // 全局样式
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import './style.css'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'


const app = createApp(App);
app.use(ElementPlus)
app.use(createPinia());
app.use(router);
app.mount('#app');
app.use(store); // 使用 Vuex store

