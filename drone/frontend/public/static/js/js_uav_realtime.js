var w1;
var w2;
var w3;
function startWorker() {
      if(typeof(Worker) !== "undefined") {
          // 浏览器支持WebWorker, 新建 WebWorker程序----实时数据收集和写入
          if(typeof(w1) == "undefined") {
              w1 = new Worker("/static/js_webworker/front_device_status_webworker.js");

              w1.onmessage = function (event) {
                console.log(event.data)
                for (let i = 0; i < event.data.length; i++) {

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
          if(typeof(w3) == "undefined") {
              w3 = new Worker("/static/js_webworker/front_device_realtime_webworker.js");
              // w2 = new Worker("/static/js_webworker/front_devices_info_webworker.js");
              // w2.postMessage("10");
              w3.onmessage = function(event) {
                  console.log(event.data)
                  var real_info_tds = document.getElementsByClassName("real_info1");
                  for(let i =0;i<real_info_tds.length;i++)real_info_tds[i].className = "realtime_info";
                  var real_info_tds = document.getElementsByClassName("real_info");
                  for(let i =0;i<real_info_tds.length;i++)real_info_tds[i].className = "realtime_info1";
                  for(let i =0;i<event.data.length;i++){
                    var dno = event.data[i].DNO;
                    var str = document.getElementById("CPU_used"+dno).innerHTML.slice(0,-2);
                    document.getElementById("CPU_used"+dno).innerHTML= event.data[i].CPU_used;
                    if(str==".")document.getElementById("CPU_used"+dno).className = "real_info";
                    if(str=="."||Number(str)<event.data[i].CPU_used)document.getElementById("CPU_used"+dno).innerHTML+=" ↑";
                    else if(Number(str)==event.data[i].CPU_used)document.getElementById("CPU_used"+dno).innerHTML+=" ";
                    else if(Number(str)>event.data[i].CPU_used)document.getElementById("CPU_used"+dno).innerHTML+=" ↓";
                    // rgb(237,41,57)红色，rgb(74,255,0)绿色
                    if(event.data[i].CPU_used>50)document.getElementById("CPU_used"+dno).style.color="rgb(237,41,57)";
                    else document.getElementById("CPU_used"+dno).style.color="rgb(74,255,0)";
                    str = document.getElementById("Mem_used"+dno).innerHTML.slice(0,-2);
                    document.getElementById("Mem_used"+dno).innerHTML= event.data[i].Mem_used;
                    if(str==".")document.getElementById("Mem_used"+dno).className = "real_info";
                    if(str=="."||Number(str)<event.data[i].Mem_used)document.getElementById("Mem_used"+dno).innerHTML+=" ↑";
                    else if(Number(str)==event.data[i].Mem_used)document.getElementById("Mem_used"+dno).innerHTML+=" ";
                    else if(Number(str)>event.data[i].Mem_used)document.getElementById("Mem_used"+dno).innerHTML+=" ↓";

                    if(event.data[i].Mem_used>50)document.getElementById("Mem_used"+dno).style.color="rgb(237,41,57)";
                    else document.getElementById("Mem_used"+dno).style.color="rgb(74,255,0)";

                    str = document.getElementById("SD_used"+dno).innerHTML.slice(0,-2);
                    document.getElementById("SD_used"+dno).innerHTML= event.data[i].SD_used;
                    if(str==".")document.getElementById("SD_used"+dno).className = "real_info";
                    if(str=="."||Number(str)<event.data[i].SD_used)document.getElementById("SD_used"+dno).innerHTML+=" ↑";
                    else if(Number(str)==event.data[i].SD_used)document.getElementById("SD_used"+dno).innerHTML+=" ";
                    else if(Number(str)>event.data[i].SD_used)document.getElementById("SD_used"+dno).innerHTML+=" ↓";

                    if(event.data[i].SD_used>50)document.getElementById("SD_used"+dno).style.color="rgb(237,41,57)";
                    else document.getElementById("SD_used"+dno).style.color="rgb(74,255,0)";

                    str = document.getElementById("Bandwidth"+dno).innerHTML.slice(0,-2);
                    document.getElementById("Bandwidth"+dno).innerHTML= event.data[i].Bandwidth;
                    if(str==".")document.getElementById("Bandwidth"+dno).className = "real_info";
                    if(str=="."||Number(str)<event.data[i].Bandwidth)document.getElementById("Bandwidth"+dno).innerHTML+=" ↑";
                    else if(Number(str)==event.data[i].Bandwidth)document.getElementById("Bandwidth"+dno).innerHTML+=" ";
                    else if(Number(str)>event.data[i].Bandwidth)document.getElementById("Bandwidth"+dno).innerHTML+=" ↓";

                    str = document.getElementById("Battery"+dno).innerHTML.slice(0,-2);
                    document.getElementById("Battery"+dno).innerHTML= event.data[i].Battery;
                    if(str==".")document.getElementById("Battery"+dno).className = "real_info";
                    if(str=="."||Number(str)<event.data[i].Battery)document.getElementById("Battery"+dno).innerHTML+=" ↑";
                    else if(Number(str)==event.data[i].Battery)document.getElementById("Battery"+dno).innerHTML+=" ";
                    else if(Number(str)>event.data[i].Battery)document.getElementById("Battery"+dno).innerHTML+=" ↓";
                    if(event.data[i].Battery>=60)document.getElementById("Battery"+dno).style.color="rgb(74,255,0)";
                    else document.getElementById("Battery"+dno).style.color="rgb(237,41,57)";

                    str = document.getElementById("Temperature"+dno).innerHTML.slice(0,-2);
                    document.getElementById("Temperature"+dno).innerHTML= event.data[i].Temperature;
                    if(str==".")document.getElementById("Temperature"+dno).className = "real_info";
                    if(str=="."||Number(str)<event.data[i].Temperature)document.getElementById("Temperature"+dno).innerHTML+=" ↑";
                    else if(Number(str)==event.data[i].Temperature)document.getElementById("Temperature"+dno).innerHTML+=" ";
                    else if(Number(str)>event.data[i].Temperature)document.getElementById("Temperature"+dno).innerHTML+=" ↓";
                    if(event.data[i].Temperature>40)document.getElementById("Temperature"+dno).style.color="rgb(237,41,57)";
                    else document.getElementById("Temperature"+dno).style.color="rgb(74,255,0)";
                  }
                  var realtime_info_tds = document.getElementsByClassName("realtime_info");
                  for(let i =0;i<realtime_info_tds.length;i++){realtime_info_tds[i].innerHTML = "...";realtime_info_tds[i].style.color="rgb(195, 219, 255)"}
              };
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
       w3.terminate();
       w3 = undefined;
  }
 $(window).onunload=function(){
    stopWorker()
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

function echart_realTimeInfos_single(realTimeData){
        if(echarts.getInstanceByDom(document.getElementById("realtime_chart_single_0"))!=null){
            echarts.getInstanceByDom(document.getElementById("realtime_chart_single_0")).setOption(event.data[0],true);
        }else{
            var chart0 = echarts.init(document.getElementById('realtime_chart_single_0'));
            console.log(event.data[0])
            chart0.setOption(event.data[0],true);
        }
        if(echarts.getInstanceByDom(document.getElementById("realtime_chart_single_1"))!=null){
             echarts.getInstanceByDom(document.getElementById("realtime_chart_single_1")).setOption(event.data[1],true);
        }else{
            var chart1 = echarts.init(document.getElementById('realtime_chart_single_1'));
            chart1.setOption(event.data[1],true);
        }
        if(echarts.getInstanceByDom(document.getElementById("realtime_chart_single_2"))!=null){
             echarts.getInstanceByDom(document.getElementById("realtime_chart_single_2")).setOption(event.data[2],true);
        }else{
            var chart2 = echarts.init(document.getElementById('realtime_chart_single_2'));
            chart2.setOption(event.data[2],true);
        }
        if(echarts.getInstanceByDom(document.getElementById("realtime_chart_single_3"))!=null){
             echarts.getInstanceByDom(document.getElementById("realtime_chart_single_3")).setOption(event.data[3],true);
        }else{
            var chart3 = echarts.init(document.getElementById('realtime_chart_single_3'));
            chart3.setOption(event.data[3],true);
        }
        if(echarts.getInstanceByDom(document.getElementById("realtime_chart_single_4"))!=null){
             echarts.getInstanceByDom(document.getElementById("realtime_chart_single_4")).setOption(event.data[4],true);
        }else{
            var chart4 = echarts.init(document.getElementById('realtime_chart_single_4'));
            chart4.setOption(event.data[4],true);
        }
        if(echarts.getInstanceByDom(document.getElementById("realtime_chart_single_5"))!=null){
             echarts.getInstanceByDom(document.getElementById("realtime_chart_single_5")).setOption(event.data[5],true);
        }else{
            var chart5 = echarts.init(document.getElementById('realtime_chart_single_5'));
            chart5.setOption(event.data[5],true);
        }
      }