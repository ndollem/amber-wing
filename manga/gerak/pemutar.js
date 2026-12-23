// Pemutar panel berlapis: satu adegan (gerak.json) digambar dengan WebGL 2, mengikuti waktu yang diberikan. Tanpa pustaka.
// Satuan: 1 unit = 1 pixel gambar panel. Panel 480 x 270 unit, titik (0,0) di tengah, y ke bawah. Rincian isi gerak.json: manga/GERAK.md
{
const LEBAR = 480, TINGGI = 270, HITAM = [.051, .047, .094], PI = Math.PI
const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), acak = (i, j) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x) }
const LENGKUNG = { halus: u => u * u * (3 - 2 * u), cepat: u => 1 - (1 - u) ** 3, jatuh: u => u * u, lurus: u => u, pegas: u => 1 - Math.exp(-6 * u) * Math.cos(11 * u) }
const warna = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255)
/** nilai satu sifat pada detik t dari daftar kunci */
function kunci(daftar, sifat, t, awal) {
  let a = null, b = null; for (const k of daftar || []) if (k[sifat] !== undefined) { if (k.t <= t) a = k; else { b = k; break } }
  if (!a) return b ? b[sifat] : awal; if (!b) return a[sifat]
  return a[sifat] + (b[sifat] - a[sifat]) * (LENGKUNG[b.lengkung] || LENGKUNG.halus)((t - a.t) / (b.t - a.t))
}
/** amplop = keras suara 0..1, 20 angka per detik sejak cutscene mulai */
self.PemutarGerak = function (kanvas, berkas, amplop = []) {
  let jam = 0; const suara = () => { const i = jam * 20, a = Math.floor(i), v = n => amplop[n] || 0; return v(a) + (v(a + 1) - v(a)) * (i - a) }
  const g = kanvas.getContext('webgl2', { stencil: true, antialias: true, alpha: false }); if (!g) throw Error('WebGL 2 tidak tersedia')
  const program = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, '#version 300 es\nprecision highp float;' + s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h) } g.linkProgram(p); const u = {}; return { p, u: n => u[n] ??= g.getUniformLocation(p, n), a: g.getAttribLocation(p, 'a') } }
  // glob = kamera layar: cos, sin, geser x, geser y; skala menyatu di `fit`
  const S = program(`in vec2 a;out vec2 uv;uniform vec2 size,at,piv,view,k;uniform vec4 glob,angin;uniform float r,t,fit;
void main(){uv=a;vec2 p=(a-piv)*size;float w=angin.w<.5?1.-a.y:angin.w<1.5?a.y:angin.w<2.5?1.-a.x:a.x;w*=w;
p+=w*angin.x*vec2(angin.w<1.5?1.:.35,angin.w<1.5?.35:1.)*(sin(t*angin.y+angin.z+(a.x+a.y)*3.)+.4*sin(t*angin.y*2.3+a.x*7.));
p*=k;p=mat2(cos(r),sin(r),-sin(r),cos(r))*p+at;p=mat2(glob.x,glob.y,-glob.y,glob.x)*p+glob.zw;gl_Position=vec4(p*fit/view*vec2(2.,-2.),0.,1.);}`,
  `in vec2 uv;out vec4 c;uniform sampler2D tex;uniform vec4 tint;uniform vec3 riak;uniform float t;uniform vec2 pudar;uniform sampler2D peta;uniform vec4 alun,badan;uniform vec3 corong;
// gelombang air: arah tegak dominan, sedikit mendatar. peta.r = kuat air, peta.g = benda kaku yang ikut mengapung, peta.b = kain speaker
float fasa(vec2 p){return p.x*alun.y+p.y*alun.y*1.7-t*alun.z;}
vec2 ombak(vec2 p){float f=fasa(p);return alun.x*vec2(.5*cos(f)+.15*cos(f*2.3+1.),sin(f)+.28*sin(f*2.3+1.));}
vec4 tajam(vec2 u){vec2 n=vec2(textureSize(tex,0)),p=u*n,i=floor(p-.5)+.5,f=clamp((p-i-.5)/max(fwidth(p),vec2(1e-4))+.5,0.,1.);return textureGrad(tex,(i+f)/n,dFdx(u),dFdy(u));}
void main(){vec2 u=uv,q=floor(uv*160.);u.x+=sin(q.y*riak.y+t*riak.z)*riak.x;u.y+=cos(q.x*riak.y*.8+t*riak.z*.8)*riak.x*.6;if(alun.w>.5){vec2 n=vec2(textureSize(tex,0)),p=uv*n;vec3 m=texture(peta,uv).rgb;float a=badan.z*cos(fasa(badan.xy));vec2 q=p-badan.xy,d=mix(ombak(p)*m.r,ombak(badan.xy)*badan.w+vec2(-q.y,q.x)*a,m.g);d+=(p-corong.xy)*corong.z*m.b;u-=d/n;}vec4 o=tajam(u);if(pudar.x+pudar.y>0.){vec2 b=floor(uv*vec2(textureSize(tex,0))/2.);float d=(mod(b.x,2.)*2.+mod(b.x+b.y,2.)+.5)/4.;if((1.-uv.y)<d*pudar.x||min(uv.x,1.-uv.x)<d*pudar.y)o=vec4(0.);}c=vec4(o.rgb*tint.rgb,o.a)*tint.a;}`)
  const F = program(`in vec2 a;uniform vec2 view;uniform vec4 glob;uniform float fit;void main(){vec2 p=mat2(glob.x,glob.y,-glob.y,glob.x)*a+glob.zw;gl_Position=vec4(p*fit/view*vec2(2.,-2.),0.,1.);}`, `out vec4 c;uniform vec4 w;void main(){c=vec4(w.rgb*w.a,w.a);}`)
  // cahaya bertingkat dengan dither, supaya tetap pixel
  const C = program(`in vec2 a;out vec2 q;uniform vec2 view,at;uniform vec4 glob;uniform float fit,jari;void main(){q=a*2.-1.;vec2 p=q*jari+at;p=mat2(glob.x,glob.y,-glob.y,glob.x)*p+glob.zw;gl_Position=vec4(p*fit/view*vec2(2.,-2.),0.,1.);}`,
  `in vec2 q;out vec4 c;uniform vec4 w;uniform float jari,cincin,tebal;void main(){vec2 p=floor(q*jari/2.)*2.;float d=length(p)/jari,b=mod(floor(p.x/2.)+floor(p.y/2.)*2.,4.)/4.;float v=cincin>0.?step(abs(length(p)-cincin),tebal)+.35*max(0.,1.-abs(length(p)-cincin)/26.):floor(max(0.,1.-d)*max(0.,1.-d)*6.+b)/6.;c=vec4(w.rgb*w.a*v,0.);}`)
  const larik = (p, data) => { const v = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); if (data) g.bufferData(g.ARRAY_BUFFER, new Float32Array(data), g.STATIC_DRAW); g.enableVertexAttribArray(p.a); g.vertexAttribPointer(p.a, 2, g.FLOAT, false, 0, 0); return { v, b } }
  const kisi = []; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) kisi.push((x + i) / 10, (y + j) / 10)
  const vS = larik(S, kisi), vF = larik(F), vC = larik(C, [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), T = {}
  g.enable(g.BLEND); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const siap = Promise.all(Object.entries(berkas).map(([n, src]) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); g.generateMipmap(g.TEXTURE_2D); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); T[n] = { t, w: i.width, h: i.height }; ok() }; i.onerror = () => no(Error(n)); i.src = src })))
  let view = [1, 1], fit = 1, glob = [1, 0, 0, 0], redup = 1, terangKilat = 0
  const umum = p => { g.useProgram(p.p); g.uniform2f(p.u('view'), ...view); g.uniform4f(p.u('glob'), ...glob); g.uniform1f(p.u('fit'), fit) }
  function bidang(p, w, a = 1) { umum(F); g.bindVertexArray(vF.v); g.bindBuffer(g.ARRAY_BUFFER, vF.b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(p), g.DYNAMIC_DRAW); g.uniform4f(F.u('w'), w[0] * redup, w[1] * redup, w[2] * redup, a); g.drawArrays(g.TRIANGLES, 0, p.length / 2) }
  const segi = (x, y, w, h) => [x, y, x + w, y, x, y + h, x, y + h, x + w, y, x + w, y + h], kipas = q => q.slice(2).flatMap((_, i) => i < q.length - 2 ? [...q[0], ...q[i + 1], ...q[i + 2]] : [])
  function cahaya(at, jari, w, a, cincin = 0, tebal = 0) { umum(C); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(vC.v); g.uniform2f(C.u('at'), ...at); g.uniform1f(C.u('jari'), jari); g.uniform4f(C.u('w'), ...w, a * redup); g.uniform1f(C.u('cincin'), cincin); g.uniform1f(C.u('tebal'), tebal); g.drawArrays(g.TRIANGLES, 0, 6); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA) }
  /** letak dan besar satu titik setelah kamera dan kedalamannya: d -1 jauh, 0 bidang panel, 1 dekat */
  const lewat = (k, x, y, d) => { const z = k.z ** (1 + d), a = x - k.x * (1 + d), b = y - k.y * (1 + d), c = Math.cos(k.r), s = Math.sin(k.r); return [(a * c - b * s) * z, (a * s + b * c) * z, z] }

  function lapisan(l, k, t) {
    const x = T[l.g]; if (!x) throw Error('lapisan tidak ada: ' + l.g); const d = l.dalam || 0, v = (s, a) => kunci(l.kunci, s, t, l[s] ?? a)
    let px = v('x', 0), py = v('y', 0), r = v('r', 0) * PI / 180, s = v('s', 1), a = v('a', 1), angin = [0, 0, 0, 0], riak = [0, 0, 0], nama = l.g; if (a <= 0) return
    for (const h of l.hidup || []) {
      const f = h.fase || 0, w = Math.sin(t * h.tempo * 2 * PI + f), q = h.kuat * (h.kunci ? kunci(h.kunci, 'q', t, 1) : 1)
      if (h.jenis === 'ayun') h.sumbu === 'x' ? px += w * q : py += w * q; else if (h.jenis === 'putar') r += w * q * PI / 180; else if (h.jenis === 'napas') s *= 1 + w * q / 100
      else if (h.jenis === 'gemetar') { px += Math.sin(t * 41 + f) * q; py += Math.sin(t * 53 + f * 2) * q * .8 } else if (h.jenis === 'angin') angin = [q, h.tempo * 6, f, { atas: 0, bawah: 1, kiri: 2, kanan: 3 }[h.tepi || 'atas']]
      else if (h.jenis === 'riak') riak = [q / 1000, .22, h.tempo * 6]; else if (h.jenis === 'ganti' && t >= h.mulai && t <= h.selesai) nama = h.gambar[Math.floor(acak(Math.floor(t * h.tempo), 3) * h.gambar.length)]
    }
    const [X, Y, z] = lewat(k, px, py, d), tinggi = l.tinggi * s * z, m = T[nama], p = l.pivot || [.5, .5], w = l.warna ? warna(l.warna) : [1, 1, 1], n = l.ulang || { n: 1, jarak: 0 }, gelap = kunci(l.kunci, 'terang', t, l.terang ?? 1) * redup
    if (l.alas) { const y = Y + (1 - p[1]) * tinggi - 3; bidang(segi(-700, y, 1400, 700), warna(l.alas)) }
    const A = l.alun, B = l.corong, kl = terangKilat * (l.kilat ?? 1); umum(S); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, (T[l.peta] || m).t); g.activeTexture(g.TEXTURE0); g.uniform1i(S.u('peta'), 1); g.uniform4f(S.u('alun'), A ? A.kuat * kunci(A.kunci, 'q', t, 1) : 0, 2 * PI / (A?.panjang || 260), 2 * PI * (A?.tempo || 0), l.peta ? 1 : 0); g.uniform4f(S.u('badan'), ...(A?.titik || [0, 0]), (A?.miring || 0) * PI / 180, A?.ikut ?? 1)
    g.uniform3f(S.u('corong'), ...(B?.titik || [0, 0]), B ? B.kuat * suara() * (.55 + .45 * Math.sin(t * 2 * PI * 9)) : 0); g.bindVertexArray(vS.v); g.bindTexture(g.TEXTURE_2D, m.t); g.uniform2f(S.u('size'), tinggi * m.w / m.h, tinggi); g.uniform2f(S.u('piv'), ...p); g.uniform2f(S.u('k'), l.balik ? -1 : 1, 1); g.uniform1f(S.u('r'), r + k.r); g.uniform1f(S.u('t'), t); g.uniform4f(S.u('tint'), w[0] * gelap * (1 + 1.1 * kl), w[1] * gelap * (1 + 1.15 * kl), w[2] * gelap * (1 + 1.35 * kl), a); g.uniform4f(S.u('angin'), angin[0] * z, angin[1], angin[2], angin[3]); g.uniform3f(S.u('riak'), ...riak); g.uniform2f(S.u('pudar'), l.pudar || 0, l.pudar_sisi || 0)
    for (let i = 0; i < n.n; i++) { g.uniform2f(S.u('at'), X + (i - (n.n - 1) / 2) * n.jarak * z, Y); g.drawArrays(g.TRIANGLES, 0, 600) }
  }
  // Ukuran butir selalu dari ukuran aslinya dalam meter dikali unit_per_meter panel, jadi close-up dan pemandangan jauh tetap proporsional
  function butir(b, k, t, upm) {
    const d = b.dalam || 0, z = k.z ** (1 + d), kuat = kunci(b.kunci, 'kuat', t, b.kuat ?? 1), q = []; upm = b.upm || upm; if (kuat <= .01) return; const m = x => x * upm * z, W = 620, H = 400
    if (b.jenis === 'hujan') { const n = Math.round((b.n || 90) * kuat), p = jepit(m(.45), 5, 46), tebal = jepit(m(.004), 1, 2.5), v = jepit(m(9), 330, 900), s = Math.tan((b.arah ?? -18) * PI / 180)
      for (let i = 0; i < n; i++) { const L = p * (.6 + acak(i, 4) * .7), y = (acak(i, 2) * H + t * v * (.8 + acak(i, 3) * .4)) % H - H / 2, x = (acak(i, 1) * W + y * -s + W * 9) % W - W / 2; q.push(x, y, x + tebal, y, x + s * L, y - L, x + s * L, y - L, x + tebal, y, x + s * L + tebal, y - L) } bidang(q, warna(b.warna || '#9fa6d8'), b.a ?? .55) }
    else if (b.jenis === 'gelembung' || b.jenis === 'debu') { const naik = b.jenis === 'gelembung', u = naik ? .014 : .003, n = Math.round((b.n || 26) * kuat)
      for (let i = 0; i < n; i++) { const s = Math.round(jepit(m(u * (.5 + acak(i, 5) * 1.6)), 1, 9)), v = (naik ? jepit(m(.32), 22, 150) : 7) * (.6 + acak(i, 6) * .8), y = H / 2 - (acak(i, 2) * H + t * v) % H, x = (acak(i, 1) - .5) * (b.lebar || 460) + (b.x || 0) + Math.sin(t * 2 + i) * Math.min(6, s * 1.5); if (naik && s > 2) q.push(...segi(Math.round(x), Math.round(y), s, 1), ...segi(Math.round(x), Math.round(y) + s - 1, s, 1), ...segi(Math.round(x), Math.round(y), 1, s), ...segi(Math.round(x) + s - 1, Math.round(y), 1, s)); else q.push(...segi(Math.round(x), Math.round(y), s, s)) } bidang(q, warna(b.warna || (naik ? '#9fd0cb' : '#ffd766')), .7) }
    else if (b.jenis === 'tetes') { const n = Math.round((b.n || 5) * kuat), s = Math.round(jepit(m(.006), 1, 8)); for (let i = 0; i < n; i++) { const T0 = 1.1 + acak(i, 1) * 1.6, u = (t + acak(i, 2) * T0) % T0, x = (b.x || 0) + (acak(i, 3) - .5) * (b.lebar || 300), y = (b.y || 0) + (acak(i, 4) - .5) * (b.sebar || 40), j = Math.max(0, u - .55); const [X, Y] = lewat(k, x, y, d); q.push(...segi(Math.round(X), Math.round(Y + j * j * m(4.9)), s, Math.round(s * (1.2 + j * 2)))) } bidang(q, warna(b.warna || '#c9e6f0'), .9) }
    else if (b.jenis === 'percik' || b.jenis === 'bara') { const n = b.n || 40, L = b.lama || 1.1, u = t - b.t; if (u < 0 || u > L) return; const bara = b.jenis === 'bara', [X, Y] = lewat(k, b.x || 0, b.y || 0, d), v = b.laju || 260, gr = b.berat ?? 420
      for (let i = 0; i < n; i++) { const a = ((b.arah ?? -90) + (acak(i, 1) - .5) * (b.sebar || 120)) * PI / 180, w = v * (.35 + acak(i, 2) * .8), s = Math.round(jepit(m((bara ? .010 : .012) * (.5 + acak(i, 3) * 1.4)) * (1 - u / L * .6), 1, bara ? 5 : 7)), x = X + Math.cos(a) * w * u + (acak(i, 5) - .5) * (b.lebar || 20), y = Y + Math.sin(a) * w * u + gr * u * u / 2; q.push(...segi(Math.round(x), Math.round(y), s, s)) } bidang(q, warna(b.warna || (bara ? '#ff8a3c' : '#dcf3e6')), 1 - (u / L) ** 3) }
    else if (b.jenis === 'garis-kejut') { const n = b.n || 26, f = Math.floor(t * 12); for (let i = 0; i < n; i++) { const a = (i + acak(i, f) * .8) / n * 2 * PI, r0 = 150 + acak(i, f + 7) * 60, w = .012 + acak(i, 9) * .02, c = [Math.cos(a), Math.sin(a) * .62]; q.push(c[0] * r0, c[1] * r0, Math.cos(a - w) * 420, Math.sin(a - w) * 300, Math.cos(a + w) * 420, Math.sin(a + w) * 300) } bidang(q, warna(b.warna || '#fff6e6'), .8 * kuat) }
    else if (b.jenis === 'gema') { const [X, Y] = lewat(k, b.x || 0, b.y || 0, d); for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1; cahaya([X, Y], 150 * z, warna(b.warna || '#ffb03a'), (1 - u) * .28 * kuat, (18 + u * 90) * z, 1.2) } }
  }
  /** permukaan air datar yang merayap: tepi bergelombang dan kilau mendatar */
  function air(b, k, t) { const y = kunci(b.kunci, 'y', t, b.y ?? 60), a = b.a ?? .82, w = warna(b.warna || '#232a52'), q = [], c = [], r = []; for (let x = -330; x < 330; x += 6) { const h = Math.round(Math.sin(x * .031 + t * 1.3) * 5 + Math.sin(x * .083 - t * 1.9) * 2.5), [X, Y] = lewat(k, x, y + h, b.dalam || 0); q.push(...segi(X, Y, 6 * k.z ** (1 + (b.dalam || 0)), 500)); c.push(...segi(X, Y, 6 * k.z ** (1 + (b.dalam || 0)), 2)) } bidang(q, w, a); bidang(c, warna(b.buih || '#9fd0cb'), .8)
    for (let i = 0; i < 34; i++) { const u = acak(i, 1), [X, Y] = lewat(k, ((acak(i, 2) * 660 + t * 9 * (1 + u)) % 660) - 330, y + 14 + u * u * 130, b.dalam || 0), l = 6 + u * 26; if (Math.sin(t * 2 + i * 1.7) > -.2) r.push(...segi(Math.round(X), Math.round(Y), l, 1 + (u > .6))) } bidang(r, warna(b.kilau || '#ffb03a'), .42) }

  /** batang petir di langit: garis patah dari awan ke cakrawala dengan satu cabang, letaknya mengikuti kamera */
  function sambar(m, a, k) { const [x0, y0, x1, y1] = m.jalur, n = 13, d = m.dalam || 0, q = [], titik = []; for (let i = 0; i <= n; i++) titik.push([x0 + (x1 - x0) * i / n + (i % n ? (acak(i, m.benih || 1) - .5) * 26 : 0), y0 + (y1 - y0) * i / n]); const cabang = [titik[5]]; for (let i = 1; i < 5; i++) cabang.push([titik[5][0] + (m.cabang || 1) * i * 9 + (acak(i, 8) - .5) * 9, titik[5][1] + i * 11])
    const garis = (u, l) => { for (let i = 1; i < u.length; i++) { const [a0, b0] = lewat(k, ...u[i - 1], d), [a1, b1] = lewat(k, ...u[i], d); q.push(a0, b0, a0 + l, b0, a1, b1, a1, b1, a0 + l, b0, a1 + l, b1) } }; garis(titik, 2.6); garis(cabang, 1.4); const c = lewat(k, (x0 + x1) / 2, (y0 + y1) / 2, d); cahaya([c[0], c[1]], 150, [.55, .5, 1], .5 * a); bidang(q, [.95, .93, 1], a) }

  /** satu panel pada detik t sejak panel itu mulai; masuk = 0..1 terbukanya bingkai */
  function panel(p, t, lama, masuk) {
    const b = p.bingkai || {}, k = p.kamera || {}, z = kunci(k.kunci, 'zoom', t, 1), dasar = { x: kunci(k.kunci, 'x', t, 0), y: kunci(k.kunci, 'y', t, 0), r: kunci(k.kunci, 'r', t, 0) * PI / 180, z }
    for (const h of k.hidup || []) { const w = Math.sin(t * h.tempo * 2 * PI + (h.fase || 0)) * h.kuat; if (h.jenis === 'putar') dasar.r += w * PI / 180; else if (h.sumbu === 'x') dasar.x += w; else dasar.y += w }
    let gx = 0, gy = 0, kilat = 0, petir = [], skala = 1, putar = kunci(b.kunci, 'r', t, 0) * PI / 180
    for (const m of p.momen || []) { const u = t - m.t; if (u < 0) continue; if (m.jenis === 'guncang' && u < m.lama) { const q = m.kuat * (1 - u / m.lama) ** 2; gx += Math.sin(t * 71) * 9 * q; gy += Math.sin(t * 89 + 1) * 11 * q } else if (m.jenis === 'kilat' && u < .7) { kilat = Math.max(kilat, (u < .07 ? 1 : u < .13 ? .15 : u < .2 ? .8 : (1 - (u - .2) / .5) * .55) * (m.kuat ?? 1)); if (m.jalur && u < .3 && !(u >= .07 && u < .13)) petir.push([m, u < .2 ? 1 : 1 - (u - .2) * 10]) } else if (m.jenis === 'hentak' && u < .5) skala *= 1 + m.kuat * Math.exp(-u * 8) }
    const e = LENGKUNG.cepat(masuk); if (p.masuk === 'banting') { skala *= 1 + (1 - e) * .28; gx += (1 - e) * Math.sin(t * 90) * 8 } else if (p.masuk === 'zoom-cepat') skala *= .7 + .3 * e
    glob = [Math.cos(putar) * skala, Math.sin(putar) * skala, gx, gy]
    let q = (b.bentuk || [[-236, -131], [236, -131], [236, 131], [-236, 131]]).map(([x, y]) => [x, y]); if (['reveal', 'geser'].includes(p.masuk) && masuk < 1) q = q.map(([x, y]) => [Math.min(x, -260 + 520 * e + (y > 0 ? -18 : 18)), y])
    const c = q.reduce((s, v) => [s[0] + v[0] / q.length, s[1] + v[1] / q.length], [0, 0]), luar = q.map(([x, y]) => [x + Math.sign(x - c[0]) * 3.5, y + Math.sign(y - c[1]) * 3.5])
    const topeng = () => { g.enable(g.STENCIL_TEST); g.clear(g.STENCIL_BUFFER_BIT); g.colorMask(false, false, false, false); g.stencilFunc(g.ALWAYS, 1, 255); g.stencilOp(g.REPLACE, g.REPLACE, g.REPLACE); bidang(kipas(q), [0, 0, 0]); g.colorMask(true, true, true, true); g.stencilOp(g.KEEP, g.KEEP, g.KEEP); g.stencilFunc(g.EQUAL, 1, 255) }
    const isi = l => { if (l.jenis === 'air') air(l, dasar, t); else if (l.jenis === 'cahaya' || l.jenis === 'cincin') { const [X, Y, zz] = lewat(dasar, kunci(l.kunci, 'x', t, l.x || 0), kunci(l.kunci, 'y', t, l.y || 0), l.dalam || 0), a = kunci(l.kunci, 'kuat', t, l.kuat ?? .5) * (1 + (l.denyut || 0) * Math.sin(t * (l.tempo || .5) * 2 * PI)) * (l.suara ? 1 - l.suara + 2 * l.suara * suara() : 1); if (a > .005) { const j = kunci(l.kunci, 'jari', t, l.jari || 120) * zz; l.jenis === 'cincin' ? cahaya([X, Y], j + 40, warna(l.warna || '#ffb03a'), a, j, 2.2) : cahaya([X, Y], j, warna(l.warna || '#ffb03a'), a) } } else if (l.jenis) butir(l, dasar, t, p.unit_per_meter); else lapisan(l, dasar, t) }
    g.disable(g.STENCIL_TEST); if (!b.polos) bidang(kipas(luar), warna(b.garis || '#f3e2c6')); topeng(); bidang(kipas(q), warna(p.dasar || '#14122a'))
    terangKilat = kilat; for (const l of p.isi) { if (!l.luar) isi(l); if (l.petir) for (const [m, a] of petir) sambar(m, a, dasar) }
    if (!p.isi.some(l => l.petir)) for (const [m, a] of petir) sambar(m, a, dasar)
    if (kilat > 0) bidang(segi(-400, -300, 800, 600), [.80, .78, 1], kilat * .16); terangKilat = 0
    const gelap = kunci(p.gelap, 'a', t, 0); if (gelap > 0) bidang(segi(-400, -300, 800, 600), [.03, .03, .08], gelap)
    g.disable(g.STENCIL_TEST); if (masuk > .5) for (const l of p.isi) if (l.luar) isi(l)
  }
  /** gambar adegan pada detik t; daftar = panel dengan mulai dan selesai */
  function gambar(daftar, t) {
    const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(kanvas.clientWidth * dpr), h = Math.round(kanvas.clientHeight * dpr); if (kanvas.width !== w || kanvas.height !== h) { kanvas.width = w; kanvas.height = h }
    g.viewport(0, 0, w, h); view = [w, h]; fit = Math.min(w / 540, h / 316); jam = t; g.disable(g.STENCIL_TEST); g.clearColor(...HITAM, 1); g.clear(g.COLOR_BUFFER_BIT | g.STENCIL_BUFFER_BIT); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
    let i = 0; while (i + 1 < daftar.length && daftar[i + 1].mulai <= t) i++; const p = daftar[i], u = t - p.mulai, T0 = p.masuk === 'potong' ? 0 : .34, m = T0 ? jepit(u / T0) : 1
    if (m < 1 && i) { redup = .55 * (1 - m); const o = daftar[i - 1]; panel(o, p.mulai - o.mulai + u, 1, 1) }
    redup = 1; panel(p, u, p.selesai - p.mulai, m); return i
  }
  return { siap, gambar, nama: () => Object.keys(T) }
}
}
