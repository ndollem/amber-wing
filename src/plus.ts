// New Game+: terbuka sesudah salah satu akhir 6.5 ditemukan. Kapal Penjaga bisa dipakai di mode bebas dan semua tantangan, dan cincinnya bertuliskan artinya.
// Bentuk dan catnya kapal yang sama dengan di cerita (m21/view.ts), bukan desain baru.
import * as THREE from 'three'
import { onLang, t } from './i18n'
import type { Rancangan } from './pesawat/fase3/alat'
import { hullMat, seed } from './story/m21/view'
import { tamatCerita } from './story/save'

const KUNCI = 'amber-wing.kapal', BESAR = 5.4
const baca = () => { try { return localStorage.getItem(KUNCI) === 'penjaga' } catch { return false } }
const PENJAGA: Rancangan = {
  geo: () => { const g = seed().scale(BESAR, BESAR, BESAR).toNonIndexed(), n = g.getAttribute('position').count; g.setAttribute('aSoft', g.getAttribute('normal')); g.setAttribute('aMat', new THREE.Float32BufferAttribute(new Float32Array(n), 1)); return g },
  cat: u => { const m = hullMat(u, false); m.vertexShader = m.vertexShader.replace('op = position;', `op = position / ${BESAR.toFixed(1)};`); return m }, mesin: [], ujung: [9, 1.6, 4.5],
}
/** kapal pilihan pemain untuk mode bebas dan tantangan; undefined = jet biasa */
export const kapalPlus = () => (tamatCerita() && baca() ? PENJAGA : undefined)

/** pilihan kapal di layar judul. ganti() memuat ulang dunia di belakang judul supaya kapalnya langsung terlihat */
export function pilihKapal(judul: HTMLElement, ganti: () => void, signal: AbortSignal) {
  document.getElementById('pick-kapal')?.remove(); if (!tamatCerita()) return
  const kotak = document.createElement('div'); kotak.id = 'pick-kapal'; kotak.setAttribute('role', 'group')
  const b = (['jet', 'penjaga'] as const).map(k => { const n = document.createElement('button'); n.type = 'button'; n.setAttribute('aria-pressed', String((k === 'penjaga') === baca())); n.addEventListener('click', () => { if ((k === 'penjaga') === baca()) return; try { localStorage.setItem(KUNCI, k) } catch { /* tidak apa-apa */ } ganti() }); kotak.append(n); return { n, k } })
  onLang(() => { kotak.setAttribute('aria-label', t('plus.kapal')); for (const { n, k } of b) n.textContent = t(`plus.${k}`) }, signal); judul.append(kotak)
}

/** tulisan kecil di atas cincin: "Siap?". Hanya sesudah tamat; sebelum itu tidak ada satu pun teks yang menjelaskan cincinnya */
let tulisan: HTMLElement | null = null, jam = 0
export function artiCincin(at: { x: number; y: number }, jari: number, res: { x: number; y: number }) {
  if (!tamatCerita()) return
  if (!tulisan) { tulisan = document.createElement('span'); tulisan.id = 'arti-cincin'; tulisan.setAttribute('aria-hidden', 'true'); document.body.append(tulisan) }
  const w = t('plus.arti'); if (tulisan.textContent !== w) tulisan.textContent = w
  const c = document.querySelector('canvas')?.getBoundingClientRect(), W = c?.width ?? innerWidth, H = c?.height ?? innerHeight, k = H / res.y, x = (c?.left ?? 0) + (at.x * 0.5 + 0.5) * W, y = (c?.top ?? 0) + (0.5 - at.y * 0.5) * H - jari * k - 14
  tulisan.style.display = 'block'; tulisan.style.transform = `translate(${x.toFixed(0)}px, ${Math.max(16, y).toFixed(0)}px) translate(-50%, -50%)`; clearTimeout(jam); jam = window.setTimeout(() => { if (tulisan) tulisan.style.display = 'none' }, 140)
}
