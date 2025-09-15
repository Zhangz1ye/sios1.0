// 1.创建一个异步对象
let xhr1 = new XMLHttpRequest()
// 2.1 设置请求方式 和 请求url地址
xhr1.open('GET', '/get_realtimeinfo')
// 2.2 发起请求
xhr1.send()
// 3.接收响应：如果请求成功，就会自动的触发xhr的onload事件，在这个事件中可以获取后台所返回的数据
xhr1.onload = function() {
     console.log(JSON.parse(xhr1.responseText))
     postMessage(JSON.parse(xhr1.responseText))
}
setInterval(function(){
    // 2.1 设置请求方式 和 请求url地址
    xhr1.open('GET', '/get_realtimeinfo')
    // 2.2 发起请求
    xhr1.send()
     // 3.接收响应：如果请求成功，就会自动的触发xhr的onload事件，在这个事件中可以获取后台所返回的数据
     xhr1.onload = function() {
        console.log(JSON.parse(xhr1.responseText))
        postMessage(JSON.parse(xhr1.responseText))
     }
},1000);