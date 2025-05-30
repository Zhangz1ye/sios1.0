import { gsap } from 'gsap';

const state = {
  isActive: false,
  systemStatus: '就绪',
  connectedNodes: 8,
  totalNodes: 8,
  missionQueue: [
    { id: 1, name: '战术侦察任务', progress: 75, priority: 4, status: '进行中' },
    { id: 2, name: '区域清剿任务', progress: 30, priority: 5, status: '准备中' },
    { id: 3, name: '伤员撤离任务', progress: 10, priority: 3, status: '待命' }
  ],
  threatAreas: [
    { x: 25, y: 30, size: 128 },
    { x: 70, y: 50, size: 96 }
  ],
  bufferAreas: [
    { x: 15, y: 20, size: 192 },
    { x: 60, y: 40, size: 160 }
  ],
  missionPaths: [
    { x: 15, y: 25, length: 100, angle: 45 },
    { x: 35, y: 35, length: 150, angle: 10 },
    { x: 45, y: 40, length: 120, angle: 120 }
  ],
  vehicles: [
    { id: 1, name: '侦察车-01', type: 'recon', x: 15, y: 25, battery: 85, active: true },
    { id: 2, name: '攻击车-01', type: 'attack', x: 35, y: 35, battery: 92, active: true },
    { id: 3, name: '支援车-01', type: 'support', x: 45, y: 40, battery: 78, active: true },
    { id: 4, name: '指挥车-01', type: 'command', x: 65, y: 55, battery: 95, active: true }
  ],
  missionTargets: [
    { x: 70, y: 50 }
  ],
  nodes: [
    { id: 'node-1', type: 'recon', position: { x: '15%', y: '25%' }, isVoting: false, voteResult: null, isDormant: false },
    { id: 'node-2', type: 'attack', position: { x: '85%', y: '25%' }, isVoting: false, voteResult: null, isDormant: false },
    { id: 'node-3', type: 'support', position: { x: '15%', y: '75%' }, isVoting: false, voteResult: null, isDormant: false },
    { id: 'node-4', type: 'command', position: { x: '85%', y: '75%' }, isVoting: false, voteResult: null, isDormant: false }
  ]
};

const mutations = {
  SET_NODE_VOTING(state, { nodeId, isVoting }) {
    const node = state.nodes.find(n => n.id === nodeId);
    if (node) node.isVoting = isVoting;
  },
  SET_NODE_VOTE_RESULT(state, { nodeId, result }) {
    const node = state.nodes.find(n => n.id === nodeId);
    if (node) node.voteResult = result;
  },
  SET_NODE_DORMANT(state, { nodeId, isDormant }) {
    const node = state.nodes.find(n => n.id === nodeId);
    if (node) node.isDormant = isDormant;
  },
  SHOW_TACTICAL_MAP(state, { nodeId, show }) {
    const node = state.nodes.find(n => n.id === nodeId);
    if (node) node.showTacticalMap = show;
  },
  SET_MISSION_ACTIVE(state, isActive) {
    state.isActive = isActive;
  }
};

const actions = {
  initiateMissionFlow({ commit, state }) {
    // 播放启动音效
    const powerUpSound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-electric-power-up-1000.mp3');
    powerUpSound.play();
    
    commit('SET_MISSION_ACTIVE', true);
    
    // 为每个节点创建粒子光线和数据包动画
    state.nodes.forEach((node, index) => {
      // 显示战术地图
      setTimeout(() => {
        commit('SHOW_TACTICAL_MAP', { nodeId: node.id, show: true });
        
        // 3秒后移除战术地图
        setTimeout(() => {
          commit('SHOW_TACTICAL_MAP', { nodeId: node.id, show: false });
        }, 3000);
      }, 500 + index * 300);
    });
    
    // 5秒后开始投票过程
    setTimeout(() => {
      this.dispatch('startVotingProcess');
    }, 5000);
  },
  
  startVotingProcess({ commit, state }) {
    // 为每个节点显示投票终端
    state.nodes.forEach((node, index) => {
      commit('SET_NODE_VOTING', { nodeId: node.id, isVoting: true });
      
      // 随机决定投票结果 (60%概率同意)
      const isYes = Math.random() > 0.4;
      
      // 延迟显示投票结果
      setTimeout(() => {
        const voteSound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-jump-coin-216.mp3');
        voteSound.play();
        
        commit('SET_NODE_VOTE_RESULT', { nodeId: node.id, result: isYes });
        
        // 检查是否所有节点都已投票
        const allVoted = state.nodes.every(n => n.voteResult !== null);
        if (allVoted) {
          // 计算同意比例
          const yesCount = state.nodes.filter(n => n.voteResult).length;
          const yesRatio = yesCount / state.nodes.length;
          
          // 2秒后处理投票结果
          setTimeout(() => {
            this.dispatch('processVotingResults', yesRatio);
          }, 2000);
        }
      }, 500 + index * 800);
    });
  },
  
  processVotingResults({ commit, state }, yesRatio) {
    if (yesRatio >= 0.6) {
      // 超过60%同意，选出胜出节点
      const winningIndex = state.nodes.findIndex(n => n.voteResult === true);
      
      if (winningIndex !== -1) {
        const winningNode = state.nodes[winningIndex];
        
        // 播放命令音效
        const commandSound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-achievement-bell-600.mp3');
        commandSound.play();
        
        // 提升胜出节点 (使用GSAP)
        const nodeElement = document.getElementById(winningNode.id);
        if (nodeElement) {
          gsap.to(nodeElement, {
            y: -30,
            duration: 0.5,
            ease: "power2.out"
          });
        }
        
        // 其他节点收缩为休眠状态
        state.nodes.forEach((node, index) => {
          if (index !== winningIndex) {
            commit('SET_NODE_DORMANT', { nodeId: node.id, isDormant: true });
          }
        });
        
        // 显示成功消息
        this.dispatch('showNotification', { message: '任务分配成功！集群指挥节点已选出。', type: 'success' });
      }
    } else {
      // 不足60%同意，显示失败消息
      this.dispatch('showNotification', { message: '任务分配失败！未达到所需的同意比例。', type: 'error' });
    }
  },
  
  showNotification({ commit }, { message, type }) {
    // 创建通知组件实例
    // 在实际项目中，可使用Vue的事件总线或Vuex管理通知状态
  }
};

export default {
  namespaced: true,
  state,
  mutations,
  actions
};