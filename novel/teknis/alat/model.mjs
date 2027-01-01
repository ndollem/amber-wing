// Mengambil bentuk pesawat langsung dari kode game dan menyimpannya sebagai angka di model/*.json.
// Pakai:  git archive <cabang-game> src | tar x -C <folder>   lalu   node --experimental-transform-types alat/model.mjs <folder>/src
// three tidak perlu dipasang: yang dipakai di sini cuma vektor dan wadah titik, jadi cukup tiruan kecil di bawah.
import { registerHooks } from 'node:module'
import { existsSync, writeFileSync, mkdtempSync } from 'node:fs'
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
 fromBufferAttribute(a,i){return this.set(a.getX(i),a.getY(i),a.getZ(i))} toArray(){return [this.x,this.y,this.z]} }
export class Float32BufferAttribute { constructor(a,n){this.array=Float64Array.from(a);this.itemSize=n} get count(){return this.array.length/this.itemSize} getX(i){return this.array[i*this.itemSize]} getY(i){return this.array[i*this.itemSize+1]} getZ(i){return this.array[i*this.itemSize+2]} }
export class BufferGeometry { constructor(){this.a={};this.index=null} setAttribute(n,v){this.a[n]=v;return this} getAttribute(n){return this.a[n]} setIndex(i){this.index={array:[...i]}}
 computeVertexNormals(){const P=this.a.position,N=new Float64Array(P.array.length),t=this.index?.array??[...Array(P.count).keys()];for(let i=0;i<t.length;i+=3){const [a,b,c]=[0,1,2].map(k=>new Vector3().fromBufferAttribute(P,t[i+k]));const n=b.sub(a).cross(c.sub(a));for(let k=0;k<3;k++){const j=t[i+k]*3;N[j]+=n.x;N[j+1]+=n.y;N[j+2]+=n.z}}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}this.a.normal=new Float32BufferAttribute(N,3)}
 toNonIndexed(){const g=new BufferGeometry();for(const k in this.a){const s=this.a[k],o=[];for(const i of this.index.array)for(let j=0;j<s.itemSize;j++)o.push(s.array[i*s.itemSize+j]);g.a[k]=new Float32BufferAttribute(o,s.itemSize)}return g} }
export class ShaderMaterial{} export class Mesh{} export class Group{}`)
const KOSONG = tulis('kosong.mjs', `const f=()=>''; export const COMMON='',FRAG='',HAZE=0,c=f,hot=f,ikutTema=f,soloOutline=f,kacaBening=f,HOT_AMBER=''`)
registerHooks({ resolve(s, ctx, next) {
  if (s === 'three') return { url: TIGA, shortCircuit: true }
  if (/(^|\/)(glsl|jet|world|cat)$/.test(s)) return { url: KOSONG, shortCircuit: true }
  if (s.startsWith('.') && ctx.parentURL?.startsWith('file:')) { const p = join(dirname(fileURLToPath(ctx.parentURL)), s + '.ts'); if (existsSync(p)) return { url: pathToFileURL(p).href, shortCircuit: true } }
  return next(s, ctx)
} })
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
