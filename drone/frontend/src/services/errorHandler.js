// src/services/errorHandler.js
export const handleApiError = (error) => {
    let message = '网络请求失败';
    
    if (error.response) {
      // 服务器返回错误状态码
      message = `请求错误 ${error.response.status}: ${error.response.data.message || '未知错误'}`;
    } else if (error.request) {
      // 请求已发送，但没有响应
      message = '服务器未响应';
    } else {
      // 请求设置时出错
      message = `请求错误: ${error.message}`;
    }
    
    console.error(message, error);
    
    // 可以在这里添加全局错误提示，例如使用Toast组件
    return Promise.reject(error);
  };