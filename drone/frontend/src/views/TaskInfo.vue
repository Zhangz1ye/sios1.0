<template>
    <div class="container">
        <div class="head">
            <div class="left-zone">
            </div>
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
                <router-link to="/management"><button class="niceButton5"><span>资源监测</span></button></router-link>
                <div class="action-dropdown" ref="dropdownRef">
                    <button class="niceButton5 main-btn" @click.stop="toggleDropdown">
                        <span>分配/调度</span>
                    </button>

                    <div class="dropdown-menu" role="menu" v-show="showDropdown">
                        <button class="niceButton5 small" @click="handleClick('detail')">
                            <span>任务详细</span>
                        </button>
                        <button class="niceButton5 small" @click="handleClick('assign')">
                            <span>分配</span>
                        </button>
                        <button class="niceButton5 small" :disabled="isMigrating" @click="handleClick('migrate')">
                            <span>调度</span>
                        </button>
                    </div>
                </div>
            </div>
            <div class="center-zone">
            </div>
            <div class="right-zone">
                <router-link to="/collaborate"><button class="niceButton5"><span>场景应用</span></button></router-link>
                <router-link to="/object"><button class="niceButton5"><span>目标监测</span></button></router-link>
                <router-link to="/devicemanagement"><button class="niceButton5"><span>设备管理</span></button></router-link>
            </div>
        </div>
        <div class="main-content">
            <aside class="task-list-panel">
                <div class="panel-header">
                    <h2>任务列表 (正在执行)</h2>
                </div>

                <div class="task-item" v-for="task in runningTasks" :key="task.id" @click="handleTaskClick(task.id)"
                    :class="{ 'active': selectedTaskId === task.id }"
                    :style="{ borderLeftColor: task.color || '#4aaaea' }">
                    <div class="task-name">{{ task.name }}</div>
                    <div class="task-progress">
                        <div class="progress-bar" :style="{ width: task.progress + '%' }"></div>
                        <span class="progress-text">{{ task.progress }}%</span>
                    </div>
                </div>
            </aside>

            <main class="main-view">
                <div class="system-status">
                    <h2 v-if="!isAssigning && !isScheduling && !isMigrating">任务运行状态</h2>
                    <h2 v-if="isAssigning">任务分配</h2>
                    <h2 v-if="isScheduling || isMigrating">手动任务调度</h2>

                    <div v-if="!isAssigning && !isScheduling && !isMigrating" class="devices-visualization" ref="visualizationContainer">
                        <!-- 地图区域 -->
                        <div class="task-map-container">
                        <div ref="mainMap"  style="height: 400px;"></div> 
                        <div class="migration-line" v-if="isMigrating" :style="{
                            top: migrationLinePosition.top,
                            left: migrationLinePosition.left,
                            width: migrationLinePosition.width,
                            height: migrationLinePosition.height,
                            transform: migrationLinePosition.transform
                        }">
                            <div class="line-animation"></div>
                        </div>
                        </div> 
                    </div>
                    <div v-if="isAssigning" class="assign-form-container">
                        <div class="form-section">
                            <span class="label">任务类型</span>
                            <div class="button-group">
                                <button v-for="type in taskTypes" :key="type" class="niceButton5 small"
                                    :class="{ 'active-type': assignmentDetails.taskType === type }"
                                    @click="assignmentDetails.taskType = type">
                                    <span>{{ type }}</span>
                                </button>
                                <button class="niceButton5 small" @click="enableCustomTypeInput"
                                    :class="{ 'active-type': showCustomTypeInput }">
                                    <span>自定义类型</span>
                                </button>
                            </div>
                            <div v-if="showCustomTypeInput" class="custom-type-input-group">
                                <input type="text" v-model="customTaskType" placeholder="输入自定义任务类型"
                                    class="task-name-input">
                                <button class="niceButton5 small" :disabled="!customTaskType.trim()"
                                    @click="confirmCustomType"><span>确认</span></button>
                            </div>
                        </div>

                        <div class="form-section">
                            <span class="label">任务名称</span>
                            <input type="text" v-model="assignmentDetails.taskName" placeholder="输入任务名称"
                                class="task-name-input">
                        </div>

                        <div class="form-section">
                            <span class="label">设备选择 (只显示未使用的设备)</span>
                            <div class="devices-visualization-assign">
                                <!-- 地图区域 -->
                                <div class="task-map-container">
                                    <div ref="assignMap"  style="height: 400px;"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div v-if="isScheduling || isMigrating" class="assign-form-container">
                        <div class="form-section">
                            <span class="label">任务选择</span>
                            <div class="button-group">
                                <p style="color:#b0c4de;">请在左侧任务列表中点击需要调度的任务，它所绑定的设备将被自动高亮。</p>
                            </div>
                        </div>

                        <div class="form-section">
                            <span class="label">设备选择</span>
                            <div class="button-group">
                                <button class="niceButton5 small"
                                    :disabled="!selectedTaskId || isSelectingSource || isSelectingTarget"
                                    @click="isSelectingSource = true; isSelectingTarget = false">
                                    <span>选择源设备</span>
                                </button>
                                <button class="niceButton5 small"
                                    :disabled="!selectedSourceDevice || isSelectingTarget"
                                    @click="isSelectingTarget = true; isSelectingSource = false">
                                    <span>选择目标设备</span>
                                </button>
                            </div>
                        </div>

                        <div class="form-section">
                            <span class="label">调度原因</span>
                            <input type="text" v-model="migrationDetails.reason" placeholder="输入调度原因"
                                class="task-name-input">
                        </div>
                        
                        <div v-if="isScheduling" style="display:flex; gap:8px; margin-top:12px;">
                            <button class="niceButton5" :disabled="!canConfirmScheduling" @click="confirmScheduling">
                                <span>确认调度</span>
                            </button>
                            <button class="niceButton5" @click="cancelScheduling">
                                <span>取消</span>
                            </button>
                        </div>
                        
                        <div class="devices-visualization-assign" @click="handleSchedulingDeviceSelection"
                            ref="schedulingVisualizationContainer">
                            <!-- 地图区域 -->
                            <div class="task-map-container">
                                <div ref="schedulingMap"  style="height: 400px;"></div>
                            </div>
                        </div>
                        
                        <div v-if="isMigrating" class="migration-progress-section">
                            <div class="panel-header">
                                <h3>调度进度</h3>
                            </div>
                            <div class="progress-item">
                                <span class="progress-label">数据迁移进度:</span>
                                <div class="task-progress">
                                    <div class="progress-bar" :style="{ width: dataMigrationProgress + '%' }"></div>
                                    <span class="progress-text">{{ dataMigrationProgress }}%</span>
                                </div>
                            </div>
                            <div class="progress-item">
                                <span class="progress-label">任务迁移进度:</span>
                                <div class="task-progress">
                                    <div class="progress-bar" :style="{ width: taskMigrationProgress + '%' }"></div>
                                    <span class="progress-text">{{ taskMigrationProgress }}%</span>
                                </div>
                            </div>
                        </div>

                        <div v-if="isMigrating" class="statistics-section">
                            <div class="panel-header">
                                <h3>调度统计</h3>
                            </div>
                            <div class="stats-items">
                                <div class="stat-item">
                                    <span class="stat-label">总请求次数:</span>
                                    <span class="stat-value">{{ totalRequests }}</span>
                                </div>
                                <div class="stat-item">
                                    <span class="stat-label">完成率:</span>
                                    <span class="stat-value">{{ completionRate }}%</span>
                                </div>
                            </div>
                        </div>

                        <div class="migration-logs">
                            <div class="panel-header">
                                <h2>任务调度日志</h2>
                            </div>
                            <div class="logs-container">
                                <div class="log-item" v-for="(log, index) in migrationLogs" :key="index"
                                    :class="{ 'log-success': log.type === 'success', 'log-info': log.type === 'info', 'log-warning': log.type === 'warning' }">
                                    <span class="log-time">{{ log.time }}</span>
                                    <span class="log-message">{{ log.message }}</span>
                                </div>
                            </div>
                        </div>

                        <div style="display:flex; gap:8px; margin-top:12px;">
                            <button class="niceButton5 complete-btn" @click="completeMigration" v-if="migrationCompleted">
                                <span>完成迁移</span>
                            </button>
                        </div>
                    </div>

                    <div v-if="!isMigrating && !isAssigning && !isScheduling" class="gauges-container">
                        <div class="gauge-item" v-for="gauge in gauges" :key="gauge.id">
                            <div class="gauge-title">{{ gauge.title }}</div>
                            <div class="gauge-wrapper">
                                <div class="gauge"
                                    :style="{ background: `conic-gradient(${gauge.color} ${gauge.value}%, rgba(255, 255, 255, 0.1) ${gauge.value}%)` }">
                                    <div class="gauge-center">
                                        <div class="gauge-value">{{ gauge.value }}{{ gauge.unit }}</div>
                                    </div>
                                </div>
                            </div>
                            <div class="gauge-minmax">
                                <span>{{ gauge.min }}{{ gauge.unit }}</span>
                                <span>{{ gauge.max }}{{ gauge.unit }}</span>
                            </div>
                        </div>
                    </div>

                    <div v-if="isAssigning" class="migration-logs">
                        <div class="panel-header">
                            <h2>任务分配日志</h2>
                        </div>
                        <div class="logs-container">
                            <div class="log-item" v-for="(log, index) in assignmentLogs" :key="index"
                                :class="{ 'log-success': log.type === 'success', 'log-info': log.type === 'info', 'log-warning': log.type === 'warning' }">
                                <span class="log-time">{{ log.time }}</span>
                                <span class="log-message">{{ log.message }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <aside class="task-details-panel">
                <div v-if="!isMigrating && !isAssigning && !isScheduling">
                    <div class="panel-header">
                        <h2>任务详情</h2>
                    </div>

                    <div class="task-info" v-if="taskDetailsVisible">
                        <div class="current-task">
                            <h3>{{ currentTask.name }}</h3>
                            <div class="task-progress-large">
                                <div class="progress-bar" :style="{ width: currentTask.progress + '%' }"></div>
                                <span class="progress-text">{{ currentTask.progress }}%</span>
                            </div>
                        </div>

                        <div class="task-history">
                            <h3>任务运行过程输出结果:</h3>
                            <p class="history-note">可点击放大浏览全部历史记录</p>
                            <ul class="history-list">
                                <li v-for="(item, index) in currentTask.history" :key="index">
                                    {{ index + 1 }}. {{ item }}
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div v-if="isMigrating || isScheduling" class="migration-details">
                    <div class="panel-header">
                        <h2>任务调度详情</h2>
                        <button class="toggle-btn" @click="cancelMigration" v-if="!migrationCompleted && isMigrating">
                            取消
                        </button>
                    </div>

                    <div class="migration-info">
                        <div class="migration-item">
                            <span class="label">调度的任务:</span>
                            <span class="value">{{ selectedTaskToMigrate.name || '未选择' }}</span>
                        </div>
                        <div class="migration-item">
                            <span class="label">源设备:</span>
                            <span class="value">{{ selectedSourceDevice ? selectedSourceDevice.name : '未选择' }}</span>
                        </div>
                        <div class="migration-item">
                            <span class="label">目标设备:</span>
                            <span class="value">{{ selectedTargetDevice ? selectedTargetDevice.name : '未选择' }}</span>
                        </div>
                        <div class="migration-item">
                            <span class="label">调度原因:</span>
                            <span class="value">{{ migrationDetails.reason || '无' }}</span>
                        </div>

                        <div v-if="selectedSourceDevice && selectedTargetDevice" class="migration-section">
                            <h3>执行时间预测对比:</h3>
                            <div class="content-item">
                                <span class="section-title">调度前预测完成时间:</span>
                                <span class="value">{{ predictedTimeBefore }}h</span>
                            </div>
                            <div class="content-item">
                                <span class="section-title">调度后预测完成时间:</span>
                                <span class="value">{{ predictedTimeAfter }}h</span>
                            </div>
                            <div class="content-item">
                                <span class="section-title">预计提升:</span>
                                <span class="value" :style="{ color: speedupColor }">{{ timeSpeedupPercentage
                                    }}%</span>
                            </div>
                        </div>

                    </div>
                </div>

                <div v-if="isAssigning" class="migration-details">
                    <div class="panel-header">
                        <h2>任务分配详情</h2>
                        <button class="toggle-btn" @click="cancelAssignment">取消</button>
                    </div>

                    <div class="migration-info">
                        <div class="migration-item">
                            <span class="label">任务类型:</span>
                            <span class="value">{{ assignmentDetails.taskType || '未选择' }}</span>
                        </div>
                        <div class="migration-item">
                            <span class="label">任务名称:</span>
                            <span class="value">{{ assignmentDetails.taskName || '未输入' }}</span>
                        </div>
                        <div class="migration-item">
                            <span class="label">已选设备:</span>
                            <span class="value">
                                <span v-if="assignmentDetails.selectedDevices.length === 0">未选择</span>
                                <ul v-else style="list-style: none; padding: 0;">
                                    <li v-for="deviceId in assignmentDetails.selectedDevices" :key="deviceId">
                                        {{ deviceNameById(deviceId) }}
                                    </li>
                                </ul>
                            </span>
                        </div>

                        <div class="migration-section">
                            <h3>分配说明:</h3>
                            <p>请确认所选设备并点击确认完成分配操作。</p>
                        </div>

                        <div class="migration-progress">
                            <div class="progress-item">
                                <span class="progress-label">分配状态:</span>
                                <div class="task-progress">
                                    <div class="progress-bar" :style="{ width: assignmentProgress + '%' }"></div>
                                    <span class="progress-text">{{ assignmentProgress }}%</span>
                                </div>
                            </div>
                        </div>

                        <div style="display:flex; gap:8px; margin-top:12px;">
                            <button class="niceButton5" :disabled="!canConfirmAssignment" @click="confirmAssignment">确认分配</button>
                            <button class="niceButton5" @click="cancelAssignment">取消</button>
                        </div>
                    </div>
                </div>
            </aside>
        </div>
    </div>
</template>

<script>
import L from 'leaflet'
export default {
    data() {
        return {
            // 时间相关
            currentTime: '',
            systemTime: '02:45:36',

            // 任务列表相关
            taskListVisible: true,
            runningTasks: [
                // 示例任务，新增 deviceIds 和 color 属性
                { id: 1, name: '分布式数据处理任务', progress: 68, deviceIds: [1, 3], color: '#FF5733', requiredPower: 150 }, // 橙红色
                { id: 2, name: '集群协同计算任务', progress: 45, deviceIds: [2], color: '#33FF57', requiredPower: 120 }, // 亮绿色
                { id: 3, name: '环境监测数据分析', progress: 73, deviceIds: [4, 5], color: '#3357FF', requiredPower: 100 }  // 蓝色
            ],

            // 预设任务颜色
            taskColors: [
                '#FF5733', // 橙红色
                '#33FF57', // 亮绿色
                '#3357FF', // 蓝色
                '#FFBD33', // 金黄色
                '#8D33FF', // 紫色
                '#33FFBD', // 青色
                '#FF338D', // 粉色
                '#57FF33', // 浅绿色
                '#338DFF'  // 天蓝色
            ],
            nextColorIndex: 0, // 下一个任务要使用的颜色索引

            // 当前选中的任务详情
            currentTask: {
                name: '分布式数据处理任务',
                progress: 68,
                history: [
                    '各个设备完成数据接收',
                    '设备环境初始化完成',
                    '第一轮计算精度达到89.7%',
                    '数据同步完成，准备第二轮计算',
                    '节点负载均衡调整完成'
                ]
            },
            selectedTaskId: null,
            // 任务详情面板显示控制
            taskDetailsVisible: true,

            // 设备相关数据
            devices: [
                {
                    id: 1,
                    name: 'NODE 01',
                    load: 63,
                    battery: 15, // 电量较低，作为迁移源设备
                    memoryUsage: 65,
                    computingPower: 128,
                    bandwidth: 156,
                    position: { lat: 22.350745, lng: 113.579847 },
                    assignedTaskColor: null // 新增属性，用于存储当前执行任务的颜色
                },
                {
                    id: 2,
                    name: 'NODE 02',
                    load: 81,
                    battery: 76,
                    memoryUsage: 78,
                    computingPower: 142,
                    bandwidth: 132,
                    position: { lat: 22.352500, lng: 113.578000 },
                    assignedTaskColor: null
                },
                {
                    id: 3,
                    name: 'NODE 03',
                    load: 69,
                    battery: 92,
                    memoryUsage: 61,
                    computingPower: 118,
                    bandwidth: 145,
                    position: { lat: 22.348000, lng: 113.575000 },
                    assignedTaskColor: null
                },
                {
                    id: 4,
                    name: 'NODE 04',
                    load: 59,
                    battery: 81,
                    memoryUsage: 58,
                    computingPower: 105,
                    bandwidth: 128,
                    position: { lat: 22.349000, lng: 113.582000 },
                    assignedTaskColor: null
                },
                {
                    id: 5,
                    name: '边缘节点A',
                    load: 77,
                    battery: 65,
                    memoryUsage: 72,
                    computingPower: 98,
                    bandwidth: 110,
                    position: { lat: 22.353000, lng: 113.580500 },
                    assignedTaskColor: null
                },
                {
                    id: 6,
                    name: '边缘节点B',
                    load: 20,
                    battery: 79,
                    memoryUsage: 55,
                    computingPower: 86,
                    bandwidth: 95,
                    position: { lat: 22.346000, lng: 113.579000 },
                    assignedTaskColor: null
                },
                {
                    id: 7,
                    name: '边缘节点C',
                    load: 21,
                    battery: 79,
                    memoryUsage: 55,
                    computingPower: 86,
                    bandwidth: 95,
                    position: { lat: 22.351500, lng: 113.577000 },
                    assignedTaskColor: null
                },
                {
                    id: 8,
                    name: '边缘节点D',
                    load: 12,
                    battery: 79,
                    memoryUsage: 55,
                    computingPower: 86,
                    bandwidth: 95,
                    position: { lat: 22.347500, lng: 113.576500 },
                    assignedTaskColor: null
                }
            ],

            // 选中的设备ID（用于查看设备详情）
            selectedDeviceId: null,

            // 仪表盘数据
            gauges: [
                {
                    id: 1,
                    title: '系统负载',
                    value: 68,
                    unit: '%',
                    min: 0,
                    max: 100,
                    color: 'rgba(74, 170, 234, 0.8)'
                },
                {
                    id: 2,
                    title: '数据传输速率',
                    value: 75,
                    unit: 'Mbps',
                    min: 0,
                    max: 100,
                    color: 'rgba(33, 150, 243, 0.8)'
                },
                {
                    id: 3,
                    title: '集群同步率',
                    value: 92,
                    unit: '%',
                    min: 0,
                    max: 100,
                    color: 'rgba(76, 175, 80, 0.8)'
                },
                {
                    id: 4,
                    title: '任务完成率',
                    value: 65,
                    unit: '%',
                    min: 0,
                    max: 100,
                    color: 'rgba(255, 193, 7, 0.8)'
                }
            ],

            // 任务迁移相关状态
            isMigrating: false,
            migrationCompleted: false,
            dataMigrationProgress: 0,
            taskMigrationProgress: 0,
            migrationLogs: [],
            migrationDetails: {
                reason: ''
            },
            migrationLinePosition: {
                top: '0',
                left: '0',
                width: '0',
                height: '2px',
                transform: 'rotate(0deg)'
            },

            // 任务调度相关状态（手动）
            isScheduling: false, // 新增：是否处于手动调度模式
            selectedTaskToMigrate: {},
            selectedSourceDevice: null,
            selectedTargetDevice: null,
            isSelectingSource: false,
            isSelectingTarget: false,

            // 下拉菜单控制
            showDropdown: false,

            // 任务分配相关状态
            isAssigning: false,
            assignmentDetails: {
                taskType: null,
                taskName: '',
                selectedDevices: [] // 用于存储选中的设备ID
            },
            assignmentLogs: [],
            assignmentProgress: 0,
            taskTypes: ['图像识别', '数据分析', '协同跟踪', '环境监测'],
            showCustomTypeInput: false, // 新增：控制自定义输入框的显示
            customTaskType: '', // 新增：存储自定义类型名称
            
            // 新增调度统计数据
            totalRequests: 0,
            completedRequests: 0,

            mapInstance: null, // 新增：用于存储当前的地图实例
            satelliteLayer: null,
            streetLayer: null,
        };
    },

    mounted() {
        document.addEventListener('click', this.handleOutsideClick);
        this.satelliteLayer = L.tileLayer('https://webst01.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}', {
            maxZoom: 50,
            attribution: ''
        });

        this.streetLayer = L.tileLayer('https://wprd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
            maxZoom: 50
        });
        this.initMap('mainMap');

        this.updateCurrentTime();
        setInterval(() => this.updateCurrentTime(), 1000);
        setInterval(() => {
            if (!this.isMigrating) {
                this.simulateDataUpdates();
            }
        }, 5000);
        // 初始化地图时使用GCJ-02坐标系
        // this.map = L.map('task-map', {
        // crs: L.CRS.EPSG3857, 
        // center: [22.350745, 113.579847],
        // zoom: 15
        // });
        // this.satelliteLayer.addTo(this.map);

        // 首次加载时初始化默认地图
        this.initializeDeviceColors(); // 在组件挂载后初始化设备颜色
    },

    beforeUnmount() {

        // 在组件卸载前销毁地图实例
        if (this.mapInstance) {
            this.mapInstance.remove();
        }

        document.removeEventListener('click', this.handleOutsideClick);
    },


    watch: {
        // 监听 isAssigning 状态，当它变为 true 时，初始化分配界面的地图
        isAssigning(newValue , oldValue) {
            if (newValue) {
                this.$nextTick(() => {
                    this.initMap('assignMap');
                });
            }else if (oldValue && !newValue && !this.isScheduling) {
                // 当从分配界面返回，且不在调度界面时，重新初始化主地图
                this.$nextTick(() => {
                    this.initMap('mainMap');
                });
            }

        },
        // 监听 isScheduling 状态，当它变为 true 时，初始化调度界面的地图
        isScheduling(newValue, oldValue) {
            if (newValue) {
                this.$nextTick(() => {
                    this.initMap('schedulingMap');
                });
            }else if (oldValue && !newValue && !this.isAssigning && !this.isMigrating) {
                // 当从调度界面返回，且不在分配界面时，重新初始化主地图
                this.$nextTick(() => {
                    this.initMap('mainMap');
                });
            }
        },
        // 监听 isMigrating 状态，当它变为 true 时，计算迁移线条位置
        isMigrating(newValue) {
            if (newValue) {
                this.calculateMigrationLinePosition();
            }
        },

    },

    computed: {
        canConfirmAssignment() {
            return !!(this.assignmentDetails.taskType && this.assignmentDetails.taskName && this.assignmentDetails.selectedDevices.length > 0);
        },
        canStartScheduling() {
            return this.selectedTaskId && this.selectedSourceDevice && this.selectedTargetDevice;
        },
        canConfirmScheduling() {
            return this.selectedTaskId && this.selectedSourceDevice && this.selectedTargetDevice;
        },
        usedDeviceIds() {
            // 返回所有正在执行任务的设备ID列表
            const ids = new Set();
            this.runningTasks.forEach(task => {
                if (task.deviceIds) {
                    task.deviceIds.forEach(id => ids.add(id));
                }
            });
            // 排除当前正在分配的设备，避免自身冲突
            if (this.isAssigning) {
                this.assignmentDetails.selectedDevices.forEach(id => ids.delete(id));
            }
            return Array.from(ids);
        },
        availableDevicesForAssignment() {
            // 过滤出未被使用的设备
            return this.devices.filter(device => !this.usedDeviceIds.includes(device.id));
        },
        predictedTimeBefore() {
            if (!this.selectedTaskToMigrate || !this.selectedSourceDevice) return 0;
            const remainingProgress = 100 - this.selectedTaskToMigrate.progress;
            // 模拟计算时间: 剩余进度 / (设备算力 * (1 - 负载))
            return Math.round(remainingProgress / (this.selectedSourceDevice.computingPower * (1 - this.selectedSourceDevice.load / 100)) * 10);
        },
        predictedTimeAfter() {
            if (!this.selectedTaskToMigrate || !this.selectedTargetDevice) return 0;
            const remainingProgress = 100 - this.selectedTaskToMigrate.progress;
            // 模拟计算时间: 迁移成本 + 剩余进度 / (设备算力 * (1 - 负载))
            const migrationCost = 5; // 模拟迁移固定成本
            return Math.round(migrationCost + remainingProgress / (this.selectedTargetDevice.computingPower * (1 - this.selectedTargetDevice.load / 100)) * 10);
        },
        timeSpeedupPercentage() {
            if (this.predictedTimeBefore === 0 || this.predictedTimeAfter === 0) return 0;
            const speedup = (this.predictedTimeBefore - this.predictedTimeAfter) / this.predictedTimeBefore;
            return Math.round(speedup * 100);
        },
        speedupColor() {
            return this.timeSpeedupPercentage > 0 ? '#4CAF50' : '#F44336';
        },
        completionRate() {
            if (this.totalRequests === 0) return 0;
            return ((this.completedRequests / this.totalRequests) * 100).toFixed(0);
        }
    },

    methods: {
        initMap(mapRefName) {
            if (this.mapInstance) {
                this.mapInstance.remove();
                this.mapInstance = null;
            }
            this.$nextTick(() => {
                const mapElement = this.$refs[mapRefName];
                if (mapElement) {
                    this.mapInstance = L.map(mapElement, {
                        crs: L.CRS.EPSG3857,
                        center: [22.350745, 113.579847],
                        zoom: 15
                    });
                    this.satelliteLayer.addTo(this.mapInstance);
                    this.addDeviceMarkersToMap(this.mapInstance); // 新增：添加设备标记到地图
                    setTimeout(() => {
                        this.mapInstance.invalidateSize();
                    }, 100); // 增加延迟，确保DOM渲染完成
                } else {
                    console.error(`无法找到 ref 为 ${mapRefName} 的 DOM 元素`);
                }
            });
        },


        addDeviceMarkersToMap(mapInstance) {
        // 清除所有现有标记，防止重复
        mapInstance.eachLayer(layer => {
            if (layer instanceof L.Marker) {
            mapInstance.removeLayer(layer);
            }
        });

        const selectedDevicesForAssign = this.isAssigning ? this.assignmentDetails.selectedDevices : [];
        const devicesToDisplay = this.isAssigning ? this.availableDevicesForAssignment : this.devices;

        devicesToDisplay.forEach(device => {
            const isSelectedForAssign = selectedDevicesForAssign.includes(device.id);
            const isSelectedForScheduling = (this.isSelectingSource && this.taskRunningOnDevice(device.id)) ||
                                            (this.isSelectingTarget && !this.taskRunningOnDevice(device.id));
            const isSourceDevice = this.selectedSourceDevice && this.selectedSourceDevice.id === device.id;
            const isTargetDevice = this.selectedTargetDevice && this.selectedTargetDevice.id === device.id;

            // 基础样式
            const baseStyle = `
            position: relative;
            width: 40px;
            height: 20px;
            border: 1px solid rgba(74, 170, 234, 0.5);
            border-radius: 8px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            color: #fff;
            font-size: 0.7rem;
            cursor: pointer;
            transition: all 0.3s ease;
            z-index: 10;
            overflow: visible;
            background: ${device.assignedTaskColor || '#4aaaea'};
            box-shadow: ${device.assignedTaskColor ? `0 0 15px ${device.assignedTaskColor}, inset 0 0 8px ${device.assignedTaskColor}50` : '0 0 15px rgba(74, 170, 234, 0.1)'};
            `;

            // 车轮样式
            const wheelStyle = `
            content: '';
            position: absolute;
            width: 7.5px;
            height: 7.5px;
            background: #5c6c8c;
            border-radius: 50%;
            bottom: -8px;
            border: 2px solid rgba(74, 170, 234, 0.7);
            box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.5);
            `;
            const wheelOffset = 5;
            // 进度条容器样式
            const progressContainerStyle = `
            position: absolute;
            top: -8px;
            left: 0;
            width: 100%;
            height: 4px;
            background-color: rgba(0, 0, 0, 0.3);
            border-radius: 2px;
            overflow: hidden;
            z-index: 11;
            `;
            const progressBarColor = device.load > 70
                ? 'linear-gradient(90deg, #ff4d4d, #cc0000)'  // 红色渐变
                : 'linear-gradient(90deg, #4aaaea, #2196f3)'; // 蓝色渐变
            // 进度条样式
            const progressBarStyle = `
            height: 100%;
            width: ${device.load}%;
            background: ${progressBarColor};
            transition: width 0.5s;
            `;

            // 设备名称样式
            const deviceNameStyle = `
            font-size: 0.6rem;
            color: #ffffff;
            text-align: center;
            white-space: nowrap;
            `;

            // 设备详情样式
            const deviceDetailsStyle = `
            position: absolute;
            top: 100%;
            left: 50%;
            background-color: rgba(15, 23, 42, 0.9);
            border: 1px solid rgba(74, 170, 234, 0.5);
            border-radius: 4px;
            padding: 0.5rem;
            margin-top: 10px;
            width: 85px;
            font-size: 0.6rem;
            text-align: left;
            z-index: 10;
            box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
            color: #4aaaea;
            ${this.selectedDeviceId === device.id ? '' : 'display: none;'}
            `;

            const iconHtml = `
            <div class="device-node" data-device-id="${device.id}" style="${baseStyle}">
                <div class="load-progress-container" style="${progressContainerStyle}">
                <div class="load-progress-bar" style="${progressBarStyle}"></div>
                 
                </div>
               <div class="device-name" style="${deviceNameStyle}">${device.name}</div>
                <div class="device-details" style="${deviceDetailsStyle}">
                <div>电量: ${device.battery}%</div>
                <div>内存: ${device.memoryUsage}%</div>
                <div>算力: ${device.computingPower} GFLOPS</div>
                <div>带宽: ${device.bandwidth} Mbps</div>
                </div>
                <div style="${wheelStyle}; left: ${wheelOffset}px;"></div>
                <div style="${wheelStyle}; right: ${wheelOffset}px;"></div>
            </div>
            `;

            const customIcon = L.divIcon({
            className: 'custom-icon-container',
            html: iconHtml,
            iconSize: [80, 80],
            iconAnchor: [40, 40]
            });

            const marker = L.marker([device.position.lat, device.position.lng], {
            icon: customIcon
            }).addTo(mapInstance);

            // 添加点击事件监听器
            marker.on('click', () => {
            if (this.isAssigning) {
                this.selectAssignDevice(device.id);
            } else if (this.isScheduling) {
                // 模拟事件对象，方便调用handleSchedulingDeviceSelection
                const mockEvent = {
                target: { closest: () => ({ getAttribute: () => device.id, dataset: { key: device.id } }) }
                };
                this.handleSchedulingDeviceSelection(mockEvent);
            } else {
                this.selectDevice(device.id);
            }
            });
        });
        },

        updateCurrentTime() {
            const now = new Date();
            this.currentTime = now.toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });

            this.systemTime = now.toLocaleTimeString('zh-CN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        },

        initializeDeviceColors() {
            this.devices.forEach(device => {
                device.assignedTaskColor = null;
                for (const task of this.runningTasks) {
                    if (task.deviceIds && task.deviceIds.includes(device.id)) {
                        device.assignedTaskColor = task.color;
                        break;
                    }
                }
            });
        },

        getTaskColor() {
            const usedColors = new Set(this.runningTasks.map(task => task.color));
            for (const color of this.taskColors) {
                if (!usedColors.has(color)) {
                    return color;
                }
            }
            console.warn('所有预设任务颜色都已在使用，将重复使用颜色。');
            const color = this.taskColors[this.nextColorIndex % this.taskColors.length];
            this.nextColorIndex++;
            return color;
        },

        selectDevice(deviceId) {
            // 直接更新选中的设备ID，不再触发地图重新初始化
            this.selectedDeviceId = this.selectedDeviceId === deviceId ? null : deviceId;

            // 手动更新地图上的标记样式，以显示或隐藏详情
            this.addDeviceMarkersToMap(this.mapInstance);
        },

        selectAssignDevice(deviceId) {
            if (!this.availableDevicesForAssignment.some(d => d.id === deviceId)) {
                this.addAssignmentLog('warning', `设备 ${this.deviceNameById(deviceId)} 正在被使用，无法选择`);
                return;
            }

            const index = this.assignmentDetails.selectedDevices.indexOf(deviceId);
            if (index === -1) {
                this.assignmentDetails.selectedDevices.push(deviceId);
                this.addAssignmentLog('info', `设备 ${this.deviceNameById(deviceId)} (${deviceId}) 已被选中`);
            } else {
                this.assignmentDetails.selectedDevices.splice(index, 1);
                this.addAssignmentLog('info', `设备 ${this.deviceNameById(deviceId)} (${deviceId}) 已取消选择`);
            }
        },

        handleSchedulingDeviceSelection(event) {
            const deviceNode = event.target.closest('.device-node');
            if (!deviceNode) return;

            const deviceId = parseInt(deviceNode.getAttribute('data-device-id') || deviceNode.dataset.key);
            if (isNaN(deviceId)) {
                console.error("无法获取设备ID", deviceNode);
                return;
            }

            const device = this.devices.find(d => d.id === deviceId);
            if (!device) return;

            if (this.isSelectingSource) {
                if (this.taskRunningOnDevice(deviceId)) {
                    this.selectedSourceDevice = device;
                    this.isSelectingSource = false;
                    this.addMigrationLog('info', `已选择源设备: ${device.name}`);
                } else {
                    this.addMigrationLog('warning', `请选择一个正在执行任务的设备作为源设备。`);
                }
            } else if (this.isSelectingTarget) {
                if (!this.taskRunningOnDevice(deviceId)) {
                    this.selectedTargetDevice = device;
                    this.isSelectingTarget = false;
                    this.addMigrationLog('info', `已选择目标设备: ${device.name}`);
                } else {
                    this.addMigrationLog('warning', `请选择一个未被分配任务的设备作为目标设备。`);
                }
            }
        },
        taskRunningOnDevice(deviceId) {
            const task = this.runningTasks.find(t => t.id === this.selectedTaskId);
            return task && task.deviceIds.includes(deviceId);
        },

        simulateDataUpdates() {
            this.devices.forEach(device => {
                const isDeviceBusy = this.runningTasks.some(task => task.deviceIds && task.deviceIds.includes(device.id));
                if (!isDeviceBusy) {
                    const change = Math.floor(Math.random() * 11) - 5;
                    let newLoad = device.load + change;
                    newLoad = Math.max(30, Math.min(95, newLoad));
                    device.load = newLoad;
                }

                if (Math.random() > 0.7) {
                    device.battery = Math.max(20, device.battery - 1);
                }
            });

            this.runningTasks.forEach(task => {
                if (task.progress < 100 && Math.random() > 0.3) {
                    task.progress = Math.min(100, task.progress + Math.floor(Math.random() * 3) + 1);
                }
            });

            if (this.currentTask.progress < 100 && Math.random() > 0.3) {
                this.currentTask.progress = Math.min(100, this.currentTask.progress + Math.floor(Math.random() * 3) + 1);
            }

            this.gauges.forEach(gauge => {
                if (gauge.id === 1) {
                    const avgLoad = this.devices.reduce((sum, device) => sum + device.load, 0) / this.devices.length;
                    gauge.value = Math.round(avgLoad);
                } else {
                    const change = Math.floor(Math.random() * 7) - 3;
                    let newValue = gauge.value + change;
                    newValue = Math.max(gauge.min, Math.min(gauge.max, newValue));
                    gauge.value = newValue;
                }
            });
        },

        confirmScheduling() {
            if (!this.canConfirmScheduling) return;
            this.isScheduling = false;
            this.isMigrating = true;
            this.totalRequests = 0;
            this.completedRequests = 0;
            this.addMigrationLog('info', '确认调度，开始任务迁移流程...');
            this.startTaskMigration();
        },
                
        startTaskMigration() {
            this.migrationCompleted = false;
            this.dataMigrationProgress = 0;
            this.taskMigrationProgress = 0;
            this.migrationLogs = [];

            // 随机生成总请求次数，并在200-300之间
            const totalRequestsCount = Math.floor(Math.random() * (300 - 200 + 1)) + 200;
            this.totalRequests = totalRequestsCount;
            this.completedRequests = 0;

            const migrationLogTemplates = [
                '正在请求迁移图片',
                '正在迁移目标',
                '正在迁移服务',
                '正在迁移数据',
                '正在同步配置',
                '正在打包文件'
            ];

            // 随机生成预测时间（小时）
            const timeBeforeMigration = (Math.random() * 0.5 + 0.1).toFixed(2); // 0.1h-0.6h
            const timeAfterMigration = (Math.random() * 0.2 + 0.05).toFixed(2); // 0.05h-0.25h

            // 更新预测时间显示，并添加日志
            this.addMigrationLog('info', `准备将任务从设备 ${this.selectedSourceDevice.name} 迁移到设备 ${this.selectedTargetDevice.name}`);
            this.addMigrationLog('info', `调度前预测完成时间: ${timeBeforeMigration}h`);
            this.addMigrationLog('info', `调度后预测完成时间: ${timeAfterMigration}h`);
            this.addMigrationLog('info', '开始任务迁移流程');

            let currentRequestIndex = 0;
            const logInterval = 50; // 模拟日志生成的时间间隔，单位毫秒

            const logNextStep = () => {
                if (currentRequestIndex < totalRequestsCount) {
                    const randomTemplate = migrationLogTemplates[Math.floor(Math.random() * migrationLogTemplates.length)];
                    const message = `${randomTemplate}${currentRequestIndex + 1}`;
                    this.addMigrationLog('info', message);
                    this.completedRequests++;

                    // 更新进度条
                    const progress = (this.completedRequests / this.totalRequests) * 100;
                    this.dataMigrationProgress = progress;
                    this.taskMigrationProgress = progress;

                    currentRequestIndex++;
                    setTimeout(logNextStep, logInterval);
                } else {
                    // 所有请求完成后，添加成功日志
                    this.addMigrationLog('success', '所有请求完成，任务迁移成功！');
                    this.migrationCompleted = true;
                    this.updateDeviceTaskAssignment(this.selectedSourceDevice.id, this.selectedTargetDevice.id, this.selectedTaskId);
                }
            };

            logNextStep();
        },

        updateDeviceTaskAssignment(sourceDeviceId, targetDeviceId) {
            const taskToMigrate = this.runningTasks.find(task => task.id === this.selectedTaskId);
            if (taskToMigrate) {
                taskToMigrate.deviceIds = taskToMigrate.deviceIds.filter(id => id !== sourceDeviceId);
                if (!taskToMigrate.deviceIds.includes(targetDeviceId)) {
                    taskToMigrate.deviceIds.push(targetDeviceId);
                }
                this.initializeDeviceColors();
            }
        },

        calculateMigrationLinePosition() {
            if (!this.mapInstance || !this.selectedSourceDevice || !this.selectedTargetDevice) return;
            const sourceLatLng = [this.selectedSourceDevice.position.lat, this.selectedSourceDevice.position.lng];
            const targetLatLng = [this.selectedTargetDevice.position.lat, this.selectedTargetDevice.position.lng];
            
            const sourcePoint = this.mapInstance.latLngToContainerPoint(sourceLatLng);
            const targetPoint = this.mapInstance.latLngToContainerPoint(targetLatLng);
            
            const dx = targetPoint.x - sourcePoint.x;
            const dy = targetPoint.y - sourcePoint.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx) * 180 / Math.PI;
            
            this.migrationLinePosition = {
                top: `${sourcePoint.y}px`,
                left: `${sourcePoint.x}px`,
                width: `${distance}px`,
                height: '2px',
                transform: `rotate(${angle}deg)`
            };
        },

        addMigrationLog(type, message) {
            const now = new Date();
            const timeStr = now.toLocaleTimeString('zh-CN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            this.migrationLogs.push({
                time: timeStr,
                message: message,
                type: type
            });
            this.$nextTick(() => {
                const logsContainer = document.querySelector('.migration-logs .logs-container');
                if (logsContainer) {
                    logsContainer.scrollTop = logsContainer.scrollHeight;
                }
            });
        },

        addAssignmentLog(type, message) {
            const now = new Date();
            const timeStr = now.toLocaleTimeString('zh-CN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            this.assignmentLogs.push({
                time: timeStr,
                message: message,
                type: type
            });
            this.$nextTick(() => {
                const logsContainer = document.querySelector('.assign-form-container .logs-container');
                if (logsContainer) {
                    logsContainer.scrollTop = logsContainer.scrollHeight;
                }
            });
        },

        cancelMigration() {
            this.isMigrating = false;
            this.migrationCompleted = false;
            this.resetSchedulingState();
        },

        completeMigration() {
            this.isMigrating = false;
            this.addMigrationLog('success', '任务迁移流程已确认完成');
            const sourceDevice = this.selectedSourceDevice;
            const targetDevice = this.selectedTargetDevice;
            if (sourceDevice) {
                sourceDevice.load = Math.max(30, sourceDevice.load - 20);
            }
            if (targetDevice) {
                targetDevice.load = Math.min(95, targetDevice.load + 20);
            }
            this.resetSchedulingState();
            // 新增：当从迁移状态返回时，重新初始化主地图
            this.$nextTick(() => {
                this.initMap('mainMap');
            });
        },

        toggleDropdown() {
            this.showDropdown = !this.showDropdown;
        },
        closeDropdown() {
            this.showDropdown = false;
        },

        handleOutsideClick(e) {
            const dropdown = this.$el.querySelector('.action-dropdown');
            if (dropdown && !dropdown.contains(e.target)) {
                this.closeDropdown();
            }
        },

        handleClick(action) {
            this.closeDropdown();
            this.resetAllStates();
            if (action === 'migrate') {
                this.startScheduling();
            } else if (action === 'assign') {
                this.startAssignment();
            } else if (action === 'detail') {
                this.initializeDeviceColors();
            }
        },

        startAssignment() {
            this.isAssigning = true;
            this.assignmentDetails = {
                taskType: null,
                taskName: '',
                selectedDevices: []
            };
            this.assignmentLogs = [];
            this.assignmentProgress = 0;
            this.addAssignmentLog('info', '进入任务分配状态：请选择任务类型、输入任务名称并选择设备');
        },

        confirmAssignment() {
            if (!this.assignmentDetails.taskName) {
                this.addAssignmentLog('warning', '请输入任务名称');
                return;
            }
            if (this.assignmentDetails.selectedDevices.length === 0) {
                this.addAssignmentLog('warning', '请至少选择一个设备');
                return;
            }

            const deviceNames = this.assignmentDetails.selectedDevices.map(id => this.deviceNameById(id)).join(', ');
            this.addAssignmentLog('info', `开始将任务 "${this.assignmentDetails.taskName}" 分配给设备: ${deviceNames}...`);
            this.assignmentProgress = 0;
            const startTime = performance.now(); // 记录开始时间

            const animateProgress = (timestamp) => {
                const elapsedTime = timestamp - startTime;
                let progress = (elapsedTime / 400) * 100; // 500毫秒内完成，所以用400ms来作为基准
                progress = Math.min(100, progress); // 确保进度不超过100%
                this.assignmentProgress = Math.floor(progress);

                if (progress < 100) {
                    requestAnimationFrame(animateProgress);
                } else {
                    this.assignmentProgress = 100;
                    const endTime = performance.now();
                    const timeTaken = (endTime - startTime).toFixed(2); // 计算并保留两位小数
                    
                    // 添加新任务到任务列表
                    const newTaskColor = this.getTaskColor();
                    const newTaskId = this.runningTasks.length > 0 ? Math.max(...this.runningTasks.map(t => t.id)) + 1 : 1;
                    const newTask = {
                        id: newTaskId,
                        name: this.assignmentDetails.taskName,
                        progress: 0,
                        deviceIds: [...this.assignmentDetails.selectedDevices],
                        color: newTaskColor,
                        requiredPower: Math.floor(Math.random() * 50) + 80,
                        history: [
                            '任务已创建',
                            `分配任务所需时间: ${timeTaken}ms`,
                        ]
                    };
                    this.runningTasks.push(newTask);
                    
                    // 切换到新分配的任务详情界面
                    this.selectedTaskId = newTaskId;
                    this.handleTaskClick(newTaskId);
                    
                    this.assignmentDetails.selectedDevices.forEach(id => {
                        const device = this.devices.find(d => d.id === id);
                        if (device) {
                            device.load = Math.min(95, device.load + 10);
                            device.assignedTaskColor = newTaskColor;
                        }
                    });

                    setTimeout(() => {
                        this.isAssigning = false;
                        this.assignmentProgress = 0;
                        this.assignmentDetails = { taskType: null, taskName: '', selectedDevices: [] };
                    }, 800);
                }
            };

            requestAnimationFrame(animateProgress);
        },

        cancelAssignment() {
            this.addAssignmentLog('warning', '任务分配已取消');
            setTimeout(() => {
                this.isAssigning = false;
                this.assignmentDetails = { taskType: null, taskName: '', selectedDevices: [] };
            }, 200);
        },

        startScheduling() {
            this.isScheduling = true;
            this.isMigrating = false; // 确保迁移状态为false
            this.migrationLogs = [];
            this.resetSchedulingState();
            this.addMigrationLog('info', '进入任务调度状态：请在左侧任务列表选择任务，然后选择源设备和目标设备。');
        },

        cancelScheduling() {
            this.isScheduling = false;
            this.resetSchedulingState();
            // 新增：取消调度时回到主地图
            this.$nextTick(() => {
                this.initMap('mainMap');
            });
        },

        resetSchedulingState() {
            this.selectedTaskId = null;
            this.selectedTaskToMigrate = {};
            this.selectedSourceDevice = null;
            this.selectedTargetDevice = null;
            this.isSelectingSource = false;
            this.isSelectingTarget = false;
            this.migrationDetails.reason = '';
            this.initializeDeviceColors(); // 确保设备颜色回到正常状态
        },

        resetAllStates() {
            this.isMigrating = false;
            this.isAssigning = false;
            this.isScheduling = false;
            this.migrationCompleted = false;
            this.selectedTaskId = null;
            this.selectedSourceDevice = null;
            this.selectedTargetDevice = null;
            this.initializeDeviceColors();
        },

        deviceNameById(id) {
            const d = this.devices.find(x => x.id === id);
            return d ? d.name : '';
        },

        handleTaskClick(taskId) {
            const task = this.runningTasks.find(t => t.id === taskId);
            if (!task) return;

            this.selectedTaskId = taskId;
            this.currentTask.name = task.name;
            this.currentTask.progress = task.progress;
            this.currentTask.history = task.history ? [...task.history] : [
                `任务 "${task.name}" 已选中`,
                '暂无更多历史记录'
            ];

            if (this.isScheduling) {
                this.selectedTaskToMigrate = task;
                this.selectedSourceDevice = null;
                this.selectedTargetDevice = null;
                this.isSelectingSource = false;
                this.isSelectingTarget = false;
                this.migrationDetails.reason = '';

                // 高亮相关设备
                this.devices.forEach(device => {
                    const isAssigned = task.deviceIds.includes(device.id);
                    device.assignedTaskColor = isAssigned ? task.color : null;
                });
                this.addMigrationLog('info', `已选择任务 "${task.name}"，请选择源设备和目标设备`);
            }
        },

        selectTaskType(type) {
            this.assignmentDetails.taskType = type;
            this.showCustomTypeInput = false;
        },

        enableCustomTypeInput() {
            this.showCustomTypeInput = true;
            this.assignmentDetails.taskType = null;
        },

        confirmCustomType() {
            if (this.customTaskType.trim()) {
                const newType = this.customTaskType.trim();
                this.assignmentDetails.taskType = newType;
                this.showCustomTypeInput = false;
                this.customTaskType = '';
                this.addAssignmentLog('info', `已将任务类型设置为: ${newType}`);
            } else {
                this.addAssignmentLog('warning', '自定义类型不能为空');
            }
        },
    }
};
</script>

<style scoped>
/* 基础样式设置 */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

body {
    background-image: url('/img/bg2.png');
    background-size: cover;
    background-position: center;
    background-attachment: fixed;
}

/* 应用容器 */
.app-container {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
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

/* 下拉按钮容器 */
.action-dropdown {
    position: relative;
    display: inline-block;
    z-index: 50;
    /* 确保下拉在最上层 */
}

/* 下拉菜单，默认隐藏 */
.action-dropdown .dropdown-menu {
    position: absolute;
    top: calc(100% + 8px);
    /* 主按钮下方 8px */
    left: 0;

    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px;
    background: rgba(10, 20, 40, 0.9);
    border: 1px solid rgba(74, 170, 234, 0.2);
    border-radius: 6px;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4);
    min-width: 120px;
}

/* 小尺寸按钮，用于下拉项 */
.niceButton5.small {
    padding: 6px 10px;
    height: 34px;
    font-size: 13px;
    white-space: nowrap;
    width: 100%;
    justify-content: flex-start;
}

/* 若需要，使主按钮在下拉时视觉上有连接感（可选） */
.action-dropdown .main-btn {
    position: relative;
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

/* 顶部标题样式 */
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

.title {
    font-size: 36px;
    font-weight: bold;
}


.time {
    line-height: .75rem;
    color: rgba(255, 255, 255, .9);
    font-size: 19px;
    font-family: electronicFont;
    padding-right: .1rem;
}

/* 按钮区域样式 */
.buttonzone {
    height: 1%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 28px;
    font-weight: bold;
    padding: 15px 0;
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

/* 主内容区域 */
.main-content {
    display: flex;
    gap: 20px;
    height: calc(100vh - 10%);
    padding: 40px;
}

/* 通用面板样式 - 设置为半透明蓝色 */
.panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid rgba(74, 170, 234, 0.5);
}

.panel-header h2 {
    color: #4aaaea;
    font-size: 1.1rem;
    font-weight: 500;
}
.panel-header h3 {
    color: #4aaaea;
    font-size: 1rem;
    font-weight: 500;
}


.toggle-btn {
    background-color: rgba(30, 42, 71, 0.5);
    color: #b0c4de;
    border: 1px solid rgba(74, 170, 234, 0.3);
    padding: 0.3rem 0.6rem;
    border-radius: 3px;
    cursor: pointer;
    font-size: 0.8rem;
    transition: all 0.3s;
}

.toggle-btn:hover {
    background-color: rgba(30, 42, 71, 0.8);
    border-color: rgba(74, 170, 234, 0.6);
}

/* 左侧任务列表面板 - 半透明蓝色 */
.task-list-panel {
    width: 250px;
    background-color: rgba(20, 30, 56, 0.6);
    backdrop-filter: blur(5px);
    padding: 1rem;
    border-radius: 6px;
    border: 1px solid rgba(74, 170, 234, 0.3);
    box-shadow: 0 0 15px rgba(74, 170, 234, 0.1);
    display: flex;
    flex-direction: column;
}

.task-items {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    flex: 1;
}

.task-item {
    background-color: rgba(30, 42, 71, 0.5);
    padding: 0.8rem;
    border-radius: 4px;
    border-left: 3px solid #4aaaea;
    /* 默认颜色 */
    transition: transform 0.2s, border-left-color 0.3s ease;
}

.task-item:hover {
    transform: translateY(-2px);
    background-color: rgba(30, 42, 71, 0.7);
}

.task-name {
    margin-bottom: 0.5rem;
    font-weight: 500;
    color: #e0e0e0;
}

.task-progress {
    height: 8px;
    background-color: rgba(44, 62, 80, 0.5);
    border-radius: 4px;
    overflow: hidden;
    position: relative;
}

.progress-bar {
    height: 100%;
    background: linear-gradient(90deg, #4aaaea, #2196f3);
    transition: width 0.5s ease;
}

.progress-text {
    position: absolute;
    right: 5px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 0.7rem;
    color: #b0c4de;
}

/* 中间主视图面板 - 半透明蓝色 */
.main-view {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.system-status {
    background-color: rgba(20, 30, 56, 0.6);
    backdrop-filter: blur(5px);
    padding: 1rem;
    border-radius: 6px;
    border: 1px solid rgba(74, 170, 234, 0.3);
    box-shadow: 0 0 15px rgba(74, 170, 234, 0.1);
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.system-status h2 {
    color: #4aaaea;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 500;
}

/* 设备可视化区域 */
.devices-visualization {
    flex: 1;
    background-color: rgba(15, 23, 42, 0.5);
    border-radius: 6px;
    position: relative;
    overflow: hidden;
    min-height: 400px;
    max-height: 800px;
    background-image:
        radial-gradient(circle at 20% 30%, rgba(74, 170, 234, 0.1) 0%, transparent 40%),
        radial-gradient(circle at 80% 70%, rgba(33, 150, 243, 0.1) 0%, transparent 40%);
    border: 1px solid rgba(74, 170, 234, 0.2);
}
.task-map-container {
  position: relative;
  top: 0;
  left: 0;
  width: 100%;
  /* 让容器占据父元素的所有可用空间 */
  height:400px;
}
#task-map {
  /* 新增以下三行 */
  transform: translate3d(0,0,0); /* 启用GPU加速 */
  backface-visibility: hidden;
  will-change: transform;
  height: 100%;
  width: 100%;
  filter: brightness(0.9) contrast(1.2);
  border: 2px solid #1c3ddf;
  box-shadow: 0 0 15px #0e4ad7;
  z-index: 1;
}
/* 迁移连接线样式 */
.migration-line {
    position: absolute;
    background-color: rgba(74, 170, 234, 0.3);
    transform-origin: left center;
    z-index: 5;
    top: 0;
    left: 0;
}

.line-animation {
    position: absolute;
    height: 100%;
    width: 30%;
    background: linear-gradient(90deg, transparent, rgba(74, 170, 234, 0.8), transparent);
    animation: migrate 2s linear infinite;
}

@keyframes migrate {
    0% {
        transform: translateX(-100%);
    }

    100% {
        transform: translateX(400%);
    }
}

/* 设备节点样式 */
/* 设备节点样式 - 修改为无人车形状 */
::v-deep .device-node {
    width: 40px;
    height: 20px;
    position: relative;
    border: 1px solid rgba(74, 170, 234, 0.5);
    border-radius: 8px; /* 车身圆角 */
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    color: #fff;
    font-size: 0.7rem;
    cursor: pointer;
    transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
    z-index: 10;
    overflow: visible;
}

.device-node::before,
.device-node::after {
    content: '';
    position: absolute;
    width: 15px; /* 车轮宽度 */
    height: 15px; /* 车轮高度 */
    background: #5c6c8c;
    border-radius: 50%;
    bottom: -8px; /* 车轮位置 */
    border: 2px solid rgba(74, 170, 234, 0.7);
    box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.5);
}
.device-node::before {
    left: 10px; /* 左轮位置 */
}
.device-node::after {
    right: 10px; /* 右轮位置 */
}

.device-node.source-device {
    border-color: #F44336;
    box-shadow: 0 0 25px rgba(244, 67, 54, 0.6);
}

.device-node.target-device {
    border-color: #4CAF50;
    box-shadow: 0 0 25px rgba(76, 175, 80, 0.6);
}

/* 分配模式的高亮样式 */
.device-node.assign-selected {
    border-color: #FFC107;
    /* 或任何指示选中的颜色 */
    box-shadow: 0 0 25px rgba(255, 193, 7, 0.6);
}

.device-node.assign-selected-target {
    border-color: #00bcd4;
    box-shadow: 0 0 25px rgba(0, 188, 212, 0.6);
}

.device-node.selected {
    border-color: #2196f3;
}
.load-progress-container {
  position: absolute;
  top: -8px; /* 位于设备节点顶部 */
  left: 0;
  width: 100%;
  height: 4px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 2px;
  overflow: hidden;
  z-index: 11; /* 确保在最上层 */
}

.load-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #4aaaea, #2196f3);
  transition: width 0.5s;
}


.device-name {
    position: absolute;
    bottom: -25px;
    font-size: 0.4rem;
    color: #ffffff;
    white-space: nowrap;
}

.device-details {
    position: absolute;
    top: 100%;
    left: 50%;
    background-color: rgba(15, 23, 42, 0.9);
    border: 1px solid rgba(74, 170, 234, 0.5);
    border-radius: 4px;
    padding: 0.5rem;
    margin-top: 10px;
    width: 150px;
    font-size: 0.4rem;
    text-align: left;
    z-index: 10;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
    color: #4aaaea;
}

.device-details div {
    margin-bottom: 0.25rem;
}

/* 分配浮层样式 */
.assign-form-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    overflow-y: auto; /* 添加滚动 */
    max-height: 100%; /* 确保容器有高度限制 */
}

.form-section {
    padding: 1rem;
    border: 1px solid rgba(74, 170, 234, 0.3);
    border-radius: 6px;
    background-color: rgba(30, 42, 71, 0.6);
}

.form-section .label {
    color: #4aaaea;
    font-size: 1rem;
    font-weight: 500;
    display: block;
    margin-bottom: 0.5rem;
}

.button-group {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.button-group .niceButton5.small {
    flex: 1 1 auto;
    width: auto;
    justify-content: center;
}

.button-group .niceButton5.small.active-type {
    background: linear-gradient(145deg, rgba(74, 170, 234, 0.9), rgba(33, 150, 243, 0.7));
    border-color: rgba(255, 255, 255, 0.7);
    box-shadow: 0 0 15px rgba(74, 170, 234, 0.8), inset 0 0 15px rgba(255, 255, 255, 0.5);
}

.task-name-input {
    width: 100%;
    padding: 8px 12px;
    background: rgba(15, 23, 42, 0.8);
    border: 1px solid rgba(74, 170, 234, 0.5);
    border-radius: 4px;
    color: #e0e0e0;
    font-size: 1rem;
    transition: border-color 0.3s, box-shadow 0.3s;
}

.task-name-input:focus {
    outline: none;
    border-color: #4aaaea;
    box-shadow: 0 0 8px rgba(74, 170, 234, 0.5);
}

.devices-visualization-assign {
    position: relative;
    min-height: 400px;
    background-color: rgba(15, 23, 42, 0.5);
    border-radius: 6px;
    border: 1px solid rgba(74, 170, 234, 0.2);
    background-image:
        radial-gradient(circle at 20% 30%, rgba(74, 170, 234, 0.1) 0%, transparent 40%),
        radial-gradient(circle at 80% 70%, rgba(33, 150, 243, 0.1) 0%, transparent 40%);
}




/* 四个仪表盘样式 */
.gauges-container {
    display: flex;
    gap: 1rem;
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid rgba(74, 170, 234, 0.3);
    flex-shrink: 0;
    max-height: 20vh;
    overflow: hidden;
}

.gauge-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.gauge-title {
    color: #4aaaea;
    margin-bottom: 0.5rem;
    font-size: 0.9rem;
    text-align: center;
}

.gauge-wrapper {
    position: relative;
    width: 50%;
    padding-top: 50%;
    /* 1:1 Aspect Ratio */
}

.gauge {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    background: conic-gradient(rgba(74, 170, 234, 0.8) 0%, rgba(255, 255, 255, 0.1) 0%);
    box-shadow: 0 0 15px rgba(74, 170, 234, 0.2) inset;
}

.gauge-center {
    width: 70%;
    height: 70%;
    background-color: rgba(15, 23, 42, 0.8);
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 1px solid rgba(74, 170, 234, 0.3);
}

.gauge-value {
    color: #e0e0e0;
    font-size: 1.2rem;
    font-weight: bold;
}

.gauge-minmax {
    width: 100%;
    display: flex;
    justify-content: space-between;
    margin-top: 0.5rem;
    font-size: 0.7rem;
    color: #b0c4de;
}

/* 迁移/分配日志样式（沿用） */
.migration-logs {
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid rgba(74, 170, 234, 0.3);
    flex-shrink: 0;
    max-height: 25vh;
    overflow: hidden;
}

.logs-container {
    background-color: rgba(15, 23, 42, 0.5);
    border-radius: 6px;
    padding: 0.8rem;
    height: 100%;
    max-height: 20vh;
    overflow-y: auto;
    border: 1px solid rgba(74, 170, 234, 0.2);
}

.log-item {
    padding: 0.5rem 0;
    border-bottom: 1px solid rgba(74, 170, 234, 0.1);
    font-size: 0.85rem;
    display: flex;
}

.log-item:last-child {
    border-bottom: none;
}

.log-time {
    color: #4aaaea;
    margin-right: 0.8rem;
    min-width: 80px;
}

.log-message {
    color: #e0e0e0;
}

.log-success .log-message {
    color: #4CAF50;
}

.log-warning .log-message {
    color: #FFC107;
}

.log-info .log-message {
    color: #2196F3;
}

/* 右侧任务详情样式（沿用） */
.task-details-panel {
    width: 300px;
    background-color: rgba(20, 30, 56, 0.6);
    backdrop-filter: blur(5px);
    padding: 1rem;
    border-radius: 6px;
    border: 1px solid rgba(74, 170, 234, 0.3);
    box-shadow: 0 0 15px rgba(74, 170, 234, 0.1);
    display: flex;
    flex-direction: column;
}

.task-info {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    flex: 1;
}

.current-task h3 {
    color: #e0e0e0;
    margin-bottom: 0.8rem;
    font-size: 1rem;
}

.task-progress-large {
    height: 10px;
    background-color: rgba(44, 62, 80, 0.5);
    border-radius: 5px;
    overflow: hidden;
    position: relative;
    margin-bottom: 1rem;
}

.task-history h3 {
    color: #4aaaea;
    margin-bottom: 0.5rem;
    font-size: 1rem;
    font-weight: 500;
}

.history-note {
    font-size: 0.75rem;
    color: #b0c4de;
    margin-bottom: 0.8rem;
    font-style: italic;
}

.history-list {
    list-style-type: none;
    background-color: rgba(30, 42, 71, 0.5);
    border-radius: 4px;
    padding: 0.8rem;
    max-height: 300px;
    overflow-y: auto;
    border: 1px solid rgba(74, 170, 234, 0.2);
}

.history-list li {
    padding: 0.5rem 0;
    border-bottom: 1px solid rgba(74, 170, 234, 0.1);
    font-size: 0.85rem;
    color: #e0e0e0;
}

.history-list li:last-child {
    border-bottom: none;
}

/* 迁移/分配详情样式（沿用） */
.migration-details {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: scroll;
}

.migration-info {
    background-color: rgba(15, 23, 42, 0.5);
    border-radius: 6px;
    padding: 1rem;
    flex: 1;
    overflow-y: auto;
    border: 1px solid rgba(74, 170, 234, 0.2);
}

.migration-item {
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid rgba(74, 170, 234, 0.1);
}

.migration-item:last-child {
    border-bottom: none;
}

.migration-item .label {
    color: #4aaaea;
    font-weight: 500;
    display: inline-block;
    width: 80px;
}

.migration-item .value {
    color: #e0e0e0;
}

.migration-section {
    margin: 1.2rem 0;
    padding: 0.8rem;
    background-color: rgba(30, 42, 71, 0.3);
    border-radius: 4px;
}

.migration-section h3 {
    color: #4aaaea;
    margin-bottom: 0.8rem;
    font-size: 1rem;
}

.content-item {
    margin-bottom: 0.8rem;
}

.content-item:last-child {
    margin-bottom: 0;
}

.section-title {
    color: #2196F3;
    font-weight: 500;
    display: block;
    margin-bottom: 0.3rem;
}

.content-list {
    list-style-type: none;
    padding-left: 1rem;
}

.content-list li:before {
    content: "•";
    color: #4aaaea;
    position: absolute;
    left: -1rem;
}

.migration-progress-section {
    margin-top: 1rem;
}

.progress-item {
    margin-bottom: 1rem;
}

.progress-label {
    display: block;
    color: #e0e0e0;
    margin-bottom: 0.3rem;
    font-size: 0.9rem;
}

.statistics-section {
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid rgba(74, 170, 234, 0.3);
}

.stats-items {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
}

.stat-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.8rem;
    background-color: rgba(30, 42, 71, 0.5);
    border: 1px solid rgba(74, 170, 234, 0.3);
    border-radius: 4px;
}

.stat-label {
    color: #b0c4de;
    font-size: 0.8rem;
}

.stat-value {
    color: #4aaaea;
    font-size: 1.2rem;
    font-weight: bold;
    margin-top: 0.5rem;
}


.complete-btn {
    width: 100%;
    margin-top: 1rem;
}

/* 滚动条样式 */
::-webkit-scrollbar {
    width: 6px;
}

::-webkit-scrollbar-track {
    background: rgba(30, 42, 71, 0.5);
    border-radius: 3px;
}

::-webkit-scrollbar-thumb {
    background: rgba(74, 170, 234, 0.5);
    border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
    background: rgba(74, 170, 234, 0.8);
}

/* 响应式调整 */
@media (max-width: 1200px) {
    .main-content {
        flex-direction: column;
    }

    .task-list-panel,
    .task-details-panel {
        width: 100%;
    }

    .devices-visualization {
        min-height: 300px;
    }

    .gauges-container {
        flex-wrap: wrap;
    }

    .gauge-item {
        width: 45%;
    }

    .assign-panel {
        width: 90%;
    }
}

/* 左侧任务被选中时的高亮样式（新增） */
.task-item.active {
    background-color: rgba(74, 170, 234, 0.12);
    border-left: 3px solid rgba(74, 170, 234, 0.9);
}

/* 新增：自定义类型输入区域的样式 */
.custom-type-input-group {
    display: flex;
    gap: 8px;
    margin-top: 10px;
}
</style>