// Jet anggota Sayap Gabungan. Jet Hana sudah memakai desain Fase 3; jet Zainab, Cole, dan Mateo masih SEMENTARA, memakai badan yang sudah ada.
// Menggantinya cukup di tabel ini: semua misi Fase 3 mengambil jet kawan dari sini.
import type * as THREE from 'three'
import type { Uniforms } from '../glsl'
import { makeJet, type Skin } from '../jet'
import type { Rancangan } from '../pesawat/fase3/alat'
import { SKUADRON as BARU } from '../pesawat/fase3/skuadron'

export type Kawan = 'zainab' | 'cole' | 'mateo' | 'hana'
export const SKUADRON: Record<Kawan, { badan: Skin | Rancangan; ekor?: string; besar: number }> = {
  zainab: { badan: 'alap', ekor: '#ffd766', besar: 1.8 }, cole: { badan: 'alap', ekor: '#2f6f94', besar: 1.95 }, mateo: { badan: 'walet', ekor: '#ff8a3c', besar: 1.9 }, hana: { badan: BARU.hana, besar: 1.75 },
}
export function kawan(scene: THREE.Scene, uniforms: Uniforms, siapa: Kawan) {
  const s = SKUADRON[siapa], j = makeJet(scene, uniforms, s.badan, s.ekor); j.group.scale.setScalar(s.besar); j.reticle.visible = false; return j
}
