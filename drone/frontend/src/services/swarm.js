// src/services/swarm.js
import api from './api';
import { handleApiError } from './errorHandler';

export const fetchDevices = async () => {
    try {  
        const response = await api.get('/swarm/devices');
        console.log("devices 信息", response);
        return response.data;
    } catch (error) {
        console.log("获取设备信息失败", error);
        return handleApiError(error); // 使用统一的错误处理
    }
}

