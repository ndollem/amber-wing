// Jet anggota Sayap Gabungan. Bentuk dan catnya dari pesawat/fase3/skuadron.ts.
// Menggantinya cukup di tabel ini: semua misi Fase 3 mengambil jet kawan dari sini.
import type * as THREE from 'three'
import type { Uniforms } from '../glsl'
import { makeJet } from '../jet'
import type { Rancangan } from '../pesawat/fase3/alat'
import { SKUADRON as BARU } from '../pesawat/fase3/skuadron'

export type Kawan = 'zainab' | 'cole' | 'mateo' | 'hana'
export const SKUADRON: Record<Kawan, { badan: Rancangan; besar: number }> = {
  zainab: { badan: BARU.zainab, besar: 1.8 }, cole: { badan: BARU.cole, besar: 1.55 }, mateo: { badan: BARU.mateo, besar: 1.55 }, hana: { badan: BARU.hana, besar: 1.75 },
}
export function kawan(scene: THREE.Scene, uniforms: Uniforms, siapa: Kawan) {
  const s = SKUADRON[siapa], j = makeJet(scene, uniforms, s.badan); j.group.scale.setScalar(s.besar); j.reticle.visible = false; j.group.name = siapa; return j
}
