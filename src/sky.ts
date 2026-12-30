import * as THREE from 'three'
import { COMMON, FRAG, c, cincinMatahari, currentTheme, hot, isNight, sunShown, type Uniforms } from './glsl'
import { rng } from './world'

export function makeSky(scene: THREE.Scene, uniforms: Uniforms) {
  /** di batas udara (5.3) cakrawalanya turun mengikuti lengkung bumi, dan awannya tertinggal di bawah */ const naik = currentTheme() === 'naik'
  const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(100, 3), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms, side: THREE.BackSide, depthTest: false, depthWrite: false,
    vertexShader: COMMON + /* glsl */ `
    out vec3 d; void main(){ d = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + uCam, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    in vec3 d; out vec4 o;
    void main(){
      vec3 v = normalize(d);
      vec3 col = skyBase(v), cincin = vec3(-1.0);${naik ? ' float luar = max(0.0, uClear - 1.0); v.y += 0.2 * luar;' : ''}
      float s = dot(normalize(v.xz + 1e-5), normalize(SUN.xz)) * 0.5 + 0.5;
      // matahari besar, separuh bawah lebih hangat dan bergaris
      vec3 rt = normalize(cross(SUN, vec3(0,1,0))), up = cross(rt, SUN);
      vec2 q = vec2(dot(v, rt), dot(v, up)) / 0.098;
      float r = length(q); bool front = dot(v, SUN) > 0.0${sunShown() === '1.0' ? '' : ` && ${sunShown()} > 0.5`};
      if (front && r < 1.5) col = mix(col, ${c('#fcdc92')}, step(bayer(), 0.75 * (1.5 - r) / 0.5));
      if (front && r < 1.0) {
        col = ${currentTheme() === 'fajar' ? hot('#fffdf2') : `q.y > -0.12 ? ${c('#fdf4dd')} : ${c('#fce3a6')}`};
        if (q.y < -0.3 && fract(q.y * 7.0) < (-q.y - 0.2) * 0.8) col = ${c('#f9d080')};
      }
${cincinMatahari() ? /* glsl */ `
      // cincin di sekeliling matahari: garis yang sama dengan yang selama ini mengecil di sekeliling jet
      if (front) { float w = 0.022 + fwidth(r) * 0.9, e = abs(r - ${cincinMatahari().toFixed(3)}); if (e < w) cincin = ${hot('#ff9a1f')}; else if (e < w * 2.1) cincin = ${hot('#ffe2a0')}; }` : ''}
      // cirrus: pita panjang tersapu angin, tepi tegas
      if (v.y > 0.015${naik ? ' && luar < 0.55' : ''}) {
        vec2 p = v.xz / (v.y + 0.16);
        p = mat2(0.80, 0.60, -0.60, 0.80) * p;
        p.y += 0.12 * sin(p.x * 0.7);
        float n = textureLod(uBrush, vec2(p.x * 0.026, p.y * 0.8), 0.0).g * 0.55
                + textureLod(uBrush, vec2(p.x * 0.05 + 0.3, p.y * 2.3), 0.0).g * 0.45;
        float brk = textureLod(uBrush, p * 0.05 + 0.6, 0.0).g;
        float m = (n - 0.572 + (brk - 0.5) * 0.32) * smoothstep(0.015, 0.1, v.y);
        float inSun = front ? smoothstep(0.9, 1.2, r) : 1.0;
        vec3 hi = mix(${c('#d79aa8')}, ${c('#fbd9a4')}, smoothstep(0.25, 0.95, s));
        vec3 lo = mix(${c('#a985b3')}, ${c('#eab99b')}, smoothstep(0.25, 0.95, s));
        if (m > (1.0 - inSun)) col = mix(col, lo, 0.75);
        if (m > 0.035 + (bayer() - 0.5) * 0.02 + (1.0 - inSun)) col = mix(col, hi, 0.9);
      }
      // barisan awan jauh di horizon
      float az = atan(v.x, v.z) / 6.2831853;
      float b1 = textureLod(uBrush, vec2(az * 3.0, 0.21), 0.0).g, b2 = textureLod(uBrush, vec2(az * 12.0, 0.7), 0.0).g;
      float b3 = textureLod(uBrush, vec2(az * 9.0, v.y * 4.0), 0.0).b - 0.5;
      float top = (b1 - 0.36) * 0.26 + (abs(b2 - 0.5)) * 0.07 + b3 * 0.012;
      if (v.y < top${naik ? ' && luar < 0.5' : ''}) {
        float k = (top - v.y) / 0.045 + b3 * 1.6;
        vec3 warm = mix(${c('#c998ad')}, ${c('#e9b99a')}, s);
        vec3 bank = ramp(warm, ${c('#a68bb4')}, ${c('#8b80ac')}, ${c('#9c8bb0')}, k * 2.0);
        col = mix(bank, col, smoothstep(0.04, 0.0, v.y) * 0.75);
      }
      if (cincin.r >= 0.0) col = cincin;
      o = vec4(col${isNight() ? ' * vec3(0.5, 0.44, 0.42)' : ''}, 1.0);
    }`,
  }))
  dome.frustumCulled = false; dome.renderOrder = -10
  scene.add(dome)

  // Cumulus: gabungan gumpalan yang digembungkan, 4 variasi x beberapa instance
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms,
    vertexShader: COMMON + /* glsl */ `
    in vec4 aInst; in float aScale;
    out vec3 wp, n; out float hgt;
    void main(){
      const float S = 17000.0;
      vec2 c = aInst.xz + uTime * vec2(-9.0, -4.0);
      c = uCam.xz + mod(c - uCam.xz + S * 0.5, S) - S * 0.5;
      float ca = cos(aInst.w), sa = sin(aInst.w);
      mat3 R = mat3(ca, 0, -sa, 0, 1, 0, sa, 0, ca);
      wp = R * position * aScale + vec3(c.x, aInst.y, c.y);
      n = R * normal; hgt = position.y;
      gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
    }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    in vec3 wp, n; in float hgt; out vec4 o;
    void main(){${currentTheme() === 'biru' ? ' gT = tinta(wp - uCam);' : ''}
      vec4 b = texture(uBrush, (wp.xy + wp.zz * vec2(0.7, 0.3)) / 700.0);
      vec4 b2 = texture(uBrush, (wp.zy - wp.xx * vec2(0.6, 0.2)) / 260.0);
      vec3 m = normalize(normalize(n) + vec3(b.g - 0.5, b.b - 0.5, b2.g - 0.5) * 1.5);
      float lit = dot(m, normalize(SUN + vec3(0.0, 0.45, 0.0))) * 0.5 + 0.5;
      float t = lit * 2.3 + hgt * 1.5 + (b.r - 0.5) * 1.1 + (b.g - 0.5) * 2.2;
      vec3 col = t < 1.9 ? ramp(${c('#5f5d90')}, ${c('#756da0')}, ${c('#8f7fae')}, ${c('#8f7fae')}, t * 1.15)
                         : ramp(${c('#8f7fae')}, ${c('#b995b4')}, ${c('#e8b5a0')}, ${c('#fbd9a8')}, (t - 1.9) * 2.4);
      float d = length(wp - uCam);
      if (bayer() < smoothstep(7200.0, 8400.0, d) || bayer() > smoothstep(120.0, 330.0, d) + 0.01) discard;
      ${isNight() ? 'col *= vec3(0.4, 0.34, 0.32);' : ''}
      o = vec4(mix(col, skyBase(normalize(vec3(wp.x - uCam.x, abs(wp.y - uCam.y), wp.z - uCam.z))), bands(smoothstep(1500.0, 8400.0, d) * 0.75, 8.0)), 1.0);
    }`,
  })
  const r = rng(21)
  for (let k = 0; k < 4; k++) {
    const P: number[] = [], Q: number[] = [], puffs = 11 + k * 2, tmp = new THREE.Vector3()
    for (let i = 0; i < puffs; i++) {
      const u = (i / (puffs - 1)) * 2 - 1, rad = (0.2 + r() * 0.2) * (1.15 - 0.6 * Math.abs(u))
      const cx = u * 1.35, cy = r() * 0.34 * (1 - u * u), cz = (r() - 0.5) * 0.55, g = new THREE.IcosahedronGeometry(1, 2), a = g.attributes.position
      const f1 = 3 + r() * 2, f2 = r() * 6
      for (let v = 0; v < a.count; v++) {
        tmp.fromBufferAttribute(a, v).normalize()
        const nx = tmp.x, ny = tmp.y, nz = tmp.z
        const disp = 1 + 0.13 * Math.sin(nx * f1 + f2) * Math.sin(ny * 4.3 + f2) + 0.09 * Math.sin(nz * 7 + nx * 5 + f2)
        let y = cy + ny * rad * disp * 0.72
        if (y < 0) y *= 0.5 // dasar rata
        P.push(cx + nx * rad * disp, y, cz + nz * rad * disp)
        Q.push(nx * 0.8 + cx * 0.3, ny * 0.9 + cy, nz * 0.8 + cz * 0.4)
      }
    }
    const g = new THREE.InstancedBufferGeometry(), inst: number[] = [], sc: number[] = []
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3))
    for (let i = 0; i < 13; i++) { inst.push(r() * 17000, 680 + r() * 520, r() * 17000, r() * 6.28); sc.push(260 + r() * 420) }
    g.setAttribute('aInst', new THREE.InstancedBufferAttribute(new Float32Array(inst), 4))
    g.setAttribute('aScale', new THREE.InstancedBufferAttribute(new Float32Array(sc), 1))
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 4
    scene.add(m)
  }
}
