import * as THREE from 'three'

export class TrajectoryManager {
  constructor(scene) {
    this.scene = scene
    this.trajectories = new Map() // Map<robotId, { line: THREE.Line, positions: Vector3[] }>
  }

  updateTrajectory(robotId, position) {
    if (!this.trajectories.has(robotId)) {
      const geometry = new THREE.BufferGeometry().setFromPoints([position])
      const material = new THREE.LineBasicMaterial({ color: this._colorFromId(robotId) })
      const line = new THREE.Line(geometry, material)
      this.scene.add(line)
      this.trajectories.set(robotId, {
        line,
        positions: [position]
      })
    } else {
      const entry = this.trajectories.get(robotId)
      entry.positions.push(position)
      entry.line.geometry.setFromPoints(entry.positions)
    }
  }

  clearTrajectory(robotId) {
    const entry = this.trajectories.get(robotId)
    if (entry) {
      this.scene.remove(entry.line)
      this.trajectories.delete(robotId)
    }
  }

  _colorFromId(id) {
    const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0x00ffff, 0xff00ff]
    return colors[parseInt(id) % colors.length]
  }
}
