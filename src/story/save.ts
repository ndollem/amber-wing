// Progres cerita di perangkat: misi yang tamat, bintang, waktu terbaik, dan adegan yang sudah ditonton.
import { level, type Level } from '../difficulty'
import type { MissionId } from './missions'

import { HALAMAN } from '../halaman'

const KEY = HALAMAN === 'fase5' ? 'amber-wing.cerita.fase5' : 'amber-wing.cerita' // halaman uji Fase 5 punya progres sendiri
interface Entry { stars: number; best: Partial<Record<Level, number>> }
/** 3.4: nomor sektor yang dibiarkan utuh. Dibaca di 6.2 dan epilog; tidak pernah ditampilkan sebelum itu */
/** 5.2: front yang dibela. Yang bertugas di sana selamat (tembok = Togar, airterjun = Kapten Laras), ikut terbang di 5.3, dan membantu di Fase 6; yang satunya terbungkus. Menurut permainan terakhir yang tamat */
/** 5.4: Jantung sudah hancur dan langit sudah biru. Dipakai tema warna seluruh game sesudahnya */
export interface Pilihan { '3.4'?: { dibiarkan: number[] }; '5.2'?: { front: Front; /** tidak ada kawan yang hilang di front itu */ utuh: boolean }; '5.4'?: { biru: true; /** tidak menembak satu pun penjaga di lorong */ lembut: boolean } }
export type Front = 'tembok' | 'airterjun'
interface Data { v: 1; m: Partial<Record<MissionId, Entry>>; seen: string[]; /** babak terjauh yang pernah dicapai, untuk misi yang bisa dimulai dari babaknya */ part?: Partial<Record<MissionId, number>>; /** berapa kali tiap misi diterbangkan */ flown?: Partial<Record<MissionId, number>>; /** keputusan pemain yang diingat cerita */ pilihan?: Pilihan; /** musuh yang dijatuhkan selama cerita: "Musuh jatuh" di 6.0 */ jatuh?: number; /** orang yang diselamatkan tiap misi Fase 6, hasil terbaik */ selamat?: Partial<Record<MissionId, number>>; /** akhir cerita yang sudah ditemukan */ akhir?: Akhir[] }
export type Akhir = 'siap' | 'penjaga'
export type Selamat52 = 'togar' | 'laras'
const data: Data = { v: 1, m: {}, seen: [] }
try { const d = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Data | null; if (d?.v === 1) Object.assign(data, d) } catch { /* mulai baru */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* tidak apa-apa */ } }

export const progress = (id: MissionId) => data.m[id]
export const seen = (scene: string) => data.seen.includes(scene)
export function markSeen(scene: string) { if (!seen(scene)) { data.seen.push(scene); store() } }
/** anggap adegan-adegan ini belum ditonton. Bintang dan rekor tetap */
export function forget(which: RegExp) { data.seen = data.seen.filter(s => !which.test(s)); store() }
/** bintang dikumpulkan dari semua percobaan; bit 0..2. Hasilnya true kalau waktunya rekor baru di tingkat ini */
export function saveResult(id: MissionId, stars: boolean[], time?: number) {
  const e = (data.m[id] ??= { stars: 0, best: {} }), old = e.best[level()], record = time !== undefined && (old === undefined || time < old)
  stars.forEach((s, i) => { if (s) e.stars |= 1 << i })
  if (record) e.best[level()] = time!
  store()
  return record && old !== undefined
}
/** misi yang sudah tamat sebelum catatan ini ada dihitung sekali */
export const flown = (id: MissionId) => data.flown?.[id] ?? (data.m[id] ? 1 : 0)
export function markFlown(id: MissionId) { (data.flown ??= {})[id] = flown(id) + 1; store() }
export const reached = (id: MissionId) => data.part?.[id] ?? 0
export function markPart(id: MissionId, n: number) { if (n > reached(id)) { (data.part ??= {})[id] = n; store() } }
export const pilihan = () => data.pilihan ?? {}
export function pilih<K extends keyof Pilihan>(id: K, isi: NonNullable<Pilihan[K]>) { (data.pilihan ??= {})[id] = isi; store() }
// --- dibawa ke halaman lain (pindah.ts)
export const isiProgres = () => data as Readonly<Pick<Data, 'm' | 'pilihan' | 'jatuh' | 'akhir'>>
/** gabungkan yang dibawa dari halaman lain. Tidak pernah mengurangi: bintang ditambahkan, waktu terbaik yang menang, pilihan yang sudah ada di sini tetap */
export function gabung(id: MissionId | null, stars: number, best: Partial<Record<Level, number>>, dibiarkan?: number[]) {
  if (id) { const e = (data.m[id] ??= { stars: 0, best: {} }); e.stars |= stars; for (const [l, s] of Object.entries(best) as [Level, number][]) e.best[l] = Math.min(s, e.best[l] ?? Infinity) }
  if (dibiarkan && !data.pilihan?.['3.4']) (data.pilihan ??= {})['3.4'] = { dibiarkan }
  store()
}
/** sisanya, dengan aturan yang sama: yang sudah ada di sini tetap */
export function gabungLain(x: { front?: Pilihan['5.2']; biru?: Pilihan['5.4']; jatuh?: number; akhir?: Akhir }) {
  if (x.front && !data.pilihan?.['5.2']) (data.pilihan ??= {})['5.2'] = x.front; if (x.biru && !data.pilihan?.['5.4']) (data.pilihan ??= {})['5.4'] = x.biru
  if (x.jatuh) data.jatuh = Math.max(data.jatuh ?? 0, x.jatuh); if (x.akhir && !data.akhir?.includes(x.akhir)) (data.akhir ??= []).push(x.akhir); store()
}
/** satu kapal musuh dijatuhkan */
export function tambahJatuh(n = 1) { data.jatuh = (data.jatuh ?? 0) + n; store() }
/** pemain ini sudah pernah menonton atau memainkan sesuatu di cerita */
export const progressed = () => data.seen.length > 0 || Object.keys(data.m).length > 0
/** 5.2 belum dimainkan, atau catatannya rusak: anggap Tembok Besar yang dibela, jadi Togar yang selamat */
export const selamat52 = (): Selamat52 => (data.pilihan?.['5.2']?.front === 'airterjun' ? 'laras' : 'togar')
/** sektor 3.4 yang dibiarkan utuh. Belum dimainkan = kosong, sama dengan membakar semuanya */
export const dibiarkan34 = (): number[] => { const d = data.pilihan?.['3.4']?.dibiarkan; return Array.isArray(d) ? d : [] }

/** kira-kira jumlah kapal di tiap misi, untuk pemain yang menamatkannya sebelum dihitung */
const KIRA: Partial<Record<MissionId, number>> = { '2.2': 23, '2.4': 17, '3.2': 3, '3.3': 21, '3.4': 5, '3.5': 38 }
/** angka "Musuh jatuh" milik pemain. Halaman yang mulai dari Fase 6 memakai jumlah seluruh cerita */
export function musuhJatuh() { let n = 0; for (const [id, k] of Object.entries(KIRA)) if (data.m[id as MissionId]) n += k; return Math.max(data.jatuh ?? 0, n) || Object.values(KIRA).reduce((a, b) => a + b, 0) }

export function catatSelamat(id: MissionId, n: number) { const s = (data.selamat ??= {}); if (n > (s[id] ?? 0)) { s[id] = n; store() } }
/** jumlah yang diselamatkan di misi-misi sebelum ini */
export const selamatSebelum = (id: MissionId) => Object.entries(data.selamat ?? {}).reduce((n, [k, v]) => (k < id ? n + (v ?? 0) : n), 0)
export const akhir = (a: Akhir) => !!data.akhir?.includes(a)
export function catatAkhir(a: Akhir) { if (!akhir(a)) { (data.akhir ??= []).push(a); store() } }
/** New Game+: sesudah salah satu akhir ditemukan, mode bebas dan tantangan boleh memakai kapal Penjaga, dan cincinnya bertuliskan artinya */
export const tamatCerita = () => !!data.akhir?.length
