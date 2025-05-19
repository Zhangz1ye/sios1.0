// src/services/swarm.js
import api from './api';
import { handleApiError } from './errorHandler';

export const fetchClusters = async () => {
    try {
        const response = await api.get('/swarm/clusters');
        console.log("无人集群信息", response);
        return response.data;
    } catch (error) {
        return handleApiError(error); // 使用统一的错误处理
    }

}