import * as THREE from 'three'
import { COMMON, FRAG, c, hot, isNight, sunShown, type Uniforms } from './glsl'
import { HAZE, VIEW, rng } from './world'

export function makeSea(scene: THREE.Scene, uniforms: Uniforms) {
  const plane = new THREE.PlaneGeometry(VIEW * 3, VIEW * 3, 24, 24).rotateX(-Math.PI / 2)
  const sea = new THREE.Mesh(plane, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms,
    vertexShader: COMMON + /* glsl */ `
    out vec3 wp;
    void main(){ wp = position + vec3(uCam.x, 0.0, uCam.z); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    in vec3 wp; out vec4 o;
    void main(){
      vec2 p = wp.xz;
      float depth = -texture(uHeight, mapUV(p)).r;
      float far = length(wp - uCam);
      vec4 a = texture(uBrush, p / vec2(900.0, 620.0) + uTime * 0.0012);
      vec4 b = texture(uBrush, p / vec2(330.0, 210.0) - uTime * 0.004);
      float patches = (a.r - 0.5) * 1.1 + (a.g - 0.5) * 1.6 + (b.r - 0.5) * 0.7;
      float t = depth / 19.0 + patches * (0.4 + smoothstep(2.0, 40.0, depth));
      t += cloudShade(p) * 0.9;
      vec3 col = t < 1.5
        ? ramp(${c('#6fb5b2')}, ${c('#3f8fa3')}, ${c('#2f6f94')}, ${c('#2f6f94')}, t * 1.6 + 0.1)
        : ramp(${c('#2f6f94')}, ${c('#2a4f80')}, ${c('#233a6a')}, ${c('#1a2752')}, (t - 1.5) * 0.95);
      // garis buih di pantai
      float w = sin(uTime * 0.7 + a.g * 18.0) * 0.8 + (b.b - 0.5) * 3.0;
      if (depth < 1.3 + w * 0.5 || abs(depth - 5.0 - w) < 0.30 + 0.25 * b.r) col = ${c('#d6ebe2')};
      // kilau matahari: pantulan pada normal yang diacak
      vec3 v = normalize(wp - uCam);
      // contoh diambil per strip 2-4 pixel mendatar supaya kilau berbentuk garis
      float wide = 2.0 + floor(3.0 * fract(floor(gl_FragCoord.y) * 0.618));
      vec2 gp = p - dFdx(p) * mod(floor(gl_FragCoord.x), wide);
      vec2 g = textureLod(uBrush, gp / vec2(210.0, 150.0) + uTime * vec2(0.013, 0.021), 0.0).ba
             + textureLod(uBrush, gp.yx / 97.0 - uTime * 0.017, 0.0).ba - 1.0;
      vec3 n = normalize(vec3(g.x * 0.5, 1.0, g.y * 0.4));
      vec3 r = reflect(v, n);
      float s = dot(normalize(r.xz), normalize(SUN.xz)) - abs(r.y - SUN.y) * 0.35;
      col = haze(col, wp, ${HAZE}.0);
      if (${sunShown() === '1.0' ? '' : `${sunShown()} > 0.5 && `}s > 0.972 - 0.03 * smoothstep(600.0, 3000.0, far) && depth > 1.0) col = mix(col, ${c('#fdeec4')}, 1.0 - 0.6 * smoothstep(0.5, 1.0, far / ${VIEW}.0));
${isNight() ? /* glsl */ `
      if (uGlow.w > 0.01 && depth > 1.0) { // cahaya di bawah laut: lembut, berdenyut, dan pecah oleh riak
        vec2 e = p - uGlow.xz; float r = length(e) / uGlow.y + (a.g - 0.5) * 0.7 + (b.b - 0.5) * 0.35;
        float g = uGlow.w * (1.0 - smoothstep(0.0, 1.0, r)) * (0.86 + 0.14 * sin(uTime * 1.3 - r * 5.0)); g = bands(g, 7.0);
        col = mix(col, ramp(${hot('#5a2f14')}, ${hot('#a85a1c')}, ${hot('#eb9a32')}, ${hot('#ffdc86')}, g * 2.7 - 0.45 + (b.r - 0.5) * 0.9 + (a.r - 0.5) * 0.7), smoothstep(0.03, 0.55, g) * 0.92);
      }` : ''}
      o = vec4(col, 1.0);
    }`,
  }))
  sea.frustumCulled = false; sea.renderOrder = 2
  scene.add(sea)

  // Strip putih kecil yang selalu mendatar terhadap layar
  const COUNT = 1400, r = rng(3), seeds = new Float32Array(COUNT * 4).map(() => r())
  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3])
  g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4))
  const dash = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms, side: THREE.DoubleSide,
    vertexShader: COMMON + /* glsl */ `
    in vec4 aSeed;
    void main(){
      const float S = 2600.0;
      vec2 p = uCam.xz + mod(aSeed.xy * S - uCam.xz, S) - S * 0.5;
      float life = sin(uTime * (0.5 + aSeed.z) + aSeed.w * 40.0);
      vec4 v = viewMatrix * vec4(p.x, 0.6, p.y, 1.0);
      vec3 R = vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]); R = normalize(R + 1e-4);
      vec4 off = viewMatrix * vec4(R * position.x * (1.5 + 4.0 * aSeed.z), 0.0);
      gl_Position = projectionMatrix * (v + off);
      gl_Position.y += position.y * gl_Position.w / 360.0; // tepat 1 pixel tinggi
      if (life < 0.1 || hAt(p) > -4.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    }`,
    fragmentShader: COMMON + /* glsl */ `out vec4 o; void main(){ o = vec4(${c('#dfeaf0')}, 1.0); }`,
  }))
  dash.frustumCulled = false; dash.renderOrder = 3
  scene.add(dash)
}
