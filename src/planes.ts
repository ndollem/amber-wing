// Blueprint pesawat: satu-satunya sumber bentuk, warna, mesin, dan titik pasang. Hidung menghadap -Z, 1 satuan = 1 meter.
// Menambah pesawat = menambah satu entri di PLANES; hangar, game, dan bayangan mengikuti.
import type * as THREE from 'three'
import { Builder, mix3, plate, ring, type V } from './shape'

export enum M { Camo, Accent, Canopy, Metal, White }
type Ramp = [string, string, string, string]
export interface Livery { pale: Ramp; dark: Ramp; accent: Ramp; /** perut selalu gelap; kosong = ikut corak */ belly?: Ramp }
export interface Plane {
  id: string; name: string; role: string
  livery: Livery
  /** mulut nozzle: x, y, z, radius */
  engines: [number, number, number, number][]
  /** ujung sayap kanan (jejak putih) dan gantungan misil kanan; kiri dicerminkan */
  tip: V; mount: V
  build: (b: Builder) => void
}

/** misil kecil yang tergantung di sayap */
const store = (b: Builder, x: number, y: number, z: number) => b.loft([ring(x, y, z, 0.03, 0.03, 6), ring(x, y, z + 0.6, 0.15, 0.15, 6), ring(x, y, z + 3.7, 0.15, 0.15, 6)], M.White)
const nozzle = (b: Builder, [x, y, z, r]: Plane['engines'][0], len: number, r0: number) => b.loft([ring(x, y, z - len, r0, r0), ring(x, y, z, r, r)], M.Metal)
/** sirip dengan ujung berwarna */
function fin(b: Builder, f0: V, f1: V, g0: V, g1: V, n: V, th: number, at = 0.75) {
  const a = mix3(f0, g0, at), c = mix3(f1, g1, at)
  plate(b, f0, f1, a, c, n, th, th * 0.8, M.Camo); plate(b, a, c, g0, g1, n, th, th * 0.7, M.Accent)
}
const UP: V = [0, 1, 0], RED: Ramp = ['#5c1f3c', '#8f2540', '#e0341f', '#ff5a30']

const amber: Plane = {
  id: 'amber', name: 'Amber', role: 'Tempur serbaguna, dua mesin, dua sirip tegak',
  livery: { pale: ['#4d4b66', '#8e8aa3', '#d6cfd8', '#f4eeee'], dark: ['#37364f', '#55536d', '#6f6d88', '#8f8ca4'], accent: RED, belly: ['#37364f', '#55536d', '#6f6d88', '#a5a1b5'] },
  engines: [[1.1, 0, 8.3, 0.56], [-1.1, 0, 8.3, 0.56]], tip: [6.55, 0.3, 3.6], mount: [4.2, -0.9, 1],
  build(b) {
    b.loft([ring(0, -0.15, -9.8, 0.04, 0.04), ring(0, -0.08, -8.4, 0.42, 0.4), ring(0, 0, -6.6, 0.74, 0.7), ring(0, 0.12, -4.4, 0.92, 0.92), ring(0, 0.2, -1, 1.1, 0.95), ring(0, 0.25, 3, 0.9, 0.7), ring(0, 0.2, 6.6, 0.35, 0.3)], M.Camo)
    b.loft([ring(0, 0.75, -6.4, 0.1, 0.1), ring(0, 0.95, -5.5, 0.48, 0.5), ring(0, 1.08, -4.4, 0.56, 0.66), ring(0, 0.98, -3.2, 0.45, 0.5), ring(0, 0.85, -2, 0.12, 0.2)], M.Canopy)
    for (const e of amber.engines) nozzle(b, e, 1.8, 0.82)
    for (const s of [-1, 1]) {
      b.loft([ring(1.5 * s, 0.1, -3.6, 0.5, 0.72, 8, 0.5), ring(1.5 * s, 0, -1.5, 0.66, 0.82, 8, 0.6), ring(1.25 * s, 0, 2, 0.95, 0.85, 10, 0.8), ring(1.1 * s, 0, 6.6, 0.8, 0.8)], M.Camo)
      plate(b, [1.5 * s, 0.38, -2], [1.5 * s, 0.38, 4.3], [6.5 * s, 0.3, 2.5], [6.5 * s, 0.3, 4.4], UP, 0.26, 0.07, M.Camo)
      plate(b, [1.8 * s, 0, 5.2], [1.8 * s, 0, 8.4], [4.5 * s, -0.05, 7.8], [4.5 * s, -0.05, 9.4], UP, 0.16, 0.05, M.Camo)
      fin(b, [1.65 * s, 0.6, 3.4], [1.65 * s, 0.6, 7.6], [2.85 * s, 4.2, 6.3], [2.85 * s, 4.2, 8.2], [0.95 * s, -0.3, 0], 0.2)
      store(b, 4.2 * s, -0.25, 0.9)
    }
  },
}

const camar: Plane = {
  id: 'camar', name: 'Camar', role: 'Sayap delta dengan canard, satu mesin besar',
  livery: { pale: ['#5b6a8c', '#9fb0c4', '#e4e8ea', '#ffffff'], dark: ['#3f4c72', '#6d80a2', '#a3b4c8', '#cbd6df'], accent: ['#7a3a2c', '#c2571f', '#f58a32', '#ffc05a'], belly: ['#3f4c72', '#6d80a2', '#a3b4c8', '#cbd6df'] },
  engines: [[0, 0.05, 7.3, 0.66]], tip: [5.45, 0, 5.2], mount: [3.1, -0.9, 2.4],
  build(b) {
    b.loft([ring(0, -0.15, -8.2, 0.04, 0.04), ring(0, -0.08, -7, 0.38, 0.36), ring(0, 0.05, -5, 0.74, 0.76), ring(0, 0.1, -2.5, 1, 0.95), ring(0, 0.1, 2, 1.15, 1.02), ring(0, 0.05, 6, 0.88, 0.88)], M.Camo)
    b.loft([ring(0, 0.7, -6, 0.1, 0.1), ring(0, 0.9, -5.1, 0.46, 0.5), ring(0, 1.02, -4, 0.54, 0.62), ring(0, 0.98, -2.8, 0.42, 0.46), ring(0, 0.9, -1.4, 0.12, 0.2)], M.Canopy)
    nozzle(b, camar.engines[0], 1.4, 0.88)
    fin(b, [0, 0.9, 1.6], [0, 0.9, 6.3], [0, 4.7, 5.5], [0, 4.7, 7], [1, 0, 0], 0.2)
    for (const s of [-1, 1]) {
      b.loft([ring(1.1 * s, -0.1, -3, 0.42, 0.62, 8, 0.5), ring(1.1 * s, -0.08, 0, 0.62, 0.72, 8, 0.6), ring(0.7 * s, 0, 5, 0.4, 0.5, 8, 0.8)], M.Camo)
      plate(b, [1.2 * s, 0, -1.8], [1.2 * s, 0, 5.7], [5.3 * s, 0, 4.5], [5.3 * s, 0, 5.8], UP, 0.24, 0.07, M.Camo)
      plate(b, [0.9 * s, 0.6, -4.3], [0.9 * s, 0.6, -2.5], [3.1 * s, 0.85, -2.5], [3.1 * s, 0.85, -1.6], UP, 0.12, 0.04, M.Accent)
      store(b, 5.4 * s, 0, 3); store(b, 3.1 * s, -0.42, 1.9)
    }
  },
}

const pari: Plane = {
  id: 'pari', name: 'Pari', role: 'Siluman bersegi, sayap wajik, ekor V, misil di dalam badan',
  livery: { pale: ['#2a2742', '#494463', '#6b6485', '#948bab'], dark: ['#1f1d35', '#363251', '#534d6e', '#786f90'], accent: ['#4a1f4a', '#8c2f63', '#d8447c', '#ff7f9c'] },
  engines: [[0.72, 0.1, 6.9, 0.44], [-0.72, 0.1, 6.9, 0.44]], tip: [6.7, 0, 3.4], mount: [1.1, -0.9, 0],
  build(b) {
    b.loft([ring(0, 0, -8.8, 0.05, 0.03, 6), ring(0, 0.02, -6, 0.95, 0.5, 6), ring(0, 0.08, -2.5, 2.05, 0.82, 6), ring(0, 0.1, 2, 2.4, 0.78, 6), ring(0, 0.08, 6.1, 1.75, 0.5, 6)], M.Camo)
    b.loft([ring(0, 0.45, -6.3, 0.08, 0.08, 6), ring(0, 0.55, -5, 0.56, 0.52, 6), ring(0, 0.72, -3.6, 0.6, 0.6, 6), ring(0, 0.72, -1.6, 0.12, 0.16, 6)], M.Canopy)
    for (const e of pari.engines) nozzle(b, e, 1.3, 0.56)
    for (const s of [-1, 1]) {
      plate(b, [1.4 * s, 0.05, -4], [1.4 * s, 0.05, 5.8], [6.6 * s, 0, 2.7], [6.6 * s, 0, 3.9], UP, 0.3, 0.06, M.Camo)
      plate(b, [1.3 * s, 0.05, 4.4], [1.3 * s, 0.05, 7.4], [3.6 * s, 0, 6.9], [3.6 * s, 0, 8.1], UP, 0.14, 0.05, M.Camo)
      fin(b, [1.35 * s, 0.4, 3.2], [1.35 * s, 0.4, 6.4], [3.1 * s, 2.9, 5.9], [3.1 * s, 2.9, 7.5], [0.82 * s, -0.57, 0], 0.16, 0.8)
    }
  },
}

const walet: Plane = {
  id: 'walet', name: 'Walet', role: 'Sayap menyapu ke depan, canard, dua mesin rapat',
  livery: { pale: ['#263a6b', '#3f62a0', '#6f9bd0', '#b5d3ea'], dark: ['#1d2850', '#2c4480', '#4568ab', '#6f92c6'], accent: ['#6f4a42', '#b9782f', '#f2b632', '#ffe07a'], belly: ['#5a6a8c', '#8fa3bd', '#c4d2dc', '#e6eef0'] },
  engines: [[0.85, 0.05, 8, 0.52], [-0.85, 0.05, 8, 0.52]], tip: [6.95, 0.35, -1], mount: [3.6, -0.8, 1.4],
  build(b) {
    b.loft([ring(0, -0.3, -10.2, 0.04, 0.04), ring(0, -0.2, -8.8, 0.38, 0.36), ring(0, -0.02, -6.8, 0.72, 0.72), ring(0, 0.12, -4, 0.95, 0.95), ring(0, 0.2, 0, 1.15, 0.9), ring(0, 0.2, 4, 1, 0.7), ring(0, 0.15, 8.9, 0.22, 0.2)], M.Camo)
    b.loft([ring(0, 0.65, -7, 0.1, 0.1), ring(0, 0.85, -6, 0.46, 0.5), ring(0, 1.02, -4.9, 0.54, 0.64), ring(0, 0.98, -3.4, 0.44, 0.5), ring(0, 0.9, -1.8, 0.12, 0.2)], M.Canopy)
    for (const e of walet.engines) nozzle(b, e, 1.8, 0.74)
    for (const s of [-1, 1]) {
      b.loft([ring(1.3 * s, 0, -3.4, 0.45, 0.62, 8, 0.5), ring(1.35 * s, -0.05, -1, 0.68, 0.76, 8, 0.6), ring(1.1 * s, 0, 2.6, 0.85, 0.8, 10, 0.8), ring(0.85 * s, 0.05, 6.3, 0.72, 0.74)], M.Camo)
      plate(b, [1.6 * s, 0.3, 0.6], [1.6 * s, 0.3, 5.2], [6.9 * s, 0.35, -2], [6.9 * s, 0.35, -0.4], UP, 0.26, 0.07, M.Camo)
      plate(b, [6.3 * s, 0.34, -1.7], [6.3 * s, 0.34, 0.2], [6.95 * s, 0.35, -2.05], [6.95 * s, 0.35, -0.4], UP, 0.12, 0.1, M.Accent)
      plate(b, [1.4 * s, 0.4, -3.8], [1.4 * s, 0.4, -1.6], [3.7 * s, 0.4, -2], [3.7 * s, 0.4, -1.1], UP, 0.12, 0.04, M.Camo)
      plate(b, [1.5 * s, 0.1, 5.6], [1.5 * s, 0.1, 7.8], [3.3 * s, 0.1, 7.6], [3.3 * s, 0.1, 8.7], UP, 0.12, 0.04, M.Camo)
      fin(b, [1.35 * s, 0.6, 3.4], [1.35 * s, 0.6, 7], [1.9 * s, 3.7, 6], [1.9 * s, 3.7, 7.7], [1, -0.18 * s, 0], 0.18, 0.7)
      store(b, 3.6 * s, -0.12, 0.4)
    }
  },
}

export const PLANES = [amber, camar, pari, walet]
export const planeById = (id: string | null | undefined) => PLANES.find(p => p.id === id) ?? amber
/** musuh selalu berbentuk Amber bercorak toska, supaya kontras dengan hutan dan langit */
export const FOE: Plane = { ...amber, id: 'musuh', name: 'Jet musuh', role: 'Lawan di udara, corak toska dan jingga', livery: {
  pale: ['#2c4a63', '#4f8a98', '#9fd0cb', '#dcf3e6'], dark: ['#1f2c4c', '#27506e', '#327d8f', '#55a6ab'], accent: ['#6b3c44', '#b9602f', '#f0a02c', '#ffd766'] } }

const cache = new Map<Plane['build'], THREE.BufferGeometry>()
export function planeGeometry(p: Plane) {
  let g = cache.get(p.build)
  if (!g) { const b = new Builder(); p.build(b); cache.set(p.build, g = b.geometry()) }
  return g
}

let missile: THREE.BufferGeometry | undefined
export function missileGeometry() {
  if (missile) return missile
  const b = new Builder()
  b.loft([ring(0, 0, -2.6, 0.03, 0.03, 6), ring(0, 0, -1.8, 0.24, 0.24, 6), ring(0, 0, 1.6, 0.24, 0.24, 6)], M.White)
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plate(b, [x * 0.2, y * 0.2, 0.6], [x * 0.2, y * 0.2, 1.6], [x * 0.85, y * 0.85, 1.3], [x * 0.85, y * 0.85, 1.8], [y, x, 0], 0.07, 0.04, M.Accent)
  return missile = b.geometry()
}
