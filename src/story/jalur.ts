// Jalur misi: garis tengah dari titik-titik, dengan letak s (meter di sepanjang jalur) dan lat (meter ke kanan). Tanpa DOM.
import * as THREE from 'three'

export function makePath(points: [x: number, z: number][], step = 10) {
  const c = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), n = Math.floor(c.getLength() / step), p = c.getSpacedPoints(n)
  const path = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)]; return { x: q.x, z: q.z, yaw: Math.atan2(-(b.x - a.x), -(b.z - a.z)) } }), long = (path.length - 1) * step
  return {
    path, step, long,
    at(s: number, lat = 0) {
      const u = Math.min(path.length - 1.001, Math.max(0, s / step)), i = Math.floor(u), k = u - i, a = path[i], b = path[i + 1], d = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)), yaw = a.yaw + d * k, over = s < 0 ? s : s > long ? s - long : 0
      return { x: a.x + (b.x - a.x) * k + Math.cos(yaw) * lat - Math.sin(yaw) * over, z: a.z + (b.z - a.z) * k - Math.sin(yaw) * lat - Math.cos(yaw) * over, yaw }
    },
    /** letak di jalur, dicari di sekitar titik terakhir */
    locate(x: number, z: number, near: number, wide = 7) {
      let best = 1e18, k = 0; const m = Math.round(near / step)
      for (let i = Math.max(0, m - wide); i <= Math.min(path.length - 1, m + wide); i++) { const d = (path[i].x - x) ** 2 + (path[i].z - z) ** 2; if (d < best) { best = d; k = i } }
      const q = path[k], dx = x - q.x, dz = z - q.z, along = -Math.sin(q.yaw) * dx - Math.cos(q.yaw) * dz, edge = k === 0 || k === path.length - 1 ? 1e4 : step - 1
      return { s: k * step + Math.min(edge, Math.max(-edge, along)), lat: Math.cos(q.yaw) * dx - Math.sin(q.yaw) * dz, yaw: q.yaw }
    },
  }
}
