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
                <div class="action-dropdown"  ref="dropdownRef">
                    <button class="niceButton5 main-btn" @click.stop="toggleDropdown">
                        <span>分配/迁移</span>
                    </button>
                
                    <div class="dropdown-menu" role="menu"  v-show="showDropdown">
                        <button class="niceButton5 small" @click="handleClick('detail')">
                        <span>任务详细</span>
                        </button>
                        <button class="niceButton5 small" @click="handleClick('assign')">
                        <span>分配</span>
                        </button>
                        <button class="niceButton5 small" :disabled="isMigrating"  @click="handleClick('migrate')">
                        <span>迁移</span>
                        </button>
                    </div>
                </div>
            </div>
            <div class="center-zone">
            </div>
            <div class="right-zone">
                <router-link to="/collaborate"><button class="niceButton5"><span>场景应用</span></button></router-link>
                <router-link to="/object"><button class="niceButton5"><span>目标监测</span></button></router-link>
                <router-link to="/devicemanagement"><button class="niceButton5"><span>集群控制</span></button></router-link>
            </div>
        </div>
        <div class="main-content">
            <aside class="task-list-panel">
                <div class="panel-header">
                    <h2>任务列表 (正在执行)</h2>
                </div>

                <div class="task-item"
                    v-for="task in runningTasks"
                    :key="task.id"
                    @click="handleTaskClick(task.id)"
                    :class="{ active: selectedTaskId === task.id }"
                    :style="{ borderLeftColor: task.color || '#4aaaea' }"
                    >
                    <div class="task-name">{{ task.name }}</div>
                    <div class="task-progress">
                        <div class="progress-bar" :style="{ width: task.progress + '%' }"></div>
                        <span class="progress-text">{{ task.progress }}%</span>
                    </div>
                </div>
            </aside>

            <main class="main-view">
                <div class="system-status">
                    <h2 v-if="!isAssigning">任务运行状态</h2>
                    <h2 v-if="isAssigning">任务分配</h2>

                    <div v-if="!isAssigning" class="devices-visualization" ref="visualizationContainer">
                        <div class="migration-line" v-if="isMigrating" :style="{
                            top: migrationLinePosition.top,
                            left: migrationLinePosition.left,
                            width: migrationLinePosition.width,
                            height: migrationLinePosition.height,
                            transform: migrationLinePosition.transform
                        }">
                            <div class="line-animation"></div>
                        </div>

                        <div class="device-node" v-for="(device, index) in devices" :key="device.id"
                            :style="{
                                top: device.position.top,
                                left: device.position.left,
                                borderColor: device.assignedTaskColor || '#4aaaea',
                                boxShadow: device.assignedTaskColor ? `0 0 15px ${device.assignedTaskColor}, inset 0 0 8px ${device.assignedTaskColor}50` : '0 0 15px rgba(74, 170, 234, 0.1)'
                            }"
                            @click="isAssigning ? selectAssignDevice(device.id) : selectDevice(device.id)"
                            :class="{
                                'selected': selectedDeviceId === device.id,
                                'source-device': isMigrating && device.id === migrationDetails.sourceDevice,
                                'target-device': isMigrating && device.id === migrationDetails.targetDevice,
                            }">
                            <div class="device-load">{{ device.load }}%</div>
                            <div class="device-name">{{ device.name }}</div>
                            <div class="device-details" v-if="selectedDeviceId === device.id">
                                <div>电量: {{ device.battery }}%</div>
                                <div>内存: {{ device.memoryUsage }}%</div>
                                <div>算力: {{ device.computingPower }} GFLOPS</div>
                                <div>带宽: {{ device.bandwidth }} Mbps</div>
                            </div>
                        </div>

                        <div class="central-node">
                            <div class="node-label">中央控制系统</div>
                            <div class="system-time">{{ systemTime }}</div>
                        </div>
                    </div>


                    <div v-if="isAssigning" class="assign-form-container">
                        <div class="form-section">
                            <span class="label">任务类型</span>
                            <div class="button-group">
                                <button
                                    v-for="type in taskTypes"
                                    :key="type"
                                    class="niceButton5 small"
                                    :class="{ 'active-type': assignmentDetails.taskType === type }"
                                    @click="assignmentDetails.taskType = type"
                                >
                                    <span>{{ type }}</span>
                                </button>
                            </div>
                        </div>

                        <div class="form-section">
                            <span class="label">任务名称</span>
                            <input type="text" v-model="assignmentDetails.taskName" placeholder="输入任务名称" class="task-name-input">
                        </div>

                        <div class="form-section">
                            <span class="label">设备选择 (只显示未使用的设备)</span>
                            <div class="devices-visualization-assign">
                                <div class="device-node" v-for="device in availableDevicesForAssignment" :key="device.id"
                                    :style="{ top: device.position.top, left: device.position.left }"
                                    @click="selectAssignDevice(device.id)"
                                    :class="{
                                        'assign-selected': assignmentDetails.selectedDevices.includes(device.id)
                                    }">
                                    <div class="device-load">{{ device.load }}%</div>
                                    <div class="device-name">{{ device.name }}</div>
                                </div>
                                <div class="central-node">
                                    <div class="node-label">中央控制系统</div>
                                    <div class="system-time">{{ systemTime }}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div v-if="!isMigrating && !isAssigning" class="gauges-container">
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

                    <div v-if="isMigrating" class="migration-logs">
                        <div class="panel-header">
                            <h2>任务迁移过程日志</h2>
                        </div>
                        <div class="logs-container">
                            <div class="log-item" v-for="(log, index) in migrationLogs" :key="index"
                                :class="{ 'log-success': log.type === 'success', 'log-info': log.type === 'info', 'log-warning': log.type === 'warning' }">
                                <span class="log-time">{{ log.time }}</span>
                                <span class="log-message">{{ log.message }}</span>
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
                <div v-if="!isMigrating && !isAssigning">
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

                <div v-if="isMigrating" class="migration-details">
                    <div class="panel-header">
                        <h2>任务迁移详情</h2>
                        <button class="toggle-btn" @click="cancelMigration" v-if="!migrationCompleted">
                            取消
                        </button>
                    </div>

                    <div class="migration-info">
                        <div class="migration-item">
                            <span class="label">源设备:</span>
                            <span class="value">{{ deviceNameById(migrationDetails.sourceDevice) }}</span>
                        </div>
                        <div class="migration-item">
                            <span class="label">目标设备:</span>
                            <span class="value">{{ deviceNameById(migrationDetails.targetDevice) }}</span>
                        </div>
                        <div class="migration-item">
                            <span class="label">迁移原因:</span>
                            <span class="value">{{ migrationDetails.reason }}</span>
                        </div>

                        <div class="migration-section">
                            <h3>迁移内容:</h3>
                            <div class="content-item">
                                <span class="section-title">数据:</span>
                                <ul class="content-list">
                                    <li>待分类图像（2GB）</li>
                                    <li>模型权重（500MB）</li>
                                    <li>配置文件（10KB）</li>
                                </ul>
                            </div>
                            <div class="content-item">
                                <span class="section-title">状态:</span>
                                <p>已完成30%分类，当前处理第150张图像</p>
                            </div>
                            <div class="content-item">
                                <span class="section-title">依赖:</span>
                                <p>PyTorch 2.0、OpenCV 4.8</p>
                            </div>
                        </div>

                        <div class="migration-progress">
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

                        <button class="niceButton5 complete-btn" @click="completeMigration" v-if="migrationCompleted">
                            <span>完成迁移</span>
                        </button>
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
                { id: 1, name: '分布式数据处理任务', progress: 68, deviceIds: [1, 3], color: '#FF5733' }, // 橙红色
                { id: 2, name: '集群协同计算任务', progress: 45, deviceIds: [2], color: '#33FF57' }, // 亮绿色
                { id: 3, name: '环境监测数据分析', progress: 73, deviceIds: [4, 5], color: '#3357FF' }  // 蓝色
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
                    position: { top: '20%', left: '30%' },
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
                    position: { top: '30%', left: '60%' },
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
                    position: { top: '60%', left: '25%' },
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
                    position: { top: '55%', left: '65%' },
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
                    position: { top: '5%', left: '45%' },
                    assignedTaskColor: null
                },
                {
                    id: 6,
                    name: '边缘节点B',
                    load: 60,
                    battery: 79,
                    memoryUsage: 55,
                    computingPower: 86,
                    bandwidth: 95,
                    position: { top: '70%', left: '40%' },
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
                sourceDevice: 1,
                targetDevice: 2,
                reason: '电量不足'
            },
            migrationLinePosition: {
                top: '0',
                left: '0',
                width: '0',
                height: '2px',
                transform: 'rotate(0deg)'
            },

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
            taskTypes: ['图像识别', '数据分析', '协同计算', '环境监测'],
            selectedTaskId: null,
            // taskDetailsVisible: true // 已经定义在上面
        };
    },

    mounted() {
        this.updateCurrentTime();
        setInterval(() => this.updateCurrentTime(), 1000);
        setInterval(() => {
            if (!this.isMigrating) {
                this.simulateDataUpdates();
            }
        }, 5000);
        document.addEventListener('click', this.handleOutsideClick);
        this.initializeDeviceColors(); // 在组件挂载后初始化设备颜色
    },

    beforeUnmount() {
        document.removeEventListener('click', this.handleOutsideClick);
    },

    computed: {
        canConfirmAssignment() {
            return !!(this.assignmentDetails.taskType && this.assignmentDetails.taskName && this.assignmentDetails.selectedDevices.length > 0);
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
            this.assignmentDetails.selectedDevices.forEach(id => ids.delete(id));
            return Array.from(ids);
        },
        availableDevicesForAssignment() {
            // 过滤出未被使用的设备
            return this.devices.filter(device => !this.usedDeviceIds.includes(device.id));
        }
    },

    methods: {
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
            // 根据 runningTasks 初始化设备的 assignedTaskColor
            this.devices.forEach(device => {
                device.assignedTaskColor = null; // 重置
                for (const task of this.runningTasks) {
                    if (task.deviceIds && task.deviceIds.includes(device.id)) {
                        device.assignedTaskColor = task.color;
                        break; // 假设一个设备只显示一个任务的颜色，如果多个任务，需要更复杂的逻辑
                    }
                }
            });
        },

        // 新增的智能颜色分配方法
        getTaskColor() {
            // 1. 获取所有正在使用的颜色
            const usedColors = new Set(this.runningTasks.map(task => task.color));

            // 2. 找到第一个未使用的预设颜色
            for (const color of this.taskColors) {
                if (!usedColors.has(color)) {
                    return color;
                }
            }

            // 3. 如果所有预设颜色都已在使用，则回退到循环分配
            console.warn('所有预设任务颜色都已在使用，将重复使用颜色。');
            const color = this.taskColors[this.nextColorIndex % this.taskColors.length];
            this.nextColorIndex++;
            return color;
        },

        toggleTaskList() {
            this.taskListVisible = !this.taskListVisible;
        },

        toggleTaskDetails() {
            this.taskDetailsVisible = !this.taskDetailsVisible;
        },

        selectDevice(deviceId) {
            this.selectedDeviceId = this.selectedDeviceId === deviceId ? null : deviceId;
        },

        selectAssignDevice(deviceId) {
            // 在可用设备列表中选择
            if (!this.availableDevicesForAssignment.some(d => d.id === deviceId)) {
                this.addAssignmentLog('warning', `设备 ${this.deviceNameById(deviceId)} 正在被使用，无法选择`);
                return;
            }

            const index = this.assignmentDetails.selectedDevices.indexOf(deviceId);
            if (index === -1) {
                // 如果设备未被选中，则添加到数组
                this.assignmentDetails.selectedDevices.push(deviceId);
                this.addAssignmentLog('info', `设备 ${this.deviceNameById(deviceId)} (${deviceId}) 已被选中`);
            } else {
                // 如果设备已被选中，则从数组中移除
                this.assignmentDetails.selectedDevices.splice(index, 1);
                this.addAssignmentLog('info', `设备 ${this.deviceNameById(deviceId)} (${deviceId}) 已取消选择`);
            }
        },

        simulateDataUpdates() {
            this.devices.forEach(device => {
                // 仅更新未执行任务的设备的负载，执行任务的设备负载由任务进度决定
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

        startTaskMigration() {
            this.isAssigning = false;
            this.isMigrating = true;
            this.migrationCompleted = false;
            this.dataMigrationProgress = 0;
            this.taskMigrationProgress = 0;
            this.migrationLogs = [];
            this.addMigrationLog('info', '开始任务迁移流程');
            this.addMigrationLog('info', `准备将任务从设备 ${this.deviceNameById(this.migrationDetails.sourceDevice)} 迁移到设备 ${this.deviceNameById(this.migrationDetails.targetDevice)}`);
            this.$nextTick(() => {
                this.calculateMigrationLinePosition();
                setTimeout(() => {
                    this.addMigrationLog('info', '开始数据迁移准备工作');
                    const dataInterval = setInterval(() => {
                        this.dataMigrationProgress += Math.floor(Math.random() * 5) + 1;
                        if (this.dataMigrationProgress >= 50) {
                            this.addMigrationLog('info', '开始任务状态迁移');
                            clearInterval(dataInterval);
                            const taskInterval = setInterval(() => {
                                this.taskMigrationProgress += Math.floor(Math.random() * 5) + 1;
                                if (this.taskMigrationProgress >= 100) {
                                    this.taskMigrationProgress = 100;
                                    this.dataMigrationProgress = 100;
                                    this.addMigrationLog('success', '任务迁移完成，目标设备开始执行任务');
                                    this.migrationCompleted = true;
                                    clearInterval(taskInterval);
                                    // 模拟任务迁移后设备颜色和任务绑定关系更新
                                    this.updateDeviceTaskAssignment(this.migrationDetails.sourceDevice, this.migrationDetails.targetDevice);
                                } else if (this.taskMigrationProgress >= 70) {
                                    this.addMigrationLog('info', '正在验证任务状态一致性');
                                }
                            }, 800);
                        } else if (this.dataMigrationProgress >= 30) {
                            this.addMigrationLog('info', '模型权重迁移中...');
                        }
                    }, 500);
                }, 1000);
            });
        },

        // 更新设备和任务的绑定关系（迁移后）
        updateDeviceTaskAssignment(sourceDeviceId, targetDeviceId) {
            const taskToMigrate = this.runningTasks.find(task => task.deviceIds && task.deviceIds.includes(sourceDeviceId));
            if (taskToMigrate) {
                // 从源设备移除任务，添加到目标设备
                taskToMigrate.deviceIds = taskToMigrate.deviceIds.filter(id => id !== sourceDeviceId);
                if (!taskToMigrate.deviceIds.includes(targetDeviceId)) {
                    taskToMigrate.deviceIds.push(targetDeviceId);
                }
                this.initializeDeviceColors(); // 重新计算设备颜色
            }
        },

        calculateMigrationLinePosition() {
            const sourceEl = document.querySelector(`.device-node:nth-child(${this.migrationDetails.sourceDevice})`);
            const targetEl = document.querySelector(`.device-node:nth-child(${this.migrationDetails.targetDevice})`);
            const containerEl = this.$refs.visualizationContainer;
            if (sourceEl && targetEl && containerEl) {
                const containerRect = containerEl.getBoundingClientRect();
                const sourceRect = sourceEl.getBoundingClientRect();
                const targetRect = targetEl.getBoundingClientRect();
                const sourceCenterX = ((sourceRect.left + sourceRect.width / 2 - containerRect.left) / containerRect.width) * 100;
                const sourceCenterY = ((sourceRect.top + sourceRect.height / 2 - containerRect.top) / containerRect.height) * 100;
                const targetCenterX = ((targetRect.left + targetRect.width / 2 - containerRect.left) / containerRect.width) * 100;
                const targetCenterY = ((targetRect.top + targetRect.height / 2 - containerRect.top) / containerRect.height) * 100;
                const dx = targetCenterX - sourceCenterX;
                const dy = targetCenterY - sourceCenterY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const angle = Math.atan2(dy, dx) * 180 / Math.PI;
                this.migrationLinePosition = {
                    top: `${sourceCenterY}%`,
                    left: `${sourceCenterX}%`,
                    width: `${distance}%`,
                    height: '2px',
                    transform: `rotate(${angle}deg)`
                };
            }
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
                const logsContainer = document.querySelector('.logs-container');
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
                const logsContainer = document.querySelector('.logs-container');
                if (logsContainer) {
                    logsContainer.scrollTop = logsContainer.scrollHeight;
                }
            });
        },

        cancelMigration() {
            this.addMigrationLog('warning', '任务迁移已取消');
            setTimeout(() => {
                this.isMigrating = false;
            }, 1000);
        },

        completeMigration() {
            this.isMigrating = false;
            this.addMigrationLog('success', '任务迁移流程已确认完成');
            const sourceDevice = this.devices.find(d => d.id === this.migrationDetails.sourceDevice);
            const targetDevice = this.devices.find(d => d.id === this.migrationDetails.targetDevice);
            if (sourceDevice) {
                sourceDevice.load = Math.max(30, sourceDevice.load - 20);
            }
            if (targetDevice) {
                targetDevice.load = Math.min(95, targetDevice.load + 20);
            }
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
            if (action === 'migrate') {
                this.startTaskMigration();
            } else if (action === 'assign') {
                this.startAssignment();
            } else if (action === 'detail') {
                this.isMigrating = false;
                this.isAssigning = false;
                this.initializeDeviceColors(); // 返回任务详细时刷新设备颜色
            }
        },

        startAssignment() {
            this.isMigrating = false;
            this.isAssigning = true;
            this.assignmentDetails = {
                taskType: null,
                taskName: '',
                selectedDevices: [] // 将这里改为新的数据模型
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
            this.assignmentProgress = 30;
            const pInt = setInterval(() => {
                this.assignmentProgress = Math.min(100, this.assignmentProgress + Math.floor(Math.random() * 20) + 10);
                if (this.assignmentProgress >= 100) {
                    clearInterval(pInt);
                    this.assignmentProgress = 100;
                    
                    // 获取任务颜色
                    const newTaskColor = this.getTaskColor();

                    // 新增任务到任务列表
                    this.runningTasks.push({
                        id: Math.max(...this.runningTasks.map(t => t.id)) + 1,
                        name: this.assignmentDetails.taskName,
                        progress: 0, // 新任务进度从0开始
                        deviceIds: [...this.assignmentDetails.selectedDevices], // 绑定选择的设备
                        color: newTaskColor // 分配任务颜色
                    });

                    // 更新设备负载和颜色
                    this.assignmentDetails.selectedDevices.forEach(id => {
                        const device = this.devices.find(d => d.id === id);
                        if (device) {
                            device.load = Math.min(95, device.load + 10); // 增加负载
                            device.assignedTaskColor = newTaskColor; // 设置设备的任务颜色
                        }
                    });

                    this.addAssignmentLog('success', `任务 "${this.assignmentDetails.taskName}" 已成功分配给选定的设备`);
                    
                    setTimeout(() => {
                        this.isAssigning = false;
                        this.assignmentProgress = 0;
                        this.assignmentDetails = { taskType: null, taskName: '', selectedDevices: [] }; // 重置为新数据模型
                    }, 800);
                }
            }, 400);
        },

        cancelAssignment() {
            this.addAssignmentLog('warning', '任务分配已取消');
            setTimeout(() => {
                this.isAssigning = false;
                this.assignmentDetails = { taskType: null, taskName: '', selectedDevices: [] };
            }, 200);
        },

        deviceNameById(id) {
            const d = this.devices.find(x => x.id === id);
            return d ? d.name : '';
        },

        handleTaskClick(taskId) {
            const task = this.runningTasks.find(t => t.id === taskId);
            if (!task) return;
            this.selectedTaskId = taskId;
            if (!this.isMigrating && !this.isAssigning && this.taskDetailsVisible) {
                this.currentTask.name = task.name;
                this.currentTask.progress = task.progress;
                this.currentTask.history = task.history ? [...task.history] : [
                    `任务 "${task.name}" 已选中`,
                    '暂无更多历史记录'
                ];
            }
        }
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
  z-index: 50; /* 确保下拉在最上层 */
}

/* 下拉菜单，默认隐藏 */
.action-dropdown .dropdown-menu {
  position: absolute;
  top: calc(100% + 8px); /* 主按钮下方 8px */
  left: 0;

  display: flex; 
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  background: rgba(10, 20, 40, 0.9);
  border: 1px solid rgba(74, 170, 234, 0.2);
  border-radius: 6px;
  box-shadow: 0 6px 18px rgba(0,0,0,0.4);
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
    font-family: 'Orbitron', sans-serif;
    font-size: 32px;
    font-weight: 700;
    letter-spacing: 2px;
    background: linear-gradient(90deg, #00e5ff, #4dabff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 0 10px rgba(0, 229, 255, 0.6), 0 0 20px rgba(77, 171, 255, 0.4);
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
    border-left: 3px solid #4aaaea; /* 默认颜色 */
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
.device-node {
    position: absolute;
    width: 100px;
    height: 100px;
    background-color: rgba(30, 42, 71, 0.8);
    border: 1px solid #4aaaea; /* 默认颜色 */
    border-radius: 50% 50% 50% 0;
    transform: rotate(45deg);
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 0 15px rgba(74, 170, 234, 0.2);
    z-index: 10;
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
    border-color: #FFC107; /* 或任何指示选中的颜色 */
    box-shadow: 0 0 25px rgba(255, 193, 7, 0.6);
}

.device-node:hover {
    box-shadow: 0 0 20px rgba(74, 170, 234, 0.4);
    transform: rotate(45deg) scale(1.05);
}

.device-node.selected {
    box-shadow: 0 0 25px rgba(74, 170, 234, 0.6);
    border-color: #2196f3;
}

.device-load {
    transform: rotate(-45deg);
    font-size: 1.1rem;
    font-weight: bold;
    color: #4aaaea;
}

.device-name {
    position: absolute;
    bottom: -25px;
    transform: rotate(-45deg) translateX(15px);
    font-size: 0.8rem;
    color: #b0c4de;
    white-space: nowrap;
}

.device-details {
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%) rotate(-45deg);
    background-color: rgba(15, 23, 42, 0.9);
    border: 1px solid rgba(74, 170, 234, 0.5);
    border-radius: 4px;
    padding: 0.5rem;
    margin-top: 10px;
    width: 150px;
    font-size: 0.75rem;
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
    height: 300px;
    background-color: rgba(15, 23, 42, 0.5);
    border-radius: 6px;
    border: 1px solid rgba(74, 170, 234, 0.2);
    background-image:
        radial-gradient(circle at 20% 30%, rgba(74, 170, 234, 0.1) 0%, transparent 40%),
        radial-gradient(circle at 80% 70%, rgba(33, 150, 243, 0.1) 0%, transparent 40%);
}


/* 中心节点样式 */
.central-node {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 120px;
    height: 120px;
    background-color: rgba(30, 42, 71, 0.9);
    border: 2px solid #2196f3;
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    box-shadow: 0 0 30px rgba(33, 150, 243, 0.3);
    z-index: 5;
}

.node-label {
    color: #2196f3;
    font-weight: 500;
    font-size: 0.9rem;
    text-align: center;
}

.system-time {
    margin-top: 0.5rem;
    color: #b0c4de;
    font-size: 0.8rem;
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

.content-list li {
    color: #e0e0e0;
    margin-bottom: 0.3rem;
    position: relative;
}

.content-list li:before {
    content: "•";
    color: #4aaaea;
    position: absolute;
    left: -1rem;
}

.migration-progress {
    margin-top: 1.5rem;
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
    border-left: 3px solid rgba(74,170,234,0.9);
}

</style>