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
                label: {show: false},
                labelLine: {show: false},
            }
        }
      }]
  
      }
    myChart.setOption(option);
    window.addEventListener("resize",function(){
        myChart.resize();
    });
    setInterval(function(){
          option = {
          title: {
            text: device_realtime_data.CPU_used+'%',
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
                            label: {show: false},
                            labelLine: {show: false}
                        }
                    }
                }, {
                    name: '86',
                    value: 100-parseInt(device_realtime_data.CPU_used)
                }]
  
          }]
      }
          myChart.setOption(option, false);
    },5000);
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
                label: {show: false},
                labelLine: {show: false},
            }
        }
      }]
  
      }
    myChart.setOption(option);
    window.addEventListener("resize",function(){
        myChart.resize();
    });
  
    setInterval(function(){
          option = {
          title: {
            text: device_realtime_data.Mem_used+'%',
  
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
                            label: {show: false},
                            labelLine: {show: false}
                        }
                    }
                }, {
                    name: '86',
                    value: 100-parseInt(device_realtime_data.Mem_used)
                }]
  
          }]
      }
  
          myChart.setOption(option, false);
    },5000);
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
                label: {show: false},
                labelLine: {show: false},
            }
        }
      }]
  
      }
    myChart.setOption(option);
    window.addEventListener("resize",function(){
        myChart.resize();
    });
    setInterval(function(){
          option = {
          title: {
            text: device_realtime_data.Disk_used+'%',
          },
          series: [{
                data: [{
                    value: parseInt(device_realtime_data.Disk_used),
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
                            label: {show: false},
                            labelLine: {show: false}
                        }
                    }
                }, {
                    name: '86',
                    value: 100-parseInt(device_realtime_data.Disk_used)
                }]
  
          }]
      }
          myChart.setOption(option, false);
    },5000);
  }
  function echart_4_single() {
    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(document.getElementById('echart4-single'));
    option = {
      title: {
        text: '0bps',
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
                label: {show: false},
                labelLine: {show: false},
            }
        }
      }]
  
      }
    myChart.setOption(option);
    window.addEventListener("resize",function(){
        myChart.resize();
    });
    setInterval(function(){
        bandwidth = device_realtime_data.bandwidth
        if(device_realtime_data.bandwidth/1024>=1){
            bandwidth=(device_realtime_data.bandwidth/1024).toFixed(1).toString()+'K'
        }else if(device_realtime_data.bandwidth/1024/1024>=1){
            bandwidth=(device_realtime_data.bandwidth/1024/1024).toFixed(1).toString()+'M'
        }
      option = {
          title: {
            text: bandwidth+'bps',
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
    },5000);
  }
  function echart_5_single() {
    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(document.getElementById('echart5-single'));
    option = {
      title: {
        text: '0℃',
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
                label: {show: false},
                labelLine: {show: false},
            }
        }
      }]
  
      }
    myChart.setOption(option);
    window.addEventListener("resize",function(){
        myChart.resize();
    });
    setInterval(function(){
      //var Battery = document.getElementById("echart5-single").nextSibling.nextSibling.innerHTML;
          option = {
          title: {
            text: device_realtime_data.GPU_temperature+'℃',
          }
      }
          myChart.setOption(option, false);
    },5000);
  }
  function echart_6_single() {
    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(document.getElementById('echart6-single'));
    option = {
      title: {
        text: '0℃',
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
                label: {show: false},
                labelLine: {show: false},
            }
        }
      }]
  
      }
    myChart.setOption(option);
    window.addEventListener("resize",function(){
        myChart.resize();
    });
    setInterval(function(){
      option = {
          title: {
            text: device_realtime_data.CPU_temperature+'℃',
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
    },5000);
  }
  function echart_lidar(id){
  var myChart = echarts.init(document.getElementById(id));
  var data;
  infoInterval = setInterval(function(){
      // 1.创建一个异步对象
      let xhr1 = new XMLHttpRequest()
      // 2.1 设置请求方式 和 请求url地址
      xhr1.open('POST', 'http://127.0.0.1:5022/lidarprovider')
      // 2.2 发起请
      xhr1.send()
      // 3.接收响应：如果请求成功，就更新device_realtime_data
      xhr1.onload = function() {
      console.log(JSON.parse(xhr1.responseText))
      dict = JSON.parse(xhr1.responseText);
      data = dict;
      myChart.setOption({
        title: {
          text: "雷达数据图",
          textStyle: {
            fontSize: '15'
          }
        },
        legend: {
          data: ['最近点'],
          left: "right"
        },
        polar: {
          center: ['50%', '50%']
        },
        tooltip: {
          formatter: function(params) {
            return (
              params.value[2] +
              ' commits in ' +
              angles[params.value[0]] +
              ' of ' +
              params.value[1]
            );
          }
        },
        radiusAxis: {
          type: 'value',
          axisLine: {
            show: false
          },
          axisLabel: {
            rotate: 0,
            textStyle: {
              fontSize: '8'
            }
          },
        },
        angleAxis: {
          type: 'value',
          boundaryGap: false,
          splitLine: {
            show: false
          },
          axisLine: {
            show: false
          },
          axisLabel: {
            textStyle: {
              fontSize: '8'
            }
          },
        },
        series: {
          name: "最近点",
          type: "line", // 更改为 line
          coordinateSystem: 'polar',
          data: data.result,
          symbol: 'none', // 折线图通常不显示符号（点）
          lineStyle: {
            width: 2,
            color: '#ff4500'
          }
        }
      });
    };
  },1000);
}