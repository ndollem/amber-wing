// Tokoh siap pakai: const a = makeActor(uniforms, 'raka'); scene.add(a.group); a.pose('hormat', 0.6); a.mood('sedih'); a.step(dt)
// Geraknya sengaja patah, 12 gambar per detik. Bahan dan garis tepinya memakai cara yang sama dengan jet.
import * as THREE from 'three'
import { COMMON, FRAG, c, type Uniforms } from '../glsl'
import { BONES, B, buildBody } from './body'
import { CAST, FACES, SHARED, suitOf, type Look, type Mood, type Name } from './cast'
import { POSES, blend, type Foot, type Hand, type Pose, type PoseName } from './poses'

export const FPS = 12
const SKIN = /* glsl */ `
uniform mat4 uBones[${BONES}]; in vec3 aSkin;
mat4 bone(){ return uBones[int(aSkin.x + 0.5)] * (1.0 - aSkin.z) + uBones[int(aSkin.y + 0.5)] * aSkin.z; }
`
const bodies = new Map<string, ReturnType<typeof buildBody>>()
const vec = (hex: string) => { const n = parseInt(hex.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255) }

export function makeActor(uniforms: Uniforms, name: Name, res: THREE.Vector2) {
  const look: Look = CAST[name]
  if (!bodies.has(name)) bodies.set(name, buildBody(look))
  const { geo, rig } = bodies.get(name)!, U = look.height / 6, group = new THREE.Group()
  group.scale.setScalar(U); group.rotation.order = 'YXZ'
  const ramps = [suitOf(look), SHARED.trim, look.skin, look.hair, SHARED.boot, SHARED.glove, look.accent, SHARED.metal, look.helmet ?? SHARED.white, SHARED.white].flat().map(vec)
  const bones = Array.from({ length: BONES }, () => new THREE.Matrix4())
  const u = {
    ...uniforms, uRes: { value: res }, uBones: { value: bones }, uRamp: { value: ramps }, uFaceAt: { value: new THREE.Vector3(...rig.face) }, uHelm: { value: look.head.kind === 'helm' ? look.head.size : 0 },
    uBrow: { value: new THREE.Vector2() }, uLid: { value: new THREE.Vector2(1, 1) }, uGaze: { value: new THREE.Vector2() }, uMouth: { value: new THREE.Vector3(0, 1, 0) },
    /** 1 = siluet hitam */ uSil: { value: 0 }, /** cahaya dari belakang: kekuatan dan warna */ uRim: { value: 1 }, uRimC: { value: vec('#ffd08a') }, /** terang keseluruhan, untuk malam dan hujan */ uKey: { value: 0 }, uFloor: { value: 0 },
  }
  const body = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + SKIN + /* glsl */ `
    in float aMat; in vec3 aSoft; out vec3 op, n, sn, wp; flat out float m;
    void main(){ mat4 b = bone(); op = position; m = aMat; mat3 r = mat3(modelMatrix) * mat3(b); n = r * normal; sn = r * aSoft; vec4 w = modelMatrix * b * vec4(position, 1.0); wp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    uniform vec3 uRamp[40], uFaceAt, uRimC, uMouth; uniform vec2 uBrow, uLid, uGaze; uniform float uSil, uRim, uHelm, uKey;
    in vec3 op, n, sn, wp; flat in float m; out vec4 o;
    vec3 tone(int i, float t){ return ramp(uRamp[i * 4], uRamp[i * 4 + 1], uRamp[i * 4 + 2], uRamp[i * 4 + 3], t); }
    float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }
    // pemandangan yang memantul di visor: langit, matahari, deretan pohon merah, tanah
    vec3 mirror(vec3 r){
      float hill = 0.05 + 0.13 * textureLod(uBrush, vec2(atan(r.x, r.z) * 0.32, 0.37), 2.0).g + 0.05 * textureLod(uBrush, vec2(atan(r.x, r.z) * 1.7, 0.7), 0.0).b;
      if (r.y > hill) { float s = dot(r, SUN); return s > 0.972 ? ${c('#fff6dc')} : s > 0.945 ? ${c('#ffe39a')} : mix(skyBase(r), ${c('#7a4a5a')}, 0.16); }
      if (r.y > -0.015) return canopy(0.2 + 0.4 * textureLod(uBrush, vec2(atan(r.x, r.z) * 2.3, r.y * 2.0), 0.0).g, 0.7 + r.y * 9.0);
      return r.y > -0.06 ? ${c('#8f7a94')} : ramp(${c('#1d1b31')}, ${c('#2f2d47')}, ${c('#47435f')}, ${c('#6d6480')}, 2.6 + r.y * 3.2);
    }
    void main(){
      if (uSil > 0.5) { o = vec4(${c('#0b0a14')}, 1.0); return; }
      vec3 S = normalize(sn), N = normalize(n), V = normalize(cameraPosition - wp);
      if (m > 1.5 && m < 2.5) N = normalize(mix(N, S, 0.75)); // kulit lebih halus dari kain
      if (m > 7.5 && m < 8.5) N = normalize(mix(N, S, 0.6));
      float lit = dot(N, L) * 0.6 + 0.4 + 0.18 * N.y, t = lit * 3.0 - 0.1 + uKey;
      vec4 b = textureLod(uBrush, vec2(op.x + op.z * 0.8, op.y * 0.8) / 9.0 + 0.21, 0.0);
      int i = int(m + 0.5); vec3 col;
      bool front = op.z < -0.12;
      if (i == 0) { // kain: sapuan kuas dan jahitan
        t += (b.r - 0.5) * 0.55; col = tone(0, t);
        if (front && abs(op.x) < 0.024 && op.y > 3.36) col = uRamp[4];
        if (op.y > 1.9 && op.y < 2.42 && abs(op.x) > 0.44 && abs(op.x) < 0.75 && (op.y > 2.36 || op.y < 1.94)) col = uRamp[5]; // saku paha
      } else if (i == 2) {
        col = tone(2, t - 0.15 - (op.y < 5.02 ? 0.9 : 0.0)); // leher teduh oleh dagu
        if (front && op.y > 4.98) {
          vec2 p = vec2(op.x, op.y - 4.98), q = vec2(abs(p.x), p.y); float sd = p.x < 0.0 ? -1.0 : 1.0;
          vec3 ink = ${c('#231a30')}, warm = uRamp[8];
          // mata: kelopak atas, bawah, bola mata
          vec2 e = (q - vec2(0.165, 0.5)) / vec2(0.098, 0.062); float arc = 1.0 - e.x * e.x;
          float up = arc * uLid.x + e.x * 0.22, dn = -arc * 0.78 * uLid.y + e.x * 0.12;
          if (arc > 0.0 && e.y < up && e.y > dn) {
            col = t > 0.9 ? ${c('#fbf3ea')} : ${c('#cdbfcb')};
            vec2 g = vec2(p.x * sd - 0.165 - uGaze.x * 0.035 * sd, p.y - 0.5 - uGaze.y * 0.03) / vec2(0.047, 0.056);
            float r = length(g); if (r < 1.0) col = r < 0.55 ? ${c('#150f1e')} : ${c('#4d2c33')};
            if (length(g - vec2(-0.35 * sd, 0.42)) < 0.27) col = ${c('#fffaf0')};
          }
          if (abs(e.x) < 1.12 && e.y > min(up, 1.9) - 0.12 && e.y < up + 0.26 && arc > -0.25) col = ink;
          if (arc > 0.0 && e.y < dn + 0.05 && e.y > dn - 0.16 && abs(e.x) < 0.8) col = warm;
          // alis tebal
          float a = clamp((q.x - 0.06) / 0.22, 0.0, 1.0);
          float dy = q.y - (0.625 + mix(uBrow.x, uBrow.y, a) + 0.03 * sin(a * 2.6));
          if (q.x > 0.058 && q.x < 0.285 && abs(dy) < mix(0.03, 0.013, a)) col = ink;
          if (uBrow.x < -0.04 && q.x < 0.032 && q.x > 0.012 && q.y > 0.53 && q.y < 0.62) col = warm; // kerut dahi
          // mulut
          float mx = p.x / (0.125 * uMouth.y), my = p.y - 0.185 - uMouth.x * 0.07 * (mx * mx - 0.4);
          if (uMouth.z > 0.5) { if (length(vec2(p.x / 0.06, (p.y - 0.175) / 0.07)) < 1.0) col = ink; }
          else if (abs(mx) < 1.0 && abs(my) < 0.0145) col = ink;
          else if (abs(mx) < 0.5 && my < -0.045 && my > -0.07) col = warm;
          if (q.x < 0.055 && p.y > 0.268 && p.y < 0.292) col = warm;
        }
      } else if (i == 3) col = tone(3, t - 0.1 + (textureLod(uBrush, vec2(op.x * 2.2, op.y * 0.4 + op.z) / 5.0, 0.0).r - 0.5) * 1.5);
      else if (i == 8) { // helm tua: visor, bingkai karet, garis aksen, goresan
        vec3 d = normalize((op - uFaceAt) / uHelm); float az = atan(d.x, -d.z), el = asin(clamp(d.y, -1.0, 1.0));
        vec2 q = abs(vec2(az * (1.0 + 0.28 * max(0.0, -el - 0.2)), el + 0.36)) - vec2(1.02, 0.68) + 0.34; float f = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.34; bool cover = length(op - uFaceAt) > uHelm * 1.055;
        if (cover) f = 9.0;
        if (f < 0.0) {
          vec3 R = reflect(-V, normalize(S)); col = mirror(normalize(R + vec3(0.0, 0.3, 0.0)));
          if (f > -0.07) col = mix(col, ${c('#1d1730')}, 0.55);
          if (el > 0.12 && el < 0.2 && az < -0.25 && az > -0.7) col = ${c('#fffaf0')}; // kilap kaca
        } else if (f < 0.085) col = tone(1, t);
        else {
          float s = textureLod(uBrush, vec2(op.x + op.z * 1.4, op.y * 2.6 + op.x) / 3.1, 0.0).r, big = textureLod(uBrush, vec2(op.x - op.z, op.y) / 5.0 + 0.4, 0.0).g;
          bool stripe = abs(op.x) < 0.125 && el > 0.2;
          col = stripe ? tone(6, t) : tone(8, t + (big - 0.5) * 1.2);
          if (s > 0.87 || s < 0.08) col = uRamp[33]; else if (s > 0.84) col = uRamp[34]; // cat terkelupas dan goresan
        }
      } else col = tone(i, t + (i == 5 || i == 6 ? (b.r - 0.5) * 0.7 : 0.0));
      // cahaya dari belakang menyala di tepi
      float back = max(0.0, dot(-V, SUN)), rim = 1.0 - max(0.0, dot(S, V));
      if (uRim * back * smoothstep(0.45, 0.85, rim) * smoothstep(-0.25, 0.5, dot(S, L)) > 0.32 + 0.12 * bayer()) col = uRimC;
      o = vec4(col, 1.0);
    }`,
  }))
  const outline = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: THREE.BackSide,
    vertexShader: COMMON + SKIN + /* glsl */ `
    in vec3 aSoft; uniform vec2 uRes;
    void main(){
      mat4 b = viewMatrix * modelMatrix * bone(); vec4 v = b * vec4(position, 1.0); gl_Position = projectionMatrix * v;
      vec2 d = (projectionMatrix * vec4(mat3(b) * aSoft, 0.0)).xy * uRes;
      gl_Position.xy += d / max(length(d), 1e-5) * 2.3 * clamp(26.0 / gl_Position.w, 0.0, 1.0) / uRes * gl_Position.w; // sekitar 1 pixel, menipis di kejauhan
      // didorong sedikit ke belakang: garis hanya muncul di tepi bentuk, tidak di sambungan sendi
      vec4 far = projectionMatrix * vec4(v.xy, v.z - 0.045, 1.0); gl_Position.z = far.z / far.w * gl_Position.w;
    }`,
    fragmentShader: COMMON + /* glsl */ `out vec4 o; void main(){ o = vec4(${c('#15132a')}, 1.0); }`,
  }))
  const shadow = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10,
    vertexShader: COMMON + SKIN + /* glsl */ `uniform float uFloor; void main(){ vec3 w = (modelMatrix * bone() * vec4(position, 1.0)).xyz; w.xz -= L.xz / L.y * (w.y - uFloor); w.y = uFloor + 0.004; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: COMMON + /* glsl */ `out vec4 o; void main(){ o = vec4(${c('#4a4660')}, 1.0); }`,
  }))
  shadow.renderOrder = 3; group.add(body, outline, shadow)
  for (const k of group.children) k.frustumCulled = false

  // --- rangka: hitung matriks tulang dari pose
  const world = bones.map(() => new THREE.Matrix4()), I = rig.at.map(p => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)), eul = new THREE.Euler(0, 0, 0, 'YXZ'), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1)
  const rot = (x: number, y: number, z: number) => new THREE.Matrix4().makeRotationFromEuler(eul.set(-x, y, z)) // x positif = menunduk ke depan
  const child = (b: B, parent: B, r: THREE.Matrix4) => { const p = rig.at[b].clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(world[parent], I[parent])); return world[b].copy(new THREE.Matrix4().makeTranslation(p.x, p.y, p.z)).multiply(new THREE.Matrix4().extractRotation(world[parent])).multiply(r) }
  /** sumbu tulang: -y ke arah d, +z sedekat mungkin ke `back` */
  const basis = (d: THREE.Vector3, back: THREE.Vector3) => { const Y = d.clone().negate().normalize(), Z = back.clone().addScaledVector(Y, -back.dot(Y)).normalize(), X = new THREE.Vector3().crossVectors(Y, Z); return new THREE.Matrix4().makeBasis(X, Y, Z) }
  const put = (b: B, p: THREE.Vector3, r: THREE.Matrix4) => world[b].copy(r).setPosition(p)
  /** dua ruas menuju titik t; pole = arah siku atau lutut */
  function reach(a: THREE.Vector3, t: THREE.Vector3, len: [number, number], pole: THREE.Vector3) {
    const d = t.clone().sub(a), D = Math.min(d.length(), (len[0] + len[1]) * 0.998), dir = d.normalize(), k = (len[0] ** 2 - len[1] ** 2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, len[0] ** 2 - k * k))
    const side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize()
    return { mid: a.clone().addScaledVector(dir, k).addScaledVector(side, h), end: a.clone().addScaledVector(dir, D), side }
  }
  const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2])
  let wind = 0
  const big = look.head.kind === 'helm' ? 1 : look.head.big, high = look.head.kind === 'helm' ? look.head.size - 0.42 : 0.02 // tangan di pelipis bergeser selebar kepala atau helm
  function solve(p: Pose) {
    world[B.Hip].makeTranslation(p.hip[0], 3.0 + p.hip[1], p.hip[2]).multiply(rot(...p.lean))
    child(B.Chest, B.Hip, rot(p.chest[0] + look.stoop, p.chest[1], p.chest[2])); child(B.Neck, B.Chest, rot(p.head[0] * 0.35 - look.stoop * 0.6, p.head[1] * 0.4, p.head[2] * 0.4)); child(B.Head, B.Neck, rot(p.head[0] * 0.65, p.head[1] * 0.6, p.head[2] * 0.6))
    const chest = new THREE.Matrix4().multiplyMatrices(world[B.Chest], I[B.Chest]), turn = new THREE.Matrix4().extractRotation(chest)
    for (const s of [1, -1]) {
      const h: Hand = s > 0 ? p.right : p.left, o = s > 0 ? 0 : B.ArmL - B.ArmR, a = rig.at[B.ArmR + o].clone(); a.y += p.shrug; a.applyMatrix4(chest)
      const t = V(h.at); if (h.at[1] > 4.8) t.x += s * high; else if (Math.abs(h.at[0]) > 0.7) t.x *= rig.shoulder / 0.8; t.applyMatrix4(chest)
      const r = reach(a, t, rig.arm, V(h.elbow).applyMatrix4(turn))
      put(B.ArmR + o, a, basis(r.mid.clone().sub(a), r.side)); put(B.ForeR + o, r.mid, basis(r.end.clone().sub(r.mid), r.side))
      if (h.aim) { const Y = V(h.aim).applyMatrix4(turn).normalize().negate(), X = V(h.palm!).applyMatrix4(turn).multiplyScalar(-s); X.addScaledVector(Y, -X.dot(Y)).normalize(); put(B.HandR + o, r.end, new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y))) }
      else put(B.HandR + o, r.end, new THREE.Matrix4().extractRotation(world[B.ForeR + o]))
      child(B.FingR + o, B.HandR + o, new THREE.Matrix4().makeRotationZ(-s * h.curl[0] * 1.9)); child(B.Fing2R + o, B.HandR + o, new THREE.Matrix4().makeRotationZ(-s * h.curl[1] * 1.9))
      const f: Foot = s > 0 ? p.footR : p.footL, e = s > 0 ? 0 : B.ThighL - B.ThighR, hipAt = rig.at[B.ThighR + e].clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(world[B.Hip], I[B.Hip]))
      const g = reach(hipAt, V(f.at), rig.leg, V(f.knee)), bk = g.side.clone().negate()
      put(B.ThighR + e, hipAt, basis(g.mid.clone().sub(hipAt), bk)); put(B.ShinR + e, g.mid, basis(g.end.clone().sub(g.mid), bk)); put(B.FootR + e, g.end, rot(f.turn[0], f.turn[1], 0))
    }
    // ujung syal: terangkat dan bergelombang tertiup angin
    const n = clock * 1.0, lift = 0.35 + wind * 0.85
    child(B.Tail, B.Chest, rot(lift + 0.12 * Math.sin(n * 5), 0.1 * Math.sin(n * 3), -0.25 * wind)); child(B.Tail2, B.Tail, rot(0.2 * wind + 0.3 * Math.sin(n * 5 - 1.3), 0, 0.15 * Math.sin(n * 4)))
    for (let b = 0; b < BONES; b++) bones[b].multiplyMatrices(world[b], b === B.Head ? new THREE.Matrix4().makeScale(big, big, big).multiply(I[b]) : I[b])
  }

  let from: Pose = POSES[look.rest as PoseName], to: Pose = from, k = 1, time = 1, clock = 0, acc = 0
  const eq = (x: number) => x * x * (3 - 2 * x), current = () => blend(from, to, eq(Math.min(1, k)))
  solve(from)
  void q; void one
  return {
    group, u, look, name, unit: U,
    /** ganti pose dalam `seconds` detik; 0 = langsung */
    pose(next: PoseName | Pose, seconds = 0.5) { from = current(); to = typeof next === 'string' ? POSES[next] : next; time = seconds; k = seconds ? 0 : 1; if (!seconds) solve(to) },
    mood(m: Mood) { const f = FACES[m]; u.uBrow.value.set(f.brow[0], f.brow[1]); u.uLid.value.set(f.lid[0], f.lid[1]); u.uGaze.value.set(f.gaze[0], f.gaze[1]); u.uMouth.value.set(f.mouth[0], f.mouth[1], f.mouth[2]) },
    /** 0 = tanpa angin, 1 = kencang */
    wind(v: number) { wind = v; solve(current()) },
    step(dt: number) { acc += dt; if (acc < 1 / FPS) return; const n = Math.floor(acc * FPS) / FPS; acc -= n; clock += n; k = Math.min(1, k + (time ? n / time : 1)); solve(current()) },
    /** letak titik kepala di dunia, untuk kamera */
    head(out = new THREE.Vector3()) { group.updateMatrixWorld(); return out.set(0, 5.5, 0).applyMatrix4(bones[B.Head]).applyMatrix4(group.matrixWorld) },
    /** hanya siluet hitam: garis tepi dan bayangan mati */
    silhouette(on: boolean) { u.uSil.value = on ? 1 : 0; outline.visible = shadow.visible = !on },
    shadow, outline,
  }
}
export type Actor = ReturnType<typeof makeActor>

/** kamera potret radio: dada ke atas, sedikit menyerong. Dirender dari model yang sama, jadi selalu cocok */
export function portraitCamera(a: Actor, aspect: number, cam = new THREE.PerspectiveCamera(20, aspect, 0.05, 50)) {
  const h = a.head(), yaw = a.group.rotation.y - 0.42, d = a.unit * 7.4
  cam.aspect = aspect; cam.position.set(h.x - Math.sin(yaw) * d, h.y - a.unit * 0.05, h.z - Math.cos(yaw) * d); cam.lookAt(h.x, h.y - a.unit * 0.34, h.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  return cam
}
