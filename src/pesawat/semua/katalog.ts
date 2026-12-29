// Semua desain Fase 1 sampai 6 dalam satu daftar. Tiap benda baru dibuat saat dibuka.
import * as THREE from 'three'
import type { Uniforms } from '../../glsl'
import { soloOutline } from '../../jet'
import { PROPS, propGeometry, propMaterial } from '../../bangunan/gambar'
import { desa } from '../../laguna/desa'
import { sosok } from '../../laguna/sosok'
import { TAHAP, waletAir } from '../../laguna/walet'
import { hullMat } from '../../story/m21/view'
import { ferry } from '../../story/m24/view'
import { panggung, type Model } from '../panggung'
import { lupakan, rakit, type Rancangan } from '../fase3/alat'
import { gerakAlap2 } from '../fase3/alap2'
import { gerakCamar } from '../fase3/camar'
import { FASE3, pasang, type Isi } from '../fase3/daftar'
import { gerakDamar } from '../fase4/damar'
import { FASE4, JUDUL4, type Adegan, type Isi4, type Tampilan } from '../fase4/daftar'
import { FASE5, JUDUL5 } from '../fase5/daftar'
import { FASE6, JUDUL6 } from '../fase6/daftar'

export type Angka = Record<string, { value: number }>
export type Latar = Adegan['latar']
/** satu benda yang sedang terbuka. laju dipanggil tiap gambar; geser 0..1 mengikuti urutan Benda.geser */
export interface Hidup { root: THREE.Object3D; laju?: (dt: number, geser: number[], contoh: boolean) => void; tutup: () => void }
export interface Tampak { nama: string; buka: () => Hidup; latar?: Latar; /** pusat dan jari-jari yang memenuhi layar, dalam meter; kosong = pas seluruh bendanya */ pusat?: [number, number, number]; R?: number; yaw?: number; pitch?: number }
export interface Benda { id: string; fase: number; misi: string; nama: string; tempat: string; cerita: string; ciri: string[]; /** disetujui, dipakai ulang, atau menunggu penilaian */ status: 'setuju' | 'nilai' | 'ulang'; betul?: string; tampak: Tampak[]; geser: string[]; /** letak penggeser untuk gambar kecil */ pose?: number[]; yaw: number; pitch: number }

const U = () => panggung().U
const buangSemua = (o: THREE.Object3D) => o.traverse(m => { const q = m as THREE.Mesh; q.geometry?.dispose(); for (const x of [q.material].flat()) (x as THREE.Material | undefined)?.dispose() })
const biasa = (root: THREE.Object3D, laju?: Hidup['laju']): Hidup => ({ root, laju, tutup: () => buangSemua(root) })

// --- Fase 4, 5, 6: rancangan dengan tampilan, penggeser, dan suasana
function dari4(i: Isi4, fase: number): Benda {
  const kunci = [...new Set(i.tampilan.flatMap(q => Object.keys(q.a ?? {})))]
  const buka = (t: Tampilan) => (): Hidup => {
    const root = new THREE.Group(), semua = new Set<Rancangan>([t.r]); let n: Angka | undefined, jet: THREE.Object3D
    if (t.adegan) { let utama: THREE.Object3D | undefined; for (const q of t.adegan.isi) { const m = rakit(U(), q.r); semua.add(q.r); m.position.set(...q.di); m.rotation.set(...(q.putar ?? [0, 0, 0]), 'YXZ'); m.scale.setScalar(q.s ?? 1); const g = m.userData.gerak as Angka | undefined; if (g) for (const [k, v] of Object.entries(q.a ?? {})) g[k].value = v; if (q.r === t.r) utama = m; root.add(m) } jet = utama! } else { jet = rakit(U(), t.r); root.add(jet) }
    n = jet.userData.gerak as Angka | undefined; const awal = Object.fromEntries(Object.entries(n ?? {}).map(([k, v]) => [k, v.value])), damar = n?.uDamar ? gerakDamar(n as never) : null; let w = 0; for (const k of kunci) if (n?.[k] && t.a?.[k] !== undefined) n[k].value = t.a[k]
    return { root, tutup() { buangSemua(root); for (const r of semua) lupakan(r) }, laju(dt, geser, contoh) {
      if (!n) return; w += dt; const kejar = (k: string, ke: number, c: number) => { if (n![k]) n![k].value += (ke - n![k].value) * Math.min(1, dt * c) }, G = i.geser ?? []
      if (damar) { const diam = !!t.a?.uLipat || !!t.a?.uPintu, f = w % 16, tegak = !!t.a?.uTegak, nyala = !diam && contoh && (tegak || (f > 2.5 && f < 12.5)); damar.ikuti(nyala, dt); if (i.tampilan.some(q => q.a?.uTegak)) { n.uTarik.value = 0; if (tegak) n.uLiar.value = Math.min(n.uLiar.value, 0.12) } if (!t.lihat) { jet.rotation.z = -damar.tarik * 0.13; jet.rotation.y = -damar.tarik * 0.05 } if (i.ikut) kejar(i.ikut, nyala ? 1 : 0, 2.5) }
      for (const k of kunci) if (!G.some(([, g]) => g === k)) kejar(k, t.a?.[k] ?? (k in (t.a ?? {}) ? 0 : fase > 4 ? awal[k] ?? 0 : 0), 1.6); G.forEach(([, k], j) => kejar(k, !contoh && !geser[j] && t.a?.[k] !== undefined ? t.a[k] : k === 'uLentur' ? geser[j] * 2 - 1 : geser[j], 6)) } }
  }
  return { id: i.id, fase, misi: i.misi, nama: i.nama, tempat: i.tempat, cerita: fase > 4 ? i.cerita : i.cerita.replace(/Versi A, pilihanmu: (.)/, (_, h: string) => h.toUpperCase()), ciri: i.ciri, status: i.tanda === 'Pakai ulang' ? 'ulang' : fase > 4 ? 'nilai' : 'setuju', betul: i.betul, geser: (i.geser ?? []).map(g => g[0]), pose: { orang: [0], benih: [0], payung: [1, 0.45], perisai: [0.6], hewan: [0], 'menara-siaran': [1, 0], laras: [0] }[i.id], yaw: i.sudut?.[0] ?? 0.75, pitch: i.sudut?.[1] ?? 0.26,
    tampak: i.tampilan.map(t => ({ nama: t.nama, buka: buka(t), latar: t.adegan?.latar, ...(t.lihat ? { pusat: t.lihat[0], yaw: t.lihat[1], pitch: t.lihat[2], R: t.R ?? -t.lihat[3] } : {}) })) }
}

// --- Fase 3
function dari3(i: Isi): Benda {
  const rupa = [{ nama: 'Utuh', r: i.r, tambah: i.tambah }, ...(i.lain ?? [])], geser = i.id === 'alap2' ? ['Sayap merapat', 'Pelat menyala'] : i.id === 'camar' ? ['Mesin menengadah', 'Baling-baling'] : i.id === 'walet-tinggi' ? ['Sayap merapat'] : []
  return { id: i.id, fase: 3, misi: i.misi, nama: i.nama, tempat: i.siapa, cerita: i.cerita, ciri: i.ciri, status: 'setuju', geser, yaw: i.yaw ?? 0.75, pitch: i.pitch ?? 0.24, tampak: rupa.map((q, k) => ({ nama: q.nama, buka: () => {
    const root = pasang(U(), q), n = root.userData.gerak as Angka | undefined, alap = i.id === 'alap2' && k === 0 ? gerakAlap2(root) : null, camar = i.id === 'camar' && n?.uTegak ? gerakCamar(root) : null
    return { root, tutup() { buangSemua(root); for (const x of [q.r, ...(q.tambah ?? []).map(t => t.r)]) lupakan(x) }, laju(dt, g) { if (alap) alap.ikuti(g[0], g[1], dt); else if (camar) camar.ikuti(k ? 1 : g[0], Math.max(0.35, g[1]), dt); else if (i.id === 'walet-tinggi' && k === 0 && n) n.uSayapLuar.value += (g[0] - n.uSayapLuar.value) * Math.min(1, dt * 5) } }
  } })) }
}

// --- Fase 1 dan 2
const jet = (id: string, looks?: number[]): Tampak[] => { const p = () => panggung().list.find(q => q.id === id)!; return (looks ?? p().looks.map((_, k) => k)).map(k => ({ nama: p().looks[k][0] || 'Utuh', buka: () => { const m: Model = p().looks[k][1](); let t = 0; return { root: m.root, laju(dt) { t += dt; m.tick?.(t) }, tutup: () => {} } } })) }
const bangunan = (id: string): Tampak => { const p = PROPS.find(q => q.id === id)!; return { nama: p.name, buka: () => { const g = propGeometry(p), root = new THREE.Group(); root.add(new THREE.Mesh(g, propMaterial(U(), false)), new THREE.Mesh(g, soloOutline(U()))); return biasa(root) } } }
const kapalRaksasa = (): Hidup => { const root = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 24, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), hullMat(U(), true)); m.scale.set(37, 3.3, 25); root.add(m); return biasa(root) }
const benda = (o: Partial<Benda> & Pick<Benda, 'id' | 'fase' | 'misi' | 'nama' | 'tempat' | 'cerita' | 'tampak'>): Benda => ({ ciri: [], status: 'setuju', geser: [], yaw: 0.75, pitch: 0.24, ...o })
const awal = (): Benda[] => [
  benda({ id: 'pipit', fase: 1, misi: '1.1', nama: 'Pipit', tempat: 'Jet latih tua Bayu', cerita: 'Kecil, gempal, dan penuh tambalan.', ciri: ['Kanopi dua gelembung bening, kedua kursinya terlihat.', 'Hidung dan pita sayap ungu, badan krem berkarat.'], tampak: jet('pipit') }),
  benda({ id: 'alap', fase: 1, misi: '1.3', nama: 'Alap', tempat: 'Jet tempur ringan', cerita: 'Bayu dan ketiga seniornya memakai loreng yang sama. Pembedanya warna ujung ekor.', ciri: ['Bayu amber, Raka merah, Gilang kuning, Togar biru.'], tampak: jet('alap') }),
  benda({ id: 'akademi', fase: 1, misi: '1.1', nama: 'Akademi terbang', tempat: 'Lapangan terbang pulau', cerita: 'Tempat semuanya dimulai, dan tempat ceritanya kembali di akhir.', yaw: 0.6, tampak: ['hanggar', 'menara'].map(bangunan) }),
  benda({ id: 'pulau', fase: 1, misi: '1.1', nama: 'Bangunan pulau', tempat: 'Kampung dan pesisir', cerita: 'Tersebar di seluruh kepulauan akademi.', yaw: 0.6, tampak: ['rumah', 'gedung', 'gudang', 'tangki', 'mercusuar', 'radar', 'kincir', 'kapal'].map(bangunan) }),
  benda({ id: 'penjaga-kecil', fase: 2, misi: '2.1', nama: 'Kapal mereka', tempat: 'Musuh pertama', cerita: 'Seperti biji yang melengkung, tanpa jendela dan tanpa sudut.', ciri: ['Kulit toska dengan inti amber di perutnya.', 'Kapal raksasanya menutupi langit ibu kota.'], pitch: 0.2, tampak: [...jet('penjaga').map(t => ({ ...t, nama: 'Kapal kecil' })), { nama: 'Kapal raksasa', buka: kapalRaksasa, pitch: -0.4 }] }),
  benda({ id: 'angkut', fase: 2, misi: '2.2', nama: 'Pesawat angkut', tempat: 'Kapten Laras dan dua lainnya', cerita: 'Induk ayam: gemuk, empat baling-baling, ekornya naik untuk pintu muat.', ciri: ['Pita badan pertama merah untuk Kapten Laras, lalu kuning dan biru.'], tampak: jet('angkut') }),
  benda({ id: 'walet', fase: 2, misi: '2.3', nama: 'Walet', tempat: 'Pengintai yang bisa mendarat di air', cerita: 'Ramping, cepat, dan tidak bersenjata.', ciri: ['Punggung gelap bergerigi, dagu berwarna, dan bulu di tepi belakang sayap.', 'Bantalan udaranya mengembang saat mendarat di laguna.'], tampak: [...jet('walet'), { nama: 'Mendarat', buka: () => { const w = waletAir(U()); w.atur(TAHAP[4].s); return biasa(w.root) } }] }),
  benda({ id: 'sosok', fase: 2, misi: '2.3', nama: 'Sosok kaca', tempat: 'Laguna', cerita: 'Tinggi 9,6 meter, bening, dan berjalan pelan di antara rumah.', yaw: 0.4, pitch: 0.06, tampak: [{ nama: 'Utuh', buka: () => { const root = new THREE.Group(); const q = sosok(root, U() as Uniforms); q.kirim(); return biasa(root, () => q.kirim()) }, pusat: [0, 4.9, 0], R: 5.6 }] }),
  benda({ id: 'desa', fase: 2, misi: '2.3', nama: 'Desa nelayan', tempat: 'Laguna, di dalam damar', cerita: 'Rumah panggung yang terbungkus damar, dilihat dari kejauhan.', yaw: 0.5, pitch: 0.4, tampak: [{ nama: 'Utuh', buka: () => { const root = new THREE.Group(); desa(root, U() as Uniforms); return biasa(root) } }] }),
  benda({ id: 'feri-akademi', fase: 2, misi: '2.4', nama: 'Feri akademi', tempat: 'Dermaga', cerita: 'Tiga feri yang membawa anak-anak pergi. Geladaknya penuh.', yaw: 0.8, tampak: [{ nama: 'Utuh', buka: () => { const s = new THREE.Scene(), root = new THREE.Group(), m = ferry(s, U() as Uniforms, '#cf4a3a', 0) as THREE.Object3D; root.add(...[...s.children]); void m; return biasa(root) } }] }),
]
export const katalog = (): Benda[] => [...awal(), ...FASE3.map(dari3), ...FASE4.map(i => dari4(i, 4)), ...FASE5.map(i => dari4(i, 5)), ...FASE6.map(i => dari4(i, 6))]
export const JUDUL: Record<string, string> = { '1.1': 'Sayap Pinjaman', '1.3': 'Tiga Lawan Satu', '2.1': 'Upacara', '2.2': 'Jembatan Udara', '2.3': 'Labirin Batu', '2.4': 'Elang', '3.1': 'Siap', '3.2': 'Bangkai', '3.3': 'Topan', '3.4': 'Ladang Damar', '3.5': 'Hujan di Sungai Nil', '3.6': 'Lumbung', '4.3': 'Cermin', ...JUDUL4, ...JUDUL5, ...JUDUL6 }
