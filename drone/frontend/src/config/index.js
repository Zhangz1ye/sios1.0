// src/config/index.js
const env = import.meta.env.MODE || 'development';

const config = {
  development: {
    apiBaseUrl: 'http://localhost:5000/api'
  },
  production: {
    apiBaseUrl: 'https://your-production-api.com/api'
  }
};

export default config[env];