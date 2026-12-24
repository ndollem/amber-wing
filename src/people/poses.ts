// Pose bersama. Tangan dan kaki ditulis sebagai titik tujuan, bukan sudut sendi, jadi pose yang sama pas untuk badan mana pun.
// Satuan U. Arah: -z = depan, +x = kanan tokoh. `u` di sumbu x tangan dikali lebar bahu tokoh.
type V = [number, number, number]
export interface Hand { /** pergelangan, dalam ruang dada */ at: V; /** arah siku */ elbow: V; /** arah jari dan telapak; kosong = mengikuti lengan */ aim?: V; palm?: V; /** lekuk jari: telunjuk dan tengah, manis dan kelingking (0 lurus, 1 mengepal) */ curl: [number, number] }
export interface Foot { at: V; /** arah lutut */ knee: V; /** tungkai kaki: tunduk ujung kaki, putar */ turn: [number, number] }
export interface Pose {
  /** geser panggul dari berdiri tegak */ hip: V; /** putaran (tunduk +, putar, miring) panggul, dada, dan kepala */ lean: V; chest: V; head: V
  /** bahu terangkat */ shrug: number; right: Hand; left: Hand; footR: Foot; footL: Foot
}
const flip = (h: Hand): Hand => ({ ...h, at: [-h.at[0], h.at[1], h.at[2]], elbow: [-h.elbow[0], h.elbow[1], h.elbow[2]], aim: h.aim && [-h.aim[0], h.aim[1], h.aim[2]], palm: h.palm && [-h.palm[0], h.palm[1], h.palm[2]] })
const side: Hand = { at: [1.2, 2.52, -0.12], elbow: [0.35, 0, 1], curl: [0.35, 0.45] }
const back: Hand = { at: [0.16, 3.05, 0.6], elbow: [0.62, 0, 1], aim: [-0.9, -0.35, 0.1], palm: [0, 0.1, 1], curl: [0.5, 0.6] }
const pocket: Hand = { at: [-0.05, 3.86, -0.72], elbow: [-0.9, -0.7, 0.1], aim: [0.62, 0.42, 0.25], palm: [0.25, 0, 1], curl: [0.15, 0.25] }
const foot = (x: number, z = 0, out = 0.18): Foot => ({ at: [x, 0.35, z], knee: [Math.sign(x) * 0.12, 0, -1], turn: [0, -Math.sign(x) * out] })
const stand: Pose = { hip: [0, 0, 0], lean: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], shrug: 0, right: side, left: flip(side), footR: foot(0.33), footL: foot(-0.33) }
const p = (o: Partial<Pose>): Pose => ({ ...stand, ...o })
/** kaki terlipat ke belakang, punggung kaki di tanah */
const folded = (x: number, z: number): Foot => ({ at: [x, 0.3, z], knee: [Math.sign(x) * 0.2, -0.35, -1], turn: [1.35, 0] })
const kneel: Pose = p({ hip: [0, -1.36, 0.1], lean: [0.06, 0, 0], footR: folded(0.36, 1.2), footL: { at: [-0.42, 0.35, -1.0], knee: [-0.25, 0.4, -1], turn: [0, 0.12] } })

export const POSES = {
  tegap: stand,
  santai: p({ hip: [0.12, -0.04, 0], lean: [0, 0.1, -0.05], chest: [0.02, 0, 0.09], head: [0, 0, -0.05], footL: foot(-0.5, -0.18, 0.35), footR: foot(0.34, 0.1) }),
  /** tangan di belakang punggung, dagu naik: pose khas Raka */
  belakang: p({ chest: [-0.09, 0, 0], head: [-0.13, 0, 0], right: back, left: { ...flip(back), at: [-0.1, 3.0, 0.7] }, footR: foot(0.46), footL: foot(-0.46) }),
  /** menunduk, tangan kiri menyentuh saku dada: pose khas Bayu */
  saku: p({ hip: [0, -0.03, 0], chest: [0.1, 0, 0], head: [0.16, 0, 0], left: pocket, footR: foot(0.26, 0, 0.02), footL: foot(-0.26, 0.04, 0.02) }),
  menunduk: p({ hip: [0, -0.04, 0.04], chest: [0.26, 0, 0], head: [0.5, 0, 0], shrug: -0.05, right: { ...side, at: [1.02, 2.5, -0.3], curl: [0.2, 0.3] }, left: flip({ ...side, at: [1.02, 2.5, -0.3], curl: [0.2, 0.3] }), footR: foot(0.27, 0, 0.02), footL: foot(-0.27, 0, 0.02) }),
  berlutut: { ...kneel, right: { ...side, at: [0.92, 2.72, -0.2] }, left: { at: [-0.42, 3.02, -1.15], elbow: [-1, 0, 0.4], aim: [0.15, -0.35, -1], palm: [0, -1, 0.3], curl: [0.3, 0.35] } },
  /** kedua lutut menyerah, duduk di atas tumit */
  ambruk: p({ hip: [0, -1.86, 0.3], lean: [0.14, 0, 0], chest: [0.26, 0, 0], head: [0.24, 0, 0], shrug: -0.06, footR: folded(0.34, 0.92), footL: folded(-0.34, 0.92),
    right: { at: [0.62, 2.72, -0.95], elbow: [1, 0, 0.5], aim: [-0.25, -0.75, -0.6], palm: [0, -0.6, 0.8], curl: [0.25, 0.35] }, left: { at: [-0.62, 2.72, -0.95], elbow: [-1, 0, 0.5], aim: [0.25, -0.75, -0.6], palm: [0, -0.6, 0.8], curl: [0.25, 0.35] } }),
  /** mengulurkan tangan kanan untuk membantu berdiri */
  ulur: p({ hip: [0, -0.1, -0.05], lean: [0.05, 0, 0], chest: [0.24, 0.16, 0], head: [0.18, -0.1, 0], right: { at: [0.62, 3.75, -1.7], elbow: [0.5, -1, 0.2], aim: [-0.05, -0.12, -1], palm: [-0.55, 0.8, 0], curl: [0.08, 0.14] }, footL: foot(-0.34, -0.5, 0.05), footR: foot(0.36, 0.42) }),
  hormat: p({ chest: [-0.05, 0, 0], head: [-0.03, 0, 0], right: { at: [0.98, 5.2, -0.42], elbow: [1, -0.45, 0.05], aim: [-0.72, 0.42, 0.06], palm: [-0.25, -0.75, -0.5], curl: [0, 0] }, footR: foot(0.2, 0, 0.3), footL: foot(-0.2, 0, 0.3) }),
  duduk: p({ hip: [0, -1.12, 0.35], lean: [0.02, 0, 0], chest: [0.08, 0, 0], footR: { at: [0.42, 0.35, -1.05], knee: [0.15, 0.6, -1], turn: [0, -0.1] }, footL: { at: [-0.42, 0.35, -1.05], knee: [-0.15, 0.6, -1], turn: [0, 0.1] },
    right: { at: [0.55, 2.72, -1.05], elbow: [1, 0, 0.4], aim: [-0.1, -0.35, -1], palm: [0, -1, 0.3], curl: [0.3, 0.4] }, left: { at: [-0.55, 2.72, -1.05], elbow: [-1, 0, 0.4], aim: [0.1, -0.35, -1], palm: [0, -1, 0.3], curl: [0.3, 0.4] } }),
  /** tangan di bahu orang yang berlutut di depannya */
  rangkul: { ...kneel, lean: [0.1, 0, 0], chest: [0.16, 0.3, 0], head: [0.12, -0.1, 0.06], right: { at: [0.42, 5.02, -1.62], elbow: [0.9, -0.9, 0], aim: [-0.05, -0.12, -1], palm: [0, -1, -0.1], curl: [0.42, 0.5] }, left: { at: [-0.35, 3.05, -1.1], elbow: [-1, 0, 0.4], aim: [0.15, -0.35, -1], palm: [0, -1, 0.3], curl: [0.3, 0.35] } },
  // --- sikap tubuh pengganti ekspresi, untuk tokoh yang wajahnya tertutup
  'sikap.netral': p({ chest: [0.05, 0, 0], head: [0.05, 0, 0], footR: foot(0.28, 0, 0.05), footL: foot(-0.28, 0, 0.05) }),
  'sikap.tegang': p({ hip: [0, -0.06, 0.05], chest: [0.12, 0, 0], head: [-0.02, 0.12, 0], shrug: 0.17, right: { at: [0.98, 2.95, -0.25], elbow: [1, 0, 0.6], curl: [1, 1] }, left: { at: [-0.98, 2.95, -0.25], elbow: [-1, 0, 0.6], curl: [1, 1] }, footR: foot(0.24, 0.05, 0), footL: foot(-0.24, 0.05, 0) }),
  'sikap.marah': p({ hip: [0, -0.16, -0.12], lean: [0.08, 0, 0], chest: [0.24, 0, 0], head: [-0.05, 0, 0], shrug: 0.08, right: { at: [1.42, 3.0, 0.12], elbow: [1, 0.2, 0.7], curl: [1, 1] }, left: { at: [-1.42, 3.0, 0.12], elbow: [-1, 0.2, 0.7], curl: [1, 1] }, footR: foot(0.62, 0.35, 0.3), footL: foot(-0.55, -0.35, 0.15) }),
  'sikap.sedih': p({ hip: [0, -0.1, 0.08], chest: [0.34, 0, 0], head: [0.55, 0, 0.08], shrug: -0.1, left: { ...pocket, at: [-0.02, 3.72, -0.8] }, right: { at: [0.1, 3.42, -0.78], elbow: [1, -0.7, 0.2], aim: [-0.9, 0.3, 0.1], palm: [0, 0, 1], curl: [0.3, 0.4] }, footR: foot(0.22, 0, -0.12), footL: foot(-0.22, 0.03, -0.12) }),
  'sikap.terkejut': p({ hip: [0, -0.12, 0.3], lean: [-0.1, 0, 0], chest: [-0.16, 0, 0], head: [-0.2, 0, 0], shrug: 0.12, right: { at: [1.3, 4.15, -0.75], elbow: [0.8, -1, 0.3], aim: [0.25, 0.9, -0.3], palm: [-0.2, 0.2, -1], curl: [0.05, 0.05] }, left: { at: [-1.3, 4.15, -0.75], elbow: [-0.8, -1, 0.3], aim: [-0.25, 0.9, -0.3], palm: [0.2, 0.2, -1], curl: [0.05, 0.05] }, footR: foot(0.4, 0.62, 0.25), footL: foot(-0.32, -0.2, 0.1) }),
  'sikap.senyum': p({ hip: [0.1, -0.03, 0], lean: [0, 0, -0.05], chest: [-0.06, -0.08, 0.08], head: [-0.04, 0.14, -0.2], right: { at: [0.36, 5.3, 0.66], elbow: [1, 0.35, 0.1], aim: [-0.8, 0.3, 0.2], palm: [-0.2, 0, -1], curl: [0.3, 0.35] }, footR: foot(0.32), footL: foot(-0.46, -0.16, 0.35) }),
} satisfies Record<string, Pose>
export type PoseName = keyof typeof POSES

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const v = (a: V, b: V, t: number): V => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
export function blend(a: Pose, b: Pose, t: number, rest: { r: { aim: V; palm: V }[] } = { r: [{ aim: [0, -1, -0.1], palm: [-1, 0, 0] }, { aim: [0, -1, -0.1], palm: [1, 0, 0] }] }): Pose {
  if (t <= 0) return a
  if (t >= 1) return b
  const hand = (x: Hand, y: Hand, k: number): Hand => ({ at: v(x.at, y.at, t), elbow: v(x.elbow, y.elbow, t), curl: [mix(x.curl[0], y.curl[0], t), mix(x.curl[1], y.curl[1], t)], ...(x.aim || y.aim ? { aim: v(x.aim ?? rest.r[k].aim, y.aim ?? rest.r[k].aim, t), palm: v(x.palm ?? rest.r[k].palm, y.palm ?? rest.r[k].palm, t) } : {}) })
  const ft = (x: Foot, y: Foot): Foot => ({ at: v(x.at, y.at, t), knee: v(x.knee, y.knee, t), turn: [mix(x.turn[0], y.turn[0], t), mix(x.turn[1], y.turn[1], t)] })
  return { hip: v(a.hip, b.hip, t), lean: v(a.lean, b.lean, t), chest: v(a.chest, b.chest, t), head: v(a.head, b.head, t), shrug: mix(a.shrug, b.shrug, t), right: hand(a.right, b.right, 0), left: hand(a.left, b.left, 1), footR: ft(a.footR, b.footR), footL: ft(a.footL, b.footL) }
}
