// Jet anggota Sayap Gabungan. SEMENTARA: semuanya memakai badan yang sudah ada, menunggu desain pesawat Fase 3 disetujui pemilik game.
// Menggantinya cukup di tabel ini: semua misi Fase 3 mengambil jet kawan dari sini.
import type * as THREE from 'three'
import type { Uniforms } from '../glsl'
import { makeJet, type Skin } from '../jet'

export type Kawan = 'zainab' | 'cole' | 'mateo' | 'hana'
export const SKUADRON: Record<Kawan, { badan: Skin; ekor: string; besar: number }> = {
  zainab: { badan: 'alap', ekor: '#ffd766', besar: 1.8 }, cole: { badan: 'alap', ekor: '#2f6f94', besar: 1.95 }, mateo: { badan: 'walet', ekor: '#ff8a3c', besar: 1.9 }, hana: { badan: 'walet', ekor: '#f6e7d8', besar: 1.65 },
}
export function kawan(scene: THREE.Scene, uniforms: Uniforms, siapa: Kawan) {
  const s = SKUADRON[siapa], j = makeJet(scene, uniforms, s.badan, s.ekor); j.group.scale.setScalar(s.besar); j.reticle.visible = false; return j
}
