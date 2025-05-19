// src/services/api.js
import axios from 'axios';
import config from '../config';
// 创建 axios 实例
const api = axios.create({
  baseURL: config.apiBaseUrl, // API 基础路径
  timeout: 5000,
});

export default api;