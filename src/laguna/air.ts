// Air laguna untuk halaman usulan, dan cipratan Walet. Cipratannya bisa dipakai di game; airnya tidak, karena game sudah punya laut sendiri.
import * as THREE from 'three'
import { COMMON, FRAG, c, type Uniforms } from '../glsl'

export function air(ke: THREE.Object3D, uniforms: Uniforms) {
  const u = { ...uniforms, uMaju: { value: 0 }, uLaju: { value: 0 }, uJejak: { value: new THREE.Vector4(1.6, -3, 0, 0.8) } }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + 'out vec3 wp; void main(){ wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `uniform float uMaju, uLaju; uniform vec4 uJejak; in vec3 wp; out vec4 o;
    void main(){
      vec2 p = wp.xz - vec2(0.0, uMaju); float a = texture(uBrush, p * vec2(0.4, 1.0) / 90.0 + uTime * 0.004).g, b = texture(uBrush, p.yx * vec2(1.0, 0.35) / 34.0 - uTime * 0.007).r, d = length(wp - uCam);
      vec3 k = ramp(${c('#1f5476')}, ${c('#2b7391')}, ${c('#3f97a6')}, ${c('#8fd0c4')}, 0.5 + a * 1.4 + b * 0.9 + smoothstep(40.0, 260.0, d) * 0.5);
      if (b > 0.7 && a > 0.52) k = ${c('#f3e2c8')};
      // jejak buih di belakang kedua pelampung, melebar ke belakang
      if (uJejak.z > 0.0) { float z = wp.z - uJejak.y, x = abs(wp.x), l = uJejak.w + max(0.0, z) * 0.075, q = abs(x - uJejak.x), n = texture(uBrush, vec2(p.x / 9.0, p.y / 30.0)).b;
        if (z > 0.0 && q < l * (0.55 + n)) { float isi = uJejak.z * exp(-z / (6.0 + 70.0 * uLaju)); if (n + isi * 0.9 > 0.72) k = n > 0.5 ? ${c('#ffffff')} : ${c('#bfe6df')}; } }
      // riak melingkar saat terapung diam
      if (uLaju < 0.02 && uJejak.z >= 0.0) { float r = length(vec2(abs(wp.x) - uJejak.x, max(0.0, abs(wp.z + 0.3) - 3.2))); if (r > 0.75 && r < 6.0 && r < 4.2 && fract(r * 0.7 - uTime * 0.35) < 0.13) k = ${c('#a9dcd2')}; }
      o = vec4(haze(k, wp, 1500.0), 1.0);
    }` })); m.frustumCulled = false; m.renderOrder = 1; ke.add(m)
  return Object.assign(m, { u })
}

const BUTIR = 260
/** Percikan pendaratan: semburan rendah ke samping dan belakang, tetes kecil, dan buih yang tertinggal di permukaan. Semuanya bidang datar menghadap kamera, dua segitiga per butir.
 * Tanpa simpanan keadaan: letaknya dihitung dari waktu, jadi bisa digeser maju mundur. uTitik = jarak ke samping, tinggi, letak pangkal, ukuran */
export function ciprat(ke: THREE.Object3D, uniforms: Uniforms) {
  const g = new THREE.InstancedBufferGeometry(), biji = new Float32Array(BUTIR * 4); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3])
  for (let i = 0; i < biji.length; i++) biji[i] = Math.abs((Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1)
  g.setAttribute('aBiji', new THREE.InstancedBufferAttribute(biji, 4)); g.instanceCount = BUTIR
  const u = { ...uniforms, uKuat: { value: 0 }, uTitik: { value: new THREE.Vector4(1.9, 0, 0, 1) } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide,
    vertexShader: COMMON + /* glsl */ `in vec4 aBiji; uniform float uKuat; uniform vec4 uTitik; out vec2 q; flat out vec2 acak; flat out float umur, jenis;
    void main(){
      float s = fract(aBiji.x * 7.0) < 0.5 ? -1.0 : 1.0; jenis = aBiji.x < 0.3 ? 2.0 : aBiji.x < 0.52 ? 1.0 : 0.0; q = position.xy; acak = aBiji.yz;
      float t = fract(uTime * (jenis > 1.5 ? 0.55 : 1.0 + aBiji.y * 0.5) + aBiji.z), w = aBiji.w, k = smoothstep(0.0, 0.3, uKuat); umur = t; vec3 p, sisi, atas;
      if (jenis > 1.5) p = vec3(uTitik.x * s + (w - 0.35) * 2.6 * s * (0.5 + t), 0.12, uTitik.z + 1.0 + t * 17.0); // buih mengapung
      else if (jenis > 0.5) p = vec3(uTitik.x * s + s * (0.5 + w * 3.4) * t, (3.4 + w * 3.2) * t * (1.0 - t) * 1.5 * uKuat, uTitik.z + t * (5.0 + 7.0 * aBiji.y)); // tetes
      else p = vec3(uTitik.x * s + s * (0.25 + w * 1.9) * t, (1.5 + w * 2.3) * t * (1.0 - t) * 1.6 * uKuat, uTitik.z + w * 1.6 + t * (7.0 + 6.0 * aBiji.y)); // semburan
      p.y += uTitik.y; float r = uTitik.w * k * (jenis > 1.5 ? 0.7 + 0.8 * t : jenis > 0.5 ? 0.1 + 0.08 * w : (0.3 + 1.0 * t) * (0.6 + 0.5 * aBiji.y)), besar = length(modelMatrix[0].xyz); vec3 c = (modelMatrix * vec4(p, 1.0)).xyz;
      if (jenis > 1.5) { sisi = normalize(modelMatrix[0].xyz); atas = normalize(modelMatrix[2].xyz) * 1.9; } else { sisi = vec3(viewMatrix[0].x, viewMatrix[1].x, viewMatrix[2].x) * (jenis > 0.5 ? 1.0 : 1.45); atas = vec3(viewMatrix[0].y, viewMatrix[1].y, viewMatrix[2].y) * (jenis > 0.5 ? 1.0 : 0.8); }
      gl_Position = projectionMatrix * viewMatrix * vec4(c + (sisi * position.x + atas * position.y) * r * besar, 1.0);
    }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec2 q; flat in vec2 acak; flat in float umur, jenis; out vec4 o;
    void main(){
      float d = length(q), n = texture(uBrush, q * 0.075 + acak * 5.0).g, m = texture(uBrush, q * 0.16 + acak.yx * 3.0).b, isi;
      if (jenis > 0.5 && jenis < 1.5) { if (d > 1.0 - umur * 0.3) discard; o = vec4(${c('#f1f6ec')}, 1.0); return; }
      // makin tua makin berlubang, sampai tinggal serpih buih
      isi = 1.12 - d * 0.75 - umur * (jenis > 1.5 ? 0.62 : 0.72) + (n - 0.5) * 1.7 + (m - 0.5) * 0.7; if (d > 1.0 || isi < 0.34) discard;
      float t = jenis > 1.5 ? 0.9 + isi * 1.3 : 1.25 + q.y * 0.95 + (n - 0.5) * 1.6 + isi * 0.5; // atas terang, bawah teduh
      o = vec4(t < 1.0 ? ${c('#8cc3cb')} : t < 1.75 ? ${c('#c3e3de')} : ${c('#f6faf0')}, 1.0);
    }` })); m.frustumCulled = false; m.renderOrder = 5; ke.add(m)
  return Object.assign(m, { u, segitiga: BUTIR * 2 })
}
