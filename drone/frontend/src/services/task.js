
import { handleApiError } from './errorHandler';
import api from './api';


// 获取所有区域数据
export const fetchRegions = async () => {
  try {
    const response = await api.get('/task/regions');
    console.log(response);
    return response.data;
  } catch (error) {
    return handleApiError(error); // 使用统一的错误处理
  }
};

export const assignIdentifyTask = async (drone_ids, regions) => {
  try {
    const response = await api.post('/task/identify_regions_with_drones', {
      drone_ids: drone_ids,
      regions: regions
    });
    console.log('分配识别任务成功:', response.data);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  } 
};

export const assignDetectionnTask = async (swarmId, regions) => {
  try {
    const response = await api.post('/task/detect_regions_with_swarm', {
      swarm_id: swarmId,
      regions: regions
    });
    console.log('分配侦察任务成功:', response.data);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  } 
};