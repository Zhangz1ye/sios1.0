var w1;
var w2;
function startWorker() {
    if (typeof Worker !== "undefined") {
      // 浏览器支持WebWorker, 新建 WebWorker程序----实时数据收集和写入
      if (typeof w1 == "undefined") {
        w1 = new Worker("/static/CSP/js/front_device_status_webworker.js");
        w1.onmessage = function (event) {
          for (let i = 0; i < event.data.length; i++) {
            console.log("status" + event.data[i].DNo)
            if (event.data[i].status == -1) {
              document.getElementById(
                "status" + event.data[i].DNo
              ).style.backgroundColor = "grey";
            } else if (event.data[i].status == 0) {
              document.getElementById(
                "status" + event.data[i].DNo
              ).style.backgroundColor = "red";
            } else if (event.data[i].status == 1) {
              document.getElementById(
                "status" + event.data[i].DNo
              ).style.backgroundColor = "green";
            }
          }
        };
      }
      if (typeof w2 == "undefined") {
        w2 = new Worker("/static/CSP/js/front_devices_info_webworker.js");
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
$(window).onunload = function () {
  stopWorker();
};

function echart_realTimeInfos_single(realTimeData) {
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_0")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_0"))
      .setOption(event.data[0], true);
  } else {
    var chart0 = echarts.init(
      document.getElementById("realtime_chart_single_0")
    );
    console.log(event.data[0]);
    chart0.setOption(event.data[0], true);
  }
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_1")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_1"))
      .setOption(event.data[1], true);
  } else {
    var chart1 = echarts.init(
      document.getElementById("realtime_chart_single_1")
    );
    chart1.setOption(event.data[1], true);
  }
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_2")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_2"))
      .setOption(event.data[2], true);
  } else {
    var chart2 = echarts.init(
      document.getElementById("realtime_chart_single_2")
    );
    chart2.setOption(event.data[2], true);
  }
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_3")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_3"))
      .setOption(event.data[3], true);
  } else {
    var chart3 = echarts.init(
      document.getElementById("realtime_chart_single_3")
    );
    chart3.setOption(event.data[3], true);
  }
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_4")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_4"))
      .setOption(event.data[4], true);
  } else {
    var chart4 = echarts.init(
      document.getElementById("realtime_chart_single_4")
    );
    chart4.setOption(event.data[4], true);
  }
  if (
    echarts.getInstanceByDom(
      document.getElementById("realtime_chart_single_5")
    ) != null
  ) {
    echarts
      .getInstanceByDom(document.getElementById("realtime_chart_single_5"))
      .setOption(event.data[5], true);
  } else {
    var chart5 = echarts.init(
      document.getElementById("realtime_chart_single_5")
    );
    chart5.setOption(event.data[5], true);
  }
}
