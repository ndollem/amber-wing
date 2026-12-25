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
  const S = program(`in vec2 a;out vec2 uv,dn;uniform vec2 size,at,piv,view,k;uniform vec4 glob,angin;uniform float r,t,fit;uniform vec3 lipat;
void main(){uv=a;vec2 p=(a-piv)*size;float w=angin.w<.5?1.-a.y:angin.w<1.5?a.y:angin.w<2.5?1.-a.x:a.x;w*=w;
p+=w*angin.x*vec2(angin.w<1.5?1.:.35,angin.w<1.5?.35:1.)*(sin(t*angin.y+angin.z+(a.x+a.y)*3.)+.4*sin(t*angin.y*2.3+a.x*7.));
p*=k;
// lipat: miring ke arah x dan y seperti kertas di ruang, dan tepi atas yang melengkung tertiup angin
if(lipat!=vec3(0.)){float c=smoothstep(.62,0.,a.y);vec3 P=vec3(p,lipat.z*c*(sin(t*3.3+a.x*5.)*7.+sin(t*7.1+a.x*11.)*2.5*c));P.y+=lipat.z*c*sin(t*3.3+a.x*5.)*1.6;P=vec3(P.x*cos(lipat.y)+P.z*sin(lipat.y),P.y,P.z*cos(lipat.y)-P.x*sin(lipat.y));P=vec3(P.x,P.y*cos(lipat.x)-P.z*sin(lipat.x),P.z*cos(lipat.x)+P.y*sin(lipat.x));p=P.xy/(1.-P.z/900.);}
p=mat2(cos(r),sin(r),-sin(r),cos(r))*p+at;dn=p;p=mat2(glob.x,glob.y,-glob.y,glob.x)*p+glob.zw;gl_Position=vec4(p*fit/view*vec2(2.,-2.),0.,1.);}`,
  `in vec2 uv;out vec4 c;uniform sampler2D tex;uniform vec4 tint;uniform vec3 riak;uniform float t;uniform vec2 pudar;uniform sampler2D peta;uniform vec4 alun,b1,b2,garis;uniform vec3 corong;uniform vec2 sudut;uniform float basah,kibar;uniform vec4 tiup;in vec2 dn;
// angin: datang bergelombang besar, tidak pernah berirama tetap. Sama dengan hembus() di bawah, jadi daun dan rambut bergerak oleh angin yang sama
float hembus(float t){return .5+.32*sin(t*1.15)+.18*sin(t*2.7+1.3)+.1*sin(t*6.1+.7);}
// helai: pangkal diam, ujung melentur ke arah angin dan sedikit terlambat. kibar = kain yang juga berkelok
vec2 helai(vec2 p,float w){float e=hembus(t-tiup.z*w-.12*sin(p.y*.045+p.x*.02));vec2 d=tiup.xy;return alun.x*w*(d*(e-.3)+vec2(-d.y,d.x)*kibar*sin(dot(p,d)*alun.y-t*alun.z));}
// tawa: tiap orang naik turun utuh, waktunya berbeda (m.b), dengan jeda menarik napas
vec2 tawa(float w,float f){float q=f*6.283,e=.25+.75*smoothstep(-.3,.6,sin(t*1.6+q*2.));return vec2(0.,-alun.x*w*e*(.5-.5*cos(t*14.*(.88+.24*f)+q)));}
// gelombang air: arah tegak dominan, sedikit mendatar. peta.r = kuat air, peta.g = benda kaku yang ikut mengapung, peta.b = benda kaku kedua, atau daerah yang bernapas (corong)
float fasa(vec2 p){return p.x*alun.y+p.y*alun.y*1.7-t*alun.z;}
vec2 ombak(vec2 p){float f=fasa(p);return alun.x*vec2(.5*cos(f)+.15*cos(f*2.3+1.),sin(f)+.28*sin(f*2.3+1.));}
vec4 tajam(vec2 u){vec2 n=vec2(textureSize(tex,0)),p=u*n,i=floor(p-.5)+.5,f=clamp((p-i-.5)/max(fwidth(p),vec2(1e-4))+.5,0.,1.);return textureGrad(tex,(i+f)/n,dFdx(u),dFdy(u));}
void main(){vec2 u=uv,q=floor(uv*160.);u.x+=sin(q.y*riak.y+t*riak.z)*riak.x;u.y+=cos(q.x*riak.y*.8+t*riak.z*.8)*riak.x*.6;if(tiup.w>.5&&tiup.w>1.5){vec2 n=vec2(textureSize(tex,0));vec3 m=texture(peta,uv).rgb;u-=tawa(m.r,m.b)/n;}else if(alun.w>.5){vec2 n=vec2(textureSize(tex,0)),p=uv*n;vec3 m=texture(peta,uv).rgb;vec2 q=p-b1.xy,d=mix(tiup.w>.5?helai(p,m.r):ombak(p)*m.r,b1.zw+vec2(-q.y,q.x)*sudut.x,m.g);if(corong.z!=0.)d+=(p-corong.xy)*corong.z*m.b;else{q=p-b2.xy;d=mix(d,b2.zw+vec2(-q.y,q.x)*sudut.y,m.b);}u-=d/n;}// basah: garis air naik dari bawah (0) ke atas (1), dengan riak dan warna laut di sekitarnya
float bs=0.;vec2 bp=vec2(0.);if(basah>0.){vec2 n=vec2(textureSize(tex,0));bp=floor(uv*n/3.)*2.;bs=smoothstep(.3,0.,abs(1.-uv.y-(basah*1.5-.25)))*step(basah,.999);u.x+=sin(bp.y*.13+t*7.)*.009*bs;u.y+=sin(bp.x*.09+t*5.)*.006*bs;}
vec4 o=tajam(u);if(bs>0.){float w=sin(bp.x*.11+sin(bp.y*.09+t*2.)*2.2+t*2.4)+sin(bp.y*.15-t*2.8+sin(bp.x*.07)*2.);o.rgb=mix(o.rgb,o.a*vec3(.20,.50,.56),bs*.55)+o.a*vec3(.62,.92,.80)*(step(abs(w-.35),.13)+.5*step(abs(w+.9),.09))*bs*.8;}if(pudar.x+pudar.y>0.){vec2 b=floor(uv*vec2(textureSize(tex,0))/2.);float d=(mod(b.x,2.)*2.+mod(b.x+b.y,2.)+.5)/4.;if((1.-uv.y)<d*pudar.x||min(uv.x,1.-uv.x)<d*pudar.y)o=vec4(0.);}if(garis.w>.5){vec2 k=floor(dn/2.)*2.;float L=garis.x+garis.y*(sin(k.x*.11+garis.z)+.6*sin(k.x*.23-garis.z*1.4));if(k.y>L)o=vec4(0.);else if(k.y>L-2.5&&o.a>.5)o=vec4(.56,.5,.74,1.);}c=vec4(o.rgb*tint.rgb,o.a)*tint.a;}`)
  const F = program(`in vec2 a;uniform vec2 view;uniform vec4 glob;uniform float fit;void main(){vec2 p=mat2(glob.x,glob.y,-glob.y,glob.x)*a+glob.zw;gl_Position=vec4(p*fit/view*vec2(2.,-2.),0.,1.);}`, `out vec4 c;uniform vec4 w;void main(){c=vec4(w.rgb*w.a,w.a);}`)
  // cahaya bertingkat dengan dither, supaya tetap pixel
  const C = program(`in vec2 a;out vec2 q;uniform vec2 view,at;uniform vec4 glob;uniform float fit,jari;void main(){q=a*2.-1.;vec2 p=q*jari+at;p=mat2(glob.x,glob.y,-glob.y,glob.x)*p+glob.zw;gl_Position=vec4(p*fit/view*vec2(2.,-2.),0.,1.);}`,
  `in vec2 q;out vec4 c;uniform vec4 w;uniform float jari,cincin,tebal;void main(){vec2 p=floor(q*jari/2.)*2.;float d=length(p)/jari,b=mod(floor(p.x/2.)+floor(p.y/2.)*2.,4.)/4.;float v=cincin>0.?step(abs(length(p)-cincin),tebal)+.35*max(0.,1.-abs(length(p)-cincin)/26.):floor(max(0.,1.-d)*max(0.,1.-d)*6.+b)/6.;c=vec4(w.rgb*w.a*v,0.);}`)
  // peralihan: panel baru (tex) digambar di atas panel lama. jenis 0 larut, 1 air naik, 2 air turun, 3 tertelan ombak
  const X = program(`in vec2 a;void main(){gl_Position=vec4(a*2.-1.,0.,1.);}`, `out vec4 c;uniform sampler2D tex,air;uniform vec2 view;uniform float fit,u,t;uniform int jenis;
float gel(float x){return 7.*sin(x*.021+t*3.)+4.*sin(x*.057-t*4.3)+2.*sin(x*.13+t*6.);}
void main(){vec2 q=gl_FragCoord.xy,P=vec2(q.x-view.x/2.,view.y/2.-q.y)/fit;P=floor(P/2.)*2.;vec4 n=texture(tex,q/view);float g=gel(P.x),e=u*u*(3.-2.*u);
if(jenis==0){c=n*e;return;}float L;vec4 buih=vec4(.72,.66,.86,1.),laut=vec4(.075,.07,.19,1.);
if(jenis==1){L=mix(185.,-185.,e)+g;c=P.y>L?n:vec4(0.);if(P.y>L&&P.y<L+26.)c=mix(n,laut,.5);if(abs(P.y-L)<3.)c=buih;}
else if(jenis==2){L=mix(-185.,185.,e)+g;c=P.y<L?n:vec4(0.);if(P.y>L&&P.y<L+22.)c=laut*.6;if(abs(P.y-L)<3.)c=buih;}
else{float s=u<.42?u/.42:1.,k=u<.58?0.:(u-.58)/.42;L=mix(-190.,190.,s*s)+g*1.6;float M=mix(-190.,190.,k*k*(3.-2.*k))+g;vec2 w=vec2(P.x/640.+.5,(P.y-L)/520.+.98);w.y=.2+.78*(1.-abs(fract(w.y*.5)*2.-1.));w.x=1.-abs(mod(w.x,2.)-1.);vec4 a=vec4(texture(air,w).rgb,1.);c=P.y<L?a:vec4(0.);float h=L-P.y,z=16.+9.*sin(P.x*.07+t*7.)+6.*sin(P.x*.19-t*5.);if(h>0.&&h<z&&h<z*(.45+.55*fract(sin(dot(floor(P/4.),vec2(12.9,78.2)))*43758.5)))c=mix(buih,vec4(.9,.86,.98,1.),step(h,z*.3));if(u>.58){if(P.y<M)c=n;if(abs(P.y-M)<3.)c=buih;}}}`)
  let fbo = null; function kanvasLain(w, h) { if (fbo?.w === w && fbo.h === h) return fbo; if (fbo) { g.deleteTexture(fbo.t); g.deleteRenderbuffer(fbo.d); g.deleteFramebuffer(fbo.f) } const f = g.createFramebuffer(), t = g.createTexture(), d = g.createRenderbuffer(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.bindRenderbuffer(g.RENDERBUFFER, d); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH24_STENCIL8, w, h); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_STENCIL_ATTACHMENT, g.RENDERBUFFER, d); g.bindFramebuffer(g.FRAMEBUFFER, null); return fbo = { f, t, d, w, h } }
  const larik = (p, data) => { const v = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); if (data) g.bufferData(g.ARRAY_BUFFER, new Float32Array(data), g.STATIC_DRAW); g.enableVertexAttribArray(p.a); g.vertexAttribPointer(p.a, 2, g.FLOAT, false, 0, 0); return { v, b } }
  const kisi = []; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) kisi.push((x + i) / 10, (y + j) / 10)
  const vS = larik(S, kisi), vF = larik(F), vC = larik(C, [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), vX = larik(X, [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), T = {}
  g.enable(g.BLEND); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const siap = Promise.all(Object.entries(berkas).map(([n, src]) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); g.generateMipmap(g.TEXTURE_2D); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); T[n] = { t, w: i.width, h: i.height }; ok() }; i.onerror = () => no(Error(n)); i.src = src })))
  let view = [1, 1], fit = 1, glob = [1, 0, 0, 0], redup = 1, terangKilat = 0, lebarButir = 620
  const umum = p => { g.useProgram(p.p); g.uniform2f(p.u('view'), ...view); g.uniform4f(p.u('glob'), ...glob); g.uniform1f(p.u('fit'), fit) }
  function bidang(p, w, a = 1) { umum(F); g.bindVertexArray(vF.v); g.bindBuffer(g.ARRAY_BUFFER, vF.b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(p), g.DYNAMIC_DRAW); g.uniform4f(F.u('w'), w[0] * redup, w[1] * redup, w[2] * redup, a); g.drawArrays(g.TRIANGLES, 0, p.length / 2) }
  const segi = (x, y, w, h) => [x, y, x + w, y, x, y + h, x, y + h, x + w, y, x + w, y + h], kipas = q => q.slice(2).flatMap((_, i) => i < q.length - 2 ? [...q[0], ...q[i + 1], ...q[i + 2]] : [])
  function cahaya(at, jari, w, a, cincin = 0, tebal = 0, bayang) { umum(C); bayang ? g.blendFunc(g.ZERO, g.ONE_MINUS_SRC_COLOR) : g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(vC.v); g.uniform2f(C.u('at'), ...at); g.uniform1f(C.u('jari'), jari); g.uniform4f(C.u('w'), ...w, a * redup); g.uniform1f(C.u('cincin'), cincin); g.uniform1f(C.u('tebal'), tebal); g.drawArrays(g.TRIANGLES, 0, 6); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA) }
  /** letak dan besar satu titik setelah kamera dan kedalamannya: d -1 jauh, 0 bidang panel, 1 dekat */
  const lewat = (k, x, y, d) => { const z = k.z ** (1 + d), a = x - k.x * (1 + d), b = y - k.y * (1 + d), c = Math.cos(k.r), s = Math.sin(k.r); return [(a * c - b * s) * z, (a * s + b * c) * z, z] }

  // gelombang yang sama dengan yang di shader, untuk benda yang mengapung di titik itu
  const fasa = (A, [x, y], t) => (x + y * 1.7) * 2 * PI / (A.panjang || 260) - t * 2 * PI * (A.tempo || 0)
  function apung(A, titik, t) { const f = fasa(A, titik, t), q = A.kuat * kunci(A.kunci, 'q', t, 1); return [q * (.5 * Math.cos(f) + .15 * Math.cos(f * 2.3 + 1)), q * (Math.sin(f) + .28 * Math.sin(f * 2.3 + 1))] }
  /** gemetar tangan: cepat dan tidak teratur, dengan kuat yang naik turun */
  const gemetar = (t, f) => { const s = (a, b) => Math.sin(t * a * 2 * PI + b + f), m = .55 + .45 * s(.9, 1) * s(1.7, 2); return [(s(7.3, 0) + .7 * s(11.1, 2) + .4 * s(4.7, 4)) * m * .5, (s(8.9, 1) + .6 * s(12.7, 3) + .4 * s(5.3, 5)) * m * .5] }
  /** letak benda kaku pada detik t: poros x, y, geser x, y, dan sudut */
  function benda(b, A, t) {
    if (!b) return [0, 0, 0, 0, 0]; let x = kunci(b.kunci, 'x', t, 0), y = kunci(b.kunci, 'y', t, 0), r = kunci(b.kunci, 'r', t, 0)
    if (A && (b.ikut ?? 1)) { const d = apung(A, b.titik, t); x += d[0] * (b.ikut ?? 1); y += d[1] * (b.ikut ?? 1) } if (A && b.miring) r += b.miring * Math.cos(fasa(A, b.titik, t))
    if (b.gemetar) { const q = b.gemetar * kunci(b.kunci, 'gemetar', t, 1), d = gemetar(t, b.fase || 0); x += d[0] * q; y += d[1] * q }
    if (b.ayun) { const w = t * b.ayun.tempo * 2 * PI + (b.fase || 0); x += (b.ayun.x || 0) * Math.sin(w); y += (b.ayun.y || 0) * Math.sin(w * .8 + 1); r += (b.ayun.r || 0) * Math.sin(w + .6) }
    return [...b.titik, x, y, r * PI / 180]
  }
  function lapisan(l, k, t) {
    const x = T[l.g]; if (!x) throw Error('lapisan tidak ada: ' + l.g); const d = l.dalam || 0, v = (s, a) => kunci(l.kunci, s, t, l[s] ?? a)
    let px = v('x', 0), py = v('y', 0), r = v('r', 0) * PI / 180, s = v('s', 1), a = v('a', 1), angin = [0, 0, 0, 0], riak = [0, 0, 0], nama = l.g, cx = v('condong_x', 0), cy = v('condong_y', 0); if (a <= 0) return
    for (const h of l.hidup || []) {
      const f = h.fase || 0, w = Math.sin(t * h.tempo * 2 * PI + f), q = h.kuat * (h.kunci ? kunci(h.kunci, 'q', t, 1) : 1)
      if (h.jenis === 'condong') h.sumbu === 'x' ? cx += w * q : cy += w * q; else if (h.jenis === 'ayun') h.sumbu === 'x' ? px += w * q : py += w * q; else if (h.jenis === 'putar') r += w * q * PI / 180; else if (h.jenis === 'napas') s *= 1 + w * q / 100
      else if (h.jenis === 'gemetar') { px += Math.sin(t * 41 + f) * q; py += Math.sin(t * 53 + f * 2) * q * .8 } else if (h.jenis === 'angin') angin = [q, h.tempo * 6, f, { atas: 0, bawah: 1, kiri: 2, kanan: 3 }[h.tepi || 'atas']]
      else if (h.jenis === 'tawa') { const e = .25 + .75 * LENGKUNG.halus(jepit((Math.sin(t * 1.6 + f) + .3) / .9)); py -= q * e * (.5 - .5 * Math.cos(t * h.tempo * 2 * PI)); r += q * .0025 * e * Math.sin(t * h.tempo * PI) }
      else if (h.jenis === 'riak') riak = [q / 1000, .22, h.tempo * 6]; else if (h.jenis === 'ganti' && t >= h.mulai && t <= h.selesai) nama = h.gambar[Math.floor(acak(Math.floor(t * h.tempo), 3) * h.gambar.length)]
    }
    if (l.maju) { const f = 1 + (l.maju.s - 1) * LENGKUNG.halus(jepit(t / l.maju.lama)); px = l.maju.x + (px - l.maju.x) * f; py = l.maju.y + (py - l.maju.y) * f; s *= f }  // seluruh tokoh maju bersama lengannya
    const [X, Y, z] = lewat(k, px, py, d), tinggi = l.tinggi * s * z, m = T[nama], p = l.pivot || [.5, .5], w = l.warna ? warna(l.warna) : [1, 1, 1], n = l.ulang || { n: 1, jarak: 0 }, gelap = kunci(l.kunci, 'terang', t, l.terang ?? 1) * redup
    if (l.alas) { const y = Y + (1 - p[1]) * tinggi - 3; bidang(segi(-700, y, 1400, 700), warna(l.alas)) }
    const A = l.alun, B = l.corong, kl = terangKilat * (l.kilat ?? 1); umum(S); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, (T[l.peta] || m).t); g.activeTexture(g.TEXTURE0); g.uniform1i(S.u('peta'), 1); g.uniform4f(S.u('alun'), A ? A.kuat * kunci(A.kunci, 'q', t, 1) : 0, 2 * PI / (A?.panjang || 260), 2 * PI * (A?.tempo || 0), l.peta ? 1 : 0); g.uniform4f(S.u('tiup'), A?.arah?.[0] || 0, A?.arah?.[1] || 0, A?.lambat || 0, { tiup: 1, tawa: 2 }[A?.gaya] || 0); g.uniform1f(S.u('kibar'), A?.kibar || 0); const b1 = benda(l.badan?.[0] || (A?.titik && A), A, t), b2 = benda(l.badan?.[1], A, t); g.uniform4f(S.u('b1'), ...b1.slice(0, 4)); g.uniform4f(S.u('b2'), ...b2.slice(0, 4)); g.uniform2f(S.u('sudut'), b1[4], b2[4]); g.uniform4f(S.u('garis'), l.garis ? lewat(k, 0, kunci(l.kunci, 'garis', t, 0), d)[1] : 0, l.garis || 0, t * 3, l.garis ? 1 : 0)
    g.uniform3f(S.u('corong'), ...(B?.titik || [0, 0]), !B ? 0 : B.napas ? B.kuat * Math.sin(t * B.napas * 2 * PI) + 1e-6 : B.kuat * suara() * (.55 + .45 * Math.sin(t * 2 * PI * 9))); g.bindVertexArray(vS.v); g.bindTexture(g.TEXTURE_2D, m.t); g.uniform2f(S.u('size'), tinggi * m.w / m.h, tinggi); g.uniform2f(S.u('piv'), ...p); g.uniform2f(S.u('k'), l.balik ? -1 : 1, 1); g.uniform1f(S.u('r'), r + k.r); g.uniform3f(S.u('lipat'), cx * PI / 180, cy * PI / 180, (l.lengkung || 0) * z); g.uniform1f(S.u('basah'), v('basah', 0)); g.uniform1f(S.u('t'), t); g.uniform4f(S.u('tint'), w[0] * gelap * (1 + 1.1 * kl), w[1] * gelap * (1 + 1.15 * kl), w[2] * gelap * (1 + 1.35 * kl), a); g.uniform4f(S.u('angin'), angin[0] * z, angin[1], angin[2], angin[3]); g.uniform3f(S.u('riak'), ...riak); g.uniform2f(S.u('pudar'), l.pudar || 0, l.pudar_sisi || 0)
    for (let i = 0; i < n.n; i++) { g.uniform2f(S.u('at'), X + (i - (n.n - 1) / 2) * n.jarak * z, Y); g.drawArrays(g.TRIANGLES, 0, 600) }
  }
  // Ukuran butir selalu dari ukuran aslinya dalam meter dikali unit_per_meter panel, jadi close-up dan pemandangan jauh tetap proporsional
  function butir(b, k, t, upm) {
    const d = b.dalam || 0, z = k.z ** (1 + d), kuat = kunci(b.kunci, 'kuat', t, b.kuat ?? 1), q = []; upm = b.upm || upm; if (kuat <= .01) return; const m = x => x * upm * z, W = lebarButir, H = 400
    if (b.jenis === 'hujan') { const n = Math.round((b.n || 90) * kuat), p = jepit(m(.45), 5, 46), tebal = jepit(m(.004), 1, 2.5), v = jepit(m(9), 330, 900), s = Math.tan((b.arah ?? -18) * PI / 180)
      for (let i = 0; i < n; i++) { const L = p * (.6 + acak(i, 4) * .7), y = (acak(i, 2) * H + t * v * (.8 + acak(i, 3) * .4)) % H - H / 2, x = (acak(i, 1) * W + y * -s + W * 9) % W - W / 2; q.push(x, y, x + tebal, y, x + s * L, y - L, x + s * L, y - L, x + tebal, y, x + s * L + tebal, y - L) } bidang(q, warna(b.warna || '#9fa6d8'), b.a ?? .55) }
    else if (b.jenis === 'gelembung-bulat') { const n = Math.round((b.n || 40) * kuat), kilap = []; for (let i = 0; i < n; i++) { const r = (b.kecil || 2) + acak(i, 5) ** 2.2 * ((b.besar || 13) - (b.kecil || 2)), v = (34 + r * 5.5) * (.8 + acak(i, 6) * .4), T0 = (H + 60) / v, fase = b.serentak ? 0 : acak(i, 2) * T0, u = t - (b.mulai || 0) - (b.serentak ? acak(i, 2) * b.serentak : 0) + fase; if (u < 0 || (b.serentak && u > T0)) continue; const y0 = H / 2 + 30 - (u % T0) * v, x0 = (acak(i, 1) - .5) * (b.lebar || 520) + (b.x || 0) + Math.sin(u * (2.2 - r * .06) + i) * (3 + r * .5), [X, Y] = lewat(k, x0, y0 + k.y, d), R = r * z; if (Y < -150 || Y > 150) continue
        const m = Math.max(6, Math.round(R * 3.4)); for (let j = 0; j < m; j++) { const a = j / m * 2 * PI, s = R > 7 ? 2 : 1.5; (a > PI * 1.05 && a < PI * 1.7 ? kilap : q).push(...segi(Math.round(X + Math.cos(a) * R), Math.round(Y + Math.sin(a) * R * .94), s, s)) } if (R > 4) kilap.push(...segi(Math.round(X - R * .42), Math.round(Y - R * .42), 2, 2)) }
      bidang(q, warna(b.warna || '#8f7fc4'), .75); bidang(kilap, warna(b.kilap || '#ffe2ae'), .95) }
    // berkas cahaya di dalam air: kipas tipis bertingkat dari satu titik, bergoyang pelan
    else if (b.jenis === 'berkas') { const [X, Y] = lewat(k, b.x || 0, b.y || 0, d), n = b.n || 9; for (let i = 0; i < n; i++) { const a = ((b.arah ?? -90) + ((i + .5) / n - .5) * (b.sebar || 150) + 5 * Math.sin(t * .5 + i * 1.9)) * PI / 180, lebar = (.03 + acak(i, 3) * .06) * (1 + .35 * Math.sin(t * .8 + i * 2.7)); for (const [p, q] of [[.4, 1.7], [.55, 1.2], [.7, .8], [.85, .5], [1, .3]]) { const w = lebar * q, L = (b.panjang || 300) * p * (.8 + acak(i, 4) * .4) * z; bidang([X, Y, X + Math.cos(a - w) * L, Y + Math.sin(a - w) * L, X + Math.cos(a + w) * L, Y + Math.sin(a + w) * L], warna(b.warna || '#ffb84d'), .028 * kuat * (.7 + .3 * Math.sin(t * 1.1 + i * 3.1))) } } }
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
    const isi = l => { if (l.jenis === 'air') air(l, dasar, t); else if (l.jenis === 'cahaya' || l.jenis === 'cincin') { let ox = 0, oy = 0; if (l.ikut) { const s = p.isi.find(q => q.g === l.ikut), m = T[l.ikut]; [ox, oy] = apung(s.alun, s.alun.titik, t).map(q => q * s.tinggi / m.h) } const [X, Y, zz] = lewat(dasar, kunci(l.kunci, 'x', t, l.x || 0) + ox, kunci(l.kunci, 'y', t, l.y || 0) + oy, l.dalam || 0), a = kunci(l.kunci, 'kuat', t, l.kuat ?? .5) * (1 + (l.denyut || 0) * Math.sin(t * (l.tempo || .5) * 2 * PI)) * (l.suara ? 1 - l.suara + 2 * l.suara * suara() : 1); if (l.tutup) { const R = Math.max(0, kunci(l.kunci, 'jari', t, 0)) * zz, q = []; for (let i = 0; i < 72; i++) { const [a0, a1] = [i, i + 1].map(j => j / 72 * 2 * PI), P = (a, r) => [X + Math.cos(a) * r, Y + Math.sin(a) * r]; q.push(...P(a0, R), ...P(a0, 900), ...P(a1, R), ...P(a1, R), ...P(a0, 900), ...P(a1, 900)) } bidang(q, HITAM) } if (a > .005) { const j = kunci(l.kunci, 'jari', t, l.jari || 120) * zz; l.jenis === 'cincin' ? cahaya([X, Y], j + 40, warna(l.warna || '#ffb03a'), a, j, 2.2) : cahaya([X, Y], j, l.bayang ? [1, 1, 1] : warna(l.warna || '#ffb03a'), a, 0, 0, l.bayang) } } else if (l.jenis) butir(l, dasar, t, p.unit_per_meter); else lapisan(l, dasar, t) }
    g.disable(g.STENCIL_TEST); if (!b.polos) bidang(kipas(luar), warna(b.garis || '#f3e2c6')); topeng(); bidang(kipas(q), warna(p.dasar || '#14122a'))
    terangKilat = kilat; for (const l of p.isi) { if (!l.luar) isi(l); if (l.petir) for (const [m, a] of petir) sambar(m, a, dasar) }
    if (!p.isi.some(l => l.petir)) for (const [m, a] of petir) sambar(m, a, dasar)
    if (kilat > 0) bidang(segi(-400, -300, 800, 600), [.80, .78, 1], kilat * .16); terangKilat = 0
    const gelap = kunci(p.gelap, 'a', t, 0); if (gelap > 0) bidang(segi(-400, -300, 800, 600), [.03, .03, .08], gelap)
    g.disable(g.STENCIL_TEST); if (masuk > .5) for (const l of p.isi) if (l.luar) isi(l)
  }
  // ---------- halaman manga utuh: satu gambar besar, kamera terbang dari panel ke panel ----------
  // p.isi[0] = gambar halamannya (1 unit = 1 pixel halaman, (0,0) di tengah). p.halaman = { bentuk, keluar }: sudut panel, dan daftar bentuk untuk bagian yang keluar garis
  // Kunci kamera: x, y, r, lebar (pixel halaman yang terlihat di layar 844 x 390), isi (0 = panel terlihat utuh, 1 = layar seluruhnya di dalam lebar itu)
  const RASIO = 844 / 390
  function kameraHalaman(p, t) {
    const ks = p.kamera.kunci; for (const q of ks) if (q.lebar) q.ll ??= Math.log(q.lebar)
    const v = (s, a) => kunci(ks, s, t, a), L = Math.exp(v('ll', 6)), a = view[0] / fit / L, b = view[1] / fit / (L / RASIO), i = v('isi', 1), k = { x: v('x', 0), y: v('y', 0), r: v('r', 0) * PI / 180, z: Math.exp(Math.log(Math.min(a, b)) * (1 - i) + Math.log(Math.max(a, b)) * i) }
    for (const h of p.kamera.hidup || []) { const w = Math.sin(t * h.tempo * 2 * PI + (h.fase || 0)) * h.kuat; if (h.jenis === 'putar') k.r += w * PI / 180; else if (h.sumbu === 'x') k.x += w / k.z; else k.y += w / k.z }
    // tahan di dalam halaman, supaya tidak ada bidang kosong di luar tepinya
    const m = T[p.isi[0].g], th = p.isi[0].tinggi / 2, tw = th * m.w / m.h, tahan = (x, batas, setengah) => setengah >= batas ? 0 : jepit(x, setengah - batas, batas - setengah); k.x = tahan(k.x, tw, view[0] / fit / k.z / 2); k.y = tahan(k.y, th, view[1] / fit / k.z / 2); return k
  }
  const topengHalaman = (b, k) => { g.enable(g.STENCIL_TEST); g.clear(g.STENCIL_BUFFER_BIT); g.colorMask(false, false, false, false); g.stencilFunc(g.ALWAYS, 0, 1); g.stencilOp(g.INVERT, g.INVERT, g.INVERT); bidang(kipas(b.map(([x, y]) => lewat(k, x, y, 0).slice(0, 2))), [0, 0, 0]); g.colorMask(true, true, true, true); g.stencilOp(g.KEEP, g.KEEP, g.KEEP); g.stencilFunc(g.EQUAL, 1, 1) }
  /** kamera untuk lapisan yang lebih dekat (d > 0) atau lebih jauh, dihitung dari pusat panelnya, sehingga saat panel terlihat utuh semuanya pas di tempatnya */
  function dalamHalaman(p, k, d) { const q = p.halaman.pusat; if (!d || !q) return k; const z0 = Math.min(view[0] / fit / q[2], view[1] / fit / (q[2] / RASIO)); return { x: q[0] + (k.x - q[0]) * (1 + d), y: q[1] + (k.y - q[1]) * (1 + d), r: k.r, z: k.z * (k.z / z0) ** d } }
  /** sorot = daftar [panel, detik di panel itu, terang 0..1]; di luar bentuknya halaman yang sama digelapkan */
  function halaman(k, sorot) {
    let gx = 0, gy = 0, kilat = 0; for (const [p, t, a] of sorot) for (const m of p.momen || []) { const u = t - m.t; if (u < 0) continue; if (m.jenis === 'guncang' && u < m.lama) { const q = m.kuat * a * (1 - u / m.lama) ** 2; gx += Math.sin(t * 71) * 9 * q; gy += Math.sin(t * 89 + 1) * 11 * q } else if (m.jenis === 'kilat' && u < .5) kilat = Math.max(kilat, (1 - u / .5) ** 2 * m.kuat * a) }
    glob = [1, 0, gx, gy]; const dasar = redup, [p0, t0] = sorot[sorot.length - 1]; g.disable(g.STENCIL_TEST); redup = dasar * .17; lapisan(p0.isi[0], k, t0); redup = dasar
    for (const [p, t, a] of sorot) if (a > .003) for (const b of [p.halaman.bentuk, ...(p.halaman.keluar || [])]) {
      // INVERT: bentuk cekung pun terisi benar
      topengHalaman(b, k)
      terangKilat = kilat; lebarButir = Math.max(620, view[0] / fit + 40); lapisan({ ...p.isi[0], a }, k, t)
      for (const l of p.isi.slice(1)) {
        const m = dalamHalaman(p, k, l.dalam); if (l.buka) topengHalaman(l.buka, k)
        if (l.jenis) unsur(p, l, m, t, a); else { const { dalam, ...q } = l; lapisan({ ...q, a: a * kunci(l.kunci, 'a', t, 1), kunci: (l.kunci || []).map(({ a, ...x }) => x) }, m, t) }
        if (l.buka) topengHalaman(b, k)
      }
      lebarButir = 620; terangKilat = 0
      const gelap = kunci(p.gelap, 'a', t, 0); if (gelap > 0) bidang(segi(-900, -500, 1800, 1000), [.03, .03, .08], gelap)
    }
    g.disable(g.STENCIL_TEST); for (const [p, t, a] of sorot) if (a > .003) for (const d of p.halaman.depan || []) lapisan({ ...d, a }, k, t)  // bagian tokoh yang keluar garis
  }
  // unsur yang menempel di tempat tertentu di halaman; semua ukurannya pixel halaman
  const petak = (k, q, x, y, s, h = s) => { const [X, Y, z] = lewat(k, x, y, 0); q.push(...segi(X - s * z / 2, Y - h * z / 2, s * z, h * z)) }
  const hembus = t => .5 + .32 * Math.sin(t * 1.15) + .18 * Math.sin(t * 2.7 + 1.3) + .1 * Math.sin(t * 6.1 + .7), terbawa = t => .5 * t - .278 * Math.cos(t * 1.15) - .067 * Math.cos(t * 2.7 + 1.3)  // jarak yang ditempuh benda yang terbawa angin
  const SETEMPAT = {
    // garis angin: goresan tipis yang melesat lalu hilang, lebih banyak saat hembusan kuat
    angin(l, k, t, a) { const [x0, y0, x1, y1] = l.kotak, R = l.arah || -1, q = [], T0 = l.lama || 1.1, n = l.n || 7; for (let i = 0; i < n; i++) { const s = t / T0 + i / n + acak(i, 1) * .3, m = Math.floor(s), u = s - m, W = x1 - x0, P = W * (.3 + acak(i, m) * .3), y = y0 + (y1 - y0) * acak(i, m + 3), h = LENGKUNG.halus(jepit(u * 1.15)) * W * .9 + acak(i, m + 5) * W * .3 - P * .5, L = P * Math.sin(u * PI), b = 5 + acak(i, m + 7) * 8; for (let j = 0; j < L; j += 4) { const x = h - j, v = Math.sin(j / L * PI); if (x < 0 || x > W) continue; petak(k, q, R > 0 ? x0 + x : x1 - x, y + Math.sin(x / W * 5 + i) * b, 4.2, (l.tebal || 1.8) * v * (.6 + acak(i, 9) * .7)) } } bidang(q, warna(l.warna || '#fff0d2'), (l.kuat || .5) * a) },
    // garis cahaya pendek yang berkedip di permukaan air
    kilau(l, k, t, a) { const [x0, y0, x1, y1] = l.kotak, q = [], q2 = []; for (let i = 0; i < (l.n || 30); i++) { const f = t * (.5 + acak(i, 1) * .9) + acak(i, 2) * 9, s = Math.floor(f), v = Math.sin((f - s) * PI); if (v < .35) continue; const u = acak(i, s + 3), y = y0 + (y1 - y0) * u; petak(k, i % 3 ? q : q2, x0 + (x1 - x0) * acak(i, s + 7), Math.round(y / 2) * 2, (3 + acak(i, 4) * 9) * (.5 + u * .8) * v, 1.6) } bidang(q, warna(l.warna || '#ffe08a'), .85 * a); bidang(q2, warna(l.terang || '#fff6d8'), .9 * a) },
    uap(l, k, t, a) { for (const [w, n0] of [[.34, 0], [.2, 9]]) { const q = []; for (let i = 0; i < 9; i++) { const u = (t * (l.tempo || .32) + (i + n0) / 9 + acak(i, n0)) % 1, y = l.y - u * (l.tinggi || 34), x = l.x + Math.sin(u * 7 + i % 3 * 2.1 + t * .8) * (1.5 + u * 5) + (i % 3 - 1) * 4; petak(k, q, x, y, (1.5 + u * 3.5) * (1 - u * .45) * (l.besar || 1)) } bidang(q, [1, .96, .88], w * a) } },
asap(l, k, t, a) { const n = l.n || 22, gelap = [], terang = []; for (let i = 0; i < n; i++) { const s = t * (l.tempo || .16) + i / n, m = Math.floor(s), u = s - m, r = (l.besar || 9) * (.3 + u * 1.2) * (.55 + acak(i, m) * .9), x = l.x + (l.dx || 150) * u, y = l.y + (l.dy || -40) * u + (acak(i, m + 3) - .5) * (4 + 26 * u); if (acak(i, m + 9) < u * u) continue; for (const [q, f, h] of [[gelap, 1, 0], [terang, .62, -.28]]) for (let b = -2; b <= 2; b++) petak(k, q, x, y + (h + b * .4 * f) * r, 2 * r * f * Math.sqrt(1 - (b * .4) ** 2), .42 * f * r) } bidang(gelap, warna('#5b4a63'), .72 * a); bidang(terang, warna('#7d6778'), .8 * a) },
    // tetes yang menggantung, jatuh, lalu memercik
    titik(l, k, t, a) { const T0 = l.tiap || 1.4, u = t % T0, q = [], g0 = 520, j = Math.sqrt(2 * l.jatuh / g0), d = u - T0 * .4; if (d < 0) petak(k, q, l.x, l.y + 2, 3, 3 + (u / T0) * 9); else if (d < j) petak(k, q, l.x, l.y + g0 * d * d / 2, 3, 8); else if (d < j + .3) for (let i = 0; i < 5; i++) { const e = d - j; petak(k, q, l.x + (i - 2) * 34 * e, l.y + l.jatuh - (60 + acak(i, 1) * 50) * e + 330 * e * e, 2.2) } bidang(q, warna(l.warna || '#231a33'), a) },
    // butiran kecil yang terus jatuh dari satu tempat; naik = kecepatan awal ke atas
    serpih(l, k, t, a) { const q = [], n = l.n || 14, T0 = l.lama || 1; for (let i = 0; i < n; i++) { const s = t / T0 + i / n, m = Math.floor(s), u = (s - m) * T0, x = l.x + (acak(i, m) - .5) * (l.lebar || 20) + (acak(i, m + 5) - .5) * (l.sebar || 40) * u, y = l.y - (l.naik || 0) * (.5 + acak(i, m + 2)) * u + (l.berat || 200) * u * u / 2; petak(k, q, x, y, (l.besar || 2) * (.6 + acak(i, 3) * .9)) } bidang(q, warna(l.warna || '#d9b48c'), (l.a || .9) * a) },
    // daun bergambar, terbawa angin melintasi kotaknya, berputar di udara
daun(l, k, t, a) { const [x0, y0, x1, y1] = l.kotak, R = l.arah || -1, W = x1 - x0 + 140; for (let i = 0; i < (l.n || 4); i++) { const v = (l.laju || 70) * 2 * (.65 + acak(i, 6) * .8), u = terbawa(t + acak(i, 9) * .4) * v + acak(i, 1) * W + 3 * W, m = Math.floor(u / W), e = u - m * W, w = t * (1.6 + acak(i, 5) * 1.4) + i * 2, x = R > 0 ? x0 - 70 + e : x1 + 70 - e, h = hembus(t); lapisan({ g: 'daun', a, x: x + Math.sin(w) * 10, y: y0 + (y1 - y0) * acak(i, m + 2) + Math.cos(w) * (8 + (l.besar || 16) * .5) - h * 14 + e * (l.turun ?? .1), r: (w * .7 * (acak(i, 8) - .3) + i) * 57 * R, tinggi: (l.besar || 16) * (.7 + acak(i, 4) * .6), terang: l.terang ?? .92, condong_x: Math.sin(w * 1.3 + i) * 62, condong_y: Math.sin(w * 1.7 + i * 3) * 66 }, k, t) } },
    // gelembung kecil naik di depan foto
    gelembung(l, k, t, a) { const [x0, y0, x1, y1] = l.kotak, q = [], q2 = [], m = t - l.t; if (m < 0 || m > l.lama + 2) return; for (let i = 0; i < (l.n || 26); i++) { const y = y1 - m * (70 + acak(i, 1) * 90) + acak(i, 2) * 150, x = x0 + (x1 - x0) * acak(i, 3) + Math.sin(t * 4 + i) * 5, s = 2 + Math.floor(acak(i, 4) * 4); if (y > y1 || y < y0) continue; petak(k, q, x, y, s + 2); petak(k, q2, x, y, s) } const b = a * jepit(m * 3) * jepit((l.lama + 1 - m) / .9); bidang(q, [.1, .2, .33], .8 * b); bidang(q2, [.62, .9, .84], .85 * b) },
  }
  const unsur = (p, l, k, t, a) => { if (l.jenis === 'cahaya') { const [X, Y, z] = lewat(k, kunci(l.kunci, 'x', t, l.x || 0), kunci(l.kunci, 'y', t, l.y || 0), 0); cahaya([X, Y], kunci(l.kunci, 'jari', t, l.jari || 120) * z, l.bayang ? [1, 1, 1] : warna(l.warna || '#ffb03a'), a * kunci(l.kunci, 'kuat', t, l.kuat ?? .5) * (1 + (l.denyut || 0) * Math.sin(t * (l.tempo || .5) * 2 * PI)), 0, 0, l.bayang) } else if (SETEMPAT[l.jenis]) SETEMPAT[l.jenis](l, k, t, a); else butir(l, k, t, p.unit_per_meter) }

  /** gambar adegan pada detik t; daftar = panel dengan mulai dan selesai */
  function gambar(daftar, t) {
    const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(kanvas.clientWidth * dpr), h = Math.round(kanvas.clientHeight * dpr); if (kanvas.width !== w || kanvas.height !== h) { kanvas.width = w; kanvas.height = h }
    g.viewport(0, 0, w, h); view = [w, h]; fit = Math.min(w / 540, h / 316); jam = t; g.disable(g.STENCIL_TEST); g.clearColor(...HITAM, 1); g.clear(g.COLOR_BUFFER_BIT | g.STENCIL_BUFFER_BIT); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
    let i = 0; while (i + 1 < daftar.length && daftar[i + 1].mulai <= t) i++; const p = daftar[i], u = t - p.mulai, tr = p.transisi || {}, L = tr.lama || 0, o = daftar[i - 1]; redup = 1
    const satu = (q, v) => q.halaman ? halaman(kameraHalaman(q, v), [[q, v, 1]]) : panel(q, v, 0, 1)
    const baru = () => satu(p, u), lama = () => { if (o) { jam = o.selesai; satu(o, p.mulai - o.mulai + u); jam = t } }, tirai = (w, a) => { glob = [1, 0, 0, 0]; g.disable(g.STENCIL_TEST); bidang(segi(-2000, -1500, 4000, 3000), w, a) }
    if (u >= L || (!o && tr.jenis !== 'gelap')) baru()
    else if (tr.jenis === 'gelap') { const q = o ? tr.gelap ?? .45 : 0, v = u / L; if (v < q) { lama(); tirai(HITAM, LENGKUNG.halus(v / q)) } else { baru(); tirai(HITAM, 1 - LENGKUNG.halus((v - q) / (1 - q))) } }
    else if (tr.jenis === 'terbang') { const e = LENGKUNG.halus(u / L), v = p.mulai - o.mulai + u, A = kameraHalaman(o, v), B = kameraHalaman(p, u), c = (x, y) => x + (y - x) * e; halaman({ x: c(A.x, B.x), y: c(A.y, B.y), r: c(A.r, B.r), z: Math.exp(c(Math.log(A.z), Math.log(B.z)) - .22 * Math.sin(PI * e)) }, [[o, v, 1 - e], [p, u, e]]) }
    else if (tr.jenis === 'kilat') { baru(); tirai([.93, .9, 1], .85 * (1 - u / L) ** 2) }
    else { lama(); const f = kanvasLain(w, h); g.bindFramebuffer(g.FRAMEBUFFER, f.f); g.disable(g.STENCIL_TEST); g.clear(g.COLOR_BUFFER_BIT | g.STENCIL_BUFFER_BIT); baru(); g.bindFramebuffer(g.FRAMEBUFFER, null); g.disable(g.STENCIL_TEST)
      g.useProgram(X.p); g.bindVertexArray(vX.v); g.bindTexture(g.TEXTURE_2D, f.t); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, (T[tr.air] || fbo).t); g.activeTexture(g.TEXTURE0); g.uniform1i(X.u('air'), 1); g.uniform2f(X.u('view'), w, h); g.uniform1f(X.u('fit'), fit); g.uniform1f(X.u('u'), u / L); g.uniform1f(X.u('t'), t); g.uniform1i(X.u('jenis'), { larut: 0, 'air-naik': 1, 'air-turun': 2, telan: 3 }[tr.jenis]); g.drawArrays(g.TRIANGLES, 0, 6) }
    return i
  }
  return { siap, gambar, nama: () => Object.keys(T) }
}
}
