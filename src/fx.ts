// Efek: gumpalan (asap, api, busa, percikan) dan cincin kejut.
// CPU hanya menulis data saat lahir; seluruh gerak dan warna dihitung di shader dari umur.
import * as THREE from 'three'
import { COMMON, FRAG, c, hot, type Uniforms } from './glsl'
import { boom } from './sound'
import { HAZE } from './world'

export const enum P { Trail, Fire, Smoke, Foam, Spark, Flash, Drop, Pebble, Dust, Snow }
const enum R { Ground, Air, Foam }
const MAX = 1800, RINGS = 24
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

export function makeFx(scene: THREE.Scene, uniforms: Uniforms) {
  const quad = new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)
  const attr = (n: number, size: number) => new THREE.InstancedBufferAttribute(new Float32Array(n * size), size).setUsage(THREE.DynamicDrawUsage)
  const A = attr(MAX, 4), B = attr(MAX, 4), C = attr(MAX, 4) // A: posisi+lahir, B: kecepatan+umur, C: ukuran awal, akhir, jenis, acak
  for (let i = 0; i < MAX; i++) A.array[i * 4 + 3] = -1e6
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', quad); g.setIndex([0, 1, 2, 0, 2, 3])
  g.setAttribute('aA', A); g.setAttribute('aB', B); g.setAttribute('aC', C)
  const puffs = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms,
    vertexShader: COMMON + /* glsl */ `
    in vec4 aA, aB, aC; out vec2 q; out vec3 wp; flat out float k, a, seed, clear_;
    void main(){
      float t = uTime - aA.w; a = t / aB.w; k = aC.z; seed = aC.w; q = position.xy * 1.15;
      if (a < 0.0 || a >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
      float drag = k == 2.0 ? 1.1 : k == 1.0 ? 3.2 : k == 4.0 || k == 6.0 || k == 7.0 ? 0.5 : k == 3.0 ? 0.9 : 2.0;
      float grav = k == 4.0 ? 60.0 : k == 6.0 || k == 7.0 ? 75.0 : k == 3.0 ? 30.0 : 0.0;
      vec3 p = aA.xyz + aB.xyz * (1.0 - exp(-drag * t)) / drag; p.y -= 0.5 * grav * t * t;
      if (k == 2.0) p.y += t * 5.0;
      float s = mix(aC.x, aC.y, 1.0 - pow(1.0 - a, k == 2.0 ? 5.0 : 3.0));
      if (k == 1.0) s *= 1.0 - 0.35 * a * a;
      vec4 v = viewMatrix * vec4(p, 1.0);
      clear_ = smoothstep(s * 2.6 + 25.0, s * 1.1 + 6.0, -v.z); // terlalu dekat kamera: memudar supaya tidak menutup layar
      v.xy += q * s; wp = p;
      gl_Position = projectionMatrix * v;
      // kedalaman ditarik ke kamera supaya bola tidak terpotong rata oleh tanah
      vec4 near = projectionMatrix * vec4(v.xy, min(v.z + s * 0.8, -4.5), 1.0);
      gl_Position.z = near.z / near.w * gl_Position.w;
    }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    in vec2 q; in vec3 wp; flat in float k, a, seed, clear_; out vec4 o;
    void main(){
      if (k == 4.0 || k == 6.0 || k == 7.0) { // percikan kotak
        if (max(abs(q.x), abs(q.y)) > 0.8) discard;
        o = vec4(k == 7.0 ? ${hot('#c98853')} : k == 6.0 ? ${hot('#e6f4ee')} : a < 0.35 ? ${hot('#ffd766')} : a < 0.7 ? ${hot('#f58a32')} : ${hot('#a3363a')}, 1.0); return;
      }
      vec2 lump = textureLod(uBrush, q * 0.04 + seed * 7.31, 0.0).bg - 0.5;
      float r = length(q) + lump.x * (k == 5.0 ? 0.9 : 0.5);
      if (r > 1.0) discard;
      float fade = k == 0.0 ? smoothstep(0.3, 1.0, a) : k == 1.0 ? smoothstep(0.7, 1.0, a) : k == 5.0 ? 0.0 : smoothstep(0.5, 1.0, a);
      if (bayer() < max(fade * 1.05, clear_)) discard;
      vec3 n = normalize(vec3(q + lump * 1.2, sqrt(max(0.05, 1.0 - min(1.0, dot(q, q)))))) * mat3(viewMatrix);
      float t = (dot(n, L) * 0.55 + 0.5) * 3.0 + n.y * 0.4;
      vec3 col;
      if (k == 0.0) col = ramp(${c('#a99bbd')}, ${c('#d9cbd6')}, ${c('#f3e9e6')}, ${c('#fffaf4')}, t + 0.3);
      else if (k == 1.0) { // inti panas mendingin dari tepi ke tengah
        float heat = 3.6 - a * 4.6 - r * 1.3 + (seed - 0.5) * 0.7 + lump.y * 1.5;
        col = heat > 2.3 ? ${hot('#fff6d0')} : heat > 1.6 ? ${hot('#ffd45c')} : heat > 0.8 ? ${hot('#fb9a34')} : heat > -0.1 ? ${hot('#e8512f')} : heat > -0.9 ? ${hot('#94293c')} : ${hot('#4a2747')};
      }
      else if (k == 2.0) col = ramp(${c('#453c63')}, ${c('#655a83')}, ${c('#8a769c')}, ${c('#c193ab')}, t - 0.1);
      else if (k == 3.0) col = ramp(${c('#8fc3c6')}, ${c('#c9e6e0')}, ${c('#f1f8f2')}, ${c('#ffffff')}, t + 0.3);
      else if (k == 9.0) col = ramp(${c('#8f88b8')}, ${c('#c6bfdc')}, ${c('#f0e8ee')}, ${c('#fffaf0')}, t + 0.25);
      else if (k == 8.0) col = ramp(${c('#7d5a68')}, ${c('#a97f78')}, ${c('#cfa585')}, ${c('#ecca9c')}, t);
      else col = r < 0.62 ? ${hot('#fffdf0')} : ${hot('#ffeaa0')};
      if (k == 0.0 || k == 2.0 || k == 3.0 || k >= 8.0) col = haze(col, wp, ${HAZE}.0);
      o = vec4(col, 1.0);
    }`,
  }))
  puffs.frustumCulled = false; puffs.renderOrder = 4

  // Cincin: mengikuti permukaan (Ground), menghadap kamera (Air), atau bercak busa (Foam)
  const SEG = 96, pos: number[] = [], idx: number[] = []
  for (let i = 0; i <= SEG; i++) { const t = (i / SEG) * Math.PI * 2; pos.push(Math.cos(t), Math.sin(t), 0, Math.cos(t), Math.sin(t), 1); if (i < SEG) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3) }
  const RA = attr(RINGS, 4), RB = attr(RINGS, 3) // RA: pusat+lahir, RB: radius akhir, umur, jenis
  for (let i = 0; i < RINGS; i++) RA.array[i * 4 + 3] = -1e6
  const rg = new THREE.InstancedBufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(idx)
  rg.setAttribute('aA', RA); rg.setAttribute('aB', RB)
  const rings = new THREE.Mesh(rg, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -20,
    vertexShader: COMMON + /* glsl */ `
    in vec4 aA; in vec3 aB; flat out float a, k; out vec2 lp;
    void main(){
      a = (uTime - aA.w) / aB.y; k = aB.z;
      if (a < 0.0 || a >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
      float e = 1.0 - pow(1.0 - a, k == 2.0 ? 4.0 : 2.2), rad = aB.x * (0.08 + 0.92 * e);
      float inner = k == 2.0 ? 0.0 : 1.0 - mix(0.32, 0.05, e);
      lp = position.xy * rad * mix(inner, 1.0, position.z);
      vec3 w;
      if (k == 1.0) w = aA.xyz + (vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * lp.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * lp.y);
      else {
        w = aA.xyz + vec3(lp.x, 0.0, lp.y);
        float h = hAt(w.xz), f = textureLod(uInfo, mapUV(w.xz), 0.0).b;
        w.y = max(h, 0.0) + (k == 2.0 ? 0.8 : 3.0 + 14.0 * smoothstep(0.3, 0.6, f));
      }
      gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
    }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    flat in float a, k; in vec2 lp; out vec4 o;
    void main(){
      float gone = smoothstep(0.25, 1.0, a);
      if (k == 2.0) gone = 0.25 + 0.75 * a + (textureLod(uBrush, lp / 90.0, 0.0).a - 0.5) * 0.9 + (textureLod(uBrush, lp / 190.0, 0.0).b - 0.5) * 1.6;
      if (bayer() < gone) discard;
      o = vec4(k == 2.0 ? ${c('#e4f3ec')} : ${c('#fdf1df')}, 1.0);
    }`,
  }))
  rings.frustumCulled = false; rings.renderOrder = 5
  scene.add(puffs, rings)

  let n = 0, rn = 0
  function puff(k: P, x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, s0: number, s1: number, delay = 0) {
    A.setXYZW(n, x, y, z, uniforms.uTime.value + delay); B.setXYZW(n, vx, vy, vz, life); C.setXYZW(n, s0, s1, k, Math.random())
    n = (n + 1) % MAX; A.needsUpdate = B.needsUpdate = C.needsUpdate = true
  }
  function ring(k: R, x: number, y: number, z: number, rad: number, life: number, delay = 0) {
    RA.setXYZW(rn, x, y, z, uniforms.uTime.value + delay); RB.setXYZ(rn, rad, life, k)
    rn = (rn + 1) % RINGS; RA.needsUpdate = RB.needsUpdate = true
  }
  let flash = 0
  return {
    trail: (p: THREE.Vector3) => puff(P.Trail, p.x + rnd(-0.6, 0.6), p.y + rnd(-0.6, 0.6), p.z + rnd(-0.6, 0.6), rnd(-1.5, 1.5), rnd(-0.5, 2.5), rnd(-1.5, 1.5), rnd(1.7, 2.6), rnd(1.1, 1.7), rnd(3, 5.4)),
    land(x: number, y: number, z: number) {
      boom('land', [x, y, z])
      flash = 1; uniforms.uFlash.value.set(x, y + 15, z, 1)
      puff(P.Flash, x, y + 12, z, 0, 0, 0, 0.13, 34, 58)
      ring(R.Ground, x, y, z, 175, 1.15); ring(R.Ground, x, y, z, 105, 1.2, 0.12); ring(R.Air, x, y + 15, z, 95, 0.75)
      for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), v = rnd(10, 75); puff(P.Fire, x, y + 6, z, Math.cos(a) * v, rnd(10, 95), Math.sin(a) * v, rnd(0.75, 1.35), 10, rnd(17, 30), rnd(0.02, 0.1)) }
      for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.28 + rnd(-0.3, 0.3), v = rnd(6, 46); puff(P.Smoke, x, y + 12, z, Math.cos(a) * v, rnd(8, 72), Math.sin(a) * v, rnd(4.6, 7), 10, rnd(24, 38), rnd(0.35, 0.65)) }
      for (let i = 0; i < 30; i++) { const a = rnd(0, 6.28), v = rnd(25, 100); puff(P.Spark, x, y + 6, z, Math.cos(a) * v, rnd(30, 110), Math.sin(a) * v, rnd(0.7, 1.7), rnd(0.8, 1.9), 0.6) }
    },
    /** musuh kena di udara */
    kill(p: THREE.Vector3) {
      boom('kill', [p.x, p.y, p.z])
      flash = 0.6; uniforms.uFlash.value.set(p.x, p.y, p.z, 0.6)
      puff(P.Flash, p.x, p.y, p.z, 0, 0, 0, 0.13, 24, 44); ring(R.Air, p.x, p.y, p.z, 110, 0.8); ring(R.Air, p.x, p.y, p.z, 62, 0.8, 0.1)
      for (let i = 0; i < 15; i++) puff(P.Fire, p.x, p.y, p.z, rnd(-60, 60), rnd(-50, 60), rnd(-60, 60), rnd(0.7, 1.2), 8, rnd(13, 23), rnd(0.02, 0.1))
      for (let i = 0; i < 10; i++) puff(P.Smoke, p.x, p.y, p.z, rnd(-36, 36), rnd(-24, 36), rnd(-36, 36), rnd(3, 5), 8, rnd(15, 25), rnd(0.3, 0.55))
      for (let i = 0; i < 30; i++) puff(P.Spark, p.x, p.y, p.z, rnd(-95, 95), rnd(-50, 105), rnd(-95, 95), rnd(0.8, 1.7), rnd(0.8, 1.9), 0.6)
    },
    foeTrail: (p: THREE.Vector3) => puff(P.Smoke, p.x, p.y, p.z, rnd(-1.5, 1.5), rnd(-1, 1), rnd(-1.5, 1.5), rnd(1.2, 2), 1.1, rnd(2.6, 4)),
    /** buih tipis di belakang jet yang terbang rendah di atas air */
    wake: (x: number, z: number) => puff(P.Foam, x, 0.8, z, rnd(-1.5, 1.5), rnd(1, 5), rnd(-1.5, 1.5), rnd(0.7, 1.2), 1.2, rnd(3, 5)),
    flare(p: THREE.Vector3) {
      puff(P.Flash, p.x, p.y, p.z, 0, 0, 0, 0.07, 2.4, 3.4)
      if (Math.random() < 0.5) puff(P.Trail, p.x, p.y, p.z, 0, 2, 0, rnd(0.7, 1.3), 0.9, rnd(2, 3.4), 0.05)
    },
    /** asap mesin yang rusak */
    damaged(p: THREE.Vector3, bad: boolean) {
      puff(P.Smoke, p.x, p.y, p.z, rnd(-2, 2), rnd(0, 3), rnd(-2, 2), rnd(1, 1.7), 1.6, bad ? rnd(5, 8) : rnd(3, 5))
      if (bad) puff(P.Fire, p.x, p.y, p.z, rnd(-2, 2), 0, rnd(-2, 2), 0.25, 1.5, 3)
    },
    /** jejak pesawat yang jatuh terbakar */
    burning(p: THREE.Vector3) {
      puff(P.Fire, p.x, p.y, p.z, rnd(-5, 5), rnd(0, 9), rnd(-5, 5), rnd(0.35, 0.6), 4, rnd(5, 8))
      puff(P.Smoke, p.x, p.y, p.z, rnd(-4, 4), rnd(0, 6), rnd(-4, 4), rnd(2, 3.2), 3, rnd(7, 11), 0.12)
    },
    /** misil udara yang tidak mengenai apa pun */
    air(x: number, y: number, z: number) {
      boom('air', [x, y, z])
      puff(P.Flash, x, y, z, 0, 0, 0, 0.12, 14, 26); ring(R.Air, x, y, z, 62, 0.6)
      for (let i = 0; i < 9; i++) puff(P.Fire, x, y, z, rnd(-34, 34), rnd(-34, 34), rnd(-34, 34), rnd(0.5, 0.9), 5, rnd(9, 15), rnd(0.02, 0.08))
      for (let i = 0; i < 8; i++) puff(P.Smoke, x, y, z, rnd(-22, 22), rnd(-14, 24), rnd(-22, 22), rnd(2.2, 3.6), 5, rnd(11, 18), rnd(0.2, 0.4))
      for (let i = 0; i < 16; i++) puff(P.Spark, x, y, z, rnd(-70, 70), rnd(-40, 80), rnd(-70, 70), rnd(0.6, 1.3), rnd(0.7, 1.5), 0.5)
    },
    /** sayap menggores tebing: percikan dan debu terlempar ke arah n (menjauhi dinding), terbawa kecepatan v */
    scrape(p: THREE.Vector3, n: THREE.Vector3, v: THREE.Vector3, count: number) {
      for (let i = 0; i < count; i++) puff(P.Spark, p.x, p.y, p.z, v.x * 0.55 + n.x * rnd(5, 60) + rnd(-22, 22), rnd(-10, 55), v.z * 0.55 + n.z * rnd(5, 60) + rnd(-22, 22), rnd(0.35, 0.9), rnd(0.25, 0.55), 0.15)
      for (let i = 0; i < count / 6; i++) puff(P.Smoke, p.x, p.y, p.z, v.x * 0.3 + n.x * rnd(4, 20), rnd(0, 14), v.z * 0.3 + n.z * rnd(4, 20), rnd(0.8, 1.5), 1.5, rnd(4, 8))
    },
    /** semburan lava dari laut: api naik tinggi; power 0 = baru mendidih */
    geyser(x: number, z: number, r: number, power: number) {
      if (!power) { puff(P.Foam, x + rnd(-r, r) * 0.7, 1, z + rnd(-r, r) * 0.7, 0, rnd(14, 34), 0, rnd(0.5, 0.9), 2, rnd(6, 11)); if (Math.random() < 0.5) puff(P.Fire, x + rnd(-r, r) * 0.5, 2, z + rnd(-r, r) * 0.5, 0, rnd(10, 30), 0, 0.5, 2, rnd(5, 9)); return }
      for (let i = 0; i < 3; i++) puff(P.Fire, x + rnd(-r, r) * 0.45, rnd(0, 30), z + rnd(-r, r) * 0.45, rnd(-20, 20), rnd(480, 860), rnd(-20, 20), rnd(0.7, 1.1), 9, rnd(17, 27))
      puff(P.Smoke, x + rnd(-r, r) * 0.7, rnd(20, 120), z + rnd(-r, r) * 0.7, rnd(-12, 12), rnd(90, 190), rnd(-12, 12), rnd(1.2, 2), 9, rnd(20, 34))
      if (Math.random() < 0.6) puff(P.Spark, x, rnd(40, 200), z, rnd(-70, 70), rnd(40, 150), rnd(-70, 70), rnd(0.8, 1.6), rnd(1, 2.2), 0.6)
    },
    /** debu tebing: mengembang ke arah (vx, vz) */
    dust: (x: number, y: number, z: number, vx: number, vz: number, size: number) => puff(P.Dust, x + rnd(-6, 6), y + rnd(-3, 3), z + rnd(-6, 6), vx + rnd(-6, 6), rnd(-8, 6), vz + rnd(-6, 6), rnd(1.1, 2), size * 0.35, size * rnd(0.8, 1.3)),
    /** serbuk salju: mengembang ke arah (vx, vz) */
    snow: (x: number, y: number, z: number, vx: number, vz: number, size: number) => puff(P.Snow, x + rnd(-6, 6), y + rnd(-3, 3), z + rnd(-6, 6), vx + rnd(-6, 6), rnd(-6, 8), vz + rnd(-6, 6), rnd(1.2, 2.2), size * 0.4, size * rnd(0.9, 1.4)),
    /** kerikil yang mendahului batu besar */
    pebble: (x: number, y: number, z: number, vx: number, vz: number) => puff(P.Pebble, x + rnd(-8, 8), y, z + rnd(-8, 8), vx * rnd(0.5, 1.4), rnd(-5, 14), vz * rnd(0.5, 1.4), rnd(1, 1.7), rnd(0.7, 1.5), 0.6),
    water(x: number, z: number) {
      boom('water', [x, 0, z])
      flash = 0.35; uniforms.uFlash.value.set(x, 10, z, 0.35)
      ring(R.Ground, x, 0, z, 150, 1.3); ring(R.Ground, x, 0, z, 92, 1.3, 0.14); ring(R.Foam, x, 0, z, 78, 6)
      for (let i = 0; i < 34; i++) { const a = rnd(0, 6.28), v = rnd(1, 24), up = rnd(12, 105); puff(P.Foam, x, 1, z, Math.cos(a) * v, up, Math.sin(a) * v, rnd(1.9, 3.2), 5, rnd(12, 21) * (1.2 - up / 190), rnd(0, 0.14)) }
      for (let i = 0; i < 60; i++) { const a = rnd(0, 6.28), v = rnd(12, 62); puff(P.Drop, x, 1, z, Math.cos(a) * v, rnd(25, 88), Math.sin(a) * v, rnd(0.8, 2), rnd(0.6, 1.3), 0.5) }
    },
    step(dt: number) { flash = Math.max(0, flash - dt * 3.2); uniforms.uFlash.value.w = flash },
  }
}
export type Fx = ReturnType<typeof makeFx>
