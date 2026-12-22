// Gerbang penunjuk jalan: rangka persegi, bukan cincin (cincin hanya milik misil Penjaga).
// Kuning = berikutnya, panah berjalan = arah tikungan. Merah putih = celah sempit di depan.
import * as THREE from 'three'
import { COMMON, FRAG, c, type Uniforms } from '../glsl'
import { HAZE } from '../world'
import { route } from './route'

const TOP = 96, THICK = 5

export function makeGates(scene: THREE.Scene, uniforms: Uniforms) {
  const list = route.gates.map(g => {
    const i = route.idx(g.s), w = Math.max(16, route.half[i] - 5), box = (x0: number, x1: number, y0: number, y1: number, bar: number) => ({ x0, x1, y0, y1, bar })
    const pos: number[] = [], uv: number[] = []
    // dua tiang + palang; palang membawa koordinat u untuk panah
    for (const b of [box(-w - THICK, -w, -6, TOP + THICK * 2, 0), box(w, w + THICK, -6, TOP + THICK * 2, 0), box(-w, w, TOP, TOP + THICK * 2, 1)]) {
      const z = THICK / 2, V = [[b.x0, b.y0, z], [b.x1, b.y0, z], [b.x1, b.y1, z], [b.x0, b.y1, z], [b.x0, b.y0, -z], [b.x1, b.y0, -z], [b.x1, b.y1, -z], [b.x0, b.y1, -z]]
      for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]]) for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...V[f[k]]); uv.push(V[f[k]][0], V[f[k]][1], b.bar) }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aU', new THREE.Float32BufferAttribute(uv, 3))
    // tikungan berarti (radius < 330 m) pertama sesudah gerbang
    let bend = 0
    for (let d = 0; d < 450 && !bend; d += 10) { const b = route.bend[route.idx(g.s + d)]; if (Math.abs(b) > 1 / 330) bend = b }
    const u = { ...uniforms, uState: { value: 0 }, uDir: { value: Math.sign(bend) }, uSlot: { value: 0 } }
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, uniforms: u,
      vertexShader: COMMON + /* glsl */ `
      in vec3 aU; out vec3 q, wp; void main(){ q = aU; wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
      fragmentShader: COMMON + FRAG + /* glsl */ `
      uniform float uState, uDir, uSlot; in vec3 q, wp; out vec4 o;
      void main(){
        bool next = uState > 0.5;
        vec3 dark = ${c('#2b2743')}, lit = next ? ${c('#ffd766')} : ${c('#b98a4e')};
        vec3 col = fract(q.y / 24.0) < 0.5 ? lit : dark;
        if (q.z > 0.5) {
          float v = q.y - ${(TOP + THICK).toFixed(1)};
          col = lit;
          if (uDir != 0.0) col = fract((q.x * uDir + abs(v)) / 16.0 - (next ? uTime * 1.6 : 0.0)) < 0.5 ? dark : lit;
        }
        if (uSlot > 0.5) col = fract((q.x + q.y) / 16.0) < 0.5 ? (next ? ${c('#ff5a30')} : ${c('#a3363a')}) : ${c('#fff2dc')};
        o = vec4(next ? col : haze(col, wp, ${HAZE}.0), 1.0);
      }`,
    }))
    mesh.position.set(route.x[i], 0, route.z[i]); mesh.rotation.y = route.yaw[i]; scene.add(mesh)
    return { ...g, mesh, u }
  })
  return {
    list,
    /** gerbang celah hanya merah putih kalau celahnya dipasang di tingkat ini */
    setup(use: number[]) { for (const g of list) g.u.uSlot.value = use.includes(g.slot) ? 1 : 0 },
    /** gerbang berikutnya menyala, yang baru dilewati hilang */
    show(next: number) { list.forEach((g, i) => { g.u.uState.value = i === next ? 1 : 0; g.mesh.visible = i !== (next + list.length - 1) % list.length }) },
  }
}
