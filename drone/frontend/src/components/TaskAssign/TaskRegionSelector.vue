<!-- <template>
  <div class="task-map-container">
    <div id="task-map"></div>
  </div>
</template>

<script setup>
import { onMounted, defineEmits } from 'vue';
import L from 'leaflet';
import 'leaflet-draw';
import { fetchRegions } from '../../services/task'; // 导入区域服务



const emit = defineEmits(['region-selected']);

onMounted(async () => {
  const map = L.map('task-map').setView([22.2559, 113.5411], 15);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 22,
  }).addTo(map);

  const drawnItems = new L.FeatureGroup();
  map.addLayer(drawnItems);

  const drawControl = new L.Control.Draw({
    draw: {
      polygon: true,
      rectangle: true,
    },
    edit: {
      featureGroup: drawnItems,
    }
  });

  map.addControl(drawControl);

  // 🎨 样式配置
  const styleExistingRegion = {
    color: '#00ffe0',        // 青蓝色边框
    fillColor: '#003344',    // 深青填充
    fillOpacity: 0.5
  };

  const styleNewRegion = {
    color: '#00ff88',        // 荧光绿边框
    fillColor: '#004422',    // 深绿填充
    fillOpacity: 0.5
  };

  const styleAssignedRegion = {
    color: '#ff0055',        // 粉红色边框
    fillColor: '#330011',    // 暗红填充
    fillOpacity: 0.5
  };

  // 🟦 初始化加载已有区域
  async function loadRegionsFromBackend() {
    console.log("start to load region data from backend")
    try {
      const regions = await fetchRegions(); 
      console.log(regions)
      regions.forEach(region => {
        const geojsonLayer = L.geoJSON(region.geojson, {
          style:  styleAssignedRegion 
        });
        geojsonLayer.addTo(drawnItems);
      });
    } catch (err) {
      console.error('Failed to load regions:', err);
    }
  }

  await loadRegionsFromBackend();

  // 🟩 绘制新区域
  map.on(L.Draw.Event.CREATED, function (event) {
    const layer = event.layer;
    layer.setStyle(styleNewRegion);
    drawnItems.addLayer(layer);
    const geojson = layer.toGeoJSON();
    emit('region-selected', geojson);
  });

});
</script>

<style scoped>
.task-map-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
}

#task-map {
  height: 100%;
  width: 100%;
  filter: brightness(0.9) contrast(1.2);
  border: 2px solid #00ffe0;
  box-shadow: 0 0 15px #00ffe0;
  z-index: 1;
}
</style> -->

<template>
  <div class="task-map-container">
    <div id="task-map"></div>
  </div>
</template>

<script setup>
import { onMounted, defineEmits, ref } from 'vue';
import L from 'leaflet';
import 'leaflet-draw';
import { fetchRegions } from '../../services/task'; // 导入区域服务

const emit = defineEmits(['region-selected', 'regions-changed']);
const selectedRegions = ref([]);

onMounted(async () => {
  const map = L.map('task-map').setView([22.2559, 113.5411], 15);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 22,
  }).addTo(map);

  const drawnItems = new L.FeatureGroup();
  map.addLayer(drawnItems);

  const drawControl = new L.Control.Draw({
    draw: {
      polygon: true,
      rectangle: true,
    },
    edit: {
      featureGroup: drawnItems,
    }
  });

  map.addControl(drawControl);

  // 🎨 样式配置
  const styleExistingRegion = {
    color: '#00ffe0',        // 青蓝色边框
    fillColor: '#003344',    // 深青填充
    fillOpacity: 0.5
  };

  const styleNewRegion = {
    color: '#00ff88',        // 荧光绿边框
    fillColor: '#004422',    // 深绿填充
    fillOpacity: 0.5
  };

  const styleAssignedRegion = {
    color: '#ff0055',        // 粉红色边框
    fillColor: '#330011',    // 暗红填充
    fillOpacity: 0.5
  };

  const styleSelectedRegion = {
    color: '#ffff00',        // 黄色边框
    fillColor: '#ffff00',    // 黄色填充
    fillOpacity: 0.5
  };

  async function loadRegionsFromBackend() {
    console.log("start to load region data from backend")
    try {
      const regions = await fetchRegions();
      // console.log('Regions:', regions); // 打印完整数据
      // console.log('Regions type:', typeof regions);
      // console.log('Regions content type:', typeof regions[0]);
      regions.forEach(region => {
        // 假设 GeoJSON 数据在第三个字段
        const geojsonStr = region.geojson; 
        // console.log(geojsonStr)
        if (!geojsonStr) {
          console.warn('Missing geojson in region:', region);
          return;
        }
        try {
          const geojson = JSON.parse(geojsonStr);
          const geojsonLayer = L.geoJSON(geojson, {
            style: styleAssignedRegion
          });
          geojsonLayer.addTo(drawnItems);
          geojsonLayer.on('click', () => {
            toggleRegionSelection(geojsonLayer);
          });
        } catch (parseErr) {
          console.error('Failed to parse GeoJSON:', parseErr);
        }
      });
    } catch (err) {
      console.error('Failed to load regions:', err);
    }
  }
  await loadRegionsFromBackend();

  // 🟩 绘制新区域
  map.on(L.Draw.Event.CREATED, function (event) {
    const layer = event.layer;
    layer.setStyle(styleNewRegion);
    drawnItems.addLayer(layer);
    const geojson = layer.toGeoJSON();
    emit('region-selected', geojson);
    layer.on('click', () => {
      toggleRegionSelection(layer);
    });
  });

  const toggleRegionSelection = (layer) => {
    console.log("toggle region selection")
    const geojson = layer.toGeoJSON();

    // 查找已选区域时比较内容而非引用
    const index = selectedRegions.value.findIndex(region =>
      JSON.stringify(region.geometry) === JSON.stringify(geojson.geometry)
    );

    if (index > -1) {
      // 取消选择
      selectedRegions.value.splice(index, 1);
      layer.setStyle(styleNewRegion);
    } else {
      // 添加选择
      selectedRegions.value.push(geojson);
      layer.setStyle(styleSelectedRegion);
    }

    emit('regions-changed', selectedRegions.value);
  };
});
</script>

<style scoped>
.task-map-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
}

#task-map {
  height: 100%;
  width: 100%;
  filter: brightness(0.9) contrast(1.2);
  border: 2px solid #00ffe0;
  box-shadow: 0 0 15px #00ffe0;
  z-index: 1;
}
</style>