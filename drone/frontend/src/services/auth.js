// src/services/auth.js
import api from './api';

export const login = (credentials) => 
  api.post('/auth/login', credentials)
    .then(response => {
      // 保存令牌到本地存储
      localStorage.setItem('token', response.access_token);
      return response;
    });

export const logout = () => {
  localStorage.removeItem('token');
};