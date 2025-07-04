<template>
    <div class="device-page">
        <!-- <div class="loading">
            <div class="loadbox">
                <img src="/static/img_comm/loading.gif" /> 页面加载中....
            </div>
        </div> -->
        <div class="head">
            <h1><a href="#">设备</a></h1>
            <router-link to="/sys/front/map"><button class="niceButton5"><span>主页</span></button></router-link>
            <router-link to="/CSP/task"><button class="niceButton5"><span>任务</span></button></router-link>
            <router-link to="/CSP/front/result_page"><button
                    class="niceButton5"><span>结果统计</span></button></router-link>
            <router-link to="/sys"><button class="niceButton6"><span>返回首页</span></button></router-link>
            <div class="time" id="showTime">{{ currentTime }}</div>
        </div>

        <div class="mainbox">
            <div v-if="showImageModal" class="model" @click="hideModel">
                <img :src="modalImageSrc" class="model-image" />
            </div>

            <ul class="clearfix">
                <li>
                    <div class="boxall">
                        <div class="alltitle">
                            无人机器列表
                            <router-link to="/sys/front/uav_realtime">
                                <button class="niceButton5" style="height:20px;float:right"><span>切换</span></button>
                            </router-link>
                        </div>
                        <div class="boxnav">
                            <table>
                                <thead>
                                    <tr>
                                        <!-- <th style="width: 40px"></th> 复选框 -->
                                        <th style="width: 150px">设备图片</th>
                                        <th style="width: 150px">设备名称</th>
                                        <th style="width: 150px">设备IP</th>
                                        <th style="width: 150px">设备状态</th>
                                    </tr>
                                </thead>
                            </table>
                            <div class="status-table">
                                <table>
                                    <tbody>
                                        <tr v-for="drone in results" :key="drone.DNo" @click="selectDevice(drone.DNo)"
                                            :class="{ chosen: selectedDrone && selectedDrone.DNo === drone.DNo }">
                                            <!-- <td style="width: 40px"><input type="checkbox" :id="'checkbox' + drone.DNo"
                                                    :value="drone.DNo" v-model="checkedDevices" @change="devCheck" />
                                            </td> -->
                                            <td style="width: 150px"><img :src="'/car2.png'" alt="图像"
                                                    @click="showModel(drone.img)" style="max-width:100%" /></td>
                                            <td style="width: 150px">{{ drone.name }}</td>
                                            <td style="width: 150px">{{ drone.ipaddress }}</td>

                                            <td style="width: 150px">
                                                <div :id="'status' + drone.DNo" class="status-indicator"></div>
                                            </td>
                                            <!-- <td>
                                                <router-link :to="`/sys/front/deviceOwn?DNo=${row[0]}`">
                                                    <button class="niceButton5"><span>查看</span></button>
                                                </router-link>
                                            </td> -->
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </li>

                <li style="width:68%">
                    <div class="boxall">
                        <div class="alltitle">实时信息变化曲线</div>
                        <div v-for="(title, index) in metrics" :key="index" class="boxnav"
                            style="position: relative; margin: 3%; display: inline-block; height: 35%; width: 44%">
                            <div :id="`chart_${index}`" style="height: 100%; width: 100%"></div>
                            <div style="color:#fff; text-align:center; margin-top:4px;">{{ title }}</div>
                        </div>
                    </div>
                </li>
            </ul>
        </div>
    </div>
</template>

<script>
import { fetchDevices } from '../services/swarm';
import * as echarts from 'echarts';
import io from 'socket.io-client';
export default {
    data() {
        return {
            currentTime: '',
            updateTimer: null,
            showImageModal: false,
            modalImageSrc: '',
            checkedDevices: [],
            selectedDrone: null,  // 当前选中的无人机对象

            results: [], // 无人机列表，初始化后赋值
            charts: [], // 6个echarts实例
            chartData: [], // 6个指标对应的数据数组，固定长度(比如60)
            metrics: ["CPU使用率", "内存使用率", "SD卡存储使用率", "带宽", "电量", "温度"],
            maxDataPoints: 60,// 保留最近60点
            socket: null,
            realtimeData: null,
            time: [],
        };
    },
    mounted() {
        fetchDevices().then(data => {
            this.results = data;
        });
        this.initCharts();
        this.initSocket();

        // this.updateTime();
        // setInterval(this.updateTime, 1000);
        // 初始化 worker、charts、设备数据等
    },

    methods: {
        selectDevice(dno) {
            console.log('选择设备', dno);
            this.selectedDrone = this.results.find(drone => drone.DNo === dno);
            this.selectedDNo = dno;
            if (!this.socket) {
                console.log('初始化Socket');
                this.initSocket();
            } else {
                // 订阅新设备
                this.socket.emit('subscribe_device', { DNo: dno });
            }
        },
        initSocket() {
            this.socket = io('http://localhost:8000');
            this.socket.on('connect', () => {
                console.log('Socket connected');
                if (this.selectedDNo) {
                    this.socket.emit('subscribe_device', { DNo: this.selectedDNo });
                }
            });
            this.socket.on('realtime_data', (data) => {
                console.log('实时数据', data);
                this.realtimeData = data;
                this.time = data.time;
                this.metrics.forEach((metric, index) => {
                    const chart = this.charts[index];
                    if (chart) {
                        const option = {
                            xAxis: {
                                data: data.time,
                            },
                            series: [{
                                data: data[metric],
                            }],
                        };
                        chart.setOption(option);
                    }
                });
                // 这里用 this.realtimeData 去绘制echarts等
            });
            this.socket.on('error', (err) => {
                console.error('Socket error:', err);
            });
        },
        updateTime() {
            const dt = new Date();
            const pad = (n) => (n < 10 ? '0' + n : n);
            this.currentTime = `${dt.getFullYear()}/${pad(dt.getMonth() + 1)}/${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
        },
        showModel(src) {
            console.log('显示图片', src);

        },
        hideModel() {
            this.showImageModal = false;
        },
        devCheck() {
            if (this.$worker && this.$worker.postMessage) {
                this.$worker.postMessage([this.checkedDevices]);
                this.$worker.onmessage = (event) => {
                    this.updateCharts(event.data);
                };
            }
        },
        initCharts() {
            this.metrics.forEach((metric, index) => {
                const dom = document.getElementById(`chart_${index}`);
                if (dom) {
                    this.charts[index] = echarts.init(dom);
                    // 先用空数据初始化图表
                    this.charts[index].setOption(this.getChartOption(metric, [], []));
                }
            });
        },
        getChartOption(name, times, values) {
            return {
                title: {
                    text: name,
                    left: 'center',
                    textStyle: { color: '#fff', fontSize: 14 },
                },
                tooltip: {
                    trigger: 'axis'
                },
                xAxis: {
                    type: 'category',
                    data: times,
                    axisLine: { lineStyle: { color: '#888' } },
                    axisLabel: { color: '#ccc' }
                },
                yAxis: {
                    type: 'value',
                    axisLine: { lineStyle: { color: '#888' } },
                    splitLine: { lineStyle: { color: '#444' } },
                    axisLabel: { color: '#ccc' }
                },
                series: [{
                    data: values,
                    type: 'line',
                    smooth: true,
                    lineStyle: { color: '#49bcf7' },
                    areaStyle: {}
                }],
                grid: { left: '5%', right: '5%', bottom: '10%', top: '20%' }
            };
        },
        appendData(chartIndex, value) {
            const arr = this.chartData[chartIndex];
            if (arr.length >= this.maxDataPoints) arr.shift();
            arr.push(value);
        },
        updateCharts() {
            for (let i = 0; i < 6; i++) {
                this.charts[i].setOption({
                    series: [{
                        data: this.chartData[i]
                    }]
                });
            }
        },
        clearCharts() {
            for (let i = 0; i < 6; i++) {
                this.chartData[i] = [];
                this.charts[i].clear();
            }
        }

    },
    beforeDestroy() {
        if (this.updateTimer) clearInterval(this.updateTimer);
    }

};
</script>

<style scoped>
@charset "utf-8";

/* CSS Document */
* {
    -webkit-box-sizing: border-box;
    -moz-box-sizing: border-box;
    box-sizing: border-box
}

div {
    /*border: solid 0.5px #fff;*/
}

*,
body {
    padding: 0px;
    margin: 0px;
    font-family: "微软雅黑";
}

body {
    background: url(/static/img_comm/newBg.jpg) no-repeat center center;
    background-size: cover;
    font-size: 10%;
    color: #fff
}

li {
    list-style-type: none;
}

.device-page {
    width: 100%;
    height: 100%;

}

@font-face {
    font-family: electronicFont;
    src: url(/static/font/DS-DIGIT.TTF)
}

i {
    margin: 0px;
    padding: 0px;
    text-indent: 0px;
}

img {
    border: none;
    /* max-width: 100%; */
}

a {
    text-decoration: none;
    color: #399bff;
}

a.active,
a:focus {
    outline: none !important;
    text-decoration: none;
}

ol,
ul,
p,
h1,
h2,
h3,
h4,
h5,
h6 {
    padding: 0;
    margin: 0
}

a:hover {
    color: #06c;
    text-decoration: none !important
}

html,
body {
    height: 100%;
}

.boxbox {
    display: flex;
    overflow-x: auto;
    overflow-y: scroll;
    flex-direction: column;
}

.boxbox::-webkit-scrollbar {
    display: none;
}

.loading {
    position: fixed;
    left: 0;
    top: 0;
    font-size: 16px;
    z-index: 100000000;
    width: 100%;
    height: 100%;
    background: #1a1a1c;
    text-align: center;
}

.loadbox {
    position: absolute;
    width: 160px;
    height: 150px;
    color: #324e93;
    left: 50%;
    top: 50%;
    margin-top: -100px;
    margin-left: -75px;
}

.loadbox img {
    margin: 10px auto;
    display: block;
    width: 40px;
}

.head {
    display: flex;
    /* 启用Flex布局 */
    align-items: center;
    /* 垂直居中 */
    /* height: 1.05rem; */
    height: 15%;
    /* 固定高度（约基于16px的根字体） */
    background: url(/static/img_comm/head_bg.png) no-repeat center center;
    /* 背景图 */
    background-size: 100% 100%;
    /* 全尺寸背景 */
    position: relative;
    /* 为子元素定位提供基准 */

}

.head h1 {
    display: inline-block;
    /* 兼容性处理 */
    color: #fff;
    /* 白色文字 */
    width: 200px;
    /* 固定宽度 */
    text-align: center;
    /* 水平居中 */
    /* font-size: .4rem; */
    font-size: 40px;
    /* ≈16*0.4=6.4px */
    line-height: 80px;
    /* 垂直居中 */
    letter-spacing: -1px;
    /* 紧凑字距 */

    margin-right: 15px;
    /* 替代.title的padding-left */
    flex: 0 0 200px;
    /* 固定宽度，防止伸缩 */
}

.head h1 img {
    width: 150px;
    /* 图标宽度 */
    display: inline-block;
    /* 行内块级显示 */
    vertical-align: middle;
    /* 行内块级显示 */
}

.title {
    display: inline-block;
    color: #fff;
    width: auto;
    /* 自适应宽度 */
    /*padding-left: 15px;    !* 左侧留白 *!*/
    text-align: center;
    justify-content: center;
    font-size: 40px;
    line-height: 80px;
    letter-spacing: -1px;


    flex: 1;
    /* 占据剩余空间 */
    padding-left: 0;
    /* 移除原有左侧内边距 */

}

.time {
    flex: 0 0 auto;
    /* 禁止伸缩，宽度自适应内容 */
    text-align: right;
    /* 右对齐 */
    line-height: 80px;
    color: rgba(255, 255, 255, .7);
    /* 半透明文字 */
    font-size: 30px;
    ;
    /* 小字号 */
    padding-right: 15px;
    /* 右侧留白 */
    font-family: electronicFont;

    margin-left: auto;
    /* 关键：将时间推到最右侧 */


}


.mainbox {
    padding: 0 10px 10px 10px;
    height: calc(100% - 105px);
}

.mainbox>ul {
    margin-left: -10px;
    margin-right: -10px;
    height: 100%
}

.mainbox>ul>li {
    float: left;
    padding: 0 .1rem;
    height: 100%;
    width: 30%
}

.mainbox>ul>li:nth-child(2) {
    width: 40%
}

.boxall {
    height: 100%;
    padding: 0 1% 1% 1%;
    background: rgba(6, 48, 109, 0.8);
    position: relative;
    margin-bottom: 10px;
    z-index: 10;
    overflow: auto;
}

.alltitle {
    font-size: 20px;
    color: #fff;
    line-height: 50px;
    position: relative;
    padding-left: 20px;
}

.alltitle:before {
    position: absolute;
    height: 4px;
    width: 4px;
    background: #49bcf7;
    border-radius: 5px;
    content: "";
    left: 0;
    top: 50%;
    margin-top: -2px;
}

.boxnav {
    height: calc(100% - 50px);
    overflow: hidden;
}

/* calculate部分 */
.boxnav_item {
    display: flex;
    align-items: center;
    height: 10%;
}

.boxnav>ul {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    margin-left: -10px;
    margin-right: -10px;
    height: 100%
}

.boxnav>ul>li {
    height: 47%;
    width: 30%
}

.boxnav>ul>li .echarts {
    height: 70%;
    width: 70%;
    margin: 0 auto 10%;
}

.boxnav>ul>li h3 {
    width: 100%;
    text-align: center;
    font-size: 16px;
    height: 15%;
    line-height: 15%;
}

.boxcontain {
    overflow: scroll;
    height: calc(100% - 50px);
}

.boxcontain::-webkit-scrollbar {
    display: none;
}

.row>li {
    float: left;
    height: 100%;
}

.col-6 {
    width: 50%;
}

.col-3 {
    width: 25%;
}

.col-4 {
    width: 33.33333%;
}

.h100 {
    height: 100%;
}

.tit01 {
    text-align: center;
    color: white;
    font-size: 30px;
    padding: 20px 0 10px 0;
}

.piebox {
    height: calc(100% - 30px);
    position: relative;
}

.piebox:before {
    width: 60px;
    height: 60px;
    content: "";
    border: 1px solid #49bcf7;
    border-radius: 5px;
    position: absolute;
    left: 50%;
    top: 50%;
    margin-left: - 30px;
    margin-top: - 30px;
    opacity: .7;
}

.sqzs {
    margin-right: 10px;
}

.sqzs p {
    padding: 10px 0 10px 0;
    font-size: .22rem;
}

.sqzs h1 {
    height: calc(100% - 65px);
    border-bottom: 1px solid rgba(255, 255, 255, .1);
    border-top: 1px solid rgba(255, 255, 255, .1);
    display: flex;
    align-items: center;
    color: #fef000;
    font-weight: normal;
    letter-spacing: 2px;
    font-size: 50px;
    justify-content: center;
    padding-bottom: 5px;
}

.sqzs h1 span {
    font-size: 80px;
    font-family: Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif;
}

table {
    width: 100%;
    text-align: center;
}

table th {
    font-size: 16px;
    background: rgba(0, 0, 0, .1);
}

table td {
    font-size: 16px;
    color: #c3dbff;
}

table th,
table td {
    border-bottom: 1px solid rgba(255, 255, 255, .1);
    padding: .1rem 0;
}

/* task部分 calculate部分*/
.txt_1 {
    text-align: center;
    font-size: 30px;
    color: #06c;
    padding: 3px 0 2px 0;
}


/* 固定 sidenav，全高 */
.sidenav {
    height: 100%;
    width: 100%;
    position: relative;
    top: 0;
    left: 0;
    overflow-x: hidden;
    padding-top: 5px;
}

/* 为 sidenav 链接和下拉按钮设置样式 */
.sidenav a,
.dropdown-btn {
    padding: 6px 8px 6px 16px;
    text-decoration: none;
    font-size: .2rem;
    color: #1cc39c;
    display: block;
    border: none;
    background: none;
    width: 100%;
    text-align: left;
    cursor: pointer;
    outline: none;
}

/* 鼠标悬停时 */
.sidenav a:hover,
.dropdown-btn:hover {
    color: #f1f1f1;
}


/* 为活动下拉按钮添加一个活动类 */
.active {
    background-color: #f1f1f1;
    color: white;
}

/* 下拉容器（默认隐藏）。 可选：添加较浅的背景颜色和一些左侧填充以更改下拉内容的设计 */
.dropdown-container {
    display: none;
    background-color: none;
    padding-left: 8px;
}

/* 可选：向下插入符号图标样式 */
.fa-caret-down {
    float: right;
    padding-right: 8px;
}

/* 可选：向上插入符号图标样式 */
.fa-caret-up {
    float: right;
    padding-right: 8px;
}

.task_name {
    font-size: .3rem;
    color: #399bff;
    text-align: center;
}

.childbox {
    width: 45%;
    height: 70%;
    /* padding: 0 .2rem .2rem .2rem; */
    background: rgba(61, 189, 240, 0.5);
    position: relative;
    margin-bottom: .15rem;
    /* padding-left: 10%; */
    margin-left: .5rem;
    margin-top: .5rem;
    /* border-radius: 20%; */

}

.count-base {
    position: relative;
    box-sizing: border-box;
}

.count-base {
    float: left;
    /*浮动*/
    width: 100%;
    height: 100%;
    /*background: url('../images/left-top3.jpg') center no-repeat;
background-size:cover;*/
}

/* 边角 */
.left-top,
.right-top,
.left-bottom,
.right-bottom {
    position: absolute;
    width: 13px;
    height: 13px;
}

.left-top {
    left: 0;
    top: 0;
    border-left: solid 2px #045291;
    border-top: solid 2px #045291;
}

.right-top {
    right: 0;
    top: 0;
    border-right: solid 2px #045291;
    border-top: solid 2px #045291;
}

.left-bottom {
    left: 0;
    bottom: 0;
    border-left: solid 2px #045291;
    border-bottom: solid 2px #045291;
}

.right-bottom {
    right: 0;
    bottom: 0;
    border-right: solid 2px #045291;
    border-bottom: solid 2px #045291;
}

.tqdb {
    height: 100%;
}

.tqdb li {
    height: 40%;
    float: left;
    width: 50%;
    text-align: center;
}

.tqdb li div {
    height: calc(100% - 10px);
}

.tqdb li h3 {
    font-size: 13px;
    color: #fff;
}

/* calculate部分 */
/* 改变输入框边框颜色 */
input[type="number"] {
    background-color: rgba(255, 255, 255, 0.5);
    border: 0px;
    /* 这里可以替换为你想要的颜色值 */
}

/* 改变输入框背景颜色 */
input[type="number"]:hover {
    background-color: #81d8e8;
    /* 鼠标悬停时的背景颜色 */
}

input[type="number"]:focus {
    background-color: #DDEEFF;
    /* 输入框获得焦点时的背景颜色 */
}

/* 改变输入框内文本颜色 */
input[type="number"] {
    color: #333;
    /* 文本颜色 */
}

.result {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 50%;
    flex-direction: row;
}

.result_item {
    width: 33%;
    height: 100%;
    /* border: 1px solid black; */
    margin: 5px;
}

.liner {
    height: 30%;
}




/* colony部分 */
/* 添加加号 */
div.has-child::before {
    content: "+";
}

div.has-child>div {
    display: none;
}

/* 只要是展开状态则设置下面的div为block */
div.has-child.expend>div {
    display: block;
}

div.has-child.expend::before {
    content: "-";
}


/* 标题跳转button类 */
/* 悬停添加箭头图标 */
/* 悬停添加箭头图标 */
.niceButton5 {
    align-items: center;
    appearance: none;
    background-color: #1288e7;
    border-radius: 4px;
    border-width: 0;
    box-shadow: rgba(45, 35, 66, 0.2) 0 2px 4px, rgba(45, 35, 66, 0.15) 0 7px 13px -3px, #27408B 0 -3px 0 inset;
    box-sizing: border-box;
    color: #FFF;
    cursor: pointer;
    display: inline-flex;
    font-family: "JetBrains Mono", monospace;
    height: 40px;
    justify-content: center;
    line-height: 1;
    list-style: none;
    overflow: hidden;
    padding-left: 16px;
    padding-right: 16px;
    margin-right: 4px;
    position: relative;
    text-align: left;
    text-decoration: none;
    transition: box-shadow .15s, transform .15s;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
    white-space: nowrap;
    will-change: box-shadow, transform;
    font-size: 15px;
}

.niceButton5:focus {
    box-shadow: #D6D6E7 0 0 0 1.5px inset, rgba(45, 35, 66, 0.4) 0 2px 4px, rgba(45, 35, 66, 0.3) 0 7px 13px -3px, #D6D6E7 0 -3px 0 inset;
}

.niceButton5:hover {
    box-shadow: rgba(45, 35, 66, 0.3) 0 4px 8px, rgba(45, 35, 66, 0.2) 0 7px 13px -3px, #D6D6E7 0 -3px 0 inset;
    transform: translateY(-2px);
}

.niceButton5:active {
    box-shadow: #D6D6E7 0 3px 7px inset;
    transform: translateY(2px);
}

.niceButton6 {
    align-items: center;
    appearance: none;
    background-color: #0b56c7;
    border-radius: 4px;
    border-width: 0;
    box-shadow: rgba(45, 35, 66, 0.2) 0 2px 4px, rgba(45, 35, 66, 0.15) 0 7px 13px -3px, #27408B 0 -3px 0 inset;
    box-sizing: border-box;
    color: #FFF;
    cursor: pointer;
    display: inline-flex;
    font-family: "JetBrains Mono", monospace;
    height: 40px;
    justify-content: center;
    line-height: 1;
    list-style: none;
    overflow: hidden;
    padding-left: 16px;
    padding-right: 16px;
    margin-right: 4px;
    position: relative;
    text-align: left;
    text-decoration: none;
    transition: box-shadow .15s, transform .15s;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
    white-space: nowrap;
    will-change: box-shadow, transform;
    font-size: 15px;
}

.niceButton6:focus {
    box-shadow: #D6D6E7 0 0 0 1.5px inset, rgba(45, 35, 66, 0.4) 0 2px 4px, rgba(45, 35, 66, 0.3) 0 7px 13px -3px, #D6D6E7 0 -3px 0 inset;
}

.niceButton6:hover {
    box-shadow: rgba(45, 35, 66, 0.3) 0 4px 8px, rgba(45, 35, 66, 0.2) 0 7px 13px -3px, #D6D6E7 0 -3px 0 inset;
    transform: translateY(-2px);
}

.niceButton6:active {
    box-shadow: #D6D6E7 0 3px 7px inset;
    transform: translateY(2px);
}

.task-btn {
    display: inline-block;
    border-radius: 2px;
    background-color: #39cccc;
    border: none;
    color: #ffff;
    text-align: center;
    font-size: 14px;
    font-weight: 100;
    padding: 2px;
    height: 100%;
    transition: all 0.5s;
    cursor: pointer;
    margin: 0;
    vertical-align: middle;
}

.task-btn span {
    cursor: pointer;
    display: inline-block;
    position: relative;
    transition: 0.5s;
}

.task-btn:hover {
    background-color: #115cc4;
}

.task-btn:hover span::after {
    opacity: 1;
    right: 0;
}

.div-table {
    padding-top: 10px;
    height: 20px;
}

/* 悬浮窗口 */
.floating-window {
    position: fixed;
    width: 400px;
    height: auto;
    overflow-y: hidden;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    background-color: #ffffff;
    border-radius: 15px;
    color: black;
    font-size: 10px;
    z-index: 9999;
    /* 确保悬浮元素在其他元素之上 */
}

.status-table {
    max-height: 100%;
    /* overflow-y: scroll; */
    overflow-y: auto;
    display: block;
    flex-wrap: wrap;
    justify-content: center;
}

.status-table::-webkit-scrollbar {
    display: none;
}

.status-table tbody tr td img {
    max-width: 100%;
    /* 宽度不超过td */
    height: auto;
    /* 保持纵横比 */
    display: block;
    /* 避免图片默认的inline间距 */
}

/* 图片点击放大显示效果 */
.model {
    display: none;
    position: fixed;
    z-index: 9999;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.8);
}

.model-image {
    display: block;
    max-width: auto;
    max-height: 90%;
    margin: auto;
    margin-top: 2%;
}

.chosen {
    background-color: #005396;
    font-weight: 1000;
}

.chosen:hover {
    transform: none;
    box-shadow: none;
}
</style>
