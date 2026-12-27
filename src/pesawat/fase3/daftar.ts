// Semua rancangan Fase 3, urut misi. Dipakai halaman penilaian dan lembar acuan; game mengambil bentuknya dari berkas masing-masing.
import type * as THREE from 'three'
import { bentukDari, gabung, rakit, type Rancangan, type U } from './alat'
import { MERIDIAN, PETI, PETI_TURUN, TRUK } from './benda31'
import { SKUADRON } from './skuadron'
import { RAK, WALET_TINGGI } from './walet3'

export interface Isi { id: string; nama: string; siapa: string; misi: string; r: Rancangan; /** bagian lain yang ikut dipasang: rancangan dan letaknya */ tambah?: { r: Rancangan; di: [number, number, number][] }[]; /** tampilan kedua */ lain?: { nama: string; r: Rancangan }; cerita: string; ciri: string[]; yaw?: number; pitch?: number }
export const FASE3: Isi[] = [
  { id: 'walet-tinggi', nama: 'Walet ketinggian', siapa: 'Bayu', misi: '3.1', r: WALET_TINGGI, tambah: [{ r: PETI, di: RAK as [number, number, number][] }], cerita: 'Walet yang sudah kamu setujui, disiapkan untuk udara tipis.', ciri: ['Badan, kanopi, sirip, dan cat burung waletnya tidak berubah.', 'Sayap luar disambung panjang dan ramping supaya tetap terangkat di ketinggian.', 'Pelampung dilepas. Gantinya rak berisi enam peti obat, dan setiap peti punya payung sendiri.'] },
  { id: 'zainab', nama: 'Jet Zainab', siapa: 'Kapten Zainab Bello', misi: '3.1', r: SKUADRON.zainab, cerita: 'Pencegat tua bersayap segitiga, dirawat sampai mengilap.', ciri: ['Mulut udara di hidung dengan kerucut di tengahnya.', 'Warna pasir dan punggung nila, dengan garis emas.', 'Sirip tinggi bermotif simpul berlian.'] },
  { id: 'cole', nama: 'Jet Cole', siapa: 'Letnan Cole Whitaker', misi: '3.1', r: SKUADRON.cole, cerita: 'Pesawat serang yang gempal dan tahan pukul.', ciri: ['Senapan mesin enam laras di hidung, yang dipakai menjemur baju di 3.5.', 'Sayap lurus, dua mesin di punggung.', 'Tanduk krem melengkung di hidung, sesuai julukannya Longhorn.'] },
  { id: 'hana', nama: 'Jet Hana', siapa: 'Letnan Hana Kurose', misi: '3.1', r: SKUADRON.hana, cerita: 'Jet percobaan yang paling rapi di geladak.', ciri: ['Sayapnya menyapu ke depan, dengan sayap kecil di dekat kokpit.', 'Hidung setipis jarum, untuk penembak paling teliti.', 'Putih gading dengan ombak nila di tepi sayap.'] },
  { id: 'mateo', nama: 'Jet Mateo', siapa: 'Letnan Mateo Quispe', misi: '3.1', r: SKUADRON.mateo, cerita: 'Bulat, hangat, dan penuh tambalan dari pesawat lain.', ciri: ['Ujung sayapnya seperti jari bulu burung kondor.', 'Kerah putih di belakang kokpit, juga seperti kondor.', 'Pita tenun bergerigi melingkari badannya.'] },
  { id: 'meridian', nama: 'Meridian', siapa: 'Kapal induk, rumah skuadron', misi: '3.1', r: MERIDIAN, cerita: 'Disambung dari kapal-kapal banyak negara, jadi warna pelatnya tidak ada yang sama.', ciri: ['Panjang 312 meter, dengan landasan miring supaya jet bisa mendarat dan lepas landas bergantian.', 'Lampu suar amber besar di puncak tiang.', 'Puluhan bendera berkibar di satu tali yang sama. Tidak ada yang meniru bendera negara.'], yaw: 0.85, pitch: 0.3 },
  { id: 'truk', nama: 'Truk konvoi obat', siapa: 'Dua belas truk di jalan gunung', misi: '3.1', r: TRUK, cerita: 'Truk gunung beroda enam yang dihias tangan oleh sopirnya.', ciri: ['Papan mahkota bergambar bunga di atas kabin.', 'Terpal krem dengan tanda tambah hijau.', 'Lampu depan dan lampu atap amber, supaya terlihat dari udara.'], yaw: 0.7, pitch: 0.22 },
  { id: 'peti', nama: 'Peti obat', siapa: 'Muatan misi 3.1', misi: '3.1', r: PETI, lain: { nama: 'Turun dengan payung', r: PETI_TURUN }, cerita: 'Kotak berpendingin, seukuran yang bisa diangkat dua orang.', ciri: ['Sudutnya berpelindung, jadi tahan jatuh.', 'Payung terlipat di punggungnya.'], yaw: 0.7, pitch: 0.3 },
]
const semuaGeo = (i: Isi) => [i.r, ...(i.tambah ?? []).flatMap(t => t.di.map(() => t.r))]
/** satu geometri untuk blueprint, dengan muatannya */
export function geoUtuh(i: Isi): THREE.BufferGeometry {
  const l: THREE.BufferGeometry[] = [], ambil = (r: Rancangan) => { const { g, k } = bentukDari(r); return k ? [g, k] : [g] }; l.push(...ambil(i.r))
  for (const t of i.tambah ?? []) for (const p of t.di) l.push(...ambil(t.r).map(g => g.clone().translate(...p))); return gabung(...l)
}
export function pasang(u: U, i: Isi) { const root = rakit(u, i.r); for (const t of i.tambah ?? []) for (const p of t.di) { const m = rakit(u, t.r); m.position.set(...p); root.add(m) } return root }
export const segitiga = (i: Isi) => semuaGeo(i).reduce((n, r) => { const { g, k } = bentukDari(r); return n + (g.getAttribute('position').count * 2 + (k?.getAttribute('position').count ?? 0)) / 3 }, 0)
