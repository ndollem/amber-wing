// Angka Fase 6 per tingkat kesulitan. Dipisah dari difficulty.ts supaya tidak bertabrakan dengan sesi Fase 4 dan 5 yang berjalan bersamaan.
import type { Level } from '../../difficulty'
import type { Frame } from '../../flight'
import type { Jendela } from './rudal'

/** rasa terbang Amber Wing: lebih cepat dari Alap, dan sesudah mesinnya dilepas tidak ada lagi */
export const AMBER_WING: Frame = { cruise: 148, burner: 246, turn: 0.98, climb: 0, ceiling: 620, margin: 42, floor: 14, brave: 0.5 }
export const RUDAL: Record<Level, Jendela> = {
  kadet: { early: 1.25, late: 0.1, eta: 4.4, cue: true }, pilot: { early: 1.05, late: 0.12, eta: 3.8, cue: true }, ace: { early: 0.9, late: 0.15, eta: 3.2, cue: false },
}
/** 6.1. hp = kena tembak, selam = kena bom, jatuh = detik mesin mati sampai laut, tanya = detik mengunci sambil bertanya, kerucut = sudut kunci (rad), jeda = antar tembakan, pancing = jarak memancing pembom (m), pembom = lajunya, gelombang = [pengejar, pembom], sela = jeda antar mesin yang mati, besar = detik pesawat komando jatuh, isi = isi ulang misil */
export const TERATAI: Record<Level, { hp: number; selam: number; jatuh: number; tanya: number; kerucut: number; jeda: number; pancing: number; pembom: number; gelombang: [number, number][]; sela: number; besar: number; isi: number }> = {
  kadet: { hp: 5, selam: 3, jatuh: 14, tanya: 0.7, kerucut: 0.3, jeda: 6.5, pancing: 330, pembom: 58, gelombang: [[1, 1], [2, 1]], sela: 5, besar: 34, isi: 1 },
  pilot: { hp: 4, selam: 3, jatuh: 13, tanya: 0.9, kerucut: 0.24, jeda: 4.8, pancing: 270, pembom: 66, gelombang: [[2, 1], [2, 2]], sela: 4.6, besar: 29, isi: 1.3 },
  ace: { hp: 4, selam: 2, jatuh: 12, tanya: 1, kerucut: 0.19, jeda: 4.8, pancing: 220, pembom: 76, gelombang: [[2, 2], [3, 1]], sela: 4.2, besar: 27, isi: 1.5 },
}
