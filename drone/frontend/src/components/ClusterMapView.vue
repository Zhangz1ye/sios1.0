<template>
  <div class="map-container-wrapper">
    <!-- 左侧集群列表 -->
    <div class="Cluster-list">
      <h3>Cluster List</h3>
      <ul>
        <li v-for="(Cluster, index) in clusters" :key="index" @click="moveToCluster(Cluster)">
          {{ Cluster.name }}
        </li>
      </ul>
    </div>

    <!-- 地图容器 -->
    <div ref="mapContainer" class="map-container"></div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import axios from 'axios';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';
import { Icon, Style } from 'ol/style';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import { Cluster } from 'ol/source';

const mapContainer = ref(null);
const clusters = ref([]);

// 请求集群数据
const fetchClusterData = async () => {
  try {
    const response = await axios.get('/api/clusters');
    clusters.value = response.data;
    initializeMap();
  } catch (error) {
    console.error('Error fetching Cluster data:', error);
  }
};

// 初始化地图
const initializeMap = () => {
  const features = [];

  clusters.value.forEach(Cluster => {
    Cluster.devices.forEach(device => {
      const deviceCoordinates = fromLonLat(device.coordinates);
      const feature = new Feature({
        geometry: new Point(deviceCoordinates),
        name: device.name,
        type: device.type,
        Cluster: Cluster.name
      });

      const iconStyle = new Style({
        image: new Icon({
          src: device.type === 'drone' ? '/src/assets/icons/drone.png' : '/src/assets/icons/camera.png',
          scale: 0.7
        })
      });

      feature.setStyle(iconStyle);
      features.push(feature);
    });
  });

  const vectorSource = new VectorSource({
    features: features
  });

  const clusterSource = new Cluster({
    distance: 40,
    source: vectorSource
  });

  const map = new Map({
    target: mapContainer.value,
    layers: [
      new TileLayer({
        source: new OSM()
      }),
      new VectorLayer({
        source: clusterSource,
        style: function (feature) {
          const size = feature.get('features').length;
          const style = new Style({
            image: new Icon({
              src: '/src/assets/icons/Cluster.png',
              scale: size / 5
            }),
            text: new Text({
              text: size.toString(),
              font: 'bold 12px Arial',
              fill: new Fill({
                color: '#fff'
              }),
              stroke: new Stroke({
                color: '#000',
                width: 3
              })
            })
          });
          return style;
        }
      })
    ],
    view: new View({
      center: fromLonLat([113.5325, 22.2544]),
      zoom: 16,
      minZoom: 2,
      maxZoom: 20
    })
  });

  // 保存 map 对象以便后续使用
  mapRef.value = map;
};

// 移动到指定集群的位置
const moveToCluster = (Cluster) => {
  const firstDeviceCoordinates = Cluster.devices[0].coordinates;
  const newCenter = fromLonLat(firstDeviceCoordinates);

  const view = mapRef.value.getView();
  view.animate({
    center: newCenter,
    duration: 1000, // 动画时长（毫秒）
    zoom: 18, // 设置目标 zoom 级别
  });
};

// 在组件挂载时请求数据
onMounted(() => {
  fetchClusterData();
});
</script>

<style scoped>
.map-container-wrapper {
  display: flex;
}

.Cluster-list {
  width: 250px;
  padding: 1rem;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  border-radius: 12px;
  margin-right: 20px;
  max-height: 100vh;
  overflow-y: auto;
}

.Cluster-list ul {
  list-style: none;
  padding: 0;
}

.Cluster-list li {
  padding: 10px;
  cursor: pointer;
  border-bottom: 1px solid #333;
}

.Cluster-list li:hover {
  background-color: #0a0a0a;
}

.map-container {
  flex: 1;
  height: 100vh;
  background-color: #333;
  border-radius: 12px;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.7);
}
</style>
