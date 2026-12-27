// Sosok kaca (Penjaga): sembilan kepala, ramping, tanpa wajah, kaca toska dengan inti amber (docs/CHARACTERS.md bagian 4).
// Satu mesh per sosok; sendinya digerakkan lewat matriks di shader, jadi satu sosok hanya dua kali gambar, atau sekali kalau jauh.
import * as THREE from 'three'
import { COMMON, FRAG, HOT_AMBER, c, hot, type Uniforms } from '../glsl'
import { RES } from '../jet'
import { HAZE } from '../world'
import { licin, type Ruas } from './loft'

export const TINGGI = 9.6
const S = { pinggul: 0, dada: 1, kepala: 2, bahu: 3, siku: 5, tangan: 7, jari: 9, paha: 11, lutut: 13, kaki: 15 }, JUMLAH = 17
const LENGAN = 1.95, HASTA = 1.85, PAHA = 2.45, BETIS = 2.4

function bentuk(jauh: boolean) {
  const pos: number[] = [], nrm: number[] = [], tulang: number[] = [], jenis: number[] = []
  const isi = (t: number, r: Ruas[], /** 0 kaca gelap, 1 kaca pucat */ k = 0, n = 10) => { const g = licin(r, jauh ? 5 : n).toNonIndexed(), p = g.getAttribute('position'), q = g.getAttribute('normal'); for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nrm.push(q.getX(i), q.getY(i), q.getZ(i)); tulang.push(t); jenis.push(k) } }
  const manik = (t: number, x: number, y: number, z: number, r: number) => jauh ? undefined : isi(t, [[x, y + r, z, r * 0.2], [x, y + r * 0.75, z, r * 0.7], [x, y, z, r], [x, y - r * 0.75, z, r * 0.7], [x, y - r, z, r * 0.2]], 1, 8)
  // pinggul: mangkuk kecil, pinggangnya sangat ramping
  isi(S.pinggul, [[0, -0.42, 0.02, 0.1, 0.12], [0, -0.28, 0.02, 0.38, 0.27], [0, 0, 0.02, 0.46, 0.31], [0, 0.32, 0, 0.33, 0.24], [0, 0.62, -0.02, 0.23, 0.18], [0, 0.8, -0.02, 0.2, 0.16]], 0, 12)
  // dada seperti tetes air terbalik, bahunya turun
  isi(S.dada, [[0, -0.12, 0, 0.19, 0.16], [0, 0.15, 0, 0.27, 0.23], [0, 0.6, -0.03, 0.47, 0.36], [0, 1.05, -0.04, 0.62, 0.42], [0, 1.42, -0.01, 0.68, 0.38], [0, 1.68, 0.03, 0.55, 0.28], [0, 1.88, 0.05, 0.28, 0.2], [0, 2.08, 0.04, 0.17, 0.16]], 0, 14)
  // tulang selangka kaca yang menyambung ke bahu
  for (const s of [-1, 1]) isi(S.dada, [[0.3 * s, 1.62, 0.02, 0.1, 0.15], [0.6 * s, 1.6, 0.02, 0.17, 0.2], [0.86 * s, 1.48, 0.02, 0.17, 0.18], [0.98 * s, 1.36, 0.02, 0.05, 0.06]], 1)
  // leher dan kepala: satu lengkung licin, sedikit condong ke belakang
  isi(S.kepala, [[0, -0.1, 0.02, 0.13, 0.13], [0, 0.18, 0, 0.115, 0.12], [0, 0.42, -0.03, 0.14, 0.15]], 0)
  isi(S.kepala, [[0, 0.36, -0.12, 0.05, 0.06], [0, 0.43, -0.12, 0.17, 0.2], [0, 0.62, -0.09, 0.28, 0.33], [0, 0.88, -0.03, 0.345, 0.42], [0, 1.14, 0.04, 0.33, 0.42], [0, 1.36, 0.13, 0.23, 0.32], [0, 1.5, 0.22, 0.08, 0.13]], 1, 14)
  for (const [i, s] of [-1, 1].entries()) {
    manik(S.bahu + i, 0, 0, 0, 0.17)
    isi(S.bahu + i, [[0, -0.06, 0, 0.1], [0, -0.3, 0, 0.175, 0.19], [0, -0.75, 0, 0.16, 0.18], [0, -1.4, 0, 0.11, 0.12], [0, -LENGAN + 0.08, 0, 0.075]])
    manik(S.siku + i, 0, 0, 0, 0.115)
    isi(S.siku + i, [[0, -0.05, 0, 0.07], [0, -0.35, 0.01, 0.135, 0.15], [0, -0.8, 0, 0.115, 0.13], [0, -HASTA + 0.25, 0, 0.07], [0, -HASTA + 0.05, 0, 0.06]])
    // telapak pipih; empat jari panjang beruas dua dan satu ibu jari
    manik(S.tangan + i, 0, 0, 0, 0.085); isi(S.tangan + i, [[0, -0.03, 0, 0.05, 0.06], [0, -0.2, 0, 0.06, 0.14], [0, -0.44, 0, 0.055, 0.17], [0, -0.52, 0, 0.03, 0.14]], 1)
    ;[-0.135, -0.045, 0.045, 0.135].forEach((z, j) => { const L = [0.36, 0.44, 0.42, 0.32][j]; isi(S.tangan + i, [[0, -0.46, z, 0.045], [0, -0.5 - L * 0.5, z * 1.25, 0.042], [0, -0.5 - L, z * 1.45, 0.034]], 1, 6); isi(S.jari + i, [[0, 0.52 - L + 0.02, z * 1.45, 0.038], [0, 0.52 - L - L * 0.55, z * 1.6, 0.032], [0, 0.52 - L * 2.15, z * 1.62, 0.01]], 1, 6) })
    isi(S.tangan + i, [[-0.02 * s, -0.16, -0.12, 0.05], [-0.06 * s, -0.36, -0.27, 0.042], [-0.08 * s, -0.62, -0.33, 0.012]], 1, 6)
    manik(S.paha + i, 0, 0, 0, 0.18)
    isi(S.paha + i, [[0, 0.05, 0, 0.13], [0, -0.35, 0, 0.225, 0.25], [0, -0.95, 0, 0.2, 0.23], [0, -1.8, 0, 0.13, 0.15], [0, -PAHA + 0.08, 0, 0.085]])
    manik(S.lutut + i, 0, 0, -0.02, 0.125)
    isi(S.lutut + i, [[0, -0.05, 0, 0.08], [0, -0.45, 0.04, 0.145, 0.175], [0, -0.95, 0.04, 0.125, 0.15], [0, -1.75, 0.01, 0.075, 0.085], [0, -BETIS + 0.04, 0, 0.06]])
    // telapak kaki panjang dan runcing, menapak dengan ujungnya
    manik(S.kaki + i, 0, 0, 0, 0.085); isi(S.kaki + i, [[0, -0.02, 0.05, 0.06], [0, -0.14, -0.06, 0.09, 0.08], [0, -0.26, -0.34, 0.105, 0.06], [0, -0.31, -0.62, 0.06, 0.035], [0, -0.32, -0.8, 0.015]], 1, 8)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('aTulang', new THREE.Float32BufferAttribute(tulang, 1)); g.setAttribute('aJenis', new THREE.Float32BufferAttribute(jenis, 1)); return g
}
const geos: (THREE.BufferGeometry | undefined)[] = [], ambil = (jauh: boolean) => (geos[+jauh] ??= bentuk(jauh))
export const segitigaSosok = (jauh = false) => (ambil(jauh).getAttribute('position').count / 3) * (jauh ? 1 : 2)

export function sosok(ke: THREE.Object3D, uniforms: Uniforms, /** untuk dilihat dari jauh: bentuk sama, tanpa manik dan garis tepi */ jauh = false) {
  const geo = ambil(jauh), root = new THREE.Group(), j = Array.from({ length: JUMLAH }, () => new THREE.Object3D()), M4 = j.map(() => new THREE.Matrix4()), inti = new THREE.Vector3(), rantai = (induk: number, anak: number, x: number, y: number, z = 0) => { j[anak].position.set(x, y, z); j[induk].add(j[anak]) }
  j[0].position.y = PAHA + BETIS + 0.33; root.add(j[0]); rantai(0, S.dada, 0, 0.82); rantai(S.dada, S.kepala, 0, 2.1, 0.03)
  for (const i of [0, 1]) { const s = i ? 1 : -1; rantai(S.dada, S.bahu + i, 0.93 * s, 1.42, 0.02); rantai(S.bahu + i, S.siku + i, 0, -LENGAN); rantai(S.siku + i, S.tangan + i, 0, -HASTA); rantai(S.tangan + i, S.jari + i, 0, -1.02 + 0.0); rantai(0, S.paha + i, 0.24 * s, -0.12); rantai(S.paha + i, S.lutut + i, 0, -PAHA); rantai(S.lutut + i, S.kaki + i, 0, -BETIS) }
  j[S.jari].position.y = j[S.jari + 1].position.y = -1.02 // ruas kedua dibuat relatif terhadap sendi ini
  const u = { ...uniforms, uTulang: { value: M4 }, uInti: { value: inti }, uSentuh: { value: 0 } }, V = `in float aTulang, aJenis; uniform mat4 uTulang[${JUMLAH}];`
  const kaca = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + /* glsl */ `${V} out vec3 n, wp, lp; flat out float jenis, tl; void main(){ mat4 b = uTulang[int(aTulang + 0.5)]; jenis = aJenis; tl = aTulang; lp = position; n = mat3(modelMatrix) * (mat3(b) * normal); wp = (modelMatrix * b * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + HOT_AMBER + /* glsl */ `uniform vec3 uInti; uniform float uSentuh; in vec3 n, wp, lp; flat in float jenis, tl; out vec4 o;
    void main(){
      vec3 N = normalize(n), E = normalize(uCam - wp); float tepi = 1.0 - abs(dot(N, E)), sinar = dot(N, L);
      // manik kaca: tepi terang, tengah gelap, dan cahaya berkumpul di sisi yang berlawanan dengan matahari
      float t = 0.35 + tepi * 1.7 + max(0.0, dot(N, -L)) * 0.9 + N.y * 0.25 + jenis * 0.75;
      vec3 k = ramp(${c('#1d4a5e')}, ${c('#327d8f')}, ${c('#66aeb4')}, ${c('#b4ded6')}, t);
      // dunia di belakangnya terbias masuk
      vec3 r = refract(-E, N, 0.78); vec3 luar = r.y > -0.05 ? skyBase(normalize(vec3(r.x, max(r.y, 0.02), r.z))) : ${c('#2c6f8a')};
      k = mix(k, luar * vec3(0.62, 0.95, 0.96), 0.3 * (1.0 - tepi));
      // inti amber terlihat menembus badan dari arah mana pun, dan menerangi kaca di sekitarnya
      vec3 ray = -E, d = uInti - uCam; float jauh = length(d - ray * dot(d, ray)), dekat = length(wp - uInti), denyut = 0.9 + 0.1 * sin(uTime * 1.3);
      if (tl < 2.5) { float g = bands(clamp(1.0 - jauh / (0.95 * denyut), 0.0, 1.0), 5.0); if (dekat < 1.6) k = mix(k, ${hot('#f0a02c')}, g * 0.85); if (jauh < 0.27 * denyut && dekat < 1.2) k = jauh < 0.13 ? ${hot('#fffbe6')} : jauh < 0.2 ? ${hot('#ffe9a0')} : ${hot('#ffc24a')}; }
      if (tl > 8.5 && tl < 10.5 && uSentuh > 0.0) k = mix(k, ${hot('#ffd77a')}, uSentuh * smoothstep(0.1, -0.35, lp.y)); // ujung jari saat merapikan damar
      if (dot(reflect(-E, N), normalize(L + vec3(0.0, 0.25, 0.0))) > 0.9) k = ${c('#f4fff6')}; // kilau
      o = vec4(haze(k, wp, ${HAZE}.0), 1.0);
    }` })
  const garis = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...u, uRes: { value: RES } }, side: THREE.BackSide,
    vertexShader: COMMON + /* glsl */ `${V} uniform vec2 uRes; void main(){ mat4 b = uTulang[int(aTulang + 0.5)]; gl_Position = projectionMatrix * modelViewMatrix * b * vec4(position, 1.0); vec2 d = (projectionMatrix * vec4(mat3(modelViewMatrix) * (mat3(b) * normal), 0.0)).xy * uRes; gl_Position.xy += d / max(length(d), 1e-4) * 2.3 * clamp(260.0 / gl_Position.w, 0.0, 1.0) / uRes * gl_Position.w; }`,
    fragmentShader: COMMON + /* glsl */ `out vec4 o; void main(){ o = vec4(${c('#12303f')}, 1.0); }` })
  for (const m of jauh ? [kaca] : [kaca, garis]) { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.renderOrder = 3; root.add(q) }
  ke.add(root)
  const balik = new THREE.Matrix4()
  return {
    root, sentuh: u.uSentuh, kepala: j[S.kepala], pinggul: j[0], dada: j[S.dada], bahu: [j[S.bahu], j[S.bahu + 1]], siku: [j[S.siku], j[S.siku + 1]], tangan: [j[S.tangan], j[S.tangan + 1]], jari: [j[S.jari], j[S.jari + 1]], paha: [j[S.paha], j[S.paha + 1]], lutut: [j[S.lutut], j[S.lutut + 1]], kaki: [j[S.kaki], j[S.kaki + 1]],
    /** panggil setelah pose diatur */
    kirim() { root.updateWorldMatrix(true, true); balik.copy(root.matrixWorld).invert(); j.forEach((o, i) => M4[i].multiplyMatrices(balik, o.matrixWorld)); inti.set(0, 1.02, -0.06).applyMatrix4(j[S.dada].matrixWorld) },
  }
}
export type Sosok = ReturnType<typeof sosok>

/** Pose. jalan = langkah 0..1, bungkuk = merapikan damar 0..1, toleh = sudut ke samping. Semua geraknya pelan dan licin */
export function pose(f: Sosok, waktu: number, { jalan = 0, bungkuk = 0, toleh = 0, tunduk = 0 } = {}) {
  const a = waktu * 1.05, napas = Math.sin(waktu * 0.9) * 0.012, L = PAHA + BETIS + 0.33
  let turun = 0
  for (const i of [0, 1]) { const s = i ? 1 : -1, p = a + (i ? Math.PI : 0), ayun = Math.sin(p) * 0.3 * jalan, angkat = Math.max(0, Math.cos(p)) * 0.55 * jalan
    // saat membungkuk: satu lutut turun ke belakang, yang lain menekuk di depan
    const paha = ayun + angkat * 0.55 + bungkuk * (i ? 1.25 : 0.15), lutut = -angkat - 0.1 * jalan - bungkuk * (i ? 1.75 : 1.2)
    f.paha[i].rotation.set(paha, 0, 0.03 * s + 0.1 * s * bungkuk); f.lutut[i].rotation.x = lutut; f.kaki[i].rotation.x = -paha - lutut + (bungkuk * (i ? 0 : -0.75)) + 0.12 * angkat
    turun = Math.max(turun, 0); const d = Math.cos(paha) * PAHA + Math.cos(paha + lutut) * BETIS; if (i === 1 || !bungkuk) turun = i ? (bungkuk ? PAHA + BETIS - d : Math.min(turun || 9, PAHA + BETIS - d)) : PAHA + BETIS - d
    f.bahu[i].rotation.set(-ayun * 0.7 + bungkuk * (i ? 1.05 : 0.55), 0, s * (0.09 + napas + 0.12 * bungkuk)); f.siku[i].rotation.x = 0.16 + 0.12 * jalan + bungkuk * (i ? 0.55 : 0.8); f.tangan[i].rotation.set(bungkuk * (i ? -0.25 + 0.12 * Math.sin(waktu * 1.7) : 0.15), 0, 0); f.jari[i].rotation.x = 0.2 + bungkuk * (i ? 0.25 + 0.2 * Math.sin(waktu * 1.7 + 1) : 0.35) }
  f.pinggul.position.y = L - Math.max(0, turun); f.pinggul.rotation.set(-0.35 * bungkuk, 0, 0); f.dada.rotation.set(napas - 0.42 * bungkuk, toleh * 0.35, 0); f.kepala.rotation.set(-0.3 * bungkuk - tunduk, toleh * 0.65, 0.07 * Math.sign(toleh) * Math.min(1, Math.abs(toleh))); f.sentuh.value = bungkuk
  f.kirim()
}
