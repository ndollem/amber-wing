// Awan dan cuaca: gumpalan yang menghadap kamera, lapisan awan yang bisa ditembus, dan hujan. Semuanya memakai palet dan pola titik yang sama.
import * as THREE from 'three'
import { COMMON, FRAG, c, hot, type Uniforms } from '../glsl'
import { HAZE, rng } from '../world'

const QUAD = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]
export interface Puff { x: number; y: number; z: number; s: number; /** 0 = abu gelap, 1 = bara di dalamnya */ ember?: number; /** laju naik (m/detik) dan tinggi putarannya */ rise?: number; span?: number }
/** abu dan asap; mengembalikan fungsi untuk mengganti isinya */
/** pale = kabut dan uap putih, bukan abu. power = ukuran gumpalan 0..1, bisa diubah kapan saja */
export function makePuffs(scene: THREE.Scene, uniforms: Uniforms, max: number, pale = false, power?: { value: number }) {
  const g = new THREE.InstancedBufferGeometry(), A = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4)
  g.setAttribute('position', new THREE.Float32BufferAttribute(QUAD, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aA', A); g.setAttribute('aB', B); g.instanceCount = 0
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: power ? { ...uniforms, uPower: power } : uniforms, depthWrite: false,
    vertexShader: COMMON + /* glsl */ `
    ${power ? 'uniform float uPower;' : ''} in vec4 aA, aB; out vec2 q; out vec3 wp; flat out float seed, thin, ember;
    void main(){
      vec3 p = aA.xyz; float k = aB.z > 0.0 ? fract(aB.w + uTime * aB.y / aB.z) : 0.5; if (aB.z > 0.0) p.y += k * aB.z;
      float s = aA.w * (aB.z > 0.0 ? 0.6 + 0.7 * k : 1.0)${power ? ' * uPower' : ''}; vec4 v = viewMatrix * vec4(p, 1.0); q = position.xy * 1.1; seed = aB.w; ember = aB.x * (1.0 - k * 0.7);
      thin = max(smoothstep(150.0, 45.0, -v.z), aB.z > 0.0 ? max(smoothstep(0.75, 1.0, k), smoothstep(0.12, 0.0, k)) : 0.0); v.xy += q * s; wp = p; gl_Position = projectionMatrix * v;
    }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    in vec2 q; in vec3 wp; flat in float seed, thin, ember; out vec4 o;
    void main(){
      vec2 lump = textureLod(uBrush, q * 0.05 + seed * 5.1, 0.0).bg - 0.5; float r = length(q) + lump.x * 0.6;
      if (r > 1.0 || bayer() < max(smoothstep(0.45, 1.0, r), thin)) discard;
      vec3 col = ramp(${pale ? [c('#8a7390'), c('#c79fa4'), c('#f0cfae'), c('#fff0d4')].join() : [c('#3a3046'), c('#5b4b60'), c('#85707c'), c('#b59a96')].join()}, 1.1 + q.y * 1.1 + lump.y * 2.4);
      if (ember > 0.01) col = mix(col, ramp(${hot('#5a1d1c')}, ${hot('#a8342a')}, ${hot('#ee6a2c')}, ${hot('#ffc24a')}, 1.6 - r * 1.6 + lump.y * 3.0), step(bayer(), ember));
      o = vec4(haze(col, wp, ${HAZE}.0), 1.0);
    }`,
  }))
  m.frustumCulled = false; m.renderOrder = 4; scene.add(m)
  const fill = (list: Puff[]) => { const r = rng(17); list.slice(0, max).forEach((p, i) => { A.setXYZW(i, p.x, p.y, p.z, p.s); B.setXYZW(i, p.ember ?? 0, p.rise ?? 0, p.span ?? 0, r()) }); g.instanceCount = Math.min(max, list.length); A.needsUpdate = B.needsUpdate = true }
  /** geser sebagian gumpalan: [nomor, x, z] */
  return Object.assign(fill, { move(list: [number, number, number][]) { if (!list.length) return; for (const [i, x, z] of list) { A.setX(i, x); A.setZ(i, z) } A.needsUpdate = true } })
}

/** lapisan awan setinggi y: langit-langit gelap dari bawah, lautan awan keemasan dari atas */
/** lubang = mata topan: x, z, jari-jari; awannya tidak ada di sana */
export function makeDeck(scene: THREE.Scene, uniforms: Uniforms, y: number, lubang?: { value: THREE.Vector3 }) {
  const geo = new THREE.PlaneGeometry(15000, 15000, 110, 110).rotateX(-Math.PI / 2)
  const mat = (below: boolean) => new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: lubang ? { ...uniforms, uLubang: lubang } : uniforms, side: below ? THREE.BackSide : THREE.FrontSide,
    vertexShader: COMMON + /* glsl */ `
    out vec3 wp; out float h;
    float lump(vec2 p){ return textureLod(uBrush, p / 5200.0, 1.0).g * 1.3 + textureLod(uBrush, p / 1500.0 + 0.3, 1.0).b * 0.55; }
    void main(){
      vec2 g = floor(uCam.xz / 136.36) * 136.36; wp = position + vec3(g.x, ${y.toFixed(1)}, g.y); h = lump(wp.xz + uTime * 6.0) - 0.92; wp.y += h * ${below ? '-90.0' : '190.0'}; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
    }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    in vec3 wp; in float h; out vec4 o; ${lubang ? 'uniform vec3 uLubang;' : ''}
    void main(){
      ${lubang ? 'float mata = length(wp.xz - uLubang.xy) - uLubang.z + (texture(uBrush, wp.xz / 900.0).g - 0.5) * 320.0; if (mata < 0.0) discard;' : ''}
      vec3 n = normalize(cross(dFdx(wp), dFdy(wp))); if (n.y * ${below ? '-1.0' : '1.0'} < 0.0) n = -n;
      vec4 b = texture(uBrush, wp.xz / 640.0), b2 = texture(uBrush, wp.zx / 210.0); float t;
      ${below ? `t = 1.0 + h * 2.6 + (b.g - 0.5) * 2.4 + (b2.b - 0.5) * 1.2; vec3 col = ramp(${c('#4a3f55')}, ${c('#6d5d70')}, ${c('#94808a')}, ${c('#bba39c')}, t);`
        : `float lit = dot(normalize(n + vec3(b.b - 0.5, 0.0, b2.g - 0.5) * 0.8), normalize(SUN + vec3(0.0, 0.32, 0.0))); t = lit * 2.4 + h * 1.4 + (b.g - 0.5) * 1.6 + 0.6; vec3 col = t < 1.5 ? ramp(${c('#7a6496')}, ${c('#a07c9e')}, ${c('#d09a94')}, ${c('#d09a94')}, t * 1.3) : ramp(${c('#d09a94')}, ${c('#f0b883')}, ${c('#fbd79a')}, ${c('#fff0c8')}, (t - 1.5) * 1.6);`}
      float d = length(wp - uCam); if (bayer() > smoothstep(20.0, 150.0, d)) discard;
      o = vec4(mix(col, skyBase(normalize(vec3(wp.x - uCam.x, abs(wp.y - uCam.y) * 0.4, wp.z - uCam.z))), bands(smoothstep(900.0, 6200.0, d), 9.0)), 1.0);
    }`,
  })
  const under = new THREE.Mesh(geo, mat(true)), over = new THREE.Mesh(geo, mat(false)); for (const m of [under, over]) { m.frustumCulled = false; m.renderOrder = 1; scene.add(m) }
  return (cam: THREE.Vector3) => { under.visible = cam.y < y + 40; over.visible = cam.y > y - 40 }
}

/** hujan di sekitar kamera; kekuatan 0..1 */
export function makeRain(scene: THREE.Scene, uniforms: Uniforms) {
  const N = 900, r = rng(23), pos = new Float32Array(N * 6), end = new Float32Array(N * 2), g = new THREE.BufferGeometry(), u = { ...uniforms, uRain: { value: 0 }, uWind: { value: new THREE.Vector3() } }
  for (let i = 0; i < N; i++) { const a = [r(), r(), r()]; pos.set([...a, ...a], i * 6); end[i * 2 + 1] = 1 }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1))
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + /* glsl */ `
    in float aEnd; uniform float uRain; uniform vec3 uWind;
    void main(){
      const vec3 S = vec3(260.0, 170.0, 260.0); vec3 fall = vec3(34.0, -210.0, 18.0), p = position * S + fall * uTime;
      p = uCam + mod(p - uCam, S) - S * 0.5; p += (fall - uWind) * aEnd * 0.045;
      gl_Position = fract(position.x * 91.7) < uRain ? projectionMatrix * viewMatrix * vec4(p, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
    }`,
    fragmentShader: COMMON + /* glsl */ `out vec4 o; void main(){ o = vec4(${c('#cfc4d6')}, 1.0); }`,
  }))
  m.frustumCulled = false; m.renderOrder = 6; scene.add(m)
  return (power: number, wind: THREE.Vector3) => { u.uRain.value = power; u.uWind.value.copy(wind); m.visible = power > 0.01 }
}
