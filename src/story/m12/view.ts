// Benda khas 1.2: sasaran yang bisa roboh, gudang tua beratap bolong, tribun kecil, bangkai truk, dan burung camar.
import * as THREE from 'three'
import { COMMON, FRAG, c, type Uniforms } from '../../glsl'
import { heightAt, rng } from '../../world'
import { bangunan } from '../../bangunan'
import { airfield, makeGate } from '../m11/view'
import { makeProps, type Box } from '../props'
import { BEACH, FOG, LOW, LOWS, SHED, fogX, type Target } from './range'

const RED = '#d8452f', WHITE = '#fff2dc', DARK = '#4c465e', RUST = '#a2573a', WOOD = '#8d6a58'

function tower(): Box[] {
  const out: Box[] = []
  for (const x of [-4, 4]) for (const z of [-4, 4]) for (let k = 0; k < 4; k++) out.push({ x, y: 2.6 + k * 5.2, z, w: 1.5, h: 5.2, d: 1.5, color: k % 2 ? WHITE : RED })
  out.push({ x: 0, y: 21, z: 0, w: 13, h: 1.6, d: 13, color: WOOD }, { x: 0, y: 25, z: 0, w: 10, h: 6.5, d: 10, color: WHITE }, { x: 0, y: 31, z: 0, w: 14, h: 5.5, d: 14, taper: 0.1, color: RED }, { x: 0, y: 25, z: 5.2, w: 5, h: 3, d: 0.5, color: DARK })
  return out
}
function truck(): Box[] {
  return [{ x: -2, y: 5, z: 0, w: 19, h: 6.5, d: 9, color: RUST }, { x: 11, y: 5.5, z: 0, w: 7, h: 8, d: 8.6, color: '#6f7f8c' }, { x: 11.6, y: 7.5, z: 0, w: 6.4, h: 2.4, d: 9, color: '#37334c' }, { x: -8, y: 1.7, z: 4, w: 4, h: 3.6, d: 1.6, color: '#2b2743' }, { x: 9, y: 1.7, z: 4, w: 4, h: 3.6, d: 1.6, color: '#2b2743' }, { x: -8, y: 1.7, z: -4, w: 4, h: 3.6, d: 1.6, color: '#2b2743' }, { x: -2, y: 8.8, z: 0, w: 13, h: 1, d: 6, color: RED }, { x: -2, y: 8.9, z: 0, w: 5, h: 1.2, d: 6.4, color: WHITE }]
}
/** rakit drum dengan papan sasaran; hidungnya ke -z, ditarik tali */
function raft(): Box[] {
  const out: Box[] = [{ x: 0, y: 2.6, z: 0, w: 15, h: 1.4, d: 20, color: WOOD }, { x: 0, y: 12, z: 2, w: 13, h: 13, d: 1, color: WHITE }, { x: 0, y: 12, z: 2, w: 7, h: 7, d: 1.6, color: RED }, { x: 0, y: 21, z: 2, w: 1, h: 7, d: 1, color: DARK }, { x: 3.4, y: 23, z: 2, w: 6, h: 4, d: 0.6, color: '#ffd766', wave: true }, { x: 0, y: 3.6, z: 0, w: 8, h: 0.8, d: 8, color: RED }]
  for (const x of [-6, 6]) for (const z of [-7, 0, 7]) out.push({ x, y: 1, z, w: 4.4, h: 3.4, d: 5, color: x < 0 ? '#3f8fa3' : '#c9a34a' })
  for (let k = 0; k < 5; k++) out.push({ x: 0, y: 0.8, z: 14 + k * 6, w: 5 + k * 3.4, h: 0.5, d: 1.6, color: '#e4f3ec', lit: true })
  return out
}
/** kereta sasaran: papan di atas bak beroda yang ditarik bolak-balik */
function cart(): Box[] {
  const out: Box[] = [{ x: 0, y: 3.6, z: 0, w: 10, h: 2, d: 18, color: '#6f7f8c' }, { x: 0, y: 11, z: 0, w: 1.2, h: 13, d: 15, color: WHITE }, { x: 0, y: 11, z: 0, w: 1.8, h: 7, d: 8, color: RED }, { x: 0, y: 5, z: 0, w: 8, h: 0.8, d: 8, color: RED }]
  for (const x of [-5, 5]) for (const z of [-6, 6]) out.push({ x, y: 1.8, z, w: 1.4, h: 3.6, d: 3.6, color: '#2b2743' })
  return out
}
/** lingkaran sasaran di pasir, terlihat dari kamera atas */
function ringOf(o: Target): Box[] {
  return Array.from({ length: 20 }, (_, k) => { const a = (k / 20) * Math.PI * 2, x = o.x + Math.cos(a) * 21, z = o.z + Math.sin(a) * 21; return { x, y: heightAt(x, z) + 0.6, z, w: 5, h: 0.8, d: 2, yaw: -a + Math.PI / 2, color: k % 2 ? WHITE : RED } })
}
function shed(): Box[] {
  const out: Box[] = [{ x: 0, y: 6, z: 0, w: 32, h: 12, d: 21, color: '#8f7c78' }, { x: 0, y: 5, z: 10.8, w: 11, h: 10, d: 0.6, color: '#37334c' }, { x: 0, y: 12.6, z: 0, w: 14, h: 1, d: 13, color: '#201c33' }]
  // atap seng dengan lubang di tengah
  for (const [x, z, w, d] of [[-11.5, 0, 11, 23], [11.5, 0, 11, 23], [0, -9, 12, 5], [0, 9, 12, 5]]) out.push({ x, y: 13.6, z, w, h: 2.2, d, color: x < 0 ? '#b0644a' : '#9b5646' })
  for (let k = 0; k < 6; k++) out.push({ x: 21 + (k % 2) * 4, y: 2.4 + (k > 3 ? 4 : 0), z: -7 + Math.floor((k % 4) / 2) * 5, w: 3.4, h: 4.4, d: 3.4, color: k % 3 ? '#c9593f' : '#c9a34a' })
  return out
}
function shore(): Box[] {
  const out: Box[] = [], r = rng(12), z = BEACH.north + 22
  // tribun: Mayor Wulan dengan papan catatan, Gilang dan Togar menonton
  const tx = 9640, y = heightAt(tx, z)
  for (let k = 0; k < 3; k++) out.push({ x: tx, y: y + 2 + k * 2.4, z: z - k * 4, w: 44, h: 4 + k * 4.8, d: 4, color: k % 2 ? '#b7aeb6' : '#9b93a6' })
  out.push({ x: tx, y: y + 21, z: z - 5, w: 48, h: 1.2, d: 17, color: RED }); for (const s of [-1, 1]) for (const d of [-12, 3]) out.push({ x: tx + s * 22, y: y + 10, z: z + d, w: 1, h: 21, d: 1, color: DARK })
  for (const [dx, h, c] of [[-9, 6, '#ffd04a'], [-4, 7.6, '#5fb4d8'], [14, 6.6, '#d9a7e8']] as const) out.push({ x: tx + dx, y: y + 10 + h / 2, z: z - 6, w: 2.6, h, d: 2, color: c }, { x: tx + dx, y: y + 11 + h, z: z - 6, w: 2, h: 2, d: 2, color: '#a97d6c' })
  // rongsokan dan patok di sepanjang pantai
  for (let k = 0; k < 26; k++) {
    const x = BEACH.from + 200 + r() * (BEACH.to - BEACH.from - 400), zz = BEACH.north + 20 + r() * (BEACH.shore - BEACH.north - 50)
    if (Math.hypot(x - SHED.x, zz - SHED.z) < 130 || Math.abs(x - tx) < 60) continue
    const h = heightAt(x, zz); out.push(k % 3 ? { x, y: h + 2, z: zz, w: 5 + r() * 5, h: 4, d: 4, yaw: r() * 6, color: k % 2 ? '#7a6d78' : WOOD } : { x, y: h + 4, z: zz, w: 1.4, h: 9, d: 1.4, color: WHITE })
  }
  return out
}

export function makeRange(scene: THREE.Scene, uniforms: Uniforms, targets: Target[]) {
  makeProps(scene, uniforms, [...airfield(bangunan()), ...shore(), ...targets.filter(o => !o.moving).flatMap(ringOf), ...rail(targets[4])])
  const at = (m: THREE.Mesh, x: number, z: number) => { m.position.set(x, heightAt(x, z), z); m.rotation.order = 'YXZ'; return m }
  const models = targets.map((o, i) => at(makeProps(scene, uniforms, { menara: tower, truk: truck, rakit: raft, kereta: cart }[o.kind]()), o.x, o.z)), store = at(makeProps(scene, uniforms, shed()), SHED.x, SHED.z)
  const scorch = [...targets, SHED].map((o, i) => { const m = at(makeProps(scene, uniforms, Array.from({ length: 7 }, (_, k) => ({ x: Math.sin(k * 2.4) * (i === 5 ? 17 : 8), y: 0.7, z: Math.cos(k * 2.4) * (i === 5 ? 14 : 8), w: 7 + (k % 3) * 3, h: 1.6, d: 6, yaw: k, color: k % 2 ? '#4a3f55' : '#382f45' }))), o.x, o.z); m.visible = false; return m })

  const gates = LOWS.map((g, i) => makeGate(scene, uniforms, g, LOWS[i + 1], LOW)), fog = makeFog(scene, uniforms)

  // camar: hinggap di sekitar gudang, lalu berhamburan saat meledak
  const COUNT = 16, r = rng(4), birds = Array.from({ length: COUNT }, () => ({ x: SHED.x - 60 + r() * 120, z: SHED.z + 20 + r() * 70, a: r() * 6.28, v: 24 + r() * 26, up: 9 + r() * 13, k: r() * 9 })), pos = new THREE.BufferAttribute(new Float32Array(COUNT * 18), 3), g = new THREE.BufferGeometry()
  g.setAttribute('position', pos); const flock = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff6e8, side: THREE.DoubleSide, toneMapped: false })); flock.frustumCulled = false; scene.add(flock)
  return {
    /** gerbang lintasan rendah; next = 4 menyembunyikan semuanya */
    gates(next: number) { gates.forEach((g, i) => { g.mesh.visible = i >= next; g.u.uState.value = i === next ? 1 : 0 }) },
    /** panggil tiap langkah; fled = detik sejak gudang meledak, -1 = belum */
    step(list: Target[], shedUp: boolean, fled: number, time: number, clock: number, half: number) {
      fog(clock, half); list.forEach((o, i) => { if (o.moving) { const h = Math.max(0, heightAt(o.x, o.z)); models[i].position.set(o.x, h, o.z); models[i].rotation.y = o.yaw; scorch[i].position.set(o.x, h, o.z) } })
      list.forEach((o, i) => { const m = models[i], k = Math.min(1, o.t / 0.7); m.visible = o.up || o.t < 0.9; m.rotation.z = o.up ? 0 : k * k * (o.kind === 'menara' ? 1.45 : 0.35); scorch[i].visible = !o.up && o.t > 0.5 && o.kind !== 'rakit' })
      store.visible = shedUp; scorch[5].visible = !shedUp
      flock.visible = fled < 14
      birds.forEach((b, i) => {
        const s = fled < 0 ? 0 : fled, x = b.x + Math.cos(b.a) * b.v * s, z = b.z + Math.sin(b.a) * b.v * s, y = Math.max(0, heightAt(b.x, b.z)) + 2 + b.up * s, w = fled < 0 ? 0.6 : Math.sin(time * 13 + b.k) * 2.4, c = Math.cos(b.a) * 1.3, n = Math.sin(b.a) * 1.3, sx = -Math.sin(b.a) * 4, sz = Math.cos(b.a) * 4
        pos.array.set([x + c, y, z + n, x - c, y, z - n, x + sx, y + w, z + sz, x + c, y, z + n, x - c, y, z - n, x - sx, y + w, z - sz], i * 18)
      }); pos.needsUpdate = true
    },
  }
}

/** rel kereta sasaran di pasir */
function rail(o: Target): Box[] { return Array.from({ length: 32 }, (_, k) => ({ x: o.x - 250 + k * 16.1, y: heightAt(o.x - 250 + k * 16.1, o.z) + 0.5, z: o.z, w: 3, h: 0.7, d: 12, color: k % 2 ? DARK : WOOD })) }

/** kabut pantai: gumpalan menghadap kamera, tepinya pecah menjadi titik-titik seperti asap di fx.ts */
function makeFog(scene: THREE.Scene, uniforms: Uniforms) {
  const PER = 20, n = FOG.count * PER, r = rng(31), a = new Float32Array(n * 4), b = new Float32Array(n * 2), g = new THREE.InstancedBufferGeometry()
  for (let i = 0; i < n; i++) { a.set([r() * 2 - 1, 12 + r() * 26, FOG.z + (r() * 2 - 1) * 92, 34 + r() * 24], i * 4); b.set([Math.floor(i / PER), r()], i * 2) }
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3])
  g.setAttribute('aA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(b, 2))
  const u = { ...uniforms, uBank: { value: new Float32Array(FOG.count) }, uHalf: { value: 100 } }
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, depthWrite: false,
    vertexShader: COMMON + /* glsl */ `
    in vec4 aA; in vec2 aB; uniform float uBank[${FOG.count}]; uniform float uHalf; out vec2 q; flat out float seed, thin;
    void main(){
      float s = aA.w * min(1.0, uHalf / 85.0), cx = uBank[int(aB.x)]; vec3 p = vec3(cx + aA.x * (uHalf - s * 0.55), aA.y, aA.z);
      float e = min(cx - ${FOG.from}.0, ${FOG.from + FOG.count * FOG.gap}.0 - cx); // muncul dan hilang pelan di ujung pantai
      vec4 v = viewMatrix * vec4(p, 1.0); q = position.xy * 1.1; seed = aB.y;
      thin = max(smoothstep(170.0, 60.0, -v.z), smoothstep(160.0, 0.0, e));
      v.xy += q * s; gl_Position = projectionMatrix * v;
    }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    in vec2 q; flat in float seed, thin; out vec4 o;
    void main(){
      vec2 lump = textureLod(uBrush, q * 0.05 + seed * 5.1 + uTime * 0.0015, 0.0).bg - 0.5; float r = length(q) + lump.x * 0.55;
      if (r > 1.0 || bayer() < max(smoothstep(0.35, 1.0, r), thin)) discard;
      o = vec4(ramp(${c('#cbb6c6')}, ${c('#e6d3d2')}, ${c('#f6e7dc')}, ${c('#fff6ea')}, 1.5 + q.y * 0.8 + lump.y * 2.2), 1.0);
    }`,
  }))
  m.frustumCulled = false; m.renderOrder = 4; scene.add(m)
  return (clock: number, half: number) => { for (let k = 0; k < FOG.count; k++) u.uBank.value[k] = fogX(k, clock); u.uHalf.value = half }
}
