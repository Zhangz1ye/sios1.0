<template>
  <div class="container mx-auto px-4 py-6 relative z-10" @click.self="closeDropdown">
    <div class="head">
      <div class="left-zone"></div>
      <div class="center-zone">
        <div class="title">无人集群协同管理系统</div>
      </div>
      <div class="right-zone">
        <div class="time">{{ currentTime }}</div>
      </div>
    </div>
    <div class="buttonzone">
      <div class="left-zone">
        <router-link to="/"><button class="niceButton5"><span>主界面</span></button></router-link>
        <router-link to="/task"><button class="niceButton5"><span>任务分配</span></button></router-link>
        <router-link to="/management"><button class="niceButton5"><span>资源监测</span></button></router-link>
      </div>
      <div class="center-zone"></div>
      <div class="right-zone">
        <router-link to="/collaborate"><button class="niceButton5"><span>场景应用</span></button></router-link>
        <router-link to="/object"><button class="niceButton5"><span>目标监测</span></button></router-link>
        <router-link to="/devicecluster"><button class="niceButton5"><span>集群管理</span></button></router-link>
        </div>
    </div>
    <div class="main-content">
      <div class="left-panel">
        <div class="panel-header">
          <div class="status-count">
            Onling:{{ onlineDevices.length }} / Total:{{ devices.length }}
          </div>
          <div class="search-bar">
            <input type="text" placeholder="查找设备..." v-model="searchQuery" />
          </div>
        </div>
        <div class="device-list custom-scrollbar">
          <div
            v-for="device in filteredDevices"
            :key="device.id"
            :class="['device-item', { active: selectedDevice && selectedDevice.id === device.id }]"
            @click="selectDevice(device)"
          >
            {{ device.name }}
          </div>
        </div>
        <button class="add-device-button" @click="startAddDevice">添加设备</button>
      </div>

      <div class="center-panel">
        <div v-if="selectedDevice" class="device-console custom-scrollbar">
          <div class="back-button-container">
            <button class="niceButton5" @click="goBack">←</button>
            <span class="control-panel-text-centered">控制台</span>
          </div>
          <div class="control-section">
            <h3 class="section-title">{{ selectedDevice.name }}</h3>
            <div class="control-buttons">
              <button @click="powerOn">开机</button>
              <button @click="powerOff">关机</button>
            </div>
            <div class="movement-controls">
              <div class="grid-container">
                <button @click="move('forward')" class="w-btn">W</button>
                <button @click="move('left')" class="a-btn">A</button>
                <button @click="move('backward')" class="s-btn">S</button>
                <button @click="move('right')" class="d-btn">D</button>
              </div>
              <div class="speed-controls">
                <button @click="speedUp">加速</button>
                <button @click="speedDown">减速</button>
              </div>
            </div>
          </div>
          <div class="status-section">
            <h3 class="section-title">实时状态</h3>
            <div class="status-info">
              <p>状态: {{ selectedDevice.status }}</p>
              <p>速度: {{ selectedDevice.speed }} m/s</p>
              <p>电量: {{ selectedDevice.battery }}%</p>
            </div>
            <div class="map-container">
              <h4 class="section-subtitle">小地图</h4>
              <div class="mini-map">
                <div class="device-marker" :style="markerPosition"></div>
              </div>
            </div>
            <button class="test-button" @click="testConnection">设备连接测试</button>
          </div>
        </div>
        <div v-else-if="isAddingDevice" class="add-device-form custom-scrollbar">
          <div class="back-button-container">
            <button class="niceButton5" @click="goBackFromAdd">←</button>
            <span class="control-panel-text-centered">添加新设备</span>
          </div>
          <div class="form-section">
            <div class="form-group">
              <label for="type">设备类型:</label>
              <input id="type" type="text" v-model="newDeviceData.type" placeholder="如：无人机、无人车" />
            </div>
            <div class="form-group">
              <label for="name">设备名称:</label>
              <input id="name" type="text" v-model="newDeviceData.name" placeholder="如：新设备-005" />
            </div>
            <div class="form-group">
              <label for="model">设备型号:</label>
              <input id="model" type="text" v-model="newDeviceData.model" placeholder="如：Model-D" />
            </div>
            <div class="form-group">
              <label for="size">尺寸:</label>
              <input id="size" type="text" v-model="newDeviceData.size" placeholder="如：1m x 1m x 0.5m" />
            </div>
            <div class="form-group">
              <label for="brand">品牌:</label>
              <input id="brand" type="text" v-model="newDeviceData.brand" placeholder="如：某某科技" />
            </div>
            <div class="form-group">
              <label for="team">编队:</label>
              <select id="team" v-model="newDeviceData.team">
                <option value="待分配">待分配</option>
                <option value="编队-1">编队-1</option>
                <option value="编队-2">编队-2</option>
              </select>
            </div>
            <div class="form-group">
              <label for="image">设备图片:</label>
              <input id="image" type="file" @change="handleImageUpload" accept="image/*" />
            </div>
          </div>
          <div class="form-buttons">
            <button class="add-confirm-button" @click="addDevice">添加</button>
            <button class="cancel-button" @click="goBackFromAdd">取消</button>
          </div>
        </div>
        <div v-else class="no-selection">
          请从左侧列表中选择一个设备进行管理。
        </div>
      </div>

      <div class="right-panel">
        <div v-if="selectedDevice" class="device-info">
          <h3 class="section-title">设备信息</h3>
          <img :src="selectedDevice.image" alt="设备图片" class="device-image" />
          <div class="info-item-container custom-scrollbar">
            <div class="info-item">
              <strong>类型:</strong>
              <span v-if="!isEditingDevice">{{ selectedDevice.type }}</span>
              <input v-else type="text" v-model="editedDeviceData.type" class="edit-input" />
            </div>
            <div class="info-item">
              <strong>型号:</strong>
              <span v-if="!isEditingDevice">{{ selectedDevice.model }}</span>
              <input v-else type="text" v-model="editedDeviceData.model" class="edit-input" />
            </div>
            <div class="info-item">
              <strong>尺寸:</strong>
              <span v-if="!isEditingDevice">{{ selectedDevice.size }}</span>
              <input v-else type="text" v-model="editedDeviceData.size" class="edit-input" />
            </div>
            <div class="info-item">
              <strong>品牌:</strong>
              <span v-if="!isEditingDevice">{{ selectedDevice.brand }}</span>
              <input v-else type="text" v-model="editedDeviceData.brand" class="edit-input" />
            </div>
            <div class="info-item">
              <strong>ID:</strong>
              <span v-if="!isEditingDevice">{{ selectedDevice.id }}</span>
              <input v-else type="text" v-model="editedDeviceData.id" class="edit-input" disabled />
            </div>
            <div class="info-item">
              <strong>IP地址:</strong>
              <span v-if="!isEditingDevice">{{ selectedDevice.ip }}</span>
              <input v-else type="text" v-model="editedDeviceData.ip" class="edit-input" />
            </div>
            <div class="info-item">
              <strong>编队:</strong>
              <span v-if="!isEditingDevice">{{ selectedDevice.team }}</span>
              <select v-else v-model="editedDeviceData.team" class="edit-input">
                <option value="待分配">待分配</option>
                <option value="编队-1">编队-1</option>
                <option value="编队-2">编队-2</option>
              </select>
            </div>
            <div v-if="isEditingDevice" class="info-item">
              <strong>图片:</strong>
              <input type="file" @change="handleEditImageUpload" accept="image/*" class="edit-input" />
            </div>
          </div>
          <div class="action-buttons">
            <button v-if="!isEditingDevice" class="modify-button" @click="startModifyDevice">修改设备信息</button>
            <button v-else class="save-button" @click="saveChanges">保存修改</button>
            <button class="delete-button" @click="showDeleteConfirm">删除设备</button>
          </div>
        </div>
        <div v-else class="no-selection">
          请选择一个设备查看详细信息。
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header">
          <h3>{{ modalTitle }}</h3>
        </div>
        <div class="modal-body">
          <p v-html="modalMessage"></p>
        </div>
        <div class="modal-footer">
          <button v-if="modalType === 'confirm'" class="modal-button confirm-button" @click="confirmAction">确认</button>
          <button v-if="modalType === 'confirm'" class="modal-button cancel-button" @click="closeModal">取消</button>
          <button v-if="modalType === 'alert'" class="modal-button ok-button" @click="closeModal">确定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import axios from 'axios'; // 导入 axios 库
export default {
  setup() {
    // 响应式数据
    const currentTime = ref('');
    const timer = ref(null);
    const devices = ref([]);
    const selectedDevice = ref(null);
    const searchQuery = ref('');
    const isAddingDevice = ref(false);
    const isEditingDevice = ref(false);
    const newDeviceData = ref({
      name: '',
      model: '',
      type: '',
      size: '',
      brand: '',
      ip: '',
      team: '待分配',
      image: '/img/default.png',
      online: false,
      status: '离线',
      speed: 0,
      battery: 100,
      x: 50,
      y: 50,
    });
    const editedDeviceData = ref(null);
    const isDropdownOpen = ref(false); // New data property for the dropdown

    // 弹窗相关数据
    const showModal = ref(false);
    const modalTitle = ref('');
    const modalMessage = ref('');
    const modalType = ref(''); // 'confirm' or 'alert'
    let modalAction = null;

    // 计算属性
    const onlineDevices = computed(() => devices.value.filter(device => device.online));
    const filteredDevices = computed(() => {
      if (!searchQuery.value) {
        return devices.value;
      }
      const query = searchQuery.value.toLowerCase();
      return devices.value.filter(device => device.name.toLowerCase().includes(query));
    });

    const markerPosition = computed(() => {
      if (!selectedDevice.value) return {};
      return {
        left: `${selectedDevice.value.x}%`,
        top: `${selectedDevice.value.y}%`,
      };
    });

    // 方法
    const updateTime = () => {
      const dt = new Date();
      const y = dt.getFullYear();
      const mt = dt.getMonth() + 1;
      const day = dt.getDate();
      const h = dt.getHours();
      const m = dt.getMinutes();
      const s = dt.getSeconds();
      const appendZero = (num) => (num < 10 ? '0' + num : num);
      currentTime.value = `${y}/${appendZero(mt)}/${appendZero(day)} ${appendZero(h)}:${appendZero(m)}:${appendZero(s)}`;
    };
    const fetchDevices = async () => {
      try {
        const response = await axios.get('/api/devicemanagement/devices')
        devices.value = response.data;
        console.log("Success for Devices fetched:", devices.value);
      } catch (error) {
        console.error("Failed to fetch devices:", error);
      }
    };
    const selectDevice = (device) => {
      selectedDevice.value = device;
      isAddingDevice.value = false;
      isEditingDevice.value = false;
    };
    
    const goBack = () => {
      selectedDevice.value = null;
      isEditingDevice.value = false;
    };
    
    const goBackFromAdd = () => {
      isAddingDevice.value = false;
      // 重置表单数据
      Object.assign(newDeviceData.value, {
        name: '',
        model: '',
        type: '',
        size: '',
        brand: '',
        ip: '',
        team: '待分配',
        image: '/img/default.png',
        online: false,
        status: '离线',
        speed: 0,
        battery: 100,
        x: 50,
        y: 50,
      });
    };

    const startAddDevice = () => {
      selectedDevice.value = null;
      isAddingDevice.value = true;
    };

    const handleImageUpload = (event) => {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          newDeviceData.value.image = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    };

    const addDevice = () => {
      if (!newDeviceData.value.name || !newDeviceData.value.model) {
        alert('设备名称和型号为必填项！');
        return;
      }
      const newId = Math.max(...devices.value.map(d => d.id)) + 1;
      const newDevice = {
        id: newId,
        ...newDeviceData.value,
        ip: newDeviceData.value.ip || '192.168.1.' + (100 + newId) // 自动生成IP地址
      };
      devices.value.push(newDevice);
      goBackFromAdd(); // 隐藏添加表单
      selectDevice(newDevice); // 自动选择新添加的设备
      showModalFunction('alert', '添加成功', '设备已成功添加！');
    };

    const deleteDevice = () => {
      if (selectedDevice.value) {
        devices.value = devices.value.filter(d => d.id !== selectedDevice.value.id);
        selectedDevice.value = null;
        isEditingDevice.value = false;
        showModalFunction('alert', '删除成功', '设备已成功删除！');
      }
    };
    
    const showDeleteConfirm = () => {
      showModalFunction('confirm', '确认删除', `确定要删除设备 ${selectedDevice.value.name} 吗？`, () => {
        deleteDevice();
      });
    };

    const startModifyDevice = () => {
      isEditingDevice.value = true;
      editedDeviceData.value = { ...selectedDevice.value };
    };

    const handleEditImageUpload = (event) => {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          editedDeviceData.value.image = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    };

    const saveChanges = () => {
      if (editedDeviceData.value) {
        Object.assign(selectedDevice.value, editedDeviceData.value);
        isEditingDevice.value = false;
        showModalFunction('alert', '修改成功', '设备信息已成功修改！');
      }
    };

    const powerOn = () => {
      if (selectedDevice.value) {
        selectedDevice.value.status = '在线';
        selectedDevice.value.online = true;
        showModalFunction('alert', '操作成功', `${selectedDevice.value.name} 已开机。`);
      }
    };

    const powerOff = () => {
      if (selectedDevice.value) {
        selectedDevice.value.status = '离线';
        selectedDevice.value.online = false;
        showModalFunction('alert', '操作成功', `${selectedDevice.value.name} 已关机。`);
      }
    };

    const move = (direction) => {
      if (selectedDevice.value) {
        showModalFunction('alert', '操作执行', `正在向 ${direction} 移动设备 ${selectedDevice.value.name}`);
      }
    };

    const speedUp = () => {
      if (selectedDevice.value) {
        selectedDevice.value.speed = Math.min(selectedDevice.value.speed + 1, 20);
        showModalFunction('alert', '操作执行', `设备 ${selectedDevice.value.name} 加速！当前速度：${selectedDevice.value.speed} m/s`);
      }
    };

    const speedDown = () => {
      if (selectedDevice.value) {
        selectedDevice.value.speed = Math.max(selectedDevice.value.speed - 1, 0);
        showModalFunction('alert', '操作执行', `设备 ${selectedDevice.value.name} 减速！当前速度：${selectedDevice.value.speed} m/s`);
      }
    };

    const testConnection = () => {
      if (selectedDevice.value) {
        const isSuccess = Math.random() > 0.5; // 模拟成功或失败
        const message = isSuccess ? '连接成功！' : '连接失败，请检查网络或设备状态。';
        showModalFunction('alert', '连接测试', `正在测试设备 ${selectedDevice.value.name} 的连接...<br>${message}`);
      }
    };

    // 弹窗相关方法
    const showModalFunction = (type, title, message, callback = null) => {
      modalType.value = type;
      modalTitle.value = title;
      modalMessage.value = message;
      showModal.value = true;
      modalAction = callback;
    };
    
    const closeModal = () => {
      showModal.value = false;
      modalAction = null;
    };

    const confirmAction = () => {
      if (modalAction) {
        modalAction();
      }
      closeModal();
    };

    const toggleDropdown = () => {
      isDropdownOpen.value = !isDropdownOpen.value;
    };

    const closeDropdown = () => {
      isDropdownOpen.value = false;
    };

    // 生命周期钩子
    onMounted(() => {
      updateTime();
      timer.value = setInterval(updateTime, 1000);
       fetchDevices(); // 修改：在组件挂载时获取设备数据
      document.addEventListener('click', closeDropdownOnClickOutside);
    });

    onBeforeUnmount(() => {
      if (timer.value) {
        clearInterval(timer.value);
      }
      document.removeEventListener('click', closeDropdownOnClickOutside);
    });

    const closeDropdownOnClickOutside = (event) => {
        if (isDropdownOpen.value && !event.target.closest('.dropdown-container')) {
            closeDropdown();
        }
    };


    return {
      currentTime,
      devices,
      selectedDevice,
      searchQuery,
      isAddingDevice,
      isEditingDevice,
      newDeviceData,
      editedDeviceData,
      onlineDevices,
      filteredDevices,
      markerPosition,
      selectDevice,
      goBack,
      goBackFromAdd,
      startAddDevice,
      handleImageUpload,
      addDevice,
      deleteDevice,
      showDeleteConfirm,
      startModifyDevice,
      handleEditImageUpload,
      saveChanges,
      powerOn,
      powerOff,
      move,
      speedUp,
      speedDown,
      testConnection,
      // 弹窗相关
      showModal,
      modalTitle,
      modalMessage,
      modalType,
      closeModal,
      confirmAction,
      // 下拉菜单相关
      isDropdownOpen,
      toggleDropdown,
      closeDropdown,
    };
  },
};
</script>

<style scoped>
/* 基本布局样式 */
.container {
  display: flex;
  flex-direction: column;
  background-image: url('/img/bg2.png');
  background-size: 100% 100%;
  background-position: center center;
  background-repeat: no-repeat;
  height: 100vh;
}

.head {
  height: 7%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: white;
  font-size: 28px;
  font-weight: bold;
  padding: 0 20px;
}

.left-zone, .right-zone {
  flex: 0 0 25%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.center-zone {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.time {
  line-height: .75rem;
  color: rgba(255, 255, 255, .9);
  font-size: 19px;
  font-family: electronicFont;
  padding-right: .1rem;
}
.title {
  font-size: 36px;
  font-weight: bold;
}

.buttonzone {
  height: 1%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 28px;
  font-weight: bold;
}
/* 科技感蓝色按钮样式 */
.niceButton5 {
    align-items: center;
    appearance: none;
    background: linear-gradient(145deg, rgba(16, 136, 231, 0.8), rgba(1, 19, 92, 0.6));
    border: 1px solid rgba(100, 200, 255, 0.5);
    border-radius: 4px;
    box-shadow:
        0 0 8px rgba(0, 200, 255, 0.6),
        0 4px 12px rgba(0, 100, 255, 0.3),
        inset 0 0 10px rgba(0, 150, 255, 0.4);
    box-sizing: border-box;
    color: #FFF;
    cursor: pointer;
    display: inline-flex;
    font-family: "Orbitron", sans-serif;
    font-size: 15px;
    font-weight: 500;
    height: 36px;
    justify-content: center;
    line-height: 1;
    list-style: none;
    overflow: hidden;
    padding: 0 16px;
    margin-right: 8px;
    position: relative;
    text-align: center;
    text-decoration: none;
    text-shadow: 0 0 5px rgba(100, 200, 255, 0.8);
    transition: all 0.3s ease;
    user-select: none;
    white-space: nowrap;
}

.niceButton5:hover {
    background: linear-gradient(145deg, rgba(30, 150, 255, 0.9), rgba(3, 30, 120, 0.7));
    box-shadow:
        0 0 10px rgba(0, 220, 255, 0.7),
        0 4px 15px rgba(0, 120, 255, 0.4),
        inset 0 0 12px rgba(0, 170, 255, 0.5);
    transform: translateY(-2px);
}

.niceButton5:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
    box-shadow:
        0 0 4px rgba(0, 200, 255, 0.3),
        0 2px 6px rgba(0, 100, 255, 0.2),
        inset 0 0 5px rgba(0, 150, 255, 0.2);
}

.main-content {
  flex-grow: 1;
  display: flex;
  padding: 20px;
  gap: 20px;
  min-height: 0;
}

.left-panel, .center-panel, .right-panel {
  padding: 20px;
  border-radius: 10px;
  color: white;
  background-color: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  border: 1px solid rgba(100, 200, 255, 0.2);
  display: flex;
  flex-direction: column;
}

.left-panel {
  flex: 2;
  height: 100%;
}

.center-panel {
  flex: 6;
  height: 100%;
}

.right-panel {
  flex: 2;
  height: 100%;
  overflow: hidden;
}

.no-selection {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  font-size: 1.2em;
  color: #aaa;
  text-align: center;
}

/* 左侧区域样式 */
.panel-header {
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.status-count {
  font-size: 1.2em;
  font-weight: bold;
  text-align: center;
}

.search-bar input {
  width: 100%;
  padding: 8px;
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(100, 200, 255, 0.5);
  border-radius: 5px;
  color: white;
}

.device-list {
  flex-grow: 1;
  overflow-y: auto;
  border: 1px solid rgba(100, 200, 255, 0.2);
  border-radius: 5px;
  padding: 10px;
}

.device-item {
  padding: 10px;
  border-bottom: 1px solid rgba(100, 200, 255, 0.2);
  cursor: pointer;
  transition: background-color 0.2s, transform 0.2s;
}

.device-item:hover {
  background-color: rgba(100, 200, 255, 0.2);
  transform: translateX(5px);
}

.device-item.active {
  background-color: rgba(100, 200, 255, 0.4);
  border-left: 3px solid #00aaff;
  font-weight: bold;
}

.add-device-button {
  margin-top: 15px;
  padding: 10px;
  width: 100%;
  background-color: #0088cc;
  border: none;
  border-radius: 5px;
  color: white;
  cursor: pointer;
  transition: background-color 0.3s;
}

.add-device-button:hover {
  background-color: #006699;
}

/* 中间区域样式 */
.center-panel {
  display: flex;
  flex-direction: column;
}

.device-console, .add-device-form {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
  padding-right: 15px;
}

.back-button-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
  position: relative;
}

.back-button-container .niceButton5 {
  margin-right: auto;
}

.control-panel-text-centered {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 1.2em;
  font-weight: bold;
  color: #00aaff;
}

.control-section, .status-section, .form-section {
  padding: 15px;
  border: 1px solid rgba(100, 200, 255, 0.3);
  border-radius: 8px;
  margin-bottom: 20px;
  flex-shrink: 0;
}

.section-title {
  font-size: 1.5em;
  border-bottom: 1px solid rgba(100, 200, 255, 0.3);
  padding-bottom: 5px;
  margin-bottom: 10px;
}

.control-buttons button {
  padding: 8px 15px;
  margin-right: 10px;
  background-color: #0077b3;
  border: none;
  border-radius: 5px;
  color: white;
  cursor: pointer;
}

.movement-controls {
  display: flex;
  gap: 30px;
  margin-top: 20px;
  align-items: center;
}

.grid-container {
  display: grid;
  grid-template-areas:
    ". w ."
    "a s d";
  gap: 10px;
}

.w-btn { grid-area: w; }
.a-btn { grid-area: a; }
.s-btn { grid-area: s; }
.d-btn { grid-area: d; }

.grid-container button {
  width: 50px;
  height: 50px;
  font-size: 1.2em;
  background-color: #0077b3;
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
}

.speed-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.speed-controls button {
  padding: 8px 15px;
  background-color: #00aaff;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.status-info p {
  margin: 5px 0;
}

.map-container {
  margin-top: 15px;
}

.mini-map {
  position: relative;
  width: 200px;
  height: 200px;
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid #00aaff;
  border-radius: 5px;
  margin-top: 10px;
}

.device-marker {
  position: absolute;
  width: 10px;
  height: 10px;
  background-color: red;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 5px red, 0 0 10px red;
}

.test-button {
  margin-top: 20px;
  padding: 10px;
  width: 100%;
  background-color: #ffaa00;
  border: none;
  border-radius: 5px;
  color: black;
  font-weight: bold;
  cursor: pointer;
}

/* 右侧区域样式 */
.device-info {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding-right: 0;
  overflow: hidden;
}

.device-image {
  width: 150px;
  height: 150px;
  object-fit: contain;
  border: 1px solid rgba(100, 200, 255, 0.3);
  border-radius: 5px;
}

.info-item-container {
  width: 100%;
  flex-grow: 1;
  overflow-y: auto;
  padding-right: 15px;
}

.info-item {
  width: 100%;
  padding: 8px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 5px;
  margin-bottom: 8px;
}
.info-item strong {
  display: inline-block;
  min-width: 80px;
}
.info-item input.edit-input, .info-item select.edit-input {
  width: calc(100% - 90px);
  padding: 4px;
  background-color: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(100, 200, 255, 0.5);
  border-radius: 3px;
  color: white;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  margin-top: auto;
}

.delete-button, .modify-button, .save-button {
  padding: 10px;
  width: 100%;
  border: none;
  border-radius: 5px;
  color: white;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s;
}

.delete-button {
  background-color: #cc0000;
}
.delete-button:hover {
  background-color: #990000;
}
.modify-button {
  background-color: #0077b3;
}
.modify-button:hover {
  background-color: #006699;
}
.save-button {
  background-color: #28a745;
}
.save-button:hover {
  background-color: #1e7e34;
}

/* 添加设备表单样式 */
.add-device-form .form-section {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.add-device-form .form-group {
  display: flex;
  align-items: center;
}
.add-device-form .form-group label {
  width: 100px;
  flex-shrink: 0;
}
.add-device-form .form-group input[type="text"],
.add-device-form .form-group select,
.add-device-form .form-group input[type="file"] {
  flex-grow: 1;
  padding: 8px;
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(100, 200, 255, 0.5);
  border-radius: 5px;
  color: white;
}
.add-device-form .form-group input[type="file"] {
  border: none;
  background: none;
}
.add-device-form .form-buttons {
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
}
.add-device-form .add-confirm-button, .add-device-form .cancel-button {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s;
}
.add-device-form .add-confirm-button {
  background-color: #0088cc;
  color: white;
}
.add-device-form .add-confirm-button:hover {
  background-color: #006699;
}
.add-device-form .cancel-button {
  background-color: #555;
  color: white;
}
.add-device-form .cancel-button:hover {
  background-color: #333;
}

/* 自定义滚动条样式 */
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(1, 19, 92, 0.2);
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #00aaff;
  border-radius: 10px;
  border: 2px solid rgba(1, 19, 92, 0.4);
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: #00d4ff;
}

.dropdown-container {
  position: relative;
  display: inline-block;
}

.dropdown-menu {
  display: none;
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px; /* Spacing between button and dropdown */
  min-width: 150px;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  border: 1px solid rgba(100, 200, 255, 0.4);
  border-radius: 8px;
  padding: 5px;
  flex-direction: column;
  align-items: stretch;
  z-index: 1;
}

.dropdown-menu.is-active {
  display: flex;
}

.dropdown-menu a {
  text-decoration: none;
}

.dropdown-menu .niceButton5 {
  width: 100%;
  margin-right: 0;
  margin-bottom: 5px;
}

.dropdown-menu .niceButton5:last-child {
  margin-bottom: 0;
}

.confirm-button {
  background-color: #0088cc;
}
.confirm-button:hover {
  background-color: #006699;
  transform: translateY(-2px);
}

.cancel-button {
  background-color: #555;
}
.cancel-button:hover {
  background-color: #333;
  transform: translateY(-2px);
}

.ok-button {
  background-color: #28a745;
}
.ok-button:hover {
  background-color: #1e7e34;
  transform: translateY(-2px);
}

/* 新增的下拉菜单样式 */
.dropdown-container {
  position: relative;
  display: inline-block;
}

.dropdown-menu {
  display: none;
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px; /* Spacing between button and dropdown */
  min-width: 150px;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  border: 1px solid rgba(100, 200, 255, 0.4);
  border-radius: 8px;
  padding: 5px;
  flex-direction: column;
  align-items: stretch;
  z-index: 1;
}

.dropdown-container:hover .dropdown-menu {
  display: flex;
}

.dropdown-menu a {
  text-decoration: none;
}

.dropdown-menu .niceButton5 {
  width: 100%;
  margin-right: 0;
  margin-bottom: 5px;
}

.dropdown-menu .niceButton5:last-child {
  margin-bottom: 0;
}

/* 修改后的弹窗样式 */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.75); /* 稍微加深透明度 */
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.modal-container {
    background-color: rgba(6, 32, 70, 0.95); /* 新的深蓝色背景 */
    border: 1px solid rgba(135, 206, 250, 0.6); /* 亮蓝色边框 */
    border-radius: 12px;
    padding: 25px;
    width: 90%;
    max-width: 450px;
    /* box-shadow: 0 0 30px rgba(0, 220, 255, 0.7); */
    color: #e0f7ff; /* 浅蓝色文本颜色 */
    display: flex;
    flex-direction: column;
    animation: fadeIn 0.3s ease-out;
}

/* 动画效果 */
@keyframes fadeIn {
    from {
        opacity: 0;
        transform: scale(0.95);
    }
    to {
        opacity: 1;
        transform: scale(1);
    }
}

.modal-header {
    border-bottom: 1px solid rgba(135, 206, 250, 0.4);
    padding-bottom: 15px;
    margin-bottom: 20px;
    text-align: center;
}

.modal-header h3 {
    margin: 0;
    font-size: 1.6em;
    color: #4dc2f8; /* 标题颜色 */
    text-shadow: 0 0 8px rgba(77, 194, 248, 0.8);
}

.modal-body {
    text-align: center;
    margin-bottom: 25px;
}

.modal-body p {
    margin: 0;
    font-size: 1em;
    line-height: 1.6;
    color: #b0e0ff;
}

.modal-footer {
    display: flex;
    justify-content: center;
    gap: 20px;
}

.modal-button {
    padding: 12px 24px;
    border: none;
    border-radius: 6px;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.3s ease;
    color: #fff;
    text-transform: uppercase;
}

.modal-button.confirm-button,
.modal-button.ok-button {
    background-color: #00aaff; /* 青色按钮背景 */
    box-shadow: 0 0 10px rgba(0, 170, 255, 0.5);
}

.modal-button.cancel-button {
    background-color: #444; /* 灰色按钮背景 */
    box-shadow: 0 0 5px rgba(68, 68, 68, 0.5);
}

.modal-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(0, 170, 255, 0.6);
}

.modal-button.cancel-button:hover {
    box-shadow: 0 4px 10px rgba(68, 68, 68, 0.6);
}
</style>