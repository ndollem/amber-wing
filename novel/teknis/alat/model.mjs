// Mengambil bentuk pesawat langsung dari kode game dan menyimpannya sebagai angka di model/*.json.
// Pakai:  git archive <cabang-game> src | tar x -C <folder>   lalu   node --experimental-transform-types alat/model.mjs <folder>/src
// three tidak perlu dipasang: yang dipakai di sini cuma vektor dan wadah titik, jadi cukup tiruan kecil di bawah.
import { registerHooks } from 'node:module'
import { existsSync, writeFileSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { join, dirname, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const src = resolve(process.argv[2] ?? ''), sini = dirname(fileURLToPath(import.meta.url)), tmp = mkdtempSync(join(tmpdir(), 'teknis-'))
if (!existsSync(join(src, 'shape.ts'))) { console.error('Folder src game tidak ditemukan:', src); process.exit(1) }
const tulis = (nama, isi) => { const p = join(tmp, nama); writeFileSync(p, isi); return pathToFileURL(p).href }
const TIGA = tulis('tiga.mjs', `
export class Vector3 { constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
 set(x,y,z){this.x=x;this.y=y;this.z=z;return this} clone(){return new Vector3(this.x,this.y,this.z)} copy(a){return this.set(a.x,a.y,a.z)}
 add(a){this.x+=a.x;this.y+=a.y;this.z+=a.z;return this} sub(a){this.x-=a.x;this.y-=a.y;this.z-=a.z;return this}
 subVectors(a,b){return this.set(a.x-b.x,a.y-b.y,a.z-b.z)} addScaledVector(a,k){this.x+=a.x*k;this.y+=a.y*k;this.z+=a.z*k;return this}
 cross(b){return this.crossVectors(this.clone(),b)} crossVectors(a,b){return this.set(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x)}
 dot(a){return this.x*a.x+this.y*a.y+this.z*a.z} lengthSq(){return this.dot(this)} length(){return Math.sqrt(this.lengthSq())}
 multiplyScalar(k){this.x*=k;this.y*=k;this.z*=k;return this} normalize(){const l=this.length()||1;return this.multiplyScalar(1/l)} negate(){return this.multiplyScalar(-1)}
 fromBufferAttribute(a,i){return this.set(a.getX(i),a.getY(i),a.getZ(i))} toArray(){return [this.x,this.y,this.z]} fromArray(a,i=0){return this.set(a[i],a[i+1],a[i+2])}
 applyMatrix4({e}){return this.applyMatrix3({e}).set(this.x+e[3],this.y+e[7],this.z+e[11])} applyMatrix3({e}){const {x,y,z}=this;return this.set(e[0]*x+e[1]*y+e[2]*z,e[4]*x+e[5]*y+e[6]*z,e[8]*x+e[9]*y+e[10]*z)}
 distanceTo(b){return this.clone().sub(b).length()} lerp(b,t){this.x+=(b.x-this.x)*t;this.y+=(b.y-this.y)*t;this.z+=(b.z-this.z)*t;return this} }
export class Float32BufferAttribute { constructor(a,n){this.array=Float64Array.from(a);this.itemSize=n} get count(){return this.array.length/this.itemSize} getX(i){return this.array[i*this.itemSize]} getY(i){return this.array[i*this.itemSize+1]} getZ(i){return this.array[i*this.itemSize+2]} setX(i,v){this.array[i*this.itemSize]=v;return this} setXYZ(i,x,y,z){this.array.set([x,y,z],i*this.itemSize);return this} }
export class BufferGeometry { constructor(){this.a={};this.index=null} setAttribute(n,v){this.a[n]=v;return this} getAttribute(n){return this.a[n]} setIndex(i){this.index={array:[...i]}}
 computeVertexNormals(){const P=this.a.position,N=new Float64Array(P.array.length),t=this.index?.array??[...Array(P.count).keys()];for(let i=0;i<t.length;i+=3){const [a,b,c]=[0,1,2].map(k=>new Vector3().fromBufferAttribute(P,t[i+k]));const n=b.sub(a).cross(c.sub(a));for(let k=0;k<3;k++){const j=t[i+k]*3;N[j]+=n.x;N[j+1]+=n.y;N[j+2]+=n.z}}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}this.a.normal=new Float32BufferAttribute(N,3)}
 toNonIndexed(){const g=new BufferGeometry();for(const k in this.a){const s=this.a[k],o=[];for(const i of this.index.array)for(let j=0;j<s.itemSize;j++)o.push(s.array[i*s.itemSize+j]);g.a[k]=new Float32BufferAttribute(o,s.itemSize)}return g}
 clone(){const g=new BufferGeometry();for(const k in this.a)g.a[k]=new Float32BufferAttribute(this.a[k].array,this.a[k].itemSize);if(this.index)g.setIndex(this.index.array);return g}
 applyMatrix4(m){const P=this.a.position,N=this.a.normal,v=new Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);P.setXYZ(i,v.x,v.y,v.z)}if(N)this.computeVertexNormals();return this}
 translate(x,y,z){return this.applyMatrix4(new Matrix4().makeTranslation(x,y,z))} scale(x,y,z){return this.applyMatrix4(new Matrix4().makeScale(x,y,z))} rotateX(a){return this.applyMatrix4(new Matrix4().makeRotationX(a))} rotateY(a){return this.applyMatrix4(new Matrix4().makeRotationY(a))} rotateZ(a){return this.applyMatrix4(new Matrix4().makeRotationZ(a))} computeBoundingBox(){} }
const geo=(pos,idx,nrm)=>{const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));if(idx)g.setIndex(idx);if(nrm)g.setAttribute('normal',new Float32BufferAttribute(nrm,3));else g.computeVertexNormals();return g}
export class SphereGeometry extends BufferGeometry{constructor(r=1,w=32,h=16,p0=0,pl=Math.PI*2,t0=0,tl=Math.PI){super();const pos=[],nrm=[],idx=[];for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const a=p0+i/w*pl,t=t0+j/h*tl,n=[-Math.cos(a)*Math.sin(t),Math.cos(t),Math.sin(a)*Math.sin(t)];nrm.push(...n);pos.push(...n.map(v=>v*r))}for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i+1,b=a-1,c=b+w+1,d=c+1;if(j||t0>0)idx.push(a,b,d);if(j<h-1||t0+tl<Math.PI)idx.push(b,c,d)}this.setAttribute('position',new Float32BufferAttribute(pos,3)).setAttribute('normal',new Float32BufferAttribute(nrm,3));this.setIndex(idx)}}
export class TorusGeometry extends BufferGeometry{constructor(r=1,t=0.4,n=8,m=24,arc=Math.PI*2){super();const pos=[],nrm=[],idx=[];for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){const u=i/m*arc,v=j/n*Math.PI*2;pos.push((r+t*Math.cos(v))*Math.cos(u),(r+t*Math.cos(v))*Math.sin(u),t*Math.sin(v));nrm.push(Math.cos(v)*Math.cos(u),Math.cos(v)*Math.sin(u),Math.sin(v))}for(let j=1;j<=n;j++)for(let i=1;i<=m;i++){const a=(m+1)*j+i-1,b=(m+1)*(j-1)+i-1,c=b+1,d=a+1;idx.push(a,b,d,b,c,d)}this.setAttribute('position',new Float32BufferAttribute(pos,3)).setAttribute('normal',new Float32BufferAttribute(nrm,3));this.setIndex(idx)}}
// benda bersegi dilicinkan menjadi bola: bedanya tidak terlihat pada ukuran cetak
export class IcosahedronGeometry extends SphereGeometry{constructor(r=1,d=0){super(r,d>1?28:14,d>1?18:9)}}
export class OctahedronGeometry extends IcosahedronGeometry{}
export class Matrix4{constructor(){this.e=[1,0,0,0,0,1,0,0,0,0,1,0]}s(...e){this.e=e;return this}makeTranslation(x,y,z){return this.s(1,0,0,x,0,1,0,y,0,0,1,z)}makeRotationX(a){const c=Math.cos(a),s=Math.sin(a);return this.s(1,0,0,0,0,c,-s,0,0,s,c,0)}makeRotationY(a){const c=Math.cos(a),s=Math.sin(a);return this.s(c,0,s,0,0,1,0,0,-s,0,c,0)}makeRotationZ(a){const c=Math.cos(a),s=Math.sin(a);return this.s(c,-s,0,0,s,c,0,0,0,0,1,0)}makeScale(x,y,z){return this.s(x,0,0,0,0,y,0,0,0,0,z,0)}
 kali(a,b){const o=[];for(let i=0;i<3;i++)for(let j=0;j<4;j++)o.push(a[i*4]*b[j]+a[i*4+1]*b[4+j]+a[i*4+2]*b[8+j]+(j===3?a[i*4+3]:0));return this.s(...o)}multiply(m){return this.kali(this.e,m.e)}premultiply(m){return this.kali(m.e,this.e)}}
export class Matrix3{setFromMatrix4(m){this.e=m.e;return this}}
export class ShaderMaterial{} export class Mesh{} export class Group{add(){}} export class DataTexture{} export class CatmullRomCurve3{constructor(p){this.p=p}}
export class TubeGeometry extends BufferGeometry{constructor(c,n,r,m){super();const P=c.p,K=P.length-1,at=i=>P[Math.max(0,Math.min(K,i))],T=u=>{const q=Math.min(K-1e-6,u*K),i=Math.floor(q),s=q-i,f=k=>{const [a,b,d,e]=[at(i-1)[k],at(i)[k],at(i+1)[k],at(i+2)[k]];return 0.5*(2*b+(d-a)*s+(2*a-5*b+4*d-e)*s*s+(3*b-a-3*d+e)*s**3)};return new Vector3(f('x'),f('y'),f('z'))};const pos=[],nrm=[],idx=[];let N0=null;for(let j=0;j<=n;j++){const u=j/n,o=T(u),d=T(Math.min(1,u+1e-3)).sub(T(Math.max(0,u-1e-3))).normalize();if(!N0)N0=new Vector3(0,0,1);const N=N0.clone().addScaledVector(d,-N0.dot(d)).normalize(),B=new Vector3().crossVectors(d,N);N0=N;for(let i=0;i<=m;i++){const a=i/m*Math.PI*2,v=N.clone().multiplyScalar(-Math.cos(a)).addScaledVector(B,Math.sin(a));nrm.push(v.x,v.y,v.z);pos.push(o.x+v.x*r,o.y+v.y*r,o.z+v.z*r)}}for(let j=1;j<=n;j++)for(let i=1;i<=m;i++){const a=(m+1)*(j-1)+i-1,b=(m+1)*j+i-1,c2=b+1,d=a+1;idx.push(a,b,d,b,c2,d)}this.setAttribute('position',new Float32BufferAttribute(pos,3)).setAttribute('normal',new Float32BufferAttribute(nrm,3));this.setIndex(idx)}} export class Object3D{}`)
// kode game yang bukan bentuk (cahaya, suara, misi) diganti isian kosong dengan nama yang sama
const semua = readdirSync(src, { recursive: true }).filter(f => f.endsWith('.ts')), nama = new Set(); for (const f of semua) for (const m of readFileSync(join(src, f), 'utf8').matchAll(/import\s+(?:\w+\s*,\s*)?\{([^}]*)\}\s*from/g)) for (const n of m[1].split(',')) { const q = n.trim(); if (q && !q.startsWith('type ')) nama.add(q.split(/\s+as\s+/)[0]) }
const KOSONG = tulis('kosong.mjs', `const f = Object.assign(() => '', { toFixed: () => '0', toString: () => '' }); export default ''; ${[...nama].filter(n => n !== 'default').map(n => `export { f as ${n} };`).join(' ')}`)
const BENTUK = /\/(shape|laguna\/loft|pesawat\/(bentuk|kayu|fase\d\/(?!daftar|halaman)\w+))$/
const V21 = (() => { const t = readFileSync(join(src, 'story/m21/view.ts'), 'utf8'), i = t.indexOf('export function seed()'), j = t.indexOf('\n}', i) + 2, f = join(tmp, 'benih-kapal.ts'); writeFileSync(f, `import * as THREE from 'three'\n${t.slice(i, j)}`); return pathToFileURL(f).href })()
const SISIPAN = [
  ['/shape.ts', 'part(faces: V[][], mat: number) {', 'rekam: any[] = []; diam = 0; catat(f: () => void, r: any) { const n = this.mat.length; if (this.diam++ === 0) { f(); this.rekam.push({ ...r, n, m: this.mat.length }) } else f(); this.diam-- }\n  part(faces: V[][], mat: number) { this.catat(() => this.part0(faces, mat), { j: "bidang", mat, faces }) }\n  part0(faces: V[][], mat: number) {'],
  ['/shape.ts', 'loft(rings: V[][], mat: number) {', 'loft(rings: V[][], mat: number) { this.catat(() => this.loft0(rings, mat), { j: "loft", mat, rings }) }\n  loft0(rings: V[][], mat: number) {'],
  ['/shape.ts', 'geometry() {\n    const g = new THREE.BufferGeometry()', 'geometry() {\n    const g: any = new THREE.BufferGeometry(); g.rekam = this.rekam'],
  ['/shape.ts', 'export function plate(b: Builder, r0: V, r1: V, t0: V, t1: V, up: V, th0: number, th1: number, mat: number) {', 'export function plate(b: Builder, r0: V, r1: V, t0: V, t1: V, up: V, th0: number, th1: number, mat: number) { b.catat(() => plate0(b, r0, r1, t0, t1, up, th0, th1, mat), { j: "pelat", mat, r0, r1, t0, t1, up, th0, th1 }) }\nfunction plate0(b: Builder, r0: V, r1: V, t0: V, t1: V, up: V, th0: number, th1: number, mat: number) {'],
  ['/fase3/alat.ts', 'export function licinkan(b: Builder,', 'export function licinkan(b: Builder, ...a: any[]) { const n = b.mat.length * 3; (b as any).catat(() => (licinkan0 as any)(b, ...a), { j: "licin", mat: a[1] }); const r = b.rekam.at(-1); if (r?.j === "licin" && !r.pos) { r.pos = b.pos.slice(n); r.nrm = b.nrm.slice(n) } }\nfunction licinkan0(b: Builder,'],
  ['/fase3/alat.ts', 'export function tempel(b: Builder, src: Builder, m: THREE.Matrix4) {', 'export function tempel(b: Builder, src: Builder, m: any) { const n = b.mat.length; for (const r of src.rekam) b.rekam.push({ ...r, n: n + r.n, m: n + r.m, letak: [...m.e] }); tempel0(b, src, m) }\nfunction tempel0(b: Builder, src: Builder, m: THREE.Matrix4) {'],
]
registerHooks({ resolve(s, ctx, next) {
  if (s === 'three') return { url: TIGA, shortCircuit: true }
  if (s.endsWith('m21/view')) return { url: V21, shortCircuit: true }
  if (s.startsWith('.') && ctx.parentURL?.includes(src) && !BENTUK.test(join(dirname(fileURLToPath(ctx.parentURL)), s))) return { url: KOSONG, shortCircuit: true }
  if (s.startsWith('.') && ctx.parentURL?.startsWith('file:')) { const p = join(dirname(fileURLToPath(ctx.parentURL)), s + '.ts'); if (existsSync(p)) return { url: pathToFileURL(p).href, shortCircuit: true } }
  if (/\.(webp|png|jpg|css)(\?.*)?$/.test(s)) return { url: KOSONG, shortCircuit: true }
  return next(s, ctx)
}, load(url, ctx, next) { const r = next(url, ctx); if (!SISIPAN.some(([f]) => url.endsWith(f))) return r; let t = r.source.toString()
  for (const [f, cari, ganti] of SISIPAN) if (url.endsWith(f)) { if (!t.includes(cari)) throw new Error('tidak ketemu di ' + f + ': ' + cari); t = t.replace(cari, ganti) } return { ...r, source: t } } })
// catat bentuk asal tiap potongan (penampang, pelat, permukaan licin), supaya bisa digambar halus: dua baris sisipan di kode game yang dibaca, berkasnya sendiri tidak diubah
const ambil = p => import(pathToFileURL(join(src, p)).href)
const { Builder } = await ambil('shape.ts')
// catat tiap potongan yang dibuat Builder, termasuk cincin penampang aslinya
let catatan = []; const loft = Builder.prototype.loft, part = Builder.prototype.part
Builder.prototype.loft = function (rings, mat) { catatan.push({ jenis: 'loft', mat, rings }); return loft.call(this, rings, mat) }
Builder.prototype.part = function (faces, mat) { if (catatan.at(-1)?.jenis !== 'loft' || catatan.at(-1).sudah) catatan.push({ jenis: 'bidang', mat, faces }); catatan.at(-1).sudah = true; return part.call(this, faces, mat) }
const bulat = (k, v) => typeof v === 'number' ? +v.toFixed(5) : v
const simpan = (nama, d) => { writeFileSync(join(sini, '../model', nama + '.json'), JSON.stringify(d, bulat)); console.log(nama, 'tersimpan') }

const { pipit, rodaPipit, USULAN } = await ambil('pesawat/bentuk.ts')
catatan = []; pipit(false); const badan = catatan; catatan = []; rodaPipit(); const roda = catatan
simpan('pipit', { asal: 'src/pesawat/bentuk.ts, pipit()', badan: badan.map(({ sudah, ...r }) => r), roda: roda.map(({ sudah, ...r }) => r), mesin: USULAN.pipit.engines })

const { ALAP_DAMAR_A } = await ambil('pesawat/fase4/alap.ts')
catatan = []; const g = ALAP_DAMAR_A.geo(), kelopak = catatan.filter(c => c.jenis === 'loft' && c.mat === 11).map(c => c.rings)
const P = g.getAttribute('position'), M = g.getAttribute('aMat'), S = g.getAttribute('aSendi'), ember = {}
for (let i = 0; i < P.count; i++) { const s = S.getX(i); if (s > 6.5) continue; (ember[`${M.getX(i)}_${s}`] ??= []).push(P.getX(i), P.getY(i), P.getZ(i)) }
simpan('alap-damar', { asal: 'src/pesawat/fase4/alap.ts, versi A (resmi)', inti: { x: 0, y: -0.14, z: 4.9, L: 4.5, r: 1.42, n: 8, celah: 0.44 }, kelopak, segitiga: ember })

// ---------- model lain: daftar potongan dengan nomor sendinya ----------
const potong = (nama, asal, g, lain = {}) => { const S = g.getAttribute('aSendi'); simpan(nama, { asal, ...lain, potongan: g.rekam.map(({ n, m, ...r }) => ({ ...r, sendi: S ? S.getX(n) : 0 })).filter(r => !(r.pos && !r.pos.length)) }) }
{ // Alap yang asli memakai pembangun sendiri di jet.ts; isinya dibaca dengan pembangun yang sama seperti pesawat lain
  const t = readFileSync(join(src, 'jet.ts'), 'utf8'), i = t.indexOf('export function jetGeometry()'), j = t.indexOf('\n}', i) + 2, f = join(tmp, 'alap.ts'); writeFileSync(f, `import { Builder, mix3, plate, ring, type V } from '${pathToFileURL(join(src, 'shape.ts')).href}'\nenum M { Camo, Red, Canopy, Metal, White }\n${t.slice(i, j)}`); potong('alap', 'src/jet.ts, jetGeometry()', (await import(pathToFileURL(f).href)).jetGeometry()) }
const B = await ambil('pesawat/bentuk.ts'), A2 = await ambil('pesawat/fase3/alap2.ts'), W3 = await ambil('pesawat/fase3/walet3.ts'), CM = await ambil('pesawat/fase3/camar.ts'), BS = await ambil('pesawat/fase3/besar.ts'), L3 = await ambil('pesawat/fase3/lain3.ts')
const KC = await ambil('pesawat/fase4/cermin.ts'), RD = await ambil('pesawat/fase4/rajawali.ts'), AT = await ambil('pesawat/fase5/antartika.ts'), AW = await ambil('pesawat/fase5/amberwing.ts'), LT = await ambil('pesawat/fase6/laut.ts'), OB = await ambil('pesawat/fase6/orbit.ts')
potong('angkut', 'src/pesawat/bentuk.ts, angkut()', B.angkut(true)); potong('walet', 'src/pesawat/bentuk.ts, waletGeometry()', B.waletGeometry())
potong('alap2', 'src/pesawat/fase3/alap2.ts, ALAP2', A2.alap2()); potong('camar', 'src/pesawat/fase3/camar.ts, CAMAR', CM.camar()); potong('kaca-camar', 'src/pesawat/fase3/camar.ts, kacaCamar()', CM.kacaCamar())
potong('bangkai', 'src/pesawat/fase3/besar.ts, BANGKAI_GANTUNG', BS.BANGKAI_GANTUNG.geo())
potong('rajawali', 'src/pesawat/fase3/besar.ts, RAJAWALI_BUKA', BS.rajawali(true)); potong('kaca-rajawali', 'src/pesawat/fase3/besar.ts, kacaRajawali()', BS.kacaRajawali()); potong('bom', 'src/pesawat/fase3/besar.ts, BOM', BS.BOM.geo())
potong('lumbung', 'src/pesawat/fase3/lain3.ts, LUMBUNG', L3.LUMBUNG.geo(), { penopang: L3.PENOPANG })
potong('cermin', 'src/pesawat/fase4/cermin.ts, CERMIN', KC.cermin()); potong('rajawali-damar', 'src/pesawat/fase4/rajawali.ts, RAJAWALI_DAMAR_MUAT', RD.RAJAWALI_DAMAR_MUAT.geo())
potong('camar-kutub', 'src/pesawat/fase5/antartika.ts, CAMAR_KUTUB', AT.CAMAR_KUTUB.geo()); potong('inti-tua', 'src/pesawat/fase5/antartika.ts, INTI_TUA', AT.INTI_TUA.geo())
potong('amber-wing', 'src/pesawat/fase5/amberwing.ts, AMBER_WING', AW.AMBER_WING.geo()); potong('teratai', 'src/pesawat/fase6/laut.ts, TERATAI', LT.TERATAI.geo()); potong('benih', 'src/pesawat/fase6/laut.ts, BENIH', LT.BENIH.geo()); potong('selam', 'src/pesawat/fase6/laut.ts, SELAM', LT.SELAM.geo()); potong('cole-orbit', 'src/pesawat/fase6/orbit.ts, COLE_ORBIT', OB.COLE_ORBIT.geo()); potong('payung', 'src/pesawat/fase6/orbit.ts, PAYUNG', OB.PAYUNG.geo()); const SK = await ambil('pesawat/fase3/skuadron.ts'); potong('cole', 'src/pesawat/fase3/skuadron.ts, SKUADRON.cole', SK.SKUADRON.cole.geo()); potong('kaca-cole', 'src/pesawat/fase3/skuadron.ts, kaca Cole', typeof SK.SKUADRON.cole.kaca === 'function' ? SK.SKUADRON.cole.kaca() : SK.SKUADRON.cole.kaca)
{ const SK = (await ambil('pesawat/fase3/skuadron.ts')).SKUADRON; for (const n of ['zainab', 'hana', 'mateo']) potong(n, `src/pesawat/fase3/skuadron.ts, SKUADRON.${n}`, SK[n].geo()) }
