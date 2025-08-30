<template>
  <div class="container mx-auto px-4 py-6 relative z-10">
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
        <router-link to="/">
          <button class="niceButton5"><span>主界面</span></button>
        </router-link>
        <router-link to="/task">
          <button class="niceButton5"><span>任务分配</span></button>
        </router-link>
        <router-link to="/management">
          <button class="niceButton5"><span>资源监测</span></button>
        </router-link>
      </div>
      <div class="center-zone"></div>
      <div class="right-zone">
        <router-link to="/collaborate">
          <button class="niceButton5"><span>场景应用</span></button>
        </router-link>
        <router-link to="/object">
          <button class="niceButton5"><span>目标监测</span></button>
        </router-link>
        <router-link to="/devicemanagement">
          <button class="niceButton5"><span>设备管理</span></button>
        </router-link>
      </div>
    </div>
    <div class="main-content">
      <div class="left-panel">
        <div class="search-container">
          <input type="text" v-model="searchText" placeholder="搜索集群..." class="search-box">
          <div class="cluster-count">集群总数: {{ filteredClusters.length }}</div>
        </div>
        <div class="cluster-list">
          <ul>
            <li v-for="cluster in filteredClusters" :key="cluster.id" @click="selectCluster(cluster)"
              :class="{ 'active-cluster': selectedCluster && selectedCluster.id === cluster.id }">
              {{ cluster.name }}
            </li>
          </ul>
        </div>
        <div class="add-button-container">
          <button class="niceButton5 add-cluster-btn" @click="addCluster">
            <span>添加集群</span>
          </button>
        </div>
      </div>

      <div class="right-panel">
        <template v-if="!isAddingCluster">
          <div class="map-container">
            <div class="map-area" @dragover.prevent @drop="onDrop">
              <div v-if="!selectedCluster" class="map-placeholder">
                <h3>地图显示区域</h3>
                <p>显示设备位置和编队形状</p>
              </div>
              <div v-for="device in devicesOnMap" :key="device.id" class="device-marker"
                :style="{ top: device.y + '%', left: device.x + '%' }" :class="getDeviceColorClass(device)"
                draggable="true" @dragstart="startDrag($event, device)">
                {{ device.name }}
              </div>
            </div>
            <div class="map-controls-container">
              <div class="separator"></div>
              <div class="map-controls">
                <button class="niceButton5" @click="simulate"><span>模拟</span></button>
                <button class="niceButton5" @click="resetMap"><span>复位</span></button>
              </div>
            </div>
          </div>

          <div class="info-area">
            <div class="cluster-info">
              <h3>集群基本信息</h3>
              <div v-if="selectedCluster">
                <p><strong>名称:</strong> {{ selectedCluster.name }}</p>
                <p><strong>创建时间:</strong> {{ selectedCluster.creationTime }}</p>
                <p><strong>方阵范围:</strong> {{ selectedCluster.range }}</p>
                <p><strong>位置:</strong> {{ selectedCluster.location }}</p>
                <p><strong>形状:</strong> {{ selectedCluster.shape }}</p>
                <p><strong>队员间距:</strong> {{ selectedCluster.spacing }}</p>
                <button v-if="!isEditing" class="niceButton5 edit-btn" @click="editCluster">
                  <span>编辑集群</span>
                </button>
                <div v-else>
                  <button class="niceButton5" @click="saveChanges"><span>完成编辑</span></button>
                  <button class="niceButton5" @click="cancelEdit"><span>取消编辑</span></button>
                </div>
              </div>
              <div v-else>
                <p>请从左侧列表中选择一个集群。</p>
              </div>
            </div>

            <div class="all-devices-list">
              <h3 v-if="isEditing">所有设备列表</h3>
              <h3 v-else-if="selectedCluster">本集群设备列表</h3>
              <p v-if="isEditing">将设备拖动到地图上以编辑编队</p>
              <p v-else-if="selectedCluster">以下是本集群中的设备</p>

              <ul class="device-list">
                <template v-if="isEditing">
                  <li v-for="device in allDevices" :key="device.id"
                      :class="getDeviceColorClass(device)"
                      draggable="true"
                      @dragstart="startDrag($event, device)">
                    {{ device.name }}
                  </li>
                </template>
                <template v-else-if="selectedCluster">
                  <li v-for="device in currentClusterDevices" :key="device.id"
                      :class="getDeviceColorClass(device)">
                    {{ device.name }}
                  </li>
                </template>
              </ul>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="add-cluster-container">
            <h3>添加新集群</h3>
            <div class="add-cluster-panels">
              <div class="add-cluster-left">
                <div class="form-section">
                  <label for="cluster-name">集群名称:</label>
                  <input id="cluster-name" type="text" v-model="newCluster.name" class="input-field" placeholder="输入集群名称">
                </div>
                <div class="form-section">
                  <label>编队类型:</label>
                  <select v-model="newCluster.shape" class="input-field">
                    <option value="三角阵">三角阵</option>
                    <option value="方形阵">方形阵</option>
                    <option value="圆形阵">圆形阵</option>
                    <option value="梯形阵">梯形阵</option>
                  </select>
                </div>
                <div class="form-section map-section">
                  <label>地图区域:</label>
                  <div class="map-area add-cluster-map" @dragover.prevent @drop="onDrop" @mousedown="startMapSelect" @mousemove="onMapSelect" @mouseup="endMapSelect">
                    <div v-if="newClusterDevices.length === 0" class="map-placeholder">
                      <p>请将右侧设备拖动到此地图区域</p>
                    </div>
                    <div v-for="device in newClusterDevices" :key="device.id" class="device-marker"
                      :style="{ top: device.y + '%', left: device.x + '%' }"
                      :class="newCluster.colorClass">
                      {{ device.name }}
                    </div>
                    <div v-if="selectionBox" class="selection-box" :style="selectionBoxStyle"></div>
                  </div>
                  <div v-if="newCluster.range" class="selection-info">
                    已选择区域：({{ newCluster.location }})，范围：{{ newCluster.range }}
                  </div>
                </div>
              </div>

              <div class="add-cluster-right">
                <div class="device-list-container">
                  <label>所有设备:</label>
                  <ul class="device-list-add">
                    <li v-for="device in allDevices" :key="device.id"
                      :class="getDeviceColorClass(device)"
                      class="device-item-add"
                      draggable="true"
                      @dragstart="startDrag($event, device)"
                    >
                      {{ device.name }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div class="button-row">
              <button class="niceButton5" @click="saveNewCluster"><span>确认</span></button>
              <button class="niceButton5" @click="cancelAddCluster"><span>取消</span></button>
            </div>
          </div>
        </template>
      </div>
    </div>

    <div v-if="showConfirmDialog" class="modal-overlay">
      <div class="confirm-dialog">
        <h3>确认操作</h3>
        <p>该设备已在"{{ clusters.find(c => c.id === draggedDevice.clusterId)?.name || '无' }}"编队，是否继续执行？</p>
        <div class="dialog-buttons">
          <button class="niceButton5" @click="confirmDrag"><span>是</span></button>
          <button class="niceButton5" @click="cancelDrag"><span>否</span></button>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
export default {
  data() {
    return {
      currentTime: '',
      timer: null,
      searchText: '',
      selectedCluster: null,
      isEditing: false,
      isAddingCluster: false,
      devicesOnMap: [],
      originalDevicesOnMap: [],
      showConfirmDialog: false,
      draggedDevice: null,
      clusters: [
        { id: 'c1', name: '集群-Alpha', creationTime: '2025/08/28 10:00:00', range: '100m', location: '公园东路', shape: '三角阵', spacing: '5m' },
        { id: 'c2', name: '集群-Beta', creationTime: '2025/08/28 11:30:00', range: '150m', location: '科技广场', shape: '方形阵', spacing: '8m' },
        { id: 'c3', name: '集群-Gamma', creationTime: '2025/08/28 13:00:00', range: '80m', location: '市区主干道', shape: '梯形阵', spacing: '4m' },
        { id: 'c4', name: '集群-Delta', creationTime: '2025/08/28 15:45:00', range: '120m', location: '大学城', shape: '圆形阵', spacing: '6m' },
      ],
      allDevices: [
        { id: 'd1', name: '设备-001', clusterId: 'c1' },
        { id: 'd2', name: '设备-002', clusterId: 'c1' },
        { id: 'd3', name: '设备-003', clusterId: 'c1' },
        { id: 'd4', name: '设备-004', clusterId: 'c2' },
        { id: 'd5', name: '设备-005', clusterId: 'c2' },
        { id: 'd6', name: '设备-006', clusterId: 'c3' },
        { id: 'd7', name: '设备-007', clusterId: 'c3' },
        { id: 'd8', name: '设备-008', clusterId: null },
        { id: 'd9', name: '设备-009', clusterId: null },
      ],
      newCluster: {
        name: '',
        shape: '方形阵',
        location: '未选择',
        range: null,
        spacing: '5m',
        creationTime: '',
        colorClass: '' // 新增：用于存储新集群的颜色
      },
      newClusterDevices: [],
      selectionBox: null,
      selectionStart: { x: 0, y: 0 },
      // 新增：动态颜色映射
      clusterColors: {
        'c1': 'device-blue',
        'c2': 'device-green',
        'c3': 'device-orange',
        'c4': 'device-purple',
      },
      colorPalette: [
        'device-blue',
        'device-green',
        'device-orange',
        'device-purple',
        'device-red',
        'device-cyan',
        'device-pink',
      ]
    };
  },
  computed: {
    filteredClusters() {
      if (!this.searchText) {
        return this.clusters;
      }
      return this.clusters.filter(cluster => cluster.name.includes(this.searchText));
    },
    currentClusterDevices() {
      if (!this.selectedCluster) return [];
      return this.allDevices.filter(d => d.clusterId === this.selectedCluster.id);
    },
    selectionBoxStyle() {
      if (!this.selectionBox) return {};
      return {
        left: `${this.selectionBox.x}px`,
        top: `${this.selectionBox.y}px`,
        width: `${this.selectionBox.width}px`,
        height: `${this.selectionBox.height}px`,
      };
    }
  },
  mounted() {
    this.updateTime();
    this.timer = setInterval(this.updateTime, 1000);
  },
  beforeUnmount() {
    clearInterval(this.timer);
  },
  methods: {
    updateTime() {
      this.currentTime = this.formatTime(new Date());
    },
    formatTime(dt) {
      const y = dt.getFullYear();
      const mt = dt.getMonth() + 1;
      const day = dt.getDate();
      const h = dt.getHours();
      const m = dt.getMinutes();
      const s = dt.getSeconds();
      return (
        y + "/" +
        this.appendZero(mt) + "/" +
        this.appendZero(day) + " " +
        this.appendZero(h) + ":" +
        this.appendZero(m) + ":" +
        this.appendZero(s)
      );
    },
    appendZero(num) {
      return num < 10 ? "0" + num : num;
    },
    selectCluster(cluster) {
      this.selectedCluster = cluster;
      this.devicesOnMap = this.allDevices
        .filter(d => d.clusterId === cluster.id)
        .map(d => ({ ...d, x: Math.random() * 80 + 10, y: Math.random() * 80 + 10 }));
      this.isEditing = false;
      this.isAddingCluster = false;
      this.originalDevicesOnMap = JSON.parse(JSON.stringify(this.devicesOnMap));
    },
    addCluster() {
      this.isAddingCluster = true;
      this.selectedCluster = null;
      this.newCluster = {
        name: '',
        shape: '方形阵',
        location: '未选择',
        range: null,
        spacing: '5m',
        creationTime: '',
        colorClass: this.colorPalette[this.clusters.length % this.colorPalette.length] // 动态分配新颜色
      };
      this.newClusterDevices = [];
    },
    editCluster() {
      this.isEditing = true;
      this.originalDevicesOnMap = JSON.parse(JSON.stringify(this.devicesOnMap));
    },
    saveChanges() {
      console.log('保存编辑后的编队:', this.devicesOnMap);
      this.allDevices.forEach(device => {
        const onMapDevice = this.devicesOnMap.find(d => d.id === device.id);
        if (onMapDevice) {
          device.clusterId = this.selectedCluster.id;
        } else if (device.clusterId === this.selectedCluster.id) {
          device.clusterId = null;
        }
      });
      this.isEditing = false;
    },
    cancelEdit() {
      this.devicesOnMap = JSON.parse(JSON.stringify(this.originalDevicesOnMap));
      this.isEditing = false;
    },
    saveNewCluster() {
      if (!this.newCluster.name || !this.newClusterDevices.length || !this.newCluster.range) {
        alert('请完整填写集群信息并选择设备和地图区域！');
        return;
      }

      const newClusterId = 'c' + (this.clusters.length + 1);
      const newCluster = {
        id: newClusterId,
        name: this.newCluster.name,
        creationTime: this.formatTime(new Date()),
        range: this.newCluster.range,
        location: this.newCluster.location,
        shape: this.newCluster.shape,
        spacing: '5m'
      };
      // 将新集群的颜色添加到颜色映射中
      this.clusterColors[newClusterId] = this.newCluster.colorClass;
      this.clusters.push(newCluster);

      this.newClusterDevices.forEach(device => {
        const d = this.allDevices.find(ad => ad.id === device.id);
        if (d) {
          d.clusterId = newClusterId;
        }
      });

      this.isAddingCluster = false;
      this.selectedCluster = newCluster;
      this.selectCluster(newCluster);
    },
    cancelAddCluster() {
      this.isAddingCluster = false;
      this.newCluster = {};
      this.newClusterDevices = [];
    },
    simulate() {
      console.log('模拟编队功能');
    },
    resetMap() {
      console.log('复位地图功能');
    },
    getDeviceColorClass(device) {
      // 如果设备在“添加新集群”模式下被选中，则返回新集群的颜色
      if (this.isAddingCluster && this.newClusterDevices.some(d => d.id === device.id)) {
        return this.newCluster.colorClass;
      }
      // 否则，根据其所在的集群ID返回颜色
      return this.clusterColors[device.clusterId] || 'device-gray';
    },
    isDeviceSelectedForNewCluster(device) {
      return this.newClusterDevices.some(d => d.id === device.id);
    },
    startDrag(event, device) {
      this.draggedDevice = device;
      if (device.clusterId !== null && device.clusterId !== this.selectedCluster?.id && !this.isAddingCluster) {
        event.preventDefault();
        this.showConfirmDialog = true;
      } else if (device.clusterId !== null && this.isAddingCluster) {
        event.preventDefault();
        alert('该设备已在其他集群中，无法添加。');
      } else {
        event.dataTransfer.setData('application/json', JSON.stringify(device));
      }
    },
    confirmDrag() {
      if (this.draggedDevice) {
        const mapArea = this.$el.querySelector('.map-area').getBoundingClientRect();
        const x = Math.random() * 80 + 10;
        const y = Math.random() * 80 + 10;
        this.handleDrop(this.draggedDevice, x, y);
        this.showConfirmDialog = false;
        this.draggedDevice = null;
      }
    },
    cancelDrag() {
      this.showConfirmDialog = false;
      this.draggedDevice = null;
    },
    handleDrop(droppedDevice, x, y) {
      if (this.isAddingCluster) {
        const existingDeviceIndex = this.newClusterDevices.findIndex(d => d.id === droppedDevice.id);
        if (existingDeviceIndex === -1) {
          const newDevice = { ...droppedDevice, x: x, y: y };
          this.newClusterDevices.push(newDevice);
        } else {
          this.newClusterDevices[existingDeviceIndex].x = x;
          this.newClusterDevices[existingDeviceIndex].y = y;
        }
      } else {
        const existingDeviceIndex = this.devicesOnMap.findIndex(d => d.id === droppedDevice.id);
        if (existingDeviceIndex !== -1) {
          this.devicesOnMap[existingDeviceIndex].x = x;
          this.devicesOnMap[existingDeviceIndex].y = y;
          this.devicesOnMap[existingDeviceIndex].clusterId = this.selectedCluster.id;
        } else {
          const newDevice = { ...droppedDevice, x: x, y: y, clusterId: this.selectedCluster.id };
          this.devicesOnMap.push(newDevice);
        }
        const allDeviceIndex = this.allDevices.findIndex(d => d.id === droppedDevice.id);
        if(allDeviceIndex !== -1) {
          this.allDevices[allDeviceIndex].clusterId = this.selectedCluster.id;
        }
      }
    },
    onDrop(event) {
      event.preventDefault();
      try {
        const deviceData = event.dataTransfer.getData('application/json');
        if (!deviceData) return;
        const droppedDevice = JSON.parse(deviceData);

        const mapArea = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - mapArea.left) / mapArea.width) * 100;
        const y = ((event.clientY - mapArea.top) / mapArea.height) * 100;

        this.handleDrop(droppedDevice, x, y);
      } catch (e) {
        console.error('Failed to parse dropped data:', e);
      }
    },
    startMapSelect(event) {
      if (this.newClusterDevices.length > 0) return;
      const mapArea = event.currentTarget.getBoundingClientRect();
      this.selectionStart = { x: event.clientX - mapArea.left, y: event.clientY - mapArea.top };
      this.selectionBox = {
        x: this.selectionStart.x,
        y: this.selectionStart.y,
        width: 0,
        height: 0
      };
    },
    onMapSelect(event) {
      if (!this.selectionBox) return;
      const mapArea = event.currentTarget.getBoundingClientRect();
      const currentX = event.clientX - mapArea.left;
      const currentY = event.clientY - mapArea.top;

      const left = Math.min(this.selectionStart.x, currentX);
      const top = Math.min(this.selectionStart.y, currentY);
      const width = Math.abs(currentX - this.selectionStart.x);
      const height = Math.abs(currentY - this.selectionStart.y);

      this.selectionBox.x = left;
      this.selectionBox.y = top;
      this.selectionBox.width = width;
      this.selectionBox.height = height;
    },
    endMapSelect() {
      if (!this.selectionBox) return;
      const mapArea = this.$el.querySelector('.add-cluster-map').getBoundingClientRect();
      const widthInMeters = (this.selectionBox.width / mapArea.width) * 5000;
      const heightInMeters = (this.selectionBox.height / mapArea.height) * 5000;

      const locations = ['公园东路', '科技广场', '市区主干道', '大学城'];
      const randomLocation = locations[Math.floor(Math.random() * locations.length)];

      this.newCluster.range = `${Math.round(widthInMeters)}m x ${Math.round(heightInMeters)}m`;
      this.newCluster.location = randomLocation;
      this.selectionBox = null;
    }
  },
}
</script>

<style scoped>
/* 样式保持不变，新增样式请根据需要自行添加 */
a {
  text-decoration: none;
  color: #399bff;
}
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
.time {
  line-height: .75rem;
  color: rgba(255, 255, 255, .9);
  font-size: 19px;
  font-family: electronicFont;
  padding-right: .1rem;
}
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
.left-zone {
  flex: 0 0 25%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.right-zone {
  flex: 0 0 25%;
  display: flex;
  justify-content: center;
  align-items: center;
}
.center-zone {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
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
.main-content {
  display: flex;
  flex-grow: 1;
  padding: 20px;
  gap: 20px;
}
.left-panel,
.right-panel {
  border: 1px solid rgba(100, 200, 255, 0.5);
  border-radius: 8px;
  background-color: rgba(0, 10, 30, 0.7);
  box-shadow: 0 0 10px rgba(0, 150, 255, 0.4);
  padding: 15px;
  color: white;
  display: flex;
  flex-direction: column;
}
.left-panel {
  flex: 2;
  max-width: 20%;
}
.right-panel {
  flex: 8;
  max-width: 80%;
  flex-direction: row;
  gap: 20px;
}
.search-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}
.search-box {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid rgba(100, 200, 255, 0.5);
  background-color: rgba(0, 20, 50, 0.8);
  color: white;
  border-radius: 4px;
}
.cluster-count {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}
.cluster-list {
  flex-grow: 1;
  overflow-y: auto;
  margin-top: 10px;
}
.cluster-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.cluster-list li {
  padding: 10px;
  border-bottom: 1px solid rgba(100, 200, 255, 0.2);
  cursor: pointer;
  transition: background-color 0.3s ease;
}
.cluster-list li:hover {
  background-color: rgba(30, 150, 255, 0.3);
}
.cluster-list .active-cluster {
  background-color: rgba(30, 150, 255, 0.5);
  border-left: 3px solid #00c6ff;
  font-weight: bold;
}
.add-button-container {
  padding-top: 15px;
  border-top: 1px solid rgba(100, 200, 255, 0.2);
  text-align: center;
}
.add-cluster-btn {
  width: 100%;
}
.map-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 6;
}
.map-area {
  flex-grow: 1;
  position: relative;
  border: 1px solid rgba(100, 200, 255, 0.5);
  border-radius: 8px;
  background-color: rgba(0, 10, 30, 0.7);
  box-shadow: 0 0 10px rgba(0, 150, 255, 0.4);
  padding: 15px;
}
.info-area {
  flex: 4;
  border: 1px solid rgba(100, 200, 255, 0.5);
  border-radius: 8px;
  background-color: rgba(0, 10, 30, 0.7);
  box-shadow: 0 0 10px rgba(0, 150, 255, 0.4);
  padding: 15px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.map-placeholder {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  background-color: rgba(0, 10, 30, 0.7);
  z-index: 10;
}
.map-controls-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.separator {
  width: 100%;
  height: 1px;
  background-color: rgba(100, 200, 255, 0.2);
}
.map-controls {
  display: flex;
  justify-content: center;
  gap: 10px;
}
.device-marker {
  position: absolute;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 2px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  color: white;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
  transition: all 0.3s ease;
  transform: translate(-50%, -50%);
  cursor: grab;
  z-index: 15;
}
.cluster-info {
  margin-bottom: 20px;
}
.cluster-info p {
  margin: 5px 0;
  font-size: 14px;
}
.edit-btn {
  width: 100%;
  margin-top: 10px;
}
.all-devices-list h3 {
  margin-bottom: 10px;
  border-bottom: 1px solid rgba(100, 200, 255, 0.2);
  padding-bottom: 5px;
}
.device-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-start;
}
.device-list li {
  padding: 8px 12px;
  border-radius: 20px;
  font-size: 13px;
  cursor: grab;
  transition: all 0.3s ease;
}
.device-list li:hover {
  transform: scale(1.05);
}
/* 新增或修改颜色类 */
.device-blue { background-color: #007bff; }
.device-green { background-color: #28a745; }
.device-orange { background-color: #fd7e14; }
.device-purple { background-color: #6f42c1; }
.device-red { background-color: #dc3545; }
.device-cyan { background-color: #17a2b8; }
.device-pink { background-color: #e83e8c; }
.device-gray { background-color: #6c757d; }
.device-marker.device-blue { background-color: rgba(0, 123, 255, 0.8); }
.device-marker.device-green { background-color: rgba(40, 167, 69, 0.8); }
.device-marker.device-orange { background-color: rgba(253, 126, 20, 0.8); }
.device-marker.device-purple { background-color: rgba(111, 66, 193, 0.8); }
.device-marker.device-red { background-color: rgba(220, 53, 69, 0.8); }
.device-marker.device-cyan { background-color: rgba(23, 162, 184, 0.8); }
.device-marker.device-pink { background-color: rgba(232, 62, 140, 0.8); }
.device-marker.device-gray { background-color: rgba(108, 117, 125, 0.8); }
/* 自定义弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}
.confirm-dialog {
  background-color: rgba(0, 10, 30, 0.9);
  border: 1px solid rgba(100, 200, 255, 0.5);
  border-radius: 8px;
  box-shadow: 0 0 20px rgba(0, 150, 255, 0.6);
  padding: 30px;
  color: white;
  text-align: center;
}
.confirm-dialog h3 {
  margin-top: 0;
  color: #00c6ff;
  text-shadow: 0 0 5px #00c6ff;
}
.confirm-dialog p {
  margin: 15px 0 25px;
  font-size: 16px;
}
.dialog-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
/* 新增：添加集群区域样式 */
.add-cluster-container {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  gap: 20px;
  overflow-y: auto;
}
.add-cluster-container h3 {
  text-align: center;
  color: #00c6ff;
  text-shadow: 0 0 5px #00c6ff;
}
.add-cluster-panels {
  display: flex;
  gap: 20px;
  flex-grow: 1;
}
.add-cluster-left {
  flex: 3;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.add-cluster-right {
  flex: 2;
  display: flex;
  flex-direction: column;
  padding: 0 10px;
}
.form-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.map-section {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}
.input-field {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid rgba(100, 200, 255, 0.5);
  background-color: rgba(0, 20, 50, 0.8);
  color: white;
  border-radius: 4px;
}
.add-cluster-map {
  flex-grow: 1;
  height: 300px;
  cursor: crosshair;
}
.selection-box {
  position: absolute;
  background-color: rgba(0, 150, 255, 0.3);
  border: 1px dashed #00c6ff;
  pointer-events: none;
}
.selection-info {
  margin-top: 10px;
  font-size: 14px;
  color: #00c6ff;
}
.device-list-add {
  list-style: none;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-start;
  overflow-y: auto;
}
.device-item-add {
  padding: 8px 12px;
  border-radius: 20px;
  font-size: 13px;
  cursor: grab;
  transition: all 0.3s ease;
  position: relative;
}
.device-item-add:hover {
  transform: scale(1.05);
}
.selected-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: #28a745;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}
.button-row {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}
</style>