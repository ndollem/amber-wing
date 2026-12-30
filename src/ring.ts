// Cincin yang mengecil di sekitar jet. Hanya untuk misil Penjaga; dipakai mode bebas dan misi cerita.
import * as THREE from 'three'
import { COMMON, FRAG, hot, type Uniforms } from './glsl'
import { RES } from './jet'
import { artiCincin } from './plus'

export function makeRing(uniforms: Uniforms, win: { late: number; early: number }) {
  // Cincin waktu: radius pixel = 26 + 64 * sisa detik; pita hijau = jendela roll
  const ringU = { uAt: { value: new THREE.Vector2() }, uTti: { value: 9 }, uRes: { value: RES } }
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: { ...uniforms, ...ringU }, depthTest: false, depthWrite: false, transparent: true,
    vertexShader: COMMON + /* glsl */ `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    uniform vec2 uAt, uRes; uniform float uTti; out vec4 o;
    float rad(float t){ return 26.0 + 64.0 * t; }
    void main(){
      float d = length(gl_FragCoord.xy - (uAt * 0.5 + 0.5) * uRes), a = rad(${win.late.toFixed(3)}), b = rad(${win.early.toFixed(3)}), r = rad(uTti);
      bool now = uTti <= ${win.early.toFixed(3)} && uTti >= ${win.late.toFixed(3)};
      vec3 zone = ${hot('#5fe39a')};
      if (abs(d - r) < (now ? 2.6 : 1.6)) { o = vec4(now ? ${hot('#f4fff0')} : uTti > 0.5 ? ${hot('#ffb03a')} : ${hot('#ff3a22')}, 1.0); return; }
      if (abs(d - b) < 0.8 || abs(d - a) < 0.8) { o = vec4(zone, 1.0); return; }
      if (d > a && d < b && bayer() < (now ? 0.45 : 0.14)) { o = vec4(zone, 1.0); return; }
      discard;
    }`,
  }))
  ring.onBeforeRender = () => artiCincin(ringU.uAt.value, 26 + 64 * Math.max(0, ringU.uTti.value), RES)
  return { ring, uniforms: ringU }
}
