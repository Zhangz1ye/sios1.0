

//显示时间
function dispalyDate() {
    var show_week=new Array('星期一','星期二','星期三','星期四','星期五','星期六','星期日');
   var nowDate=new Date();
    var week=nowDate.getDay();
    var years=nowDate.getFullYear();
    var month=nowDate.getMonth()+1;
    var date=nowDate.getDate();
    var hour=nowDate.getHours();
    var min=nowDate.getMinutes();
    var now=years+'年'+time(month)+'月'+time(date)+"日"+time(hour)+":"+time(min)+" "+show_week[week-1];
    $("#nowTime").text(now);

}
function time(s) {
    return s<10?'0'+s:s;
    
}
function page() {

    $("#pageAll li:gt(2)").hide();//初始化，前面4条数据显示，其他的数据隐藏。
    var total_q = $("#pageAll li").index() + 1;//总数据
    var current_page = 3;//每页显示的数据
    var current_num = 1;//当前页数
    var total_page;
    if(total_q%current_page==0){
        total_page=total_q/current_page;
    }
    else{
        total_page=Math.ceil(total_q/current_page);

    }

}
function page01() {

    $("#pageAll01 li:gt(2)").hide();//初始化，前面4条数据显示，其他的数据隐藏。
    var total_q = $("#pageAll01 li").index() + 1;//总数据
    var current_page = 3;//每页显示的数据
    var current_num = 1;//当前页数
    var total_page;
    if(total_q%current_page==0){
        total_page=total_q/current_page;
    }
    else{
        total_page=Math.ceil(total_q/current_page);

    }

}
function page02() {


    $("#pageAll02 li:gt(7)").hide();//初始化，前面4条数据显示，其他的数据隐藏。
    var total_q = $("#pageAll02 li").index() + 1;//总数据
    var current_page = 8;//每页显示的数据
    var current_num = 1;//当前页数
    var total_page;
    if(total_q%current_page==0){
        total_page=total_q/current_page;
    }
    else{
        total_page=Math.ceil(total_q/current_page);

    }
}
// 控制按键的启动
var control_bt = false;
function startControl(){
    control_bt = !control_bt;
    var button = document.getElementById("control");
    console.log(control_bt)
    if(control_bt)
        button.textContent = "手动控制中...";
    else
        button.textContent = "启动手动控制";
    button.blur();
}
// 监听按键
document.addEventListener("keydown",keydown);
function keydown(e){          // 传递传递参数event
    var addr = 'http://192.168.1.171:8015'
    if (!e.repeat && control_bt) {
        console.log(`按下 "${e.key}" 键 [事件：keydown]`);
        switch (e.key){
            case "w":   // 前进
                $.post(addr,{k:'w'},function(){});
                break;
            case "a":   // 左移
                $.post(addr,{k:'a'},function(){});
                break;
            case "s":   // 后退
                $.post(addr,{k:'s'},function(){});
                break;
            case "d":   // 右移
                $.post(addr,{k:'d'},function(){});
                break;
            case " ":   // 停止
                $.post(addr,{k:'e'},function(){});
                break;
            case "ArrowUp": //摄像头上升
                $.post(addr,{k:'0',a:'u'},function(){});
                break;
            case "ArrowDown":   // 摄像头下降
                $.post(addr,{k:'0',a:'d'},function(){});
                break;
            case "q":   // 左前
                $.post(addr,{k:'y'},function(){});
                break;
            case "e":   // 右前
                $.post(addr,{k:'u'},function(){});
                break;
            case "z":   // 左后
                $.post(addr,{k:'i'},function(){});
                break;
            case "c":   // 右后
                $.post(addr,{k:'o'},function(){});
                break;
            case "ArrowLeft":   // 左转
                $.post(addr,{k:'z'},function(){});
                break;
            case "ArrowRight":   // 右转
                $.post(addr,{k:'c'},function(){});
                break;
        }

    }
}

// 操控指令
function butDirect(index){
    var type = index;
    console.log(type)
    var addr = 'http://192.168.1.171:8015'
    if(type === 1){ // 前进
        $.post(addr,{k:'w'},function(){});
    }
    else if(type == 2){ // 左移
        $.post(addr,{k:'a'},function(){});
    }
    else if(type == 3){ // 停止
        $.post(addr,{k:'e'},function(){});
    }
    else if(type == 4){ // 右移
        $.post(addr,{k:'d'},function(){});
    }
    else if(type == 5){ // 摄像机上升
        $.post(addr,{k:'0',a:'u'},function(){});
    }
    else if(type == 6){ // 后退
        $.post(addr,{k:'s'},function(){});
    }
    else if(type == 7){ // 摄像机下降
        $.post(addr,{k:'0',a:'d'},function(){});
    }
    else if(type == 8){ // 原地向左旋转
        $.post(addr,{k:'z'},function(){});
    }
    else if(type == 9){ // 原地向右旋转
        $.post(addr,{k:'c'},function(){});
    }
    else if(type == 10){ // 向左前方
        $.post(addr,{k:'y'},function(){});
    }
    else if(type == 11){ // 右前方
        $.post(addr,{k:'u'},function(){});
    }
    else if(type == 12){ // 左后方
        $.post(addr,{k:'i'},function(){});
    }
    else if(type == 13){ // 右后方
        $.post(addr,{k:'o'},function(){});
    }
    else{
         console("erro");
    }

}

// 下面俩，用于更换视频源
function addRandomQueryParam(url) {
    var randomParam = "rand=" + Math.random();
    return url + (url.includes('?') ? '&' : '?') + randomParam;
}

function changeVideo(index){
    console.log(index)
    var IP1 = document.getElementById('video1').src;
    var IP2 = document.getElementById('video2').src;
    var IP3 = document.getElementById('video3').src;
    console.log(typeof(IP1))


    var video1 = document.getElementById('video1').src;
    var video2 = document.getElementById('video2').src;
    var video3 = document.getElementById('video3').src;

    if(index == 1) { // 变成左侧第一个视频
        document.getElementById('video1').src = addRandomQueryParam(video3);
        document.getElementById('video3').src = addRandomQueryParam(video1);
    } else if(index == 2) { // 变成左侧第二个视频
        document.getElementById('video2').src = addRandomQueryParam(video3);
        document.getElementById('video3').src = addRandomQueryParam(video2);
    }
}
