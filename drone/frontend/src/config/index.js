// src/config/index.js
const env = import.meta.env.MODE || 'development';

const config = {
  development: {
    apiBaseUrl: 'http://127.0.0.1:8000/api'
  },
  production: {
    apiBaseUrl: 'http://127.0.0.1:8000/api'
  }
};

export default config[env];