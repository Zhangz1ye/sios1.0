import * as THREE from 'three'
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader.js'

export async function loadPLYPointCloud(url, color = 0xffffff) {
  return new Promise((resolve, reject) => {
    const loader = new PLYLoader()
    loader.load(
      url,
      geometry => {
        geometry.computeVertexNormals()
        const material = new THREE.PointsMaterial({
          size: 0.02,
          vertexColors: geometry.hasAttribute('color'),
          color: color,
        })
        const pointCloud = new THREE.Points(geometry, material)
        resolve(pointCloud)
      },
      undefined,
      error => reject(error)
    )
  })
}
