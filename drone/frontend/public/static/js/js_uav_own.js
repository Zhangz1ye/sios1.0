
 // 等 DOM 加载完毕再执行
$(function () {

  console.log("CPUused");
  var cpuChart = echarts.init(document.getElementById('CPUused'));
  var option = {
    series: [
      {
        type: 'gauge',
        radius: '90%', // 控制整体大小
        axisLine: {
          lineStyle: {
            width: 15,
            color: [
              [0.3, '#67e0e3'],
              [0.7, '#37a2da'],
              [1, '#fd666d']
            ]
          }
        },
        pointer: {
          itemStyle: {
            color: 'auto'
          },
          width: 4 // 指针细一点更协调
        },
        axisTick: {
          distance: -20,
          length: 6,
          lineStyle: {
            color: '#fff',
            width: 1.5
          }
        },
        splitLine: {
          distance: -25,
          length: 15,
          lineStyle: {
            color: '#fff',
            width: 3
          }
        },
        axisLabel: {
          color: 'inherit',
          distance: 10,
          fontSize: 10
        },
        detail: {
          valueAnimation: true,
          formatter: '{value} %',
          color: '#333',
          fontSize: 16 // 缩小显示文字
        },
        data: [
          {
            value: 70
          }
        ]
      }
    ]
  };


  option && cpuChart.setOption(option);


    // 定时器每2秒更新一次数据
  setInterval(function () {
    cpuChart.setOption({
      series: [
        {
          data: [
            {
              value: +(Math.random() * 100).toFixed(2)
            }
          ]
        }
      ]
    });
  }, 2000);
});
