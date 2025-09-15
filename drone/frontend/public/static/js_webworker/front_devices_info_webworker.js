var interval=undefined;
var colorList = ['#e6194B', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#42d4f4', '#f032e6', '#fabed4', '#469990', '#dcbeff', '#9A6324', '#fffac8', '#800000', '#aaffc3', '#000075', '#a9a9a9', '#ffffff'];
addEventListener('message', e => {
    // 获取主线程发送过来的设备check列表信息
    var dev_checklist = e.data[0];
    if(dev_checklist.length==0){
        if(typeof(interval)!="undefined"){
            console.log(typeof(interval))
            clearInterval(interval);
            interval=undefined;
        }
        option0 = {
          title: {
            text: "设备CPU使用率(%)",
            x: 'center',
            textStyle: {
              fontWeight: 'normal',
              color: '#ffffff',
              fontSize: '10'
            }
          },
          tooltip: {
            trigger: 'axis',
            confine: true
          },
          grid: {
            top:'17%',
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true,
            color: '#ffffff'
          },
          toolbox: {
            feature: {
              saveAsImage: {}
            },
            textStyle: {
                      color: "#fff",
                      fontSize: 5
                    },
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            axisLabel: {
               show: true,
                textStyle: {
                  color: '#c3dbff',  //更改坐标轴文字颜色
                  fontSize : 10      //更改坐标轴文字大小
                }
             },
             axisLine:{
                 lineStyle:{
                    color:'#ffffff' //更改坐标轴颜色
             }
            }
          },
          yAxis: {
            type: 'value',
            scale:true,
            axisLabel: {
               show: true,
                textStyle: {
                  color: '#c3dbff',  //更改坐标轴文字颜色
                  fontSize : 10      //更改坐标轴文字大小
                }
             },
             axisLine:{
                 lineStyle:{
                    color:'#ffffff' //更改坐标轴颜色
                 }
             }
          }
        };
        option1 = {
                      title: {
                        text: "设备内存使用率(%)",
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
        option2 = {
                      title: {
                        text: "设备SD卡使用率(%)",
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
        option3 = {
                      title: {
                        text: "设备带宽(bit/s)",
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
        option4 = {
                      title: {
                        text: "设备电量(%)",
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
        option5 = {
                      title: {
                        text: "设备温度曲线(℃)",
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
        postMessage([option0,option1,option2,option3,option4,option5]);
        return
    }
    // 创建表单对象
    var fd = new FormData();
    fd.append('dev_checklist', dev_checklist);
    // fetch发送给端口/upload_dev_checklist
        fetch('/upload_dev_checklist', {
            method: 'POST',
            body: fd
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error uploading files');
            }
            let realTimeData;
            async function main() {
              realTimeData = await response.json();
              if(typeof(realTimeData)!="undefined"){
                console.log(realTimeData);
                console.log(typeof(realTimeData));
                let i = 0;
                for(;i<realTimeData.length;i++){
                    if(realTimeData[i].length==0){
                        realTimeData.splice(i, 1);
                        i--;
                    }
                }
                if(realTimeData.length>0){
                    var date = realTimeData[0][realTimeData[0].length-1].RecordTime.substring(0, realTimeData[0][realTimeData[0].length-1].RecordTime.indexOf(' '));
                    option0 = {
          title: {
            text: "设备CPU使用率(%) "+date,
            x: 'center',
            textStyle: {
              fontWeight: 'normal',
              color: '#ffffff',
              fontSize: '10'
            }
          },
          tooltip: {
            trigger: 'axis',
            confine: true
          },
          grid: {
            top:'17%',
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true,
            color: '#ffffff'
          },
          toolbox: {
            feature: {
              saveAsImage: {}
            },
            textStyle: {
                      color: "#fff",
                      fontSize: 5
                    },
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: realTimeData[0].map((row) => {
                            return row.RecordTime;
                        }).map(function (str) {
                            var index = str.lastIndexOf(' ')
                            return str.substring(index+1, str.length);
                        }),
            axisLabel: {
               show: true,
                textStyle: {
                  color: '#c3dbff',  //更改坐标轴文字颜色
                  fontSize : 10      //更改坐标轴文字大小
                }
             },
             axisLine:{
                 lineStyle:{
                    color:'#ffffff' //更改坐标轴颜色
             }
            }
          },
          yAxis: {
            type: 'value',
            scale:true,
            axisLabel: {
               show: true,
                textStyle: {
                  color: '#c3dbff',  //更改坐标轴文字颜色
                  fontSize : 10      //更改坐标轴文字大小
                }
             },
             axisLine:{
                 lineStyle:{
                    color:'#ffffff' //更改坐标轴颜色
                 }
             }
          },
          series:
            realTimeData.map((device, index)=>{
                return {
                    name: device[0].name,
                    type: 'line',
                    itemStyle: {
                      color: colorList[index % (colorList.length-1)]
                    },
                    data: device.map((row)=>{
                        return row['CPU_used']
                    })
                }
            })
        };
                    option1 = {
                  title: {
                    text: "设备内存使用率(%) "+date,
                    x: 'center',
                    textStyle: {
                      fontWeight: 'normal',
                      color: '#ffffff',
                      fontSize: '10'
                    }
                  },
                  tooltip: {
                    trigger: 'axis',
                    confine: true
                  },
                  grid: {
                    top:'17%',
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true,
                    color: '#ffffff'
                  },
                  toolbox: {
                    feature: {
                      saveAsImage: {}
                    },
                    textStyle: {
                              color: "#fff",
                              fontSize: 5
                            },
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: realTimeData[0].map((row) => {
                                    return row.RecordTime;
                                }).map(function (str) {
                                    var index = str.lastIndexOf(' ')
                                    return str.substring(index+1, str.length);
                                }),
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                     }
                    }
                  },
                  yAxis: {
                    type: 'value',
                    scale:true,
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                         }
                     }
                  },
                  series:
                    realTimeData.map((device,index)=>{
                        return {
                            name: device[0].name,
                            type: 'line',
                            itemStyle: {
                              color: colorList[index % (colorList.length-1)]
                            },
                            data: device.map((row)=>{
                                return row['Mem_used']
                            })
                        }
                    })
                };
                    option2 = {
                  title: {
                    text: "设备SD卡使用率(%) "+date,
                    x: 'center',
                    textStyle: {
                      fontWeight: 'normal',
                      color: '#ffffff',
                      fontSize: '10'
                    }
                  },
                  tooltip: {
                    trigger: 'axis',
                    confine: true
                  },
                  grid: {
                    top:'17%',
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true,
                    color: '#ffffff'
                  },
                  toolbox: {
                    feature: {
                      saveAsImage: {}
                    },
                    textStyle: {
                              color: "#fff",
                              fontSize: 5
                            },
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: realTimeData[0].map((row) => {
                                    return row.RecordTime;
                                }).map(function (str) {
                                    var index = str.lastIndexOf(' ')
                                    return str.substring(index+1, str.length);
                                }),
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                     }
                    }
                  },
                  yAxis: {
                    type: 'value',
                    scale:true,
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                         }
                     }
                  },
                  series:
                    realTimeData.map((device,index)=>{
                        return {
                            name: device[0].name,
                            type: 'line',
                            itemStyle: {
                              color: colorList[index % (colorList.length-1)]
                            },
                            data: device.map((row)=>{
                                return row['SD_used']
                            })
                        }
                    })
                };
                    option3 = {
                  title: {
                    text: "设备带宽(bit/s) "+date,
                    x: 'center',
                    textStyle: {
                      fontWeight: 'normal',
                      color: '#ffffff',
                      fontSize: '10'
                    }
                  },
                  tooltip: {
                    trigger: 'axis',
                    confine: true
                  },
                  grid: {
                    top:'17%',
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true,
                    color: '#ffffff'
                  },
                  toolbox: {
                    feature: {
                      saveAsImage: {}
                    },
                    textStyle: {
                              color: "#fff",
                              fontSize: 5
                            },
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: realTimeData[0].map((row) => {
                                    return row.RecordTime;
                                }).map(function (str) {
                                    var index = str.lastIndexOf(' ')
                                    return str.substring(index+1, str.length);
                                }),
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                     }
                    }
                  },
                  yAxis: {
                    type: 'value',
                    scale:true,
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                         }
                     }
                  },
                  series:
                    realTimeData.map((device,index)=>{
                        return {
                            name: device[0].name,
                            type: 'line',
                            itemStyle: {
                              color: colorList[index % (colorList.length-1)]
                            },
                            data: device.map((row)=>{
                                return row['Bandwidth']
                            })
                        }
                    })
                };
                    option4 = {
                  title: {
                    text: "设备电量(%) "+date,
                    x: 'center',
                    textStyle: {
                      fontWeight: 'normal',
                      color: '#ffffff',
                      fontSize: '10'
                    }
                  },
                  tooltip: {
                    trigger: 'axis',
                    confine: true
                  },
                  grid: {
                    top:'17%',
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true,
                    color: '#ffffff'
                  },
                  toolbox: {
                    feature: {
                      saveAsImage: {}
                    },
                    textStyle: {
                              color: "#fff",
                              fontSize: 5
                            },
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: realTimeData[0].map((row) => {
                                    return row.RecordTime;
                                }).map(function (str) {
                                    var index = str.lastIndexOf(' ')
                                    return str.substring(index+1, str.length);
                                }),
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                     }
                    }
                  },
                  yAxis: {
                    type: 'value',
                    scale:true,
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                         }
                     }
                  },
                  series:
                    realTimeData.map((device,index)=>{
                        return {
                            name: device[0].name,
                            type: 'line',
                            itemStyle: {
                              color: colorList[index % (colorList.length-1)]
                            },
                            data: device.map((row)=>{
                                return row['Battery']
                            })
                        }
                    })
                };
                    option5 = {
                  title: {
                    text: "设备温度曲线(℃) "+date,
                    x: 'center',
                    textStyle: {
                      fontWeight: 'normal',
                      color: '#ffffff',
                      fontSize: '10'
                    }
                  },
                  tooltip: {
                    trigger: 'axis',
                    confine: true
                  },
                  grid: {
                    top:'17%',
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true,
                    color: '#ffffff'
                  },
                  toolbox: {
                    feature: {
                      saveAsImage: {}
                    },
                    textStyle: {
                              color: "#fff",
                              fontSize: 5
                            },
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: realTimeData[0].map((row) => {
                                    return row.RecordTime;
                                }).map(function (str) {
                                    var index = str.lastIndexOf(' ')
                                    return str.substring(index+1, str.length);
                                }),
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                     }
                    }
                  },
                  yAxis: {
                    type: 'value',
                    scale:true,
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                         }
                     }
                  },
                  series:
                    realTimeData.map((device,index)=>{
                        return {
                            name: device[0].name,
                            type: 'line',
                            itemStyle: {
                              color: colorList[index % (colorList.length-1)]
                            },
                            data: device.map((row)=>{
                                return row['Temperature']
                            })
                        }
                    })
                };
                }else{
                    option0 = {
          title: {
            text: "设备CPU使用率(%) "+date,
            x: 'center',
            textStyle: {
              fontWeight: 'normal',
              color: '#ffffff',
              fontSize: '10'
            }
          },
          tooltip: {
            trigger: 'axis',
            confine: true
          },
          grid: {
            top:'17%',
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true,
            color: '#ffffff'
          },
          toolbox: {
            feature: {
              saveAsImage: {}
            },
            textStyle: {
                      color: "#fff",
                      fontSize: 5
                    },
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            axisLabel: {
               show: true,
                textStyle: {
                  color: '#c3dbff',  //更改坐标轴文字颜色
                  fontSize : 10      //更改坐标轴文字大小
                }
             },
             axisLine:{
                 lineStyle:{
                    color:'#ffffff' //更改坐标轴颜色
             }
            }
          },
          yAxis: {
            type: 'value',
            scale:true,
            axisLabel: {
               show: true,
                textStyle: {
                  color: '#c3dbff',  //更改坐标轴文字颜色
                  fontSize : 10      //更改坐标轴文字大小
                }
             },
             axisLine:{
                 lineStyle:{
                    color:'#ffffff' //更改坐标轴颜色
                 }
             }
          }
        };
                    option1 = {
                      title: {
                        text: "设备内存使用率(%) "+date,
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
                    option2 = {
                      title: {
                        text: "设备SD卡使用率(%) "+date,
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
                    option3 = {
                      title: {
                        text: "设备带宽(bit/s) "+date,
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
                    option4 = {
                      title: {
                        text: "设备电量(%) "+date,
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
                    option5 = {
                      title: {
                        text: "设备温度曲线(℃) "+date,
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
                }
                postMessage([option0,option1,option2,option3,option4,option5]);
              }
            }
            main()
        })
        .catch(error => {
            console.error('Error:', error);
        });
    // 如果interval已存在，销毁interval
    if(typeof(interval)!="undefined"){
        console.log(typeof(interval))
        clearInterval(interval);
        interval=undefined;
    }
    // 每隔5秒获取一次数据
    interval = setInterval(function(){
        // fetch发送给端口/upload_dev_checklist
        fetch('/upload_dev_checklist', {
            method: 'POST',
            body: fd
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error uploading files');
            }
            let realTimeData;
            async function main() {
              realTimeData = await response.json();
              if(typeof(realTimeData)!="undefined"){
                console.log(realTimeData);
                console.log(typeof(realTimeData));
                let i = 0;
                for(;i<realTimeData.length;i++){
                    if(realTimeData[i].length==0){
                        realTimeData.splice(i, 1);
                        i--;
                    }
                }
                if(realTimeData.length>0){
                    var date = realTimeData[0][realTimeData[0].length-1].RecordTime.substring(0, realTimeData[0][realTimeData[0].length-1].RecordTime.indexOf(' '));
                    option0 = {
          title: {
            text: "设备CPU使用率(%) "+date,
            x: 'center',
            textStyle: {
              fontWeight: 'normal',
              color: '#ffffff',
              fontSize: '10'
            }
          },
          tooltip: {
            trigger: 'axis',
            confine: true
          },
          grid: {
            top:'17%',
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true,
            color: '#ffffff'
          },
          toolbox: {
            feature: {
              saveAsImage: {}
            },
            textStyle: {
                      color: "#fff",
                      fontSize: 5
                    },
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: realTimeData[0].map((row) => {
                            return row.RecordTime;
                        }).map(function (str) {
                            var index = str.lastIndexOf(' ')
                            return str.substring(index+1, str.length);
                        }),
            axisLabel: {
               show: true,
                textStyle: {
                  color: '#c3dbff',  //更改坐标轴文字颜色
                  fontSize : 10      //更改坐标轴文字大小
                }
             },
             axisLine:{
                 lineStyle:{
                    color:'#ffffff' //更改坐标轴颜色
             }
            }
          },
          yAxis: {
            type: 'value',
            scale:true,
            axisLabel: {
               show: true,
                textStyle: {
                  color: '#c3dbff',  //更改坐标轴文字颜色
                  fontSize : 10      //更改坐标轴文字大小
                }
             },
             axisLine:{
                 lineStyle:{
                    color:'#ffffff' //更改坐标轴颜色
                 }
             }
          },
          series:
            realTimeData.map((device,index)=>{
                return {
                    name: device[0].name,
                    type: 'line',
                    itemStyle: {
                        color: colorList[index % (colorList.length-1)]
                    },
                    data: device.map((row)=>{
                        return row['CPU_used']
                    })
                }
            })
        };
                    option1 = {
                  title: {
                    text: "设备内存使用率(%) "+date,
                    x: 'center',
                    textStyle: {
                      fontWeight: 'normal',
                      color: '#ffffff',
                      fontSize: '10'
                    }
                  },
                  tooltip: {
                    trigger: 'axis',
                    confine: true
                  },
                  grid: {
                    top:'17%',
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true,
                    color: '#ffffff'
                  },
                  toolbox: {
                    feature: {
                      saveAsImage: {}
                    },
                    textStyle: {
                              color: "#fff",
                              fontSize: 5
                            },
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: realTimeData[0].map((row) => {
                                    return row.RecordTime;
                                }).map(function (str) {
                                    var index = str.lastIndexOf(' ')
                                    return str.substring(index+1, str.length);
                                }),
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                     }
                    }
                  },
                  yAxis: {
                    type: 'value',
                    scale:true,
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                         }
                     }
                  },
                  series:
                    realTimeData.map((device,index)=>{
                        return {
                            name: '设备'+device[0].DNO,
                            type: 'line',
                            itemStyle: {
                                color: colorList[index % (colorList.length-1)]
                            },
                            data: device.map((row)=>{
                                return row['Mem_used']
                            })
                        }
                    })
                };
                    option2 = {
                  title: {
                    text: "设备SD卡使用率(%) "+date,
                    x: 'center',
                    textStyle: {
                      fontWeight: 'normal',
                      color: '#ffffff',
                      fontSize: '10'
                    }
                  },
                  tooltip: {
                    trigger: 'axis',
                    confine: true
                  },
                  grid: {
                    top:'17%',
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true,
                    color: '#ffffff'
                  },
                  toolbox: {
                    feature: {
                      saveAsImage: {}
                    },
                    textStyle: {
                              color: "#fff",
                              fontSize: 5
                            },
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: realTimeData[0].map((row) => {
                                    return row.RecordTime;
                                }).map(function (str) {
                                    var index = str.lastIndexOf(' ')
                                    return str.substring(index+1, str.length);
                                }),
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                     }
                    }
                  },
                  yAxis: {
                    type: 'value',
                    scale:true,
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                         }
                     }
                  },
                  series:
                    realTimeData.map((device,index)=>{
                        return {
                            name: device[0].name,
                            type: 'line',
                            itemStyle: {
                                color: colorList[index % (colorList.length-1)]
                            },
                            data: device.map((row)=>{
                                return row['SD_used']
                            })
                        }
                    })
                };
                    option3 = {
                  title: {
                    text: "设备带宽(bit/s) "+date,
                    x: 'center',
                    textStyle: {
                      fontWeight: 'normal',
                      color: '#ffffff',
                      fontSize: '10'
                    }
                  },
                  tooltip: {
                    trigger: 'axis',
                    confine: true
                  },
                  grid: {
                    top:'17%',
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true,
                    color: '#ffffff'
                  },
                  toolbox: {
                    feature: {
                      saveAsImage: {}
                    },
                    textStyle: {
                              color: "#fff",
                              fontSize: 5
                            },
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: realTimeData[0].map((row) => {
                                    return row.RecordTime;
                                }).map(function (str) {
                                    var index = str.lastIndexOf(' ')
                                    return str.substring(index+1, str.length);
                                }),
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                     }
                    }
                  },
                  yAxis: {
                    type: 'value',
                    scale:true,
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                         }
                     }
                  },
                  series:
                    realTimeData.map((device,index)=>{
                        return {
                            name: device[0].name,
                            type: 'line',
                            itemStyle: {
                                color: colorList[index % (colorList.length-1)]
                            },
                            data: device.map((row)=>{
                                return row['Bandwidth']
                            })
                        }
                    })
                };
                    option4 = {
                  title: {
                    text: "设备电量(%) "+date,
                    x: 'center',
                    textStyle: {
                      fontWeight: 'normal',
                      color: '#ffffff',
                      fontSize: '10'
                    }
                  },
                  tooltip: {
                    trigger: 'axis',
                    confine: true
                  },
                  grid: {
                    top:'17%',
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true,
                    color: '#ffffff'
                  },
                  toolbox: {
                    feature: {
                      saveAsImage: {}
                    },
                    textStyle: {
                              color: "#fff",
                              fontSize: 5
                            },
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: realTimeData[0].map((row) => {
                                    return row.RecordTime;
                                }).map(function (str) {
                                    var index = str.lastIndexOf(' ')
                                    return str.substring(index+1, str.length);
                                }),
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                     }
                    }
                  },
                  yAxis: {
                    type: 'value',
                    scale:true,
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                         }
                     }
                  },
                  series:
                    realTimeData.map((device,index)=>{
                        return {
                            name: device[0].name,
                            type: 'line',
                            itemStyle: {
                                color: colorList[index % (colorList.length-1)]
                            },
                            data: device.map((row)=>{
                                return row['Battery']
                            })
                        }
                    })
                };
                    option5 = {
                  title: {
                    text: "设备温度曲线(℃) "+date,
                    x: 'center',
                    textStyle: {
                      fontWeight: 'normal',
                      color: '#ffffff',
                      fontSize: '10'
                    }
                  },
                  tooltip: {
                    trigger: 'axis',
                    confine: true
                  },
                  grid: {
                    top:'17%',
                    left: '3%',
                    right: '4%',
                    bottom: '3%',
                    containLabel: true,
                    color: '#ffffff'
                  },
                  toolbox: {
                    feature: {
                      saveAsImage: {}
                    },
                    textStyle: {
                              color: "#fff",
                              fontSize: 5
                            },
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: realTimeData[0].map((row) => {
                                    return row.RecordTime;
                                }).map(function (str) {
                                    var index = str.lastIndexOf(' ')
                                    return str.substring(index+1, str.length);
                                }),
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                     }
                    }
                  },
                  yAxis: {
                    type: 'value',
                    scale:true,
                    axisLabel: {
                       show: true,
                        textStyle: {
                          color: '#c3dbff',  //更改坐标轴文字颜色
                          fontSize : 10      //更改坐标轴文字大小
                        }
                     },
                     axisLine:{
                         lineStyle:{
                            color:'#ffffff' //更改坐标轴颜色
                         }
                     }
                  },
                  series:
                    realTimeData.map((device,index)=>{
                        return {
                            name: device[0].name,
                            type: 'line',
                            itemStyle: {
                                color: colorList[index % (colorList.length-1)]
                            },
                            data: device.map((row)=>{
                                return row['Temperature']
                            })
                        }
                    })
                };
                }else{
                    option0 = {
          title: {
            text: "设备CPU使用率(%) "+date,
            x: 'center',
            textStyle: {
              fontWeight: 'normal',
              color: '#ffffff',
              fontSize: '10'
            }
          },
          tooltip: {
            trigger: 'axis',
            confine: true
          },
          grid: {
            top:'17%',
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true,
            color: '#ffffff'
          },
          toolbox: {
            feature: {
              saveAsImage: {}
            },
            textStyle: {
                      color: "#fff",
                      fontSize: 5
                    },
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            axisLabel: {
               show: true,
                textStyle: {
                  color: '#c3dbff',  //更改坐标轴文字颜色
                  fontSize : 10      //更改坐标轴文字大小
                }
             },
             axisLine:{
                 lineStyle:{
                    color:'#ffffff' //更改坐标轴颜色
             }
            }
          },
          yAxis: {
            type: 'value',
            scale:true,
            axisLabel: {
               show: true,
                textStyle: {
                  color: '#c3dbff',  //更改坐标轴文字颜色
                  fontSize : 10      //更改坐标轴文字大小
                }
             },
             axisLine:{
                 lineStyle:{
                    color:'#ffffff' //更改坐标轴颜色
                 }
             }
          }
        };
                    option1 = {
                      title: {
                        text: "设备内存使用率(%) "+date,
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
                    option2 = {
                      title: {
                        text: "设备SD卡使用率(%) "+date,
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
                    option3 = {
                      title: {
                        text: "设备带宽(bit/s) "+date,
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
                    option4 = {
                      title: {
                        text: "设备电量(%) "+date,
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
                    option5 = {
                      title: {
                        text: "设备温度曲线(℃) "+date,
                        x: 'center',
                        textStyle: {
                          fontWeight: 'normal',
                          color: '#ffffff',
                          fontSize: '10'
                        }
                      },
                      tooltip: {
                        trigger: 'axis',
                        confine: true
                      },
                      grid: {
                        top:'17%',
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true,
                        color: '#ffffff'
                      },
                      toolbox: {
                        feature: {
                          saveAsImage: {}
                        },
                        textStyle: {
                                  color: "#fff",
                                  fontSize: 5
                                },
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                         }
                        }
                      },
                      yAxis: {
                        type: 'value',
                        scale:true,
                        axisLabel: {
                           show: true,
                            textStyle: {
                              color: '#c3dbff',  //更改坐标轴文字颜色
                              fontSize : 10      //更改坐标轴文字大小
                            }
                         },
                         axisLine:{
                             lineStyle:{
                                color:'#ffffff' //更改坐标轴颜色
                             }
                         }
                      }
                    };
                }
                postMessage([option0,option1,option2,option3,option4,option5]);
              }
            }
            main()
        })
        .catch(error => {
            console.error('Error:', error);
        });
    },5000);
});