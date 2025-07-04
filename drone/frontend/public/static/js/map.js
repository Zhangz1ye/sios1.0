// 侦察机
var detect_uav = [
];
// 无人消防车
var auto_car = [
  {
    name: "",
    type: "无人消防车",
    coordX: 91.015757,
    coordY: 29.638731,
  },
  {
    name: "",
    type: "无人消防车",
    coordX: 91.0254,
    coordY: 29.632451,
  },
  {
    name: "",
    type: "无人消防车",
    coordX: 91.0158757,
    coordY: 29.632541,
  },
  {
    name: "",
    type: "无人消防车",
    coordX: 91.0185,
    coordY: 29.6383411,
  },
];
// 通讯车
var commute_car = [
  {
    name: "",
    type: "通讯车",
    coordX: 91.13807,
    coordY: 29.727506,
  },
  {
    name: "",
    type: "通讯车",
    coordX: 91.132507,
    coordY: 29.72256,
  },
  {
    name: "",
    type: "通讯车",
    coordX: 91.13807,
    coordY: 29.7256,
  },
];
//火灾点
var site = [
  {
    coordX: 91.014751,
    coordY: 29.518971,
  },
  {
    coordX: 91.025241,
    coordY: 29.52571,
  },
  {
    coordX: 91.025,
    coordY: 29.51171,
  },
];
// 热力图点
var points =[
  {"count": 710,"lng": 91.251757, "lat":  29.628771, }];
var detect_uav_img = "/static/CSP/img_fire/uav_xuan(2).png";
var auto_car_img = "/static/CSP/img_fire/nosceset.png";
var commute_car_img = "/static/CSP/img_fire/pai32.png";

var detect_uav_list = [];
var auto_car_list = [];
var commute_car_list = [];
var fire_site_list=[];

var target_area={
  minLng:0,
  maxLng:0,
  minLat:0,
  maxLat:0
};
function createMarker(setNum, img, list) {
    for (i = 0; i < setNum.length; i++) {
      var pt = new BMap.Point(setNum[i].coordX, setNum[i].coordY);
      var myIcon = new BMap.Icon(img, new BMap.Size(40, 30));
      var mak2 = new BMap.Marker(pt, { icon: myIcon });
      var label = new BMap.Label(setNum[i].name, {
        offset: new BMap.Size(0, -5),
      });
      mak2.setLabel(label);
      label.setStyle({
        color: "#fff",
        backgroundColor: "rgb(0,0,0,0.5)",
        fontSize: "8px",
        textAlign: "center",
        lineHeight: "15px",
        border: 0,
        borderRadius: "5px",
        padding: "0 5px",
        transform: "translateX(-20%)"
      });

      var sContent1 =
        "<div style='width: 350px'>" +
        "<h4 style='margin:6px 0;padding:0.2em 0;border-bottom: 1px solid #eeeeee;font-weight: 600'><span>" +
        setNum[i].type +
        "</span><span style='float: right;color: #0D8BBD'>" +
        setNum[i].name +
        "</span></h4>" +
        "</div>";

      var infoWindow = new BMap.InfoWindow(sContent1);

      mak2.addEventListener("click", function () {
        this.openInfoWindow(infoWindow);
      });
      list.push(mak2);
      map.addOverlay(mak2);

    }
    hidemakers(list);
  }
//初始化覆盖物
$(function () {
  //createMarker(detect_uav, detect_uav_img, detect_uav_list);
  //createMarker(auto_car, auto_car_img, auto_car_list);
  //createMarker(commute_car, commute_car_img, commute_car_list);
  //createfiresite();
  hidemakers(detect_uav_list);
  hidemakers(auto_car_list);
  hidemakers(commute_car_list);
});

// 显示覆盖物
function showmakers(makerlist) {
  for (i = 0; i < makerlist.length; i++) {
    makerlist[i].show();
  }
}
//隐藏覆盖物
function hidemakers(makerlist) {
  for (i = 0; i < makerlist.length; i++) {
    makerlist[i].hide();
  }
}
// 创建火灾点
function createfiresite() {
  for (i = 0; i < site.length; i++) {
    var pt = new BMap.Point(site[i].coordX, site[i].coordY);
    // 创建一个圆形覆盖物
    var circle = new BMap.Circle(pt, 200, {
      // 中心点，半径500米
      strokeColor: "red", // 边线颜色
      strokeWeight: 1, // 边线宽度
      strokeOpacity: 0.3, // 边线透明度
      fillColor: "red", // 填充颜色
      fillOpacity: 0.5, // 填充透明度
    });
    fire_site_list.push(circle);
    // 将圆形覆盖物添加到地图中
    map.addOverlay(circle);
  }
}
// 画一个火源点
function createfire(fire){
    var pt = new BMap.Point(fire.coordX, fire.coordY);
    // 创建一个圆形覆盖物
    var circle = new BMap.Circle(pt, 200, {
      // 中心点，半径500米
      strokeColor: "red", // 边线颜色
      strokeWeight: 1, // 边线宽度
      strokeOpacity: 0.3, // 边线透明度
      fillColor: "red", // 填充颜色
      fillOpacity: 0.5, // 填充透明度
    });
    fire_site_list.push(circle);
    // 将圆形覆盖物添加到地图中
    map.addOverlay(circle);
}

// 百度地图API功能
var map = new BMap.Map("map_box"); // 创建Map实例
var point = new BMap.Point(91.510439, 29.672291);
map.centerAndZoom(point, 14);
map.setMapType(BMAP_NORMAL_MAP);
map.enableScrollWheelZoom(true); //开启鼠标滚轮缩放
heatmapOverlay = new BMapLib.HeatmapOverlay({"radius":20});
map.addOverlay(heatmapOverlay);
heatmapOverlay.setDataSet({data:points,max:1000});
heatmapOverlay.toggle();
/*///*/
var overlays = [];
//选中区域后
var overlaycomplete = function (e) {
  //画完之后的回掉函数
  //   alert(e.drawingMode);
  //存储区域信息
  console.log(e.overlay.getPath())
  target_area.minLng = e.overlay.getPath()[0].lng;
  target_area.maxLng = e.overlay.getPath()[2].lng;
  target_area.minLat = e.overlay.getPath()[2].lat;
  target_area.maxLat = e.overlay.getPath()[0].lat;
  // 显示信息框
  if (e.drawingMode == "rectangle") {
    var myDiv = document.getElementById("myDiv");

    myDiv.classList.add("slide-in"); // 添加动画类
    myDiv.style.bottom = "20px"; // 显示div
    var myli = document.getElementById("devices_live");
    var myli2 = document.getElementById("devices_live_num");
    var str="";
    let count = 0;
    for(let i = 0; i < detect_uav.length; i++){
        if(detect_uav[i].status==0)continue;
        str+=detect_uav[i].name+"("+detect_uav[i].ip+")、";
        count+=1;
    }
    if(str!="")str = str.slice(0,-1);
    myli.innerHTML = "在线设备："+str;
    myli2.innerHTML = "在线设备数："+count.toString();
    console.log("矩形坐标", e.overlay.getPath());
  } else {
    var myDiv = document.getElementById("myDiv");
    myDiv.classList.add("slide-in"); // 添加动画类
    myDiv.style.bottom = "20px"; // 显示div
    var myli = document.getElementById("devices_live");
    var myli2 = document.getElementById("devices_live_num");
    var str="";
    let count = 0;
    for(let i = 0; i < detect_uav.length; i++){
        if(detect_uav[i].status==0)continue;
        str+=detect_uav[i].name+"("+detect_uav[i].ip+")、";
        count+=1;
    }
    if(str!="")str = str.slice(0,-1);
    myli.innerHTML = "在线设备："+str;
    myli2.innerHTML = "在线设备数："+count.toString();
    console.log("圆形坐标", e.overlay.getPath());
  }
};
var styleOptions = {
  strokeColor: "red", //边线颜色。
  fillColor: "", //填充颜色。当参数为空时，圆形将没有填充效果。
  strokeWeight: 2, //边线的宽度，以像素为单位。
  strokeOpacity: 1, //边线透明度，取值范围0 - 1。
  // fillOpacity: 0.6, //填充的透明度，取值范围0 - 1。
  strokeStyle: "dashed", //边线的样式，solid或dashed。
};
//实例化鼠标绘制工具
var drawingManager = new BMapLib.DrawingManager(map, {
  isOpen: false, //是否开启绘制模式
  enableDrawingTool: true, //是否显示工具栏
  drawingToolOptions: {
    // anchor: BMAP_ANCHOR_TOP_RIGHT, //位置
    offset: new BMap.Size(5, 5), //偏离值
    drawingModes: [
      BMAP_DRAWING_MARKER,
      BMAP_DRAWING_CIRCLE,
      BMAP_DRAWING_RECTANGLE,
    ],
    enableCalculate: true,
  },
  circleOptions: styleOptions, //圆的样式
  //   polylineOptions: styleOptions, //线的样式
  //   polygonOptions: styleOptions, //多边形的样式
  rectangleOptions: styleOptions, //矩形的样式
});
//添加鼠标绘制工具监听事件，用于获取绘制结果
drawingManager.addEventListener("overlaycomplete", overlaycomplete);

//侦察机
$("#check01").change(function () {
  if ($("input[type=checkbox]").is(":checked")) {
    showmakers(detect_uav_list);
    map.panTo(new BMap.Point(detect_uav[0].coordX, detect_uav[0].coordY));
  } else {
    hidemakers(detect_uav_list);
  }
});
//无人消防车
$("#check02").change(function () {
  // inputCheck(point,marker1,infoWindow1);
  if ($("input[type=checkbox]").is(":checked")) {
    showmakers(auto_car_list);
    map.panTo(new BMap.Point(auto_car[0].coordX, auto_car[0].coordY));
  } else {
    hidemakers(auto_car_list);
  }
});
//通讯车
$("#check03").change(function () {
  // inputCheck(point,marker1,infoWindow1);
  if ($("input[type=checkbox]").is(":checked")) {
    showmakers(commute_car_list);
    map.panTo(new BMap.Point(commute_car[0].coordX, commute_car[0].coordY));
  } else {
    hidemakers(commute_car_list);
  }
});
//火灾点
$("#check04").change(function () {
  if ($("input[type=checkbox]").is(":checked")) {
    heatmapOverlay.toggle();
    showmakers(fire_site_list);
    //map.panTo(new BMap.Point(site[0].coordX, site[0].coordY));
    console.log("火灾点", fire_site_list);
  } else {
    hidemakers(fire_site_list);
  }
});

//定位
function addLocal(x, y) {
  var pt = new BMap.Point(x, y);
  var markers = new BMap.Marker(pt);
  map.addOverlay(markers);
  map.panTo(pt);
  //  markers.addEventListener("click", function () {
  //    this.openInfoWindow(infoWindow);
  //  });
}
//定位1
function addLocal1() {
  var pt = new BMap.Point(91.00469, 29.562774);
  var markers = new BMap.Marker(pt);
  map.addOverlay(markers);
  map.panTo(pt);
}

$(".search_location").click(function () {
  addLocal();
});
function findAddr(val) {
  $("#add_res").show();
  $("#addr_local").hide();

  var options = {
    onSearchComplete: function (results) {
      var len = results.Br.length;
      var liHtml = "";
      for (i = 0; i < len; i++) {
        var tit = results.Br[i].title;
        var addr = results.Br[i].address;
        x01 = results.Br[i].point.lng;
        y01 = results.Br[i].point.lat;
        var li =
          "<li><p><strong>" +
          tit +
          "</strong><span class='right'><a href='javascript:void(0)' title='视频'><img src='img/nav_5.png'> </a><a href='javascript:void(0)' title='定位' onclick='addLocal(x01,y01)'><img src='img/find01.png'> </a> </span></p> <p>" +
          addr +
          "</p></li>";
        console.log(li);
        liHtml += li;
      }

      document.getElementById("addr_ul").innerHTML = liHtml;
    },
  };
  val = $("#addName").val();
  var local = new BMap.LocalSearch(map, options);
  local.search(val);
}
function findAddr1() {
  $("#addr_local li").click(function () {
    $("#add_res").show();
    $("#addr_local").hide();
    var options = {
      onSearchComplete: function (results) {
        var len = results.Br.length;
        var liHtml = "";
        for (i = 0; i < len; i++) {
          var tit = results.Br[i].title;
          var addr = results.Br[i].address;
          x01 = results.Br[i].point.lng;
          y01 = results.Br[i].point.lat;
          localPoint = new BMap.Point(x01, y01);

          var li =
            "<li><p><strong>" +
            tit +
            "</strong><span class='right'><a href='javascript:void(0)' title='视频'><img src='img/nav_5.png'> </a><a href='javascript:void(0)' title='定位' onclick='addLocal(x01,y01)'><img src='img/find01.png'> </a> </span></p> <p>" +
            addr +
            "</p></li>";

          liHtml += li;
        }

        document.getElementById("addr_ul").innerHTML = liHtml;
      },
    };
    var val = $(this).find(".img_div_text").text();
    var local = new BMap.LocalSearch(map, options);
    local.search(val);
  });
}

$(function () {
  findAddr1();
});

// 点击开始
$("#start").click(function () {
  myDiv.classList.remove("slide-in"); // 移除动画类
  myDiv.style.bottom = "-900px"; // 隐藏div
  var endList=getEnd();//获取终点
  sendDetectRequests(endList);
});

function moveto(device_list, makerlist) {
  for (var i = 0; i < device_list.length; i++) {
    var detect_uav = device_list[i];
    var detect_uav_point = new BMap.Point(detect_uav.coordX, detect_uav.coordY);
    makerlist[i].setPosition(detect_uav_point);
  }
}
function setPositions(position_data) {
  let detect_uav_index = 0;
  let auto_car_index = 0;
  for (let i = 0; i < position_data.length; i++) {
      detect_uav[detect_uav_index].coordX = position_data[i][3];
      detect_uav[detect_uav_index].coordY = position_data[i][4];
      detect_uav[detect_uav_index].status = position_data[i][7];
      // 火源
      if (position_data[i][6] != 0) {
        var fire = {
          coordX: position_data[i][3],
          coordY: position_data[i][4],
        }
        site.push(fire);
        //createfire(fire);
      }
      if(position_data[i][8] != 0||position_data[i][6] != 0){
          // 热力点
          points.push({"count": position_data[i][6]*1500+1000, "lng":position_data[i][3] ,"lat": position_data[i][4]})
          heatmapOverlay.setDataSet({data:points,max:5000})
      }

      detect_uav_index += 1;
  }
}
// 设置间隔任务
var intervalId = setInterval(function () {
  moveto(detect_uav, detect_uav_list);
  //moveto(auto_car, auto_car_list);
  //moveto(commute_car, commute_car_list);
}, 100); // 每隔1000毫秒（1秒）执行一次
// 画一个目标点
function createEnd(end){
    var pt = new BMap.Point(end.coordX, end.coordY);
    // 创建一个圆形覆盖物
//    var circle = new BMap.Circle(pt, 200, {
//      // 中心点，半径500米
//      strokeColor: "red", // 边线颜色
//      strokeWeight: 1, // 边线宽度
//      strokeOpacity: 0.3, // 边线透明度
//      fillColor: "green", // 填充颜色
//      fillOpacity: 0.5, // 填充透明度
//    });
    var marker = new BMap.Marker(pt)
    // 将圆形覆盖物添加到地图中
    map.addOverlay(marker);
}
function drawPath(start, end){
    var polyline = new BMap.Polyline([
        new BMap.Point(start.coordX, start.coordY),
        new BMap.Point(end.coordX, end.coordY)
    ], {strokeColor:"rgb(135,206,250,0.5)", strokeWeight:1, strokeOpacity:0.8});

    var icon = new BMap.Icon('/static/CSP/img_fire/起点蓝.png',new BMap.Size(32,32),{anchor: new BMap.Size(16,32)});
    icon.setImageSize(new BMap.Size(32,32));
    var marker1 =new BMap.Marker(new BMap.Point(start.coordX, start.coordY),{icon:icon});
    map.addOverlay(marker1)
    var icon2 = new BMap.Icon('/static/CSP/img_fire/终点红.png',new BMap.Size(32,32),{anchor: new BMap.Size(16,32)});
    icon2.setImageSize(new BMap.Size(32,32));
    var marker2 =new BMap.Marker(new BMap.Point(end.coordX, end.coordY),{icon:icon2});
    map.addOverlay(marker2)
    map.addOverlay(polyline);
}

function getEnd() {
  var endList = [];
  for (var i = 0; i < detect_uav.length; i++){
    if(detect_uav[i].status==0)continue;
    var lng = Math.random() * (target_area.maxLng - target_area.minLng) + target_area.minLng;
    var lat = Math.random() * (target_area.maxLat - target_area.minLat) + target_area.minLat;
    var end = {
      coordX: lng,
      coordY: lat,
    };
    endList.push(end);
    drawPath(detect_uav[i],end)
  }
  return endList;
}