// Benda khas 2.1: kota, jalan raya, damar yang naik, kapal raksasa, titik cahaya, kapal pengejar, dan cangkang amber.
import * as THREE from 'three'
import { COMMON, FRAG, HOT_AMBER, c, hot, type Uniforms } from '../../glsl'
import { HAZE, rng } from '../../world'
import { BALCONY, BLUE, CENTER, COAST, LAND, RADIUS, SLABS, VINE, VINES, at, damarAt, towers, uses, type Slab } from './capital'
import { CAUGHT, type Escape, type Mote } from './escape'
import { balloon, balcony, chopper, crane, holder, mother as figure, swellMesh, vineMesh } from './things'

const QUAD = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]
const F = (n: number) => n.toFixed(2)
/** jarak ke jalur U dan s di titik itu, sama dengan locate() di capital.ts; lalu tinggi damar di sana */
const ROAD = /* glsl */ `
uniform float uFront; // tinggi damar di sekitar pemain
uniform vec4 uLocal; // damar yang naik lebih tinggi di gedung biru: x, z, jari-jari, tinggi
vec2 road(vec2 p){ vec2 d = p - vec2(${F(CENTER.x)}, ${F(CENTER.z)}); if (d.y > 0.0) return d.x < 0.0 ? vec2(${F(11400)} - p.y, d.x + ${F(RADIUS)}) : vec2(${F(11400 - CENTER.z + Math.PI * RADIUS)} + d.y, ${F(RADIUS)} - d.x); return vec2(${F(11400 - CENTER.z)} + atan(-d.y, -d.x) * ${F(RADIUS)}, ${F(RADIUS)} - length(d)); }
float amberTop(vec2 p){ return uFront + uLocal.w * smoothstep(uLocal.z, uLocal.z * 0.45, length(p - uLocal.xy)) + (textureLod(uBrush, p / 310.0, 0.0).g - 0.5) * 46.0 * min(1.0, uFront / 18.0) + (textureLod(uBrush, p / 60.0, 0.0).b - 0.5) * 16.0 * min(1.0, uFront / 18.0); }
${HOT_AMBER}
`

/** tanpa warna, untuk vertex shader */
const ROAD_V = ROAD.slice(0, ROAD.indexOf('vec3 amber('))
type Amber = { uFront: { value: number }; uLocal: { value: THREE.Vector4 } }
interface Block { x: number; y: number; z: number; w: number; h: number; d: number; yaw?: number; seed: number; blue?: boolean }
/** balok gedung dengan jendela, kaca yang memantulkan matahari, dan damar yang memanjat sampai uFront */
function blocks(scene: THREE.Scene, u: Uniforms & Amber, list: Block[]) {
  const pos: number[] = [], nrm: number[] = [], uv: number[] = [], info: number[] = []
  for (const b of list) {
    const co = Math.cos(b.yaw ?? 0), si = Math.sin(b.yaw ?? 0), put = (x: number, y: number, z: number, nx: number, nz: number, ny: number, a: number) => { pos.push(b.x + x * co + z * si, b.y + y, b.z - x * si + z * co); nrm.push(nx * co + nz * si, ny, -nx * si + nz * co); uv.push(a, y); info.push(b.seed, b.blue ? 1 : 0, b.h) }
    const X = b.w / 2, Z = b.d / 2, side: [number, number, number, number, number, number][] = [[-X, Z, X, Z, 0, 1], [X, Z, X, -Z, 1, 0], [X, -Z, -X, -Z, 0, -1], [-X, -Z, -X, Z, -1, 0]]
    for (const [ax, az, bx, bz, nx, nz] of side) { const len = Math.hypot(bx - ax, bz - az); for (const [k, y] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) put(k ? bx : ax, y * b.h, k ? bz : az, nx, nz, 0, (k - 0.5) * len) }
    for (const y of b.y > 1 ? [b.h, 0] : [b.h]) for (const [x, z] of y ? [[-X, Z], [X, Z], [X, -Z], [-X, Z], [X, -Z], [-X, -Z]] : [[-X, -Z], [X, -Z], [X, Z], [-X, -Z], [X, Z], [-X, Z]]) put(x, y, z, 0, 0, y ? 1 : -1, x)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aInfo', new THREE.Float32BufferAttribute(info, 3))
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + /* glsl */ `in vec2 aUv; in vec3 aInfo; out vec2 w; out vec3 wp, n; flat out vec3 k;
    void main(){ w = aUv; k = aInfo; n = mat3(modelMatrix) * normal; wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + ROAD + /* glsl */ `in vec2 w; in vec3 wp, n; flat in vec3 k; out vec4 o;
    float h1(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 437.58); }
    void main(){
      float d = length(wp - uCam), lit = clamp(dot(n, L), 0.0, 1.0), b = texture(uBrush, (w + k.x * 90.0) / 210.0).r - 0.5, t = lit * 2.2 + 0.45 + n.y * 0.7 + b * 0.7;
      vec3 wall = k.y > 0.5 ? ramp(${c('#1f3f78')}, ${c('#2f64ad')}, ${c('#4a8fd6')}, ${c('#8cc4ee')}, t) : k.x < 0.34 ? ramp(${c('#403c5e')}, ${c('#625a7a')}, ${c('#a08a94')}, ${c('#e0c0a4')}, t) : k.x < 0.67 ? ramp(${c('#37365a')}, ${c('#575377')}, ${c('#8d7f98')}, ${c('#d9b3a0')}, t) : ramp(${c('#4d3a50')}, ${c('#7a5a62')}, ${c('#b98a74')}, ${c('#eec794')}, t);
      float up = wp.y - ${F(LAND)};
      if (abs(n.y) < 0.5) {
        // jendela hanya digambar selama cukup besar untuk terbaca; dari jauh menjadi garis lantai saja
        vec2 size = k.y > 0.5 ? vec2(8.0, 8.0) : k.x < 0.5 ? vec2(6.4, 8.4) : vec2(11.0, 6.6), cell = floor(w / size), f = fract(w / size); float near = 1.0 - smoothstep(300.0, 720.0, d);
        float r = h1(cell + floor(k.x * 97.0)); bool glass = f.x > 0.24 && f.x < 0.8 && f.y > 0.3 && f.y < 0.78;
        vec3 pane = ramp(${c('#2a2f55')}, ${c('#3d4a78')}, ${c('#c98a7a')}, ${c('#ffd98f')}, 0.5 + 2.4 * smoothstep(0.25, 0.95, dot(reflect(normalize(wp - uCam), n), SUN)) + (r - 0.5) * 0.7);
        if (r > 0.72 + 0.2 * uClear) pane = ${hot('#ffd98a')};
        if (glass && bayer() < near * smoothstep(0.03, 0.2, abs(dot(n, normalize(wp - uCam))))) wall = pane; else if (f.y < 0.2 && near < 0.5 && d < 2200.0) wall *= 0.86;
      } else if (n.y > 0.5 && (abs(w.x) > 1e3 || b > 0.2)) wall *= 0.85;
      // damar memanjat dinding: menyala di garis depannya, dan berjurai ke atas
      float top = amberTop(wp.xz) + (textureLod(uBrush, vec2(w.x + k.x * 700.0, wp.x + wp.z) / 60.0, 0.0).b - 0.5) * 22.0 * min(1.0, uFront / 18.0) + 14.0 * step(3.0, uFront), over = top - up;
      if (over > 0.0) { float a = 0.9 + b * 1.6 + lit * 1.1 + 0.5 * n.y; wall = over < 3.5 ? ${hot('#ffe9a8')} : amber(a + smoothstep(26.0, 0.0, over) * 1.3); }
      o = vec4(haze(wall, wp, ${HAZE}.0), 1.0);
    }`,
  }))
  m.frustumCulled = false; m.renderOrder = 1; scene.add(m); return m
}

/** permukaan jalan: blok kota, jalan raya di jalur U, dan mobil yang bergerak keluar kota sampai damar datang */
function street(scene: THREE.Scene, u: Uniforms & Amber) {
  const g = new THREE.PlaneGeometry(4760, 6380).rotateX(-Math.PI / 2).translate(7550, LAND + 1, 6700)
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    vertexShader: COMMON + /* glsl */ `out vec3 wp; void main(){ wp = position; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + ROAD + /* glsl */ `in vec3 wp; out vec4 o;
    void main(){
      vec2 p = wp.xz, q = road(p), g = abs(fract((p - vec2(5210.0, 3560.0)) / 132.0) - 0.5); vec4 b = texture(uBrush, p / 190.0); float d = length(wp - uCam), far = smoothstep(500.0, 1500.0, d);
      if (p.y > ${F(COAST - 14)} + (b.g - 0.5) * 30.0 || hAt(p) < 5.0) discard;
      float t = 1.3 + (b.r - 0.5) * 1.1; vec3 col = ramp(${c('#4a4560')}, ${c('#726880')}, ${c('#9d8c98')}, ${c('#c9b0a8')}, t);
      if (b.g > 0.6) col = canopy(0.1, 0.7 + (b.r - 0.5) * 1.6);
      float lane = abs(q.y); bool big = lane < 58.0, small = max(g.x, g.y) > 0.43;
      if (big || small) col = ramp(${c('#2c2a45')}, ${c('#3f3b58')}, ${c('#565069')}, ${c('#6f6680')}, 1.2 + (b.r - 0.5) * 0.9);
      if (big && lane > 54.0) col = ${c('#c9b0a8')};
      if (big && far < 0.7) {
        if (abs(lane - 0.0) < 1.6) col = ${c('#e9a93b')}; else if (abs(fract(lane / 13.0) - 0.5) > 0.46 && lane < 52.0 && fract(q.x / 26.0) < 0.5) col = ${c('#d9cbd6')};
      }
      if (big && lane > 4.0 && lane < 52.0) { // macet: semuanya mengarah keluar
        float row = floor(lane / 6.5) * sign(q.y), run = q.x + (uFront < 1.5 ? uTime * (5.0 + 3.0 * fract(row * 0.37)) : 0.0), id = floor(run / 15.0), r = fract(sin(id * 12.7 + row * 7.1) * 437.5); vec2 e = vec2(fract(run / 15.0), fract(lane / 6.5));
        if (r > 0.34 && e.x > 0.2 && e.x < 0.72 && e.y > 0.2 && e.y < 0.8 && bayer() > far) col = e.x < 0.3 ? ${hot('#ff5a3c')} : e.x > 0.64 ? ${hot('#fff0c0')} : r > 0.8 ? ${c('#d6cfd8')} : r > 0.6 ? ${c('#93303f')} : ${c('#4f6a8a')};
      }
      o = vec4(haze(col, wp, ${HAZE}.0), 1.0);
    }`,
  }))
  m.frustumCulled = false; m.renderOrder = 1; scene.add(m)
}

/** permukaan damar: gumpalan emas yang makin tinggi, tepinya merambat keluar kota */
function amberSea(scene: THREE.Scene, u: Uniforms & Amber) {
  const g = new THREE.PlaneGeometry(4700, 6330, 118, 158).rotateX(-Math.PI / 2).translate(7550, LAND, 6700)
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide,
    vertexShader: COMMON + ROAD_V + /* glsl */ `out vec3 wp; void main(){ wp = position; wp.y += amberTop(wp.xz) - 5.0 + 1.6 * sin(uTime * 0.5 + wp.x * 0.02 + wp.z * 0.013); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + ROAD + /* glsl */ `in vec3 wp; out vec4 o;
    void main(){
      vec4 b = texture(uBrush, wp.xz / 170.0), e = texture(uBrush, wp.zx / 520.0); if (wp.z > ${F(COAST - 40)} + (e.g - 0.5) * 60.0 || b.g + (b.b - 0.5) * 0.4 > 0.18 + uFront / 15.0) discard;
      vec3 n = normalize(cross(dFdx(wp), dFdy(wp))); if (n.y < 0.0) n = -n; float d = length(wp - uCam);
      if (bayer() > smoothstep(4.0, 60.0, d)) discard;
      float t = 0.7 + dot(n, L) * 1.1 + (b.r - 0.5) * 1.3 + (e.g - 0.5) * 1.6 + 0.35 * sin(uTime * 0.9 + e.b * 14.0); vec3 col = amber(t); if (abs(b.g - 0.52) < 0.012) col = ${hot('#ffe9a8')};
      o = vec4(haze(col, wp, ${HAZE}.0), 1.0);
    }`,
  }))
  m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return m
}

/** kulit kapal mereka: toska, melengkung, tanpa jendela. big = kapal raksasa di atas kota */
export function hullMat(u: Uniforms, big: boolean) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: big ? THREE.DoubleSide : THREE.FrontSide,
    vertexShader: COMMON + /* glsl */ `out vec3 wp, n, op; void main(){ op = position; n = normalize(mat3(modelMatrix) * normal); wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 wp, n, op; out vec4 o;
    void main(){
      vec3 N = normalize(n), V = normalize(uCam - wp); ${big ? /* glsl */ `
      vec4 b = texture(uBrush, op.xz * vec2(1.4, 0.55)); float r = length(op.xz), rim = pow(1.0 - abs(dot(N, V)), 2.0), t = 0.75 + (b.r - 0.5) * 0.8 + (b.g - 0.5) * 0.9 + rim * 1.5 + 0.5 * smoothstep(0.5, 1.0, dot(normalize(vec3(-V.x, 0.1, -V.z)), SUN));
      vec3 col = ramp(${c('#1b3550')}, ${c('#245468')}, ${c('#327d8f')}, ${c('#9fd0cb')}, t);
      float seam = abs(fract(r * 5.0 + 0.12 * sin(atan(op.z, op.x) * 3.0)) - 0.5); if (seam > 0.475) col = ${c('#1b3550')};
      float core = smoothstep(0.34, 0.0, r) * (0.8 + 0.2 * sin(uTime * 0.8)); if (core > 0.03) col = mix(col, ramp(${hot('#a85a1c')}, ${hot('#eb9a32')}, ${hot('#ffd77a')}, ${hot('#fff6d0')}, core * 3.0 + (b.b - 0.5)), step(bayer(), core * 1.5));
      vec3 h = haze(col, wp, ${HAZE * 2}.0); o = vec4(h, 1.0);` : /* glsl */ `
      float t = dot(N, L) * 1.6 + 1.2 + N.y * 0.5 + pow(1.0 - max(0.0, dot(N, V)), 3.0) * 1.6; vec3 col = ramp(${c('#1f3f5c')}, ${c('#327d8f')}, ${c('#9fd0cb')}, ${c('#eafaf0')}, t);
      float core = smoothstep(0.5, 0.1, length((op - vec3(0.0, -0.05, -0.25)) * vec3(1.0, 0.7, 0.8))); if (core > 0.25 && N.y < 0.35) col = ramp(${hot('#c06a1c')}, ${hot('#f0a02c')}, ${hot('#ffd77a')}, ${hot('#fff6d0')}, core * 3.4 + 0.3 * sin(uTime * 1.6));
      o = vec4(col, 1.0);`}
    }`,
  })
}
/** kapal kecil: seperti biji yang melengkung, dengan dua sirip yang menyatu ke badan */
export function seed() {
  const g = new THREE.SphereGeometry(1, 40, 24), p = g.getAttribute('position') as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = (z + 1) / 2, wide = 0.28 + 1.5 * Math.sin(Math.PI * Math.min(1, k * 1.08)) ** 1.6
    y *= 0.3 * (1.15 - 0.55 * k) * (1 - 0.35 * Math.abs(x)); x *= wide; y += 0.2 * x * x - 0.12 * k; z = z * 1.35 + 0.42 * Math.abs(x) ** 1.4
    p.setXYZ(i, x, y, z)
  }
  g.computeVertexNormals(); return g
}

/** titik cahaya: kecil di mana-mana (salju), dan besar yang harus dihindari */
function snow(scene: THREE.Scene, uniforms: Uniforms, max: number, falling: boolean) {
  const g = new THREE.InstancedBufferGeometry(), A = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('position', new THREE.Float32BufferAttribute(QUAD, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aA', A); g.instanceCount = falling ? max : 0
  const u = { ...uniforms, uFall: { value: 0 } }
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + /* glsl */ `in vec4 aA; uniform float uFall; out vec2 q; flat out float s1;
    void main(){ vec3 p = aA.xyz; float s = aA.w; s1 = fract(aA.x * 0.137 + aA.z * 0.071); ${falling ? 'float k = fract(s1 + uTime * 0.022); p.y = mix(430.0, 10.0, k); p.x += sin(uTime * 0.4 + s1 * 20.0) * 9.0; if (s1 * 0.6 + k * 0.4 > uFall) s = 0.0;' : ''}
      vec4 v = viewMatrix * vec4(p, 1.0); s = max(s, ${falling ? '-v.z * 0.0016 * step(0.1, s)' : 's'}); q = position.xy; v.xy += q * s * 1.5; gl_Position = s < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec2 q; flat in float s1; out vec4 o;
    void main(){ float r = length(q) * 1.5; float beat = 0.06 * sin(uTime * 3.0 + s1 * 30.0); if (r > 1.0 && bayer() > 0.62 - (r - 1.0) * 1.3) discard; if (r > 1.45) discard;
      o = vec4(r < 0.42 + beat ? ${hot('#fff6d0')} : r < 0.68 + beat ? ${hot('#ffd77a')} : r < 0.86 ? ${hot('#9ff0e0')} : ${hot('#3fa7ad')}, 1.0); }`,
  }))
  m.frustumCulled = false; m.renderOrder = 4; scene.add(m)
  return { A, g, u }
}

export function makeCapital(scene: THREE.Scene, uniforms: Uniforms) {
  const u = { ...uniforms, uFront: { value: 0 }, uLocal: { value: new THREE.Vector4() } }, r = rng(8), list: Block[] = []
  for (const b of [...towers, BLUE]) if (b) {
    const base = { x: b.x, y: LAND - 6, z: b.z, w: b.w, d: b.d, seed: b.tone, blue: b.blue, yaw: b.blue ? at(8900).yaw : 0 }
    if (b.step < b.h) list.push({ ...base, h: b.step + 6 }, { ...base, y: b.step + LAND - 6, w: b.w * 0.68, d: b.d * 0.68, h: b.h - b.step }); else list.push({ ...base, h: b.h + 6 })
    if (b.h > 150 && r() < 0.5) list.push({ ...base, y: b.h - 1, w: 5, d: 5, h: 24 + r() * 26 })
  }
  // penghalang melintang. Titian menyambung ke gedung di kedua sisi, jembatan layang berdiri di atas tiang
  const slab = (c: Slab): Block[] => {
    const out: Block[] = []
    if (c.kind === 'layang') { for (let q = c.a; q < c.b; q += 40) { const p = at(c.s, q + 20); out.push({ x: p.x, y: c.y0, z: p.z, w: 41, h: c.y1 - c.y0, d: c.half * 2, yaw: p.yaw, seed: 0.2 }); if (Math.abs(q + 20) > 70 && Math.abs(q + 20) % 80 < 40) out.push({ x: p.x, y: LAND - 4, z: p.z, w: 9, h: c.y0 - LAND + 5, d: 14, yaw: p.yaw, seed: 0.2 }) } return out }
    const p = at(c.s, (c.a + c.b) / 2); return [{ x: p.x, y: c.y0 ? c.y0 : LAND - 4, z: p.z, w: c.b - c.a, h: c.y1 - c.y0, d: c.half * 2, yaw: p.yaw, seed: c.kind === 'titian' ? 0.5 : 0.8 }]
  }
  // menara tempat titian, sulur, balon, dan untaian penahan helikopter menempel, supaya tidak ada yang menggantung tanpa sebab
  const posts = new Set<number>([...SLABS.filter(c => ['titian', 'heli', 'balon'].includes(c.kind)).map(c => c.s), ...VINES.map(g => g.s)])
  for (const s of posts) for (const q of [-116, 116]) { const p = at(s, q); list.push({ x: p.x, y: LAND - 4, z: p.z, w: 56, h: 236 + (s % 7) * 9, d: 60, yaw: p.yaw, seed: 0.3 + (s % 3) * 0.2 }) }
  list.push(...SLABS.filter(c => ['layang', 'titian', 'gedung'].includes(c.kind) && c.s !== 8900).flatMap(slab)); blocks(scene, u, list); street(scene, u); const sea = amberSea(scene, u)
  const extra = SLABS.filter((c, i) => ['heli', 'balon'].includes(c.kind) || (c.kind === 'derek' && SLABS[i + 1]?.s === c.s)).map(c => { const m = c.kind === 'derek' ? crane(scene, uniforms, c, SLABS[SLABS.indexOf(c) + 1]) : c.kind === 'heli' ? chopper(scene, uniforms, c) : balloon(scene, uniforms, c); return { m, c } })
  const vines = Array.from({ length: 3 }, () => vineMesh(scene, uniforms, VINE)), waves = Array.from({ length: 2 }, () => swellMesh(scene, u, ROAD)), rise = swellMesh(scene, u, ROAD)
  balcony(scene, uniforms); const mum = figure(scene, uniforms), hold = holder(scene, uniforms)
  // dinding celah: dua tiap celah, digeser tiap frame
  const doors = Array.from({ length: 10 }, (_, i) => blocks(scene, u, [{ x: 0, y: LAND - 4, z: 0, w: 130, h: 330, d: 52, seed: 0.35 + (i % 3) * 0.3 }])); doors.forEach(d => { d.visible = false })

  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 24, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), hullMat(uniforms, true)); hull.scale.set(3700, 330, 2500); hull.frustumCulled = false; hull.renderOrder = 0; scene.add(hull)
  const ship = new THREE.Mesh(seed(), hullMat(uniforms, false)); ship.scale.setScalar(15); ship.renderOrder = 6; ship.rotation.order = 'YXZ'; ship.frustumCulled = false; scene.add(ship)
  const flakes = snow(scene, uniforms, 700, true); { const p = rng(15); for (let i = 0; i < 700; i++) flakes.A.setXYZW(i, 5500 + p() * 4100, 0, 3700 + p() * 6000, 2 + p() * 2.4) }
  const big = snow(scene, uniforms, 40, false)
  // cangkang amber di sekitar jet Gilang
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: { ...uniforms, uGrow: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: COMMON + /* glsl */ `out vec3 wp, n; void main(){ vec3 p = position * (0.86 + 0.3 * textureLod(uBrush, position.xy * 0.4 + position.z * 0.2, 0.0).g); n = normalize(mat3(modelMatrix) * normal); wp = (modelMatrix * vec4(p, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 wp, n; out vec4 o; void main(){ float rim = 1.0 - abs(dot(normalize(n), normalize(uCam - wp))); float beat = 0.5 + 0.5 * sin(uTime * 1.1); if (bayer() > 0.3 + rim * 0.9) discard; o = vec4(ramp(${hot('#a85a1c')}, ${hot('#eb9a32')}, ${hot('#ffc95e')}, ${hot('#fff0b8')}, 0.8 + rim * 1.8 + beat * 0.4), 1.0); }`,
  })); shell.renderOrder = 5; shell.visible = false; scene.add(shell)
  const veil = new THREE.Mesh(shell.geometry, shell.material); veil.renderOrder = 5; veil.visible = false; scene.add(veil); { const p = at(8899, -103); veil.position.set(p.x, BALCONY + 5, p.z); veil.rotation.y = p.yaw }

  return {
    ship, sea, shell,
    /** level = tinggi damar; dusk = 0 senja, 1 malam */
    step(e: Escape | null, dt: number, home: number) {
      const s = e?.s ?? 0, want = e ? Math.max(damarAt(s), 0) : 0; u.uFront.value += (want - u.uFront.value) * Math.min(1, dt * 1.6); if (!e) u.uFront.value = 0; sea.visible = u.uFront.value > 0.4
      // kapal raksasa datang dari timur dan berhenti di atas pusat kota
      const k = Math.min(1, home); hull.position.set(CENTER.x + 5200 * (1 - k) ** 2, 655, CENTER.z - 300 + 500 * (1 - k) ** 2)
      flakes.u.uFall.value = e ? Math.min(1, Math.max(0, (s - 3300) / 1500)) : 0
      ship.visible = !!e?.hunter.on; if (e && ship.visible) { ship.position.copy(e.hunter.pos); ship.rotation.set(0, e.hunter.yaw, e.hunter.bank) }
      doors.forEach((d, i) => { const g = e?.slits[i >> 1]; d.visible = !!g && Math.abs(g.s - s) < 2600; if (!e || !g) return; const h = e.gap(g.s), p = at(g.s, i % 2 ? g.c + h + 65 : g.c - h - 65); d.position.set(p.x, 0, p.z); d.rotation.y = p.yaw })
      for (const x of extra) x.m.visible = !!e && uses(e.level, x.c.from) && Math.abs(x.c.s - s) < 2600
      const vs = e ? e.vines.filter(g => g.s > s - 160 && g.s < s + 1400) : [], ws = e ? e.surges.filter(g => g.s > s - 200 && g.s < s + 700) : []
      vines.forEach((m, i) => { const g = vs[i]; m.visible = !!g; if (g) { const p = at(g.s); m.position.set(p.x, g.y, p.z); m.rotation.y = p.yaw } })
      waves.forEach((m, i) => { const g = ws[i]; m.set(!!g && (g.k > 0 || g.boil), g?.s ?? 0, g?.a ?? 0, g?.b ?? 0, g?.h ?? 0, g?.k ?? 0, g?.boil ? 1 : 0, u.uFront.value) })
      let n = 0; if (e) for (const m of e.motes as Mote[]) if (!m.gone && Math.abs(m.s - s) < 900 && n < 40) big.A.setXYZW(n++, m.pos.x, m.pos.y, m.pos.z, m.r)
      big.g.instanceCount = n; big.A.needsUpdate = true
    },
    /** Gilang dan ibunya: damar naik, menutup keduanya bersamaan, dan menahan jetnya. Sesudah adegan tetap begitu */
    home(e: Escape, dt: number) {
      const near = Math.abs(e.s - 8900) < 2600, t = e.phase === 'adegan' ? e.film : e.gone ? 99 : -9, up = Math.min(1, Math.max(0, (t - CAUGHT + 3.4) / 3.6)), k = up * up * (3 - 2 * up), shut = Math.min(1, Math.max(0, (t - CAUGHT) / 1.8))
      const p = at(8888, -96); u.uLocal.value.set(p.x, p.z, 66, 20 * k); rise.set(near && k > 0.01, 8884, -112, -66, 5, k, 0, u.uFront.value); mum.set(near, t, shut, dt); hold(near && t > CAUGHT - 0.6, Math.min(1, Math.max(0, (t - CAUGHT + 0.6) / 2)))
      const g = e.mates[2]; shell.visible = veil.visible = near && shut > 0; shell.position.copy(g.pos); shell.rotation.set(0, g.yaw, 0); shell.scale.set(18, 8, 21).multiplyScalar(0.35 + 0.65 * shut); veil.scale.set(8, 7.5, 9).multiplyScalar(0.3 + 0.7 * shut)
    },
    /** damar langsung setinggi titik ulang, tanpa merambat dari nol */
    settle(s: number) { u.uFront.value = damarAt(s) },
  }
}
