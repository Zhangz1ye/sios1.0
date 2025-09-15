$(function () {
    loadDeviceInfo();
    function loadDeviceInfo(){
            // 创建地图实例
            let map = new BMapGL.Map("map01");
            // 创建点坐标
            let point = new BMapGL.Point(113.307649675,23.1200491021);
            map.centerAndZoom(point, 14);// 初始化地图，设置中心点坐标和地图级别
            map.enableScrollWheelZoom(true); //开启鼠标滚轮缩放
            $('#map01').css('fontSize', '0.2rem');
            $('#map01').css('color', '#fff');
            map.setMapType(BMAP_SATELLITE_MAP);
            // 监控地图右上角的select框的值的变化
            document.getElementById("MapSelect").onchange =function(){
            const code = document.getElementById("MapSelect").value;
            a =  $.ajax({
                        url: "/static/json/CityCenter.json",//json文件位置，文件名
                        type: "GET",//请求方式为get
                        dataType: "json", //返回数据格式为json
                        async: false,
                        success: function(data) {//请求成功完成后要执行的方法
                        }
                        });
            data = a.responseText;
            ojData = $.parseJSON(data);  // object数组类型

            if (code != null) {
                    var center = new BMapGL.Point(ojData[parseInt(code)].x, ojData[parseInt(code)].y);
                    map.setCenter(center);
                    update()
                }
            }
            function update(){
                // 创建无人机图标
                var UAVIcons = {"运输":new BMapGL.Icon("/static/CSP/images/UAVandAGV/UAV_green.png", new BMapGL.Size(26, 26)),
                "侦查":new BMapGL.Icon("/static/CSP/images/UAVandAGV/UAV_blue.png", new BMapGL.Size(26, 26)),
                "打击":new BMapGL.Icon("/static/CSP/images/UAVandAGV/UAV_red.png", new BMapGL.Size(26, 26))};
                var AGVIcons = {"运输":new BMapGL.Icon("/static/CSP/images/UAVandAGV/AGV_green.png", new BMapGL.Size(26, 26)),
                "侦查":new BMapGL.Icon("/static/CSP/images/UAVandAGV/AGV-Blue.png", new BMapGL.Size(26, 26)),
                "打击":new BMapGL.Icon("/static/CSP/images/UAVandAGV/AGV-Red.png", new BMapGL.Size(26, 26))};

                // 读取所有设备数据
                a =  $.ajax({
                        url: "/CSP/main/DevicesInfo_forMap",//路由
                        type: "post",//请求方式为post
                        dataType: "json", //返回数据格式为json
                        async: false,
                        success: function (data) {
                            console.log("设备数据成功获取:", data); // 输出成功获取的数据
                        },
                        error: function (xhr, status, error) {
                            console.error("设备数据获取失败:", error); // 输出错误信息
                        }
                        });
                data = a.responseText;
                devicesData = $.parseJSON(data);  // object数组类型

                console.log("解析后的设备数据:", devicesData);

                // let markers = []
                let labels = []
                for (let i = 0; i < devicesData.length; i++) {
                    // 创建标注
                    let marker = new BMapGL.Marker(
                        new BMapGL.Point(devicesData[i].X_Coordinate, devicesData[i].Y_Coordinate), {
                            icon: (devicesData[i].Class == "无人机") 
                                ? UAVIcons[devicesData[i].role] 
                                : AGVIcons[devicesData[i].role]
                        }
                    );
                    map.addOverlay(marker);
                    console.log("标注已添加到地图:", marker);
                    // 创建文本标注选项--集群名+设备名
                    var labelopts = {
                        position: new BMapGL.Point(devicesData[i].X_Coordinate, devicesData[i].Y_Coordinate), // 指定文本标注所在的地理位置
                        offset: new BMapGL.Size(0, 13) // 设置文本偏移量
                    };
                    labels.push(new BMapGL.Label(devicesData[i].colony+'-'+devicesData[i].Name, labelopts));
                    labels[i].setStyle({
                        color : "#fff",
                        fontSize : "10px",
                        backgroundColor :"0.05",
                        backgroundColor:"#84C1FF",
                        border :"0",
                        fontWeight :"bold",
                        // 文本居中显示
                        transform:'translateX(-50%)'
                    });
                    map.addOverlay(labels[i]);

                    // 点标记添加点击事件
                    marker.addEventListener('click', function () {
                        console.log("标注被点击:", devicesData[i]);
                        
                        $("#infoCard").show();
                        
                        // AJAX 请求设备详细信息
                        $.ajax({
                            url: "/CSP/main/DeviceInfo/" + devicesData[i].DNo,
                            type: "POST",
                            dataType: "json",
                            success: function (data) {
                                console.log("设备详细信息成功获取:", data);
                                // 显示信息窗口
                                let opts = {
                                    width: 200,
                                    height: 100,
                                    title: data.Name
                                };

                                // device_data = $.parseJSON(data);  // object数组类型
        
                                window.device_chosen_id = devicesData[i].DNo;

                                map.openInfoWindow(
                                    new BMapGL.InfoWindow(
                                        `设备编号: ${data.DNo}<br/>IP地址: ${data.IP}<br/>带宽: ${data.bandwidth}`,
                                        opts
                                    ),
                                    new BMapGL.Point(data.X_Coordinate, data.Y_Coordinate)
                                );
                            },
                            error: function (xhr, status, error) {
                                console.error("设备详细信息获取失败:", error);
                            }
                        });
                    });
                
                }
                // 添加控件
                var Scaleopts = { // 配置
                    anchor:BMAP_ANCHOR_TOP_RIGHT, //控件的停靠位置
                    //BMAP_ANCHOR_TOP_LEFT     控件将定位到地图的左上角
                    //BMAP_ANCHOR_TOP_RIGHT    控件将定位到地图的右上角
                    //BMAP_ANCHOR_BOTTOM_LEFT  控件将定位到地图的左下角
                    //BMAP_ANCHOR_BOTTOM_RIGHT 控件将定位到地图的右下角
                    //offset: new BMapGL.Size(10,10), //控件的水平偏移值
                }
                var Navopts = {
                    anchor:'',
                    offset: new BMapGL.Size(10,10), //控件的水平偏移值
                    type:'', //平移缩放控件的类型
                    //BMAP_NAVIGATION_CONTROL_LARGE  标准的平移缩放控件（包括平移、缩放按钮和滑块）
                    //BMAP_NAVIGATION_CONTROL_SMALL  仅包含平移和缩放按钮
                    //BMAP_NAVIGATION_CONTROL_PAN    仅包含平移按钮
                    //BMAP_NAVIGATION_CONTROL_ZOOM   仅包含缩放按钮
                    showZoomInfo:'', //是否显示级别提示信息
                    enableGeolocation:'' //控件是否集成定位功能，默认为false
                }
                //map.addControl(new BMapGL.NavigationControl(Navopts));// 平移缩放控件
                //map.addControl(new BMapGL.OverviewMapControl());// 缩略地图
                map.addControl(new BMapGL.ScaleControl(Scaleopts));// 比例尺
                map.addControl(new BMapGL.MapTypeControl());// 地图类型
                map.addControl(new BMapGL.CopyrightControl());// 版权
            }

            // update()


    }    
});
