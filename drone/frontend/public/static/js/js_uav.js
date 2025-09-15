var w1;
var w2;
$(window).load(function () {
  $(".loading").fadeOut();
  function startWorker() {
    if (typeof Worker !== "undefined") {
      // 浏览器支持WebWorker, 新建 WebWorker程序----实时数据收集和写入
      if (typeof w1 == "undefined") {
        w1 = new Worker("/static/js_webworker/front_device_status_webworker.js");
        w1.onmessage = function (event) {
          for (let i = 0; i < event.data.length; i++) {
              console.log(event.data)
              if (event.data[i].dno !== i+1) continue;
              if (event.data[i].status == -1) {
                  document.getElementById("status" + event.data[i].dno).style.backgroundColor = "grey";
              }
              else if (event.data[i].status == 0) {
                  document.getElementById("status" + event.data[i].dno).style.backgroundColor = "red";
              }
              else if (event.data[i].status == 1) {
                  document.getElementById("status" + event.data[i].dno).style.backgroundColor = "green";
              }
          }
      };
      }
      if (typeof w2 == "undefined") {
        w2 = new Worker("/static/js_webworker/front_devices_info_webworker.js");
      }
    } else {
      alert("Sorry! No Web Worker support.");
    }
  }
  startWorker();
  function stopWorker() {
    w1.terminate();
    w1 = undefined;
    w2.terminate();
    w2 = undefined;
  }
  dev_check();
});
$(window).onunload = function () {
  stopWorker();
};

/****/
$(document).ready(function () {
  var whei = $(window).width();
  $("html").css({ fontSize: whei / 20 });
  $(window).resize(function () {
    var whei = $(window).width();
    $("html").css({ fontSize: whei / 20 });
  });
});

$(window).load(function () {
  $(".loading").fadeOut();
});


// echart_realTimeInfos(chosen_id) 函数的主要功能是：
//
// 通过 AJAX 从服务器获取指定设备的实时数据
//
// 使用 ECharts 库初始化一个图表
//
// 将获取的数据可视化展示为多指标折线图

function echart_realTimeInfos(chosen_id) {
  var chart = echarts.init(document.getElementById("realTime"));
  a = $.ajax({
    url: "/CSP/main/DeviceRealTimeInfos/" + chosen_id,
    type: "Post", //请求方式为post
    dataType: "json", //返回数据格式为json
    async: false,
    success: function (data) {
      //请求成功完成后要执行的方法
    },
  });
  if (a.responseText == "empty") {
    alert("没有该设备的实时信息记录！！！");
    return;
  }
  realTimeData = $.parseJSON(a.responseText); // object数组类型

  option = {
    title: {
      text: "设备" + realTimeData[0].DNO + "近期硬件和网络情况变化曲线",
      x: "center",
      textStyle: {
        fontWeight: "normal",
        color: "#ffffff",
        fontSize: "20",
      },
    },
    tooltip: {
      trigger: "axis",
    },
    legend: {
      top: "7%",
      show: true,
      data: [
        "CPU使用率",
        "内存使用率",
        "SD卡存储使用率",
        "带宽",
        "电量",
        "温度",
      ],
      textStyle: {
        color: "#fff",
        fontSize: 10,
      },
    },
    grid: {
      top: "17%",
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
      color: "#ffffff",
    },
    toolbox: {
      feature: {
        saveAsImage: {},
      },
      textStyle: {
        color: "#fff",
        fontSize: 10,
      },
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: realTimeData
        .map((row) => {
          return row.RecordTime;
        })
        .map(function (str) {
          return str.replace(" ", "\n");
        }),
      axisLabel: {
        show: true,
        textStyle: {
          color: "#c3dbff", //更改坐标轴文字颜色
          fontSize: 10, //更改坐标轴文字大小
        },
      },
      axisLine: {
        lineStyle: {
          color: "#ffffff", //更改坐标轴颜色
        },
      },
    },
    yAxis: {
      type: "value",
      axisLabel: {
        show: true,
        textStyle: {
          color: "#c3dbff", //更改坐标轴文字颜色
          fontSize: 14, //更改坐标轴文字大小
        },
      },
      axisLine: {
        lineStyle: {
          color: "#ffffff", //更改坐标轴颜色
        },
      },
    },
    series: [
      {
        name: "CPU使用率",
        type: "line",
        data: realTimeData.map((row) => {
          return row["CPU_used"];
        }),
      },
      {
        name: "内存使用率",
        type: "line",
        data: realTimeData.map((row) => {
          return row["Mem_used"];
        }),
      },
      {
        name: "SD卡存储使用率",
        type: "line",
        data: realTimeData.map((row) => {
          return row["SD_used"];
        }),
      },
      {
        name: "带宽",
        type: "line",
        data: realTimeData.map((row) => {
          return row["Bandwidth"];
        }),
      },
      {
        name: "电量",
        type: "line",
        data: realTimeData.map((row) => {
          return row["Battery"];
        }),
      },
      {
        name: "温度",
        type: "line",
        data: realTimeData.map((row) => {
          return row["Temperature"];
        }),
      },
    ],
  };
  chart.setOption(option);
}

// New:
function echart_realTimeInfos_single(realTimeData) {
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_0")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_0"))
      .setOption(realTimeData[0], true);
  } else {
    var chart0 = echarts.init(
      document.getElementById("realtime_chart_single_0")
    );
    console.log(realTimeData[0]);
    chart0.setOption(realTimeData[0], true);
  }
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_1")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_1"))
      .setOption(realTimeData[1], true);
  } else {
    var chart1 = echarts.init(
      document.getElementById("realtime_chart_single_1")
    );
    chart1.setOption(realTimeData[1], true);
  }
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_2")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_2"))
      .setOption(realTimeData[2], true);
  } else {
    var chart2 = echarts.init(
      document.getElementById("realtime_chart_single_2")
    );
    chart2.setOption(realTimeData[2], true);
  }
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_3")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_3"))
      .setOption(realTimeData[3], true);
  } else {
    var chart3 = echarts.init(
      document.getElementById("realtime_chart_single_3")
    );
    chart3.setOption(realTimeData[3], true);
  }
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_4")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_4"))
      .setOption(realTimeData[4], true);
  } else {
    var chart4 = echarts.init(
      document.getElementById("realtime_chart_single_4")
    );
    chart4.setOption(realTimeData[4], true);
  }
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_5")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_5"))
      .setOption(realTimeData[5], true);
  } else {
    var chart5 = echarts.init(
      document.getElementById("realtime_chart_single_5")
    );
    chart5.setOption(realTimeData[5], true);
  }
}

//  Old:
// function echart_realTimeInfos_single(realTimeData) {
//   if (
//     echarts.getInstanceByDom(
//       document.getElementById("realtime_chart_single_0")
//     ) != null
//   ) {
//     echarts
//       .getInstanceByDom(document.getElementById("realtime_chart_single_0"))
//       .setOption(event.data[0], true);
//   } else {
//     var chart0 = echarts.init(
//       document.getElementById("realtime_chart_single_0")
//     );
//     console.log(event.data[0]);
//     chart0.setOption(event.data[0], true);
//   }
//   if (
//     echarts.getInstanceByDom(
//       document.getElementById("realtime_chart_single_1")
//     ) != null
//   ) {
//     echarts
//       .getInstanceByDom(document.getElementById("realtime_chart_single_1"))
//       .setOption(event.data[1], true);
//   } else {
//     var chart1 = echarts.init(
//       document.getElementById("realtime_chart_single_1")
//     );
//     chart1.setOption(event.data[1], true);
//   }
//   if (
//     echarts.getInstanceByDom(
//       document.getElementById("realtime_chart_single_2")
//     ) != null
//   ) {
//     echarts
//       .getInstanceByDom(document.getElementById("realtime_chart_single_2"))
//       .setOption(event.data[2], true);
//   } else {
//     var chart2 = echarts.init(
//       document.getElementById("realtime_chart_single_2")
//     );
//     chart2.setOption(event.data[2], true);
//   }
//   if (
//     echarts.getInstanceByDom(
//       document.getElementById("realtime_chart_single_3")
//     ) != null
//   ) {
//     echarts
//       .getInstanceByDom(document.getElementById("realtime_chart_single_3"))
//       .setOption(event.data[3], true);
//   } else {
//     var chart3 = echarts.init(
//       document.getElementById("realtime_chart_single_3")
//     );
//     chart3.setOption(event.data[3], true);
//   }
//   if (
//     echarts.getInstanceByDom(
//       document.getElementById("realtime_chart_single_4")
//     ) != null
//   ) {
//     echarts
//       .getInstanceByDom(document.getElementById("realtime_chart_single_4"))
//       .setOption(event.data[4], true);
//   } else {
//     var chart4 = echarts.init(
//       document.getElementById("realtime_chart_single_4")
//     );
//     chart4.setOption(event.data[4], true);
//   }
//   if (
//     echarts.getInstanceByDom(
//       document.getElementById("realtime_chart_single_5")
//     ) != null
//   ) {
//     echarts
//       .getInstanceByDom(document.getElementById("realtime_chart_single_5"))
//       .setOption(event.data[5], true);
//   } else {
//     var chart5 = echarts.init(
//       document.getElementById("realtime_chart_single_5")
//     );
//     chart5.setOption(event.data[5], true);
//   }
// }
