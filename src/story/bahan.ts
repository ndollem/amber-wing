// Pengambil bahan cutscene: dari mana, bergiliran, disimpan di HP, dan diteruskan kalau jaringannya putus.
// SATU pengaturan alamat: VITE_BAHAN saat build. Kosong = folder manga/ di samping halaman game. Contoh: VITE_BAHAN=https://bahan.contoh.id npm run build
// Hanya gambar, suara, dan data yang boleh datang dari luar. Mesin gambarnya (.js) selalu diambil dari samping halaman, karena ia dijalankan sebagai kode.
import { DI_KHUSUS, HALAMAN } from '../halaman'
const BASE = (import.meta.env.VITE_BAHAN ?? '').replace(/\/+$/, '')
/** mesin gambar yang dibawa aplikasinya sendiri, sementara bahannya dari tempat lain. Sidik jarinya tidak dicocokkan dengan daftar di server: kalau mesin di server diperbarui, aplikasi yang sudah terpasang tetap memutar adegan dengan mesin bawaannya */
const bawaan = (path: string) => !!BASE && path.endsWith('.js')
export const at = (path: string) => (BASE && !bawaan(path) ? `${BASE}/${path}` : path)

/** versi tiap berkas: [sidik jari SHA-256, ukuran]. Ditulis tools/ambil-manga.py ke daftar-cutscene.json */
export type Versi = Record<string, [sha: string, size: number]>
let versi: Versi = {}

/** batalkan sesudah sekian detik sunyi. Dihitung per detak, jadi saat HP macet (misalnya menyusun dunia misi) waktunya tidak ikut berjalan */
function patience(ms: number, stop: AbortController) { let left = ms / 500; const id = setInterval(() => { if (--left <= 0) { clearInterval(id); stop.abort() } }, 500); return { alive: () => { left = ms / 500 }, end: () => clearInterval(id) } }

// --- simpanan di HP. Semua kegagalannya diam: tanpa simpanan, game mengunduh seperti biasa
const DB = DI_KHUSUS ? `amber-wing.bahan.${HALAMAN}` : 'amber-wing.bahan' // tiap halaman membuang yang tidak ada di daftarnya, jadi simpanannya dipisah
let db: Promise<IDBDatabase | null> | null = null
const open = () => (db ??= new Promise(ok => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('berkas'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null) } catch { ok(null) } }))
async function ask<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  const d = await open(); if (!d) return undefined
  return new Promise(ok => { try { const x = d.transaction('berkas', mode), r = f(x.objectStore('berkas')); if (mode === 'readonly') r.onsuccess = () => ok(r.result); else x.oncomplete = () => ok(r.result); x.onerror = x.onabort = r.onerror = () => ok(undefined) } catch { ok(undefined) } })
}
interface Kept { sha: string; blob: Blob }
const kept = async (path: string) => { const k = await ask<Kept>('readonly', s => s.get(path)), v = versi[path]; return k && v && k.sha === v[0] && k.blob.size === v[1] ? k.blob : null }
const keep = async (path: string, blob: Blob) => { const v = versi[path]; return !!v && (await ask('readwrite', s => s.put({ sha: v[0], blob } satisfies Kept, path))) !== undefined }

/** daftar cutscene: selalu dicek ke server dulu. Kalau servernya tidak terjangkau, pakai yang terakhir disimpan, jadi adegan yang sudah diunduh tetap bisa diputar */
export async function readList<T extends { bahan?: Versi }>(path: string): Promise<T | null> {
  const stop = new AbortController(), wait = patience(6000, stop); let d: T | null = null
  try { const r = await fetch(at(path), { cache: 'no-cache', signal: stop.signal }); if (r.ok) { d = await r.json() as T; void ask('readwrite', s => s.put(d, 'daftar')) } } catch { /* di bawah */ } finally { wait.end() }
  d ??= (await ask<T>('readonly', s => s.get('daftar'))) ?? null; if (!d) return null
  versi = d.bahan ?? {}
  // buang dari HP yang versinya sudah lama atau tidak dipakai lagi
  if (d.bahan) void ask<IDBValidKey[]>('readonly', s => s.getAllKeys()).then(async keys => { for (const k of keys ?? []) if (k !== 'daftar' && !versi[String(k)]) await ask('readwrite', s => s.delete(k)) })
  return d
}

// --- unduhan. Yang ditunggu pemain didahulukan, tiga sekaligus. Yang untuk nanti satu per satu, supaya terbangnya tidak terganggu
interface Job { path: string; urgent: boolean; state: 'antre' | 'jalan' | 'gagal' | 'ada'; got: number; parts: Uint8Array<ArrayBuffer>[]; tries: number; done: Promise<Blob>; ok: (b: Blob) => void; saved: boolean; timer: number }
const jobs = new Map<string, Job>()
const STALL = 12000, AGAIN = [3000, 10000, 30000]
const TYPE: Record<string, string> = { mp3: 'audio/mpeg', webp: 'image/webp', json: 'application/json' }
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')

/** satu berkas. Janjinya tidak pernah ditolak: selama jaringannya putus ia menunggu, dan status() memberi tahu pemain */
export function get(path: string, urgent = true): Promise<Blob> {
  let j = jobs.get(path)
  if (!j) { let ok!: (b: Blob) => void; const done = new Promise<Blob>(r => { ok = r }); j = { path, urgent, state: 'antre', got: 0, parts: [], tries: 0, done, ok, saved: false, timer: 0 }; jobs.set(path, j) }
  else if (urgent && !j.urgent) { j.urgent = true; if (j.state === 'gagal') again(j) }
  pump(); return j.done
}
const again = (j: Job) => { clearTimeout(j.timer); j.tries = 0; j.state = 'antre' }
function pump() {
  const all = [...jobs.values()], run = all.filter(j => j.state === 'jalan'), wait = all.filter(j => j.state === 'antre'), hot = wait.filter(j => j.urgent); let room = 3 - run.length
  for (const j of hot) if (room-- > 0) void work(j)
  if (!hot.length && !run.length && wait.length) void work(wait[0])
}
async function work(j: Job) {
  j.state = 'jalan'; const sendiri = bawaan(j.path), v = sendiri ? undefined : versi[j.path]
  try {
    let blob = sendiri ? null : await kept(j.path); j.saved = !!blob
    if (!blob) {
      blob = await download(j); if (v && blob.size !== v[1]) throw reset(j, 'ukurannya beda')
      if (v && globalThis.crypto?.subtle && hex(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())) !== v[0]) throw reset(j, 'versinya beda')
      j.saved = sendiri || await keep(j.path, blob)
    }
    j.got = blob.size; j.parts = []; j.state = 'ada'; j.ok(blob)
  } catch {
    // yang ditunggu pemain: sekali diulang sendiri, lalu pemain yang memutuskan. Yang di latar: diulang pelan-pelan, lalu menunggu jaringan kembali
    const n = j.tries++, wait = j.urgent ? (n ? undefined : 800) : AGAIN[n]; j.state = 'gagal'
    if (wait !== undefined) j.timer = window.setTimeout(() => { if (j.state === 'gagal') { j.state = 'antre'; pump() } }, wait)
  }
  pump()
}
const reset = (j: Job, why: string) => { j.parts = []; j.got = 0; return new Error(`${j.path}: ${why}`) }
async function download(j: Job) {
  const stop = new AbortController(), wait = patience(STALL, stop)
  try {
    // diteruskan dari yang sudah terambil, kalau servernya bisa
    const from = j.got, r = await fetch(at(j.path), { signal: stop.signal, cache: j.tries ? 'reload' : 'default', ...(from ? { headers: { Range: `bytes=${from}-` } } : {}), ...({ priority: j.urgent ? 'high' : 'low' } as RequestInit) })
    if (!r.ok) throw reset(j, String(r.status)); if (from && r.status !== 206) reset(j, 'dari awal')
    const type = TYPE[j.path.split('.').pop()!] ?? ''; if (!r.body) { const b = await r.blob(); j.got = b.size; return new Blob([b], { type }) }
    const read = r.body.getReader(); for (;;) { const { done, value } = await read.read(); if (done) return new Blob(j.parts, { type }); j.parts.push(value); j.got += value.length; wait.alive() }
  } finally { wait.end() }
}

/** keadaan sekumpulan berkas, untuk tanda kemajuan */
export function status(paths: string[]) {
  let got = 0, all = 0, failed = false; for (const p of paths) { const j = jobs.get(p); all += versi[p]?.[1] ?? j?.got ?? 0; got += j?.got ?? 0; if (j?.state === 'gagal' && j.urgent && j.tries > 1) failed = true }
  return { got: Math.min(got, all), all, failed }
}
/** tombol Coba lagi, dan saat jaringan kembali */
export function retry(paths?: string[]) { for (const j of jobs.values()) if (j.state === 'gagal' && (!paths || paths.includes(j.path))) again(j); pump() }
if (typeof window !== 'undefined') addEventListener('online', () => retry())
/** tidak ditunggu lagi: sisanya diunduh di latar */
export function relax(paths: string[]) { for (const p of paths) { const j = jobs.get(p); if (j && j.state !== 'ada') j.urgent = false } }
/** lepaskan dari memori. onlySaved = hanya yang sudah tersimpan di HP */
export function release(paths: string[], onlySaved = false) { for (const p of paths) { const j = jobs.get(p); if (j && j.state === 'ada' && (!onlySaved || j.saved)) jobs.delete(p) } }
