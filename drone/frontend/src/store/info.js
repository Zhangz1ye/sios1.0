// src/utils/socket.js 或你希望放的位置
import { io } from "socket.io-client";
import mitt from "mitt";
import { useVehicleStore } from "./vehicleStorejs.js";
import { useTaskStore } from "./taskStore.js";

let socket;
const emitter = mitt(); // ✅ 事件总线

export function initWebSocket() {
  const store = useVehicleStore();
  const taskStore = useTaskStore();

  // 使用 socket.io-client 正确建立连接
  socket = io("http://localhost:8000", {
    transports: ["websocket"],
  });

  socket.on("connect", () => {
    console.log("✅ WebSocket connected");
  });

  socket.on("vehicle_data", (dataArray) => {
    // console.log("🚗 Received vehicle data:");
    dataArray.forEach((vehicle) => {
      const { id, position, time, cpu, mem, sd, bandwidth, battery, temp } =
        vehicle;

      store.updateVehicle(id, {
        position,
        time,
        cpu,
        mem,
        sd,
        bandwidth,
        battery,
        temp,
      });
    });
  });
  // 监听任务分配事件
  socket.on("task_assigned", (task) => {
    console.log("Task assigned:", task);
    taskStore.setTaskId(task.taskId);
  });

    // 任务迁移事件监听
  socket.on("task_migrated", (data) => {
    console.log("🌀 Task migrated:", data);
    emitter.emit("task_migrated", data); // ✅ 广播给 Vue 组件
  });

  socket.on("task_offloaded", (data) => {
    console.log("Task offload:", data);
    emitter.emit("task_offloaded", data); // ✅ 广播给 Vue 组件
  });

  socket.on("disconnect", () => {
    console.warn("Disconnected");
  });

  socket.on("connect_error", (err) => {
    console.error("WebSocket 连接失败:", err.message);
  });
//下面函数用于进行模拟
  function requestVehicleData() {
    // console.log('Requesting vehicle data...');
    socket.emit("request_vehicle_data");
  }
  //模拟获取迁移信息
  function getMigration(){
    console.log('Getting migration...');
    socket.emit("get_migration");
  }
  function getTaskOffload(){
    console.log('Getting task offload...');
    socket.emit("get_offload");
  }

  // 定时主动请求数据，比如每2秒请求一次
  setInterval(() => {
    requestVehicleData();
  }, 2000);

  setInterval(() => {
    getMigration();
  }, 10000);
  setInterval(() => {
    getTaskOffload();
  }, 10000);




}

// 导出 emitter 用于组件中订阅事件
export { socket, emitter };