// Gambar halangan: lempeng celah, bongkah batu, timbunan longsor, dan debunya.
// Warna punya arti: abu-abu ungu = tebing diam, cokelat keemasan = batu yang bergerak.
import * as THREE from 'three'
import type { Fx } from '../fx'
import { COMMON, FRAG, c, type Uniforms } from '../glsl'
import { BOUNCE, HAZE, heightAt, rng } from '../world'
import type { AnyHazard, RockFall, Slide } from './hazards'
import { slabs } from './slots'
import { ROCK, SLOT } from './tune'

const FACET = /* glsl */ `
vec3 facet(vec3 wp){ return normalize(cross(dFdx(wp), dFdy(wp))); }
float glow(vec3 n, vec3 wp){ return max(clamp(dot(n, L) * 1.25, 0.0, 1.0), ${Math.max(0.3, BOUNCE).toFixed(2)} * (0.7 + 0.5 * abs(n.z) + 0.3 * n.y)); }
vec3 warm(vec3 n, vec3 wp, float shift){
  float b = texture(uBrush, vec2(wp.x + wp.z, wp.y * 1.3) / 130.0 + shift).r;
  return ramp(${c('#4d2f42')}, ${c('#8a5146')}, ${c('#c98853')}, ${c('#f3c583')}, glow(n, wp) * 2.6 + (b - 0.5) * 1.3 + 0.2);
}`
const mat = (uniforms: Uniforms, decl: string, main: string, vert: string, side: THREE.Side = THREE.DoubleSide) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms, side,
  vertexShader: COMMON + vert, fragmentShader: COMMON + FRAG + FACET + `in vec3 wp; out vec4 o; ${decl}\nvoid main(){ ${main} }`,
})

export function makeRubble(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  // --- lempeng celah: tepi sela bergaris merah putih supaya terbaca dari jauh
  const slabMat = mat(uniforms, 'in vec2 e;', /* glsl */ `
    vec3 n = facet(wp); float st = texture(uBrush, vec2(wp.y * 0.6, wp.x + wp.z) / 210.0).r, b = texture(uBrush, vec2(wp.x + wp.z, wp.y) / 420.0).g;
    vec3 col = ramp(${c('#3f3a5e')}, ${c('#5e5678')}, ${c('#88809a')}, ${c('#c0b0b4')}, glow(n, wp) * 2.4 + (st - 0.5) * 1.8 + (b - 0.5) + 0.25);
    if (e.x < 5.0 && e.y < 150.0) col = fract((e.y + e.x) / 18.0) < 0.5 ? ${c('#e8482c')} : ${c('#fff2dc')};
    o = vec4(haze(col, wp, ${HAZE}.0), 1.0);`, /* glsl */ `
    in vec2 aE; out vec3 wp; out vec2 e; void main(){ e = aE; wp = position; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`)
  let slabMesh: THREE.Mesh | null = null
  function setup() {
    if (slabMesh) { scene.remove(slabMesh); slabMesh.geometry.dispose() }
    const pos: number[] = [], edge: number[] = [], R = rng(31)
    for (const b of slabs) for (const side of [-1, 1]) {
      const cu = Math.cos(b.yaw), su = Math.sin(b.yaw), US = [0, 5, 14, 26, 40, 56, 74], rows = 9, L = b.length / 2
      const put = (u: number, y: number, w: number, ex: number) => { const q = side * (b.half + u); pos.push(b.x + cu * q - su * w, y, b.z - su * q - cu * w); edge.push(ex, y) }
      const quad = (a: number[][]) => { for (const k of [0, 1, 2, 0, 2, 3]) put(a[k][0], a[k][1], a[k][2], a[k][3]) }
      // muka depan dan belakang bergerigi ke luar; tepi sela tetap lurus supaya yang terlihat = yang ditabrak
      for (const f of [-1, 1]) {
        const P = US.map((u, i) => Array.from({ length: rows + 1 }, (_, j) => [i > 1 && i < US.length - 1 ? u + (R() - 0.5) * 7 : u, -12 + ((SLOT.top + 12) * j) / rows + (j === rows ? R() * 22 - i * 2 : j && i > 1 ? (R() - 0.5) * 9 : 0), f * (L + (i > 1 ? R() * 6 : 0))]))
        for (let i = 0; i < US.length - 1; i++) for (let j = 0; j < rows; j++) quad([[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([m, n]) => [...P[m][n], P[m][n][0]]))
      }
      quad([[0, -12, -L, 99], [0, -12, L, 99], [0, SLOT.top, L, 99], [0, SLOT.top, -L, 99]])
      quad([[0, SLOT.top, -L, 99], [0, SLOT.top, L, 99], [74, SLOT.top, L, 99], [74, SLOT.top, -L, 99]])
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(edge, 2))
    slabMesh = new THREE.Mesh(g, slabMat); slabMesh.frustumCulled = false; scene.add(slabMesh)
    for (const p of piles.splice(0)) { scene.remove(p.mesh); p.mesh.geometry.dispose() }
    landed.clear()
  }

  // --- bongkah: satu bentuk bergerigi, banyak salinan, dengan garis tepi gelap seperti jet
  const MAX = 110, ball = new THREE.IcosahedronGeometry(1, 1), bp = ball.getAttribute('position') as THREE.BufferAttribute, dents = new Map<string, number>(), R = rng(9)
  for (let i = 0; i < bp.count; i++) { const k = [bp.getX(i), bp.getY(i), bp.getZ(i)].map(v => v.toFixed(2)).join(), m = dents.get(k) ?? 0.8 + R() * 0.32; dents.set(k, m); bp.setXYZ(i, bp.getX(i) * m, bp.getY(i) * m * 0.92, bp.getZ(i) * m) }
  const rocks = new THREE.InstancedMesh(ball, mat(uniforms, '', `o = vec4(haze(warm(facet(wp), wp, 0.0), wp, ${HAZE}.0), 1.0);`, /* glsl */ `
    out vec3 wp; void main(){ wp = (instanceMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`, THREE.FrontSide), MAX)
  const rims = new THREE.InstancedMesh(ball, mat(uniforms, '', `o = vec4(${c('#1d1730')}, 1.0);`, /* glsl */ `
    out vec3 wp; void main(){ vec4 v = viewMatrix * instanceMatrix * vec4(position, 1.0); float r = length(instanceMatrix[0].xyz);
      wp = v.xyz; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position * (1.0 + clamp(-v.z / 340.0, 0.25, 2.0) / r), 1.0); }`, THREE.BackSide), MAX)
  rims.instanceMatrix = rocks.instanceMatrix
  for (const m of [rocks, rims]) { m.frustumCulled = false; m.count = 0; scene.add(m) }

  // --- timbunan longsor: kisi yang tumbuh dari dinding, bentuknya sama dengan yang ditabrak
  const D = [-1, 3, 8, 13, 20, 30, 45, 62, 80], pileMat = mat(uniforms, '', `o = vec4(haze(warm(facet(wp), wp, 0.37), wp, ${HAZE}.0), 1.0);`, /* glsl */ `
    out vec3 wp; void main(){ wp = position; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`)
  const piles: { h: Slide; mesh: THREE.Mesh; draw(): void }[] = []
  function pileOf(h: Slide) {
    let p = piles.find(q => q.h === h)
    if (p) return p
    const n = h.rows, buf = new THREE.Float32BufferAttribute(new Float32Array(n * D.length * 3), 3).setUsage(THREE.DynamicDrawUsage), idx: number[] = [], g = new THREE.BufferGeometry()
    for (let k = 0; k < n - 1; k++) for (let j = 0; j < D.length - 1; j++) { const a = k * D.length + j; idx.push(a, a + 1, a + D.length, a + 1, a + D.length + 1, a + D.length) }
    g.setAttribute('position', buf); g.setIndex(idx)
    const mesh = new THREE.Mesh(g, pileMat); mesh.frustumCulled = false; scene.add(mesh)
    p = { h, mesh, draw() {
      for (let k = 0; k < n; k++) for (let j = 0; j < D.length; j++) {
        const q = h.front(k) + D[j], w = h.point(k, q), top = h.height(k, q), jag = j > 1 ? Math.sin(k * 2.7 + j * 5.1) * 2.5 : 0
        buf.setXYZ(k * D.length + j, w.x, top < -100 ? heightAt(w.x, w.z) - 4 : Math.max(top + jag, heightAt(w.x, w.z) - 4), w.z)
      }
      buf.needsUpdate = true
    } }
    piles.push(p); return p
  }

  const m4 = new THREE.Matrix4(), quat = new THREE.Quaternion(), eul = new THREE.Euler(), one = new THREE.Vector3(), at = new THREE.Vector3()
  const landed = new Set<object>()
  let acc = 0
  return {
    setup,
    /** onLand dipanggil sekali per bongkah yang sampai di dasar */
    step(dt: number, hazards: AnyHazard[], onLand: (x: number, y: number, z: number) => void) {
      let n = 0
      acc += dt; const tick = acc > 1 / 30; if (tick) acc %= 1 / 30
      for (const h of hazards) {
        if (h.kind === 'batu') {
          for (const b of (h as RockFall).list) {
            if (n >= MAX) break
            const roll = Math.max(0, Math.min(ROCK.fall, b.t)) * 3.4, shiver = h.live && b.t < 0 ? Math.sin(h.t * 60 + b.spin) * 0.5 : 0
            rocks.setMatrixAt(n++, m4.compose(at.set(b.x + shiver, b.y, b.z - shiver), quat.setFromEuler(eul.set(b.spin + roll, b.spin * 2, roll * 0.7)), one.setScalar(b.r)))
            if (!h.live) { landed.delete(b); continue }
            const ix = (b.x1 - b.x0) * 0.35, iz = (b.z1 - b.z0) * 0.35
            if (tick && b.t < 0) { if (Math.random() < 0.5) fx.dust(b.x0, b.y0 - 2, b.z0, ix * 0.5, iz * 0.5, 9); if (Math.random() < 0.6) fx.pebble(b.x0, b.y0 - 3, b.z0, ix, iz) }
            else if (tick && b.t < ROCK.fall && Math.random() < 0.6) fx.dust(b.x, b.y + b.r * 0.5, b.z, 0, 0, b.r * 0.8)
            if (b.t >= ROCK.fall && !landed.has(b)) { landed.add(b); for (let i = 0; i < 5; i++) fx.dust(b.x1, b.y1, b.z1, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, 10); onLand(b.x1, b.y1, b.z1) }
          }
        } else {
          const p = pileOf(h), v = h.live && h.t > h.warn
          if (v && (h.moving || !p.mesh.visible)) p.draw()
          p.mesh.visible = v
          if (!tick || !h.moving) continue
          for (let i = 0; i < 4; i++) {
            const k = (Math.random() * h.rows) | 0, g = h.grown(k), first = h.t < h.warn
            if (!first && (g <= 0 || g >= 1)) continue
            const a = h.point(k, first ? h.half[k] + 22 : h.front(k)), b = h.point(k, 0), y = first ? heightAt(a.x, a.z) : 6 + Math.random() * 60
            fx.dust(a.x, y, a.z, (b.x - a.x) * 0.4, (b.z - a.z) * 0.4, first ? 12 : 8); fx.pebble(a.x, y + 4, a.z, (b.x - a.x) * 0.6, (b.z - a.z) * 0.6)
          }
        }
      }
      rocks.count = rims.count = n; rocks.instanceMatrix.needsUpdate = true
    },
  }
}
