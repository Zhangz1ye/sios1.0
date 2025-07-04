$(window).load(function () {
    $(".loading").fadeOut()
    let w, r;
    function startWorker() {
        if (typeof (Worker) !== "undefined")
            // 浏览器支持WebWorker, 新建 WebWorker程序----实时数据收集和写入
            if (typeof (w) == "undefined")
                w = new Worker("/static/js/front_main_webworker.js");
            else
                alert("Sorry! No Web Worker support.");
    }

    
      
    function stopStatusWorker() {
        r.terminate()
        r = undefined
    }
    function stopWorker() {
        w.terminate();
        w = undefined;
    }


    //startWorker();
    startStatusWorker();
})

$(function () {
    let host_data;
    let device_data;
    let device_realtime_data;
    window.device_chosen_id = undefined;
    let hostInterval, echart_1_totalInterval, echart_2_totalInterval, echart_3_totalInterval, echart_4_totalInterval, echart_5_totalInterval, echart_6_totalInterval;
    
    dataLoad()
    echart_1_total()
    echart_2_total()
    echart_3_total()
    echart_4_total()
    echart_5_total()
    echart_6_total()

    echart_1_single()
    echart_2_single()
    echart_3_single()
    echart_4_single()
    echart_5_single()
    echart_6_single()

    function clear(){
        clearInterval(hostInterval);
        clearInterval(echart_1_totalInterval);
        clearInterval(echart_2_totalInterval);
        clearInterval(echart_3_totalInterval);
        clearInterval(echart_4_totalInterval);
        clearInterval(echart_5_totalInterval);
        clearInterval(echart_6_totalInterval);
    }

    function dataLoad() {
        function getHostandDeviceInfo() {
            // 读取主机数据
            a = $.ajax({
                url: "/HostInfo",//json文件位置，文件名
                type: "GET",//请求方式为get
                dataType: "json", //返回数据格式为json
                async: true,
                success: function (data) {//请求成功完成后要执行的方法
                    host_data = data;
                }
            });

            if (device_chosen_id != undefined) {
                // 读取设备实时数据
                a = $.ajax({
                    url: "/CSP/main/DeviceRealTimeInfo/"+ device_chosen_id ,
                    //+ device_chosen_id,
                    type: "POST",//请求方式为post
                    dataType: "json", //返回数据格式为json
                    async: false,
                    success: function (data) {//请求成功完成后要执行的方法
                        device_realtime_data = data;
                    }
                });
                data = a.responseText;

                device_realtime_data = $.parseJSON(data);  // object数组类型
                console.log(device_realtime_data);
                processDeviceRealtimeData();
                // 读取设备数据
                a = $.ajax({
                    url: "/CSP/main/DeviceInfo/"+ device_chosen_id ,
                    // + device_chosen_id,//json文件位置，文件名
                    type: "POST",//请求方式为post
                    dataType: "json", //返回数据格式为json
                    async: false,
                    success: function (data) {//请求成功完成后要执行的方法
                        device_data = data;
                    }
                });
                data = a.responseText;
                //device_data = $.parseJSON(data);  // object数组类型
                //var AId =  new BMapGL.InfoWindow('id:'+devicesData[i].DNo, opts).content[3];
                showDeviceInfo(device_data);
            }
        }
        ////getHostandDeviceInfo();
        function processDeviceRealtimeData() {
            if (device_realtime_data) {
                console.log("设备实时数据：", device_realtime_data);
    
                // 示例：更新页面上的某些元素
                $("#DeviceCPU").text("CPU 使用率：" + device_realtime_data.CPU_used + "%");
                $("#DeviceMemory").text("内存使用率：" + device_realtime_data.Mem_used + "%");
                $("#DeviceBattery").text("电池电量：" + device_realtime_data.Battery + "%");
            } else {
                console.warn("设备实时数据为空或未定义！");
            }
        }

        hostInterval=setInterval(getHostandDeviceInfo,1000);


    }

    // 获取对应id 的算法 的算法名称
    function callPythonAlgorithm(id) {
        fetch("/CSP/calculate/" + id)
            .then(response => response.text())
            .then(data => {
                $("#DAlgorithm").innerHTML = "算法：" + data
            });
    }
    // 显示设备的基本信息和任务及算法、集群等信息
    //function showDeviceInfo(device_data) {
    function showDeviceInfo(device_data) {
        // 使用原生 JavaScript 获取元素并更新内容
        document.getElementById("DNo").innerText = "No：" + device_data.DNo;
        document.getElementById("DType").innerText = "类型：" + device_data.Class;
        document.getElementById("DRole").innerText = "角色：" + device_data.role;
        document.getElementById("DModel").innerText = "型号：" + device_data.model;
        document.getElementById("DTeam").innerText = "团队：" + device_data.team;
        document.getElementById("DColony").innerText = "集群：" + device_data.colony;
    
        document.getElementById("DCoordination").innerText = "坐标：(" + device_data.X_Coordinate + ", " + device_data.Y_Coordinate + ")";
        document.getElementById("DMaximumSpeed").innerText = "最快水平速度：" + device_data.maxSpeed + "m/s";
        document.getElementById("DSensorDist").innerText = "感知距离：" + device_data.SensorDist + "m";
    }
    //}


    function echart_1_total() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart1-total'));
        option = {
            title: {
                text: '0%',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '14'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                },
                data: [{
                    value: 0,
                    name: '01',
                }, {
                    name: '未使用',
                    value: 100
                }]
            }]

        }
        // 使用刚指定的配置项和数据显示图表。
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        echart_1_totalInterval=setInterval(function () {
            option = {
                title: {
                    text: host_data.CPU_used + '%',
                },
                series: [{
                    data: [{
                        value: parseInt(host_data.CPU_used),
                        name: '01',
                        itemStyle: {
                            normal: {
                                color: { // 完成的圆环的颜色
                                    colorStops: [{
                                        offset: 0,
                                        color: '#00cefc' // 0% 处的颜色
                                    }, {
                                        offset: 1,
                                        color: '#367bec' // 100% 处的颜色
                                    }]
                                },
                                label: { show: false },
                                labelLine: { show: false }
                            }
                        }
                    }, {
                        name: '86',
                        value: 100 - parseInt(host_data.CPU_used)
                    }]

                }]
            }
            myChart.setOption(option, false);
        }, 1000);
    }
    function echart_2_total() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart2-total'));
        option = {
            title: {
                text: '0%',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '14'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                },
                data: [{
                    value: 0,
                    name: '01',
                }, {
                    name: '未使用',
                    value: 100
                }]
            }]

        }
        // 使用刚指定的配置项和数据显示图表。
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        echart_2_totalInterval=setInterval(function () {
            option = {
                title: {
                    text: host_data.Mem_used_percent + '%',
                },
                series: [{
                    data: [{
                        value: parseInt(host_data.Mem_used_percent),
                        name: '01',
                        itemStyle: {
                            normal: {
                                color: { // 完成的圆环的颜色
                                    colorStops: [{
                                        offset: 0,
                                        color: '#00cefc' // 0% 处的颜色
                                    }, {
                                        offset: 1,
                                        color: '#367bec' // 100% 处的颜色
                                    }]
                                },
                                label: { show: false },
                                labelLine: { show: false }
                            }
                        }
                    }, {
                        name: '86',
                        value: 100 - parseInt(host_data.Mem_used_percent)
                    }]

                }]
            }
            myChart.setOption(option, false);
        }, 1000);
    }
    function echart_3_total() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart3-total'));
        option = {
            title: {
                text: '0%',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '14'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                },
                data: [{
                    value: 0,
                    name: '01',
                }, {
                    name: '未使用',
                    value: 100
                }]
            }]

        }
        // 使用刚指定的配置项和数据显示图表。
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        echart_3_totalInterval=setInterval(function () {
            option = {
                title: {
                    text: host_data.Disk_used + '%',
                },
                series: [{
                    data: [{
                        value: parseInt(host_data.Disk_used),
                        name: '01',
                        itemStyle: {
                            normal: {
                                color: { // 完成的圆环的颜色
                                    colorStops: [{
                                        offset: 0,
                                        color: '#00cefc' // 0% 处的颜色
                                    }, {
                                        offset: 1,
                                        color: '#367bec' // 100% 处的颜色
                                    }]
                                },
                                label: { show: false },
                                labelLine: { show: false }
                            }
                        }
                    }, {
                        name: '86',
                        value: 100 - parseInt(host_data.Disk_used)
                    }]
                }]
            }
            myChart.setOption(option, false);
        }, 1000);
    }
    function echart_4_total() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart4-total'));
        option = {
            title: {
                text: '0',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '14'
                }
            }

        }
        // 使用刚指定的配置项和数据显示图表。
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        echart_4_totalInterval=setInterval(function () {
            option = {
                title: {
                    text: host_data.BandWidth + '\nbit/s',
                    x: 'center',
                    y: 'center',
                    textStyle: {
                        fontWeight: 'normal',
                        color: '#1db7e5',
                        fontSize: '14'
                    }
                }
            }
            myChart.setOption(option);
        }, 1000);
    }
    function echart_5_total() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart5-total'));
        option = {
            title: {
                text: '0%',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '15'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                },
                data: [{
                    value: 0,
                    name: '已使用',
                    itemStyle: {
                        normal: {
                            color: { // 完成的圆环的颜色
                                colorStops: [{
                                    offset: 0,
                                    color: '#00cefc' // 0% 处的颜色
                                }, {
                                    offset: 1,
                                    color: '#367bec' // 100% 处的颜色
                                }]
                            },
                            label: { show: false },
                            labelLine: { show: false }
                        }
                    }
                }, {
                    name: '未使用',
                    value: 100
                }]

            }]

        }
        // 使用刚指定的配置项和数据显示图表。
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        echart_5_totalInterval=setInterval(function () {
            option = {
                title: {
                    text: host_data.Battery + '%',
                },
                series: [{
                    data: [{
                        value: parseInt(host_data.Battery),
                        name: '01',
                        itemStyle: {
                            normal: {
                                color: { // 完成的圆环的颜色
                                    colorStops: [{
                                        offset: 0,
                                        color: '#00cefc' // 0% 处的颜色
                                    }, {
                                        offset: 1,
                                        color: '#367bec' // 100% 处的颜色
                                    }]
                                },
                                label: { show: false },
                                labelLine: { show: false }
                            }
                        }
                    }, {
                        name: '86',
                        value: 100 - parseInt(host_data.Battery)
                    }]

                }]
            }
            myChart.setOption(option, false);
        }, 1000);
    }
    function echart_6_total() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart6-total'));
        option = {
            title: {
                text: '0%',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '14'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                },
                data: [{
                    value: 0,
                    name: '已使用',
                    itemStyle: {
                        normal: {
                            color: { // 完成的圆环的颜色
                                colorStops: [{
                                    offset: 0,
                                    color: '#00cefc' // 0% 处的颜色
                                }, {
                                    offset: 1,
                                    color: '#367bec' // 100% 处的颜色
                                }]
                            },
                            label: { show: false },
                            labelLine: { show: false }
                        }
                    }
                }, {
                    name: '未使用',
                    value: 100
                }]

            }]

        }
        // 使用刚指定的配置项和数据显示图表。
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        echart_6_totalInterval=setInterval(function () {
            option = {
                title: {
                    text: host_data.GPU_used + '%',
                },
                series: [{
                    data: [{
                        value: parseInt(host_data.GPU_used),
                        name: '01',
                        itemStyle: {
                            normal: {
                                color: { // 完成的圆环的颜色
                                    colorStops: [{
                                        offset: 0,
                                        color: '#00cefc' // 0% 处的颜色
                                    }, {
                                        offset: 1,
                                        color: '#367bec' // 100% 处的颜色
                                    }]
                                },
                                label: { show: false },
                                labelLine: { show: false }
                            }
                        }
                    }, {
                        name: '86',
                        value: 100 - parseInt(host_data.GPU_used)
                    }]

                }]
            }
            myChart.setOption(option, false);
        }, 1000);
    }

    function echart_1_single() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart1-single'));
        option = {
            title: {
                text: '0%',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '14'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                },
                data: [{
                    value: 0,
                    name: '01',
                }, {
                    name: '未使用',
                    value: 100
                }]
            }]

        }
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        setInterval(function () {
            if (device_chosen_id != undefined) {
                option = {
                    title: {
                        text: device_realtime_data.CPU_used + '%',
                    },
                    series: [{
                        data: [{
                            value: parseInt(device_realtime_data.CPU_used),
                            name: '01',
                            itemStyle: {
                                normal: {
                                    color: { // 完成的圆环的颜色
                                        colorStops: [{
                                            offset: 0,
                                            color: '#00cefc' // 0% 处的颜色
                                        }, {
                                            offset: 1,
                                            color: '#367bec' // 100% 处的颜色
                                        }]
                                    },
                                    label: { show: false },
                                    labelLine: { show: false }
                                }
                            }
                        }, {
                            name: '86',
                            value: 100 - parseInt(device_realtime_data.CPU_used)
                        }]

                    }]
                }
                myChart.setOption(option, false);
            }

        }, 1000);
    }
    function echart_2_single() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart2-single'));
        option = {
            title: {
                text: '0%',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '14'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                },
                data: [{
                    value: 0,
                    name: '01',
                }, {
                    name: '未使用',
                    value: 100
                }]
            }]

        }
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });

        setInterval(function () {
            if (device_chosen_id != undefined) {
                option = {
                    title: {
                        text: device_realtime_data.Mem_used + '%',

                    },
                    series: [{
                        data: [{
                            value: parseInt(device_realtime_data.Mem_used),
                            name: '01',
                            itemStyle: {
                                normal: {
                                    color: { // 完成的圆环的颜色
                                        colorStops: [{
                                            offset: 0,
                                            color: '#00cefc' // 0% 处的颜色
                                        }, {
                                            offset: 1,
                                            color: '#367bec' // 100% 处的颜色
                                        }]
                                    },
                                    label: { show: false },
                                    labelLine: { show: false }
                                }
                            }
                        }, {
                            name: '86',
                            value: 100 - parseInt(device_realtime_data.Mem_used)
                        }]

                    }]
                }

                myChart.setOption(option, false);
            }
        }, 1000);
    }
    function echart_3_single() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart3-single'));
        option = {
            title: {
                text: '0%',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '14'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                },
                data: [{
                    value: 0,
                    name: '01',
                }, {
                    name: '未使用',
                    value: 100
                }]
            }]

        }
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        setInterval(function () {
            //var Battery = document.getElementById("echart5-single").nextSibling.nextSibling.innerHTML;

            if (device_chosen_id != undefined) {
                option = {
                    title: {
                        text: device_realtime_data.SD_used + '%',
                    },
                    series: [{
                        data: [{
                            value: parseInt(device_realtime_data.SD_used),
                            name: '01',
                            itemStyle: {
                                normal: {
                                    color: { // 完成的圆环的颜色
                                        colorStops: [{
                                            offset: 0,
                                            color: '#00cefc' // 0% 处的颜色
                                        }, {
                                            offset: 1,
                                            color: '#367bec' // 100% 处的颜色
                                        }]
                                    },
                                    label: { show: false },
                                    labelLine: { show: false }
                                }
                            }
                        }, {
                            name: '86',
                            value: 100 - parseInt(device_realtime_data.SD_used)
                        }]

                    }]
                }
                myChart.setOption(option, false);
            }
        }, 1000);
    }
    function echart_4_single() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart4-single'));
        option = {
            title: {
                text: '0',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '14'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                }
            }]

        }
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        setInterval(function () {
            if (device_chosen_id != undefined) {
                option = {
                    title: {
                        text: device_realtime_data.BandWidth,
                        x: 'center',
                        y: 'center',
                        textStyle: {
                            fontWeight: 'normal',
                            color: '#1db7e5',
                            fontSize: '12'
                        }
                    }
                }
                myChart.setOption(option, false);
            }
        }, 1000);
    }
    function echart_5_single() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart5-single'));
        option = {
            title: {
                text: '0%',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '14'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                },
                data: [{
                    value: 0,
                    name: '01',
                }, {
                    name: '未使用',
                    value: 100
                }]
            }]

        }
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        setInterval(function () {
            //var Battery = document.getElementById("echart5-single").nextSibling.nextSibling.innerHTML;

            if (device_chosen_id != undefined) {
                option = {
                    title: {
                        text: device_realtime_data.Battery + '%',
                    },
                    series: [{
                        data: [{
                            value: parseInt(device_realtime_data.Battery),
                            name: '01',
                            itemStyle: {
                                normal: {
                                    color: { // 完成的圆环的颜色
                                        colorStops: [{
                                            offset: 0,
                                            color: '#00cefc' // 0% 处的颜色
                                        }, {
                                            offset: 1,
                                            color: '#367bec' // 100% 处的颜色
                                        }]
                                    },
                                    label: { show: false },
                                    labelLine: { show: false }
                                }
                            }
                        }, {
                            name: '86',
                            value: 100 - parseInt(device_realtime_data.Battery)
                        }]

                    }]
                }
                myChart.setOption(option, false);
            }
        }, 1000);
    }
    function echart_6_single() {
        // 基于准备好的dom，初始化echarts实例
        var myChart = echarts.init(document.getElementById('echart6-single'));
        option = {
            title: {
                text: '0',
                x: 'center',
                y: 'center',
                textStyle: {
                    fontWeight: 'normal',
                    color: '#1db7e5',
                    fontSize: '15'
                }
            },
            color: ['rgba(176, 212, 251, .1)'],
            series: [{
                name: 'Line 1',
                type: 'pie',
                clockWise: true,
                radius: ['75%', '85%'],
                itemStyle: {
                    normal: {
                        label: { show: false },
                        labelLine: { show: false },
                    }
                }
            }]

        }
        myChart.setOption(option);
        window.addEventListener("resize", function () {
            myChart.resize();
        });
        setInterval(function () {
            if (device_chosen_id != undefined) {
                option = {
                    title: {
                        text: device_realtime_data.Temperature,
                        x: 'center',
                        y: 'center',
                        textStyle: {
                            fontWeight: 'normal',
                            color: '#1db7e5',
                            fontSize: '15'
                        }
                    }
                }
                myChart.setOption(option, false);
            }
        }, 1000);
    }

})

window.onunload = function () {
    //stopWorker();
    stopStatusWorker();
    clear();
};