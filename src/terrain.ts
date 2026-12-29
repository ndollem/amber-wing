import * as THREE from 'three'
import { COMMON, FRAG, c, type Uniforms } from './glsl'
import { BOUNCE, CHUNK, CHUNKS, HAZE, WORLD, type World } from './world'

/** lautan pasir kelabu: tanah yang landai di bawah tinggi ini berupa pasir gelap. 0 = tidak ada. Atur sebelum makeTerrain */
let dune = 0, ash: { x: number; z: number; r: number } | null = null
/** area = di dalam lingkaran ini tanah landai berupa abu gunung, bukan rumput */
export const setDune = (h: number, area: typeof ash = null) => { dune = h; ash = area }

/** celah pegunungan salju (Fase 3): tanah landai bersalju, dinding batu bergurat salju */
let snow = false, saljuDari = -99
/** dari = hanya di atas ketinggian ini (m) */
export const setSnow = (on: boolean, dari = -99) => { snow = on; saljuDari = dari }

/** ngarai batu berlapis (misi 3.6): potongan GLSL yang mengisi `rock` menurut ketinggian. Kosong = batu biasa */
let lapis = ''
export const setLapis = (glsl: string) => { lapis = glsl }
/** potongan GLSL yang mengisi `col` sesudah semua warna lain: es di 5.1, dan medan Fase 5 lain. Tersedia wp, n, lit, b, b2, st, ruv, steep, dist, dan info. Kosong = medan biasa */
let akhir = ''
export const setAkhir = (glsl: string) => { akhir = glsl }
const terrainMat = (uniforms: Uniforms) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms,
  vertexShader: COMMON + /* glsl */ `
  out vec3 wp;
  void main(){
    vec4 p = modelMatrix * vec4(position.x, 0.0, position.z, 1.0);
    wp = vec3(p.x, hAt(p.xz) - position.y, p.z);
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  }`,
  fragmentShader: COMMON + FRAG + /* glsl */ `
  in vec3 wp; out vec4 o;
  void main(){
    vec4 info = texture(uInfo, mapUV(wp.xz));
    vec2 nn = info.rg * 2.0 - 1.0;
    vec3 n = vec3(nn.x, sqrt(max(0.02, 1.0 - dot(nn, nn))), nn.y);
    vec4 b = texture(uBrush, wp.xz / 420.0);
    vec4 b2 = texture(uBrush, wp.zx / 1500.0);
    float dist = length(wp - uCam);
    float sun = min(info.a, 1.0 - 0.7 * cloudShade(wp.xz));
    float lit = clamp(dot(n, L) * 1.25, 0.0, 1.0) * sun;${BOUNCE ? `
    lit = max(lit, ${BOUNCE.toFixed(3)} * (0.35 + 0.65 * smoothstep(0.0, 230.0, wp.y)) * (0.75 + 0.5 * abs(nn.y))); // langit memantul ke dinding teduh, makin ke atas makin terang` : ''}
    float paint = (b.r - 0.5) * 0.9 + (b2.g - 0.5) * 1.3;
    float rough = b.b - 0.5;
    // padang
    float t = lit * 3.2 + paint + 0.1;
    vec3 grass = ramp(${c('#454d68')}, ${c('#667059')}, ${c('#a3a352')}, ${c('#d2c56c')}, t);
    // batu: goresan mengikuti kemiringan
    vec2 ruv = vec2(abs(nn.x) > abs(nn.y) ? wp.z : wp.x, wp.y * 0.6);
    float st = textureLod(uBrush, ruv.yx / 520.0, clamp(log2(dist / 500.0), 0.0, 4.0)).r;
    vec3 rock = ramp(${c('#3f3a5e')}, ${c('#5e5678')}, ${c('#88809a')}, ${c('#c0b0b4')}, lit * 2.0 + (st - 0.5) * 2.2 + (b.g - 0.5) * 2.0 + 0.35);
    vec3 sand = ramp(${c('#7a6276')}, ${c('#a97d7c')}, ${c('#e2b883')}, ${c('#f6dca2')}, lit * 3.2 + rough * 0.8);
    vec3 col = grass;${lapis ? `
    ${lapis}
    col = ramp(${c('#5d3a55')}, ${c('#a5534c')}, ${c('#dd9060')}, ${c('#f9cf90')}, lit * 2.6 + (b.r - 0.5) * 1.1 + (b2.g - 0.5) * 1.2 + 0.25);` : ''}
    // lantai hutan; di kejauhan jadi tajuk bertekstur pengganti pohon
    float sp = texture(uSpecies, mapUV(wp.xz)).r + rough * 0.25;
    float bump = texture(uBrush, wp.xz / 330.0).b;
    vec3 floorC = ramp(${c('#3b3f5c')}, ${c('#4f5a5b')}, ${c('#7d6b4c')}, ${c('#a98a4e')}, t - 0.3);
    vec3 can = canopy(sp, lit * 2.2 + (bump - 0.5) * 4.0 + 0.2);
    float f = info.b;
    if (f > 0.35 + rough * 0.5) col = mix(floorC, can, step(bayer(), smoothstep(500.0, 1700.0, dist)));
    float steep = n.y + rough * 0.14 + (b2.r - 0.5) * 0.05;
    if (steep < 0.79) col = rock;
    if (${lapis ? 'false && ' : ''}wp.y > 300.0 + rough * 160.0 && steep > 0.72) col = ramp(${c('#7d7599')}, ${c('#a79fb8')}, ${c('#e0cfcb')}, ${c('#fbeedd')}, lit * 3.2);
    ${ash ? `if (steep >= 0.79 && distance(wp.xz, vec2(${ash.x.toFixed(1)}, ${ash.z.toFixed(1)})) < ${ash.r.toFixed(1)} + (b2.g - 0.5) * 500.0) col = ramp(${c('#463f5c')}, ${c('#6a5d74')}, ${c('#9a8488')}, ${c('#cfae97')}, lit * 2.7 + 0.2 + (b.r - 0.5) * 1.3 + (b2.r - 0.5) * 0.9);
    ` : ''}if (wp.y < 5.5 + rough * 5.0) col = sand;${dune ? `
    if (wp.y < ${dune.toFixed(1)} + (b2.r - 0.5) * 40.0 && steep > 0.8) { float w = sin((wp.x * 0.8 + wp.z * 0.35 + b2.g * 260.0) * 0.16); col = ramp(${c('#5a5168')}, ${c('#83758a')}, ${c('#b59d9c')}, ${c('#e6c7a6')}, lit * 2.6 + 0.35 + w * 0.28 * smoothstep(1400.0, 200.0, dist) + (b.r - 0.5) * 0.9 + (b2.g - 0.5) * 1.4); }` : ''}
    ${snow ? `${saljuDari > 0 ? `if (wp.y > ${saljuDari.toFixed(1)} + (b.g - 0.5) * 260.0) ` : ''}{ // salju menempel di yang landai dan di undakan batu; bayangannya lembayung, sisi terangnya hangat
      vec3 salju = ramp(${c('#6b6796')}, ${c('#a49fc6')}, ${c('#e3d8e2')}, ${c('#fff4e2')}, lit * 2.9 + (b.r - 0.5) * 0.7 + (b2.g - 0.5) * 0.8 + 0.35);
      float garis = textureLod(uBrush, vec2(ruv.x / 210.0, wp.y / 46.0), 0.0).g + (b2.r - 0.5) * 0.3; bool nempel = steep > 0.62 || garis > 0.6 + 0.10 * smoothstep(0.62, 0.25, n.y);
      col = nempel ? salju : ramp(${c('#3d3a60')}, ${c('#5b5580')}, ${c('#8a7f9e')}, ${c('#c9b3b2')}, lit * 2.0 + (st - 0.5) * 2.2 + 0.4);
      if (wp.y < 9.0 && steep > 0.8 && b.g * 0.6 + b2.b * 0.4 > 0.53) col = ramp(${c('#4c6f9a')}, ${c('#76a3bf')}, ${c('#a9d0d8')}, ${c('#dcefe8')}, lit * 2.4 + 0.5); } // sungai beku di dasar` : ''}${akhir ? `
    ${akhir}` : ''}
    o = vec4(haze(col, wp, ${HAZE}.0), 1.0);
  }`,
})

function grid(seg: number, sphere: THREE.Sphere) {
  const pos: number[] = [], idx: number[] = [], n = seg + 3, s = CHUNK / seg
  // position.y = kedalaman rok di tepi, penutup celah antar LOD
  for (let j = -1; j <= seg + 1; j++) for (let i = -1; i <= seg + 1; i++) {
    const a = Math.min(seg, Math.max(0, i)), b = Math.min(seg, Math.max(0, j))
    pos.push(a * s, a !== i || b !== j ? 45 : 0, b * s)
  }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const k = j * n + i; idx.push(k, k + n, k + 1, k + 1, k + n, k + n + 1) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx)
  g.boundingSphere = sphere
  return g
}

// Pohon = satu quad per tajuk, diarsir seperti bola: murah dan bentuknya mirip gumpalan cat di footage.
const DENS = /* glsl */ `
in vec4 aPos; in vec4 aAttr;
uniform float uNear; // jarak hutan penuh; di luar itu pohon makin jarang tapi makin besar
float density(float d){ return clamp(pow(uNear / max(d, 1.0), 1.55), 0.035, 1.0); }
`
const near = { value: 850 }
const density = (d: number) => Math.min(1, Math.max(0.035, (near.value / Math.max(d, 1)) ** 1.55))
/** 2 = penuh, 0 = paling ringan */
export const setQuality = (q: number) => { near.value = [380, 580, 850][q] }

const treeMat = (uniforms: Uniforms) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms,
  vertexShader: COMMON + DENS + /* glsl */ `
  out vec2 q; out vec4 vA; out vec3 wp; out float vSun; out float vDown;
  void main(){
    vec3 base = (modelMatrix * vec4(aPos.xyz, 1.0)).xyz;
    float d = length(base - uCam), dn = density(d);
    float s = aPos.w * pow(dn, -0.44) * smoothstep(0.0, 0.12, dn * 1.12 - aAttr.x);
    vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vDown = abs(viewMatrix[1][2]);
    q = position.xy * 1.15; vA = aAttr;
    float tall = aAttr.z > 0.5 ? mix(1.5, 1.0, vDown) : 1.0;
    wp = base + vec3(0.0, s * 0.62 * tall, 0.0) + (R * q.x + U * q.y * tall) * s;
    vec4 info = textureLod(uInfo, mapUV(base.xz), 0.0);
    vSun = min(info.a, 1.0 - 0.8 * cloudShade(base.xz));
    gl_Position = s < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(wp, 1.0);
  }`,
  fragmentShader: COMMON + FRAG + /* glsl */ `
  in vec2 q; in vec4 vA; in vec3 wp; in float vSun; in float vDown; out vec4 o;
  void main(){
    vec2 lump = textureLod(uBrush, q * 0.045 + vA.w * 7.31, 0.0).bg - 0.5;
    float r = length(q) + lump.x * 0.55;
    if (vA.z > 0.5) { // cemara: kerucut dari samping, bintang dari atas
      float side = abs(q.x) * 1.9 + (q.y + 1.0) * 0.5 + 0.12 * fract(q.y * 2.5);
      r = mix(side, r + 0.15, smoothstep(0.5, 0.85, vDown));
    }
    if (r > 1.0) discard;
    vec3 nv = normalize(vec3(q + lump * 1.3, sqrt(max(0.05, 1.0 - min(1.0, dot(q, q))))));
    vec3 n = nv * mat3(viewMatrix); // transpose = kembali ke ruang dunia
    float lit = (dot(n, L) * 0.62 + 0.42) * (0.35 + 0.65 * vSun);
    lit += (n.y * 0.5 - 0.1) * 0.35;
    float t = lit * 3.3 + (vA.w - 0.5) * 0.5 - 0.35;
    vec3 col = vA.z > 0.5
      ? ramp(${c('#25304f')}, ${c('#2f4a52')}, ${c('#45684f')}, ${c('#7d8f4e')}, t - 0.2)
      : canopy(vA.y, t);
    o = vec4(haze(col, wp, ${HAZE}.0), 1.0);
  }`,
})

const shadowMat = (uniforms: Uniforms) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  // MIN: bayangan yang bertumpuk tidak menggelap dua kali
  blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
  vertexShader: COMMON + DENS + /* glsl */ `
  out vec2 q; out vec3 wp; out float vR;
  void main(){
    vec3 base = (modelMatrix * vec4(aPos.xyz, 1.0)).xyz;
    vec2 dir = -normalize(L.xz), side = vec2(-dir.y, dir.x);
    q = position.xy * 1.1; vR = aAttr.w;
    vec2 p = base.xz + (dir * (q.x * 1.35 + 0.95) + side * q.y) * aPos.w;
    wp = vec3(p.x, hAt(p) + 1.0, p.y);
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  }`,
  fragmentShader: COMMON + FRAG + /* glsl */ `
  in vec2 q; in vec3 wp; in float vR; out vec4 o;
  void main(){
    float r = length(q) + (textureLod(uBrush, q * 0.045 + vR * 7.31, 0.0).b - 0.5) * 0.5;
    if (r > 1.0 || wp.y < 1.5) discard;
    if (bayer() < smoothstep(550.0, 900.0, length(wp - uCam))) discard;
    o = vec4(${c('#4a5069')}, 1.0);
  }`,
})

export function makeTerrain(scene: THREE.Scene, world: World, base: Uniforms) {
  const uniforms = { ...base, uNear: near }
  // lodK: petak kecil punya segitiga lebih rapat, jadi jarak ganti detailnya ikut dipendekkan
  const sphere = new THREE.Sphere(new THREE.Vector3(CHUNK / 2, 180, CHUNK / 2), Math.max(370, CHUNK * 0.75)), lodK = Math.max(0.7, CHUNK / 768)
  const lods = [64, 32, 16, 8].map(n => grid(n, sphere)), tMat = terrainMat(uniforms), trMat = treeMat(uniforms), shMat = shadowMat(uniforms)
  const quad = new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)
  const items = world.trees.map((t, k) => {
    const ground = new THREE.Mesh(lods[3], tMat)
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', quad); g.setIndex([0, 1, 2, 0, 2, 3])
    g.setAttribute('aPos', new THREE.InstancedBufferAttribute(t.pos, 4))
    g.setAttribute('aAttr', new THREE.InstancedBufferAttribute(t.attr, 4, true))
    g.boundingSphere = sphere
    const trees = new THREE.Mesh(g, trMat), shadows = new THREE.Mesh(g, shMat)
    trees.renderOrder = 0; ground.renderOrder = 1; shadows.renderOrder = 3
    scene.add(ground, trees, shadows)
    return { ground, trees, shadows, g, count: t.count, cx: k % CHUNKS, cz: Math.floor(k / CHUNKS) }
  })
  return (cam: THREE.Vector3) => {
    for (const it of items) {
      // pilih salinan chunk yang paling dekat dengan kamera
      const x = it.cx * CHUNK + Math.round((cam.x - (it.cx + 0.5) * CHUNK) / WORLD) * WORLD
      const z = it.cz * CHUNK + Math.round((cam.z - (it.cz + 0.5) * CHUNK) / WORLD) * WORLD
      const dx = Math.max(x - cam.x, 0, cam.x - x - CHUNK), dz = Math.max(z - cam.z, 0, cam.z - z - CHUNK), d = Math.hypot(dx, dz)
      const vis = d < HAZE
      for (const m of [it.ground, it.trees, it.shadows]) { m.position.set(x, 0, z); m.visible = vis }
      if (!vis) continue
      it.ground.geometry = lods[d < 800 * lodK ? 0 : d < 1900 * lodK ? 1 : d < 3400 * lodK ? 2 : 3]
      it.g.instanceCount = Math.ceil(it.count * Math.min(1, density(d) * 1.12))
      it.trees.visible = it.count > 0
      it.shadows.visible = it.count > 0 && d < near.value + 50
    }
  }
}
