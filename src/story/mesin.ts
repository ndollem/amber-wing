// Deru mesin tiap jet skuadron di close-up 3.1. Disintesis langsung, tanpa berkas. Tiap mesin punya dua sisi: isapan (terdengar dari depan) dan semburan (dari belakang); kamera yang menentukan campurannya.
// Pengeras HP hampir tidak mengeluarkan nada di bawah 250 Hz, jadi ciri tiap mesin diletakkan di atasnya; yang di bawah hanya menambah berat di headphone.
import { jalurSuara } from '../sound'

export type Mesin = 'zainab' | 'cole' | 'mateo' | 'hana' | 'alap'
/** letak kamera terhadap mesin. belakang: -1 di depan hidung sampai 1 tepat di belakang semburan. dekat: 1 = jarak biasa. sisi: -1 kiri sampai 1 kanan */
export interface Telinga { belakang: number; dekat: number; sisi: number }

type Bus = { ctx: BaseAudioContext; depan: AudioNode; semburan: AudioNode; hidup: AudioScheduledSourceNode[] }
/** deret acak yang tetap, supaya mesinnya terdengar sama setiap kali */
const acak = (n: number) => () => ((n = (n * 16807) % 2147483647) / 2147483647)
const bahan = new WeakMap<BaseAudioContext, Record<string, AudioBuffer>>()
/** bahan bising yang dipakai bersama. Ujungnya dilebur ke awalnya, jadi putarannya tidak berbunyi klik */
function bising(ctx: BaseAudioContext) {
  let b = bahan.get(ctx); if (b) return b
  const sr = ctx.sampleRate, isi = (detik: number, kanal: number, f: (d: Float32Array, r: () => number, k: number) => void) => {
    const n = Math.floor(sr * detik), lebur = Math.floor(sr * 0.08), buf = ctx.createBuffer(kanal, n, sr)
    for (let k = 0; k < kanal; k++) { const x = new Float32Array(n + lebur); f(x, acak(4211 + k * 977), k); const d = buf.getChannelData(k); for (let i = 0; i < n; i++) d[i] = i < lebur ? x[i] * Math.sqrt(i / lebur) + x[n + i] * Math.sqrt(1 - i / lebur) : x[i] } return buf
  }
  b = {
    putih: isi(2.9, 2, (d, r) => { for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1 }),
    /** api yang pecah: letupan tajam yang datang bergerombol */
    pecah: isi(3.7, 2, (d, r) => { let a = 0, ramai = 0.5, tuju = 0.5; for (let i = 0; i < d.length; i++) { if (i % 2400 === 0) tuju = r() ** 1.6; ramai += (tuju - ramai) * 0.0006; if (r() < (ramai * 150) / sr) a = Math.max(a, 0.35 + r() * 0.65); a *= Math.exp(-1 / (sr * 0.0042)); d[i] = a * (r() * 2 - 1) * 1.7 } }),
    /** denyut mesin tua: letupan hangat yang jaraknya tidak rata, kadang ada yang terlewat */
    denyut: isi(4.3, 2, (d, r, k) => { const dt = 1 / sr; let t = 0, lagi = k * 0.03, a = 0, kuat = 1, low = 0; for (let i = 0; i < d.length; i++) { t += dt; if (t >= lagi) { lagi = t + (0.068 + (r() - 0.5) * 0.022) * (r() < 0.08 ? 1.75 : 1); kuat = 0.55 + r() * 0.45; a = kuat } a *= Math.exp(-dt / 0.03); low += (r() * 2 - 1 - low) * 0.2; d[i] = low * (0.35 + a * 2.6) } }),
  }
  bahan.set(ctx, b); return b
}

function rakit(jenis: Mesin, { ctx, depan, semburan, hidup }: Bus) {
  const B = bising(ctx), gain = (v: number, to: AudioNode | AudioParam) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to as AudioNode); return g }
  const filt = (type: BiquadFilterType, f: number, q: number, to: AudioNode) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b }
  const osc = (type: OscillatorType, f: number, to: AudioNode | AudioParam) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to as AudioNode); hidup.push(o); return o }
  const loop = (apa: string, to: AudioNode, rate = 1) => { const s = ctx.createBufferSource(); s.buffer = B[apa]; s.loop = true; s.playbackRate.value = rate; s.connect(to); hidup.push(s) }
  /** goyangan pelan pada sebuah angka */
  const goyang = (f: number, besar: number, p: AudioParam) => osc('sine', f, gain(besar, p))
  /** pecahkan gelombangnya: kasar, seperti logam tua yang bergetar */
  const kasar = (k: number, to: AudioNode) => { const w = ctx.createWaveShaper(), c = new Float32Array(513); for (let i = 0; i < 513; i++) c[i] = Math.tanh((i / 256 - 1) * k); w.curve = c; w.oversample = '2x'; w.connect(to); return w }

  /** siulan dari udara yang disempitkan, bukan nada murni: tepinya bergetar seperti kipas sungguhan */
  const siul = (f: number, q: number, v: number, to: AudioNode, ayun = 0.012) => { const b = filt('bandpass', f, q, gain(v, to)); goyang(0.19 + f / 9000, f * ayun, b.frequency); loop('putih', b, 0.85 + (f % 97) / 300) }

  if (jenis === 'zainab') { // satu mesin jet tua yang besar: raungan pecah, api yang meletup, dan isapan yang melolong
    const k = kasar(3.2, gain(0.42, semburan)); loop('putih', filt('bandpass', 330, 0.7, gain(1.5, k)), 0.6); loop('putih', filt('lowpass', 130, 0.7, gain(2.2, k)), 0.5)
    loop('putih', filt('bandpass', 760, 0.6, gain(0.3, semburan)), 0.9); loop('pecah', filt('bandpass', 1350, 0.5, gain(1.5, semburan)))
    const lolong = filt('bandpass', 640, 13, gain(1.5, depan)); goyang(0.37, 26, lolong.frequency); goyang(5.3, 9, lolong.frequency); loop('putih', lolong)
    const lolong2 = filt('bandpass', 985, 16, gain(0.9, depan)); goyang(0.29, 30, lolong2.frequency); loop('putih', lolong2, 1.1); loop('putih', filt('bandpass', 420, 0.8, gain(0.24, depan)), 0.8)
  } else if (jenis === 'cole') { // dua mesin kipas besar yang tidak persis serempak: dengung berat yang berayun, ditimpa siulan kipas
    const berat = filt('lowpass', 850, 0.9, gain(0.3, semburan)); for (const f of [74, 75.1, 148.6]) osc('sawtooth', f, gain(0.6, berat)); loop('putih', filt('lowpass', 210, 0.6, gain(0.95, semburan)), 0.55); loop('putih', filt('bandpass', 520, 0.8, gain(0.62, semburan)), 0.7)
    for (const [f, q, v] of [[404, 24, 1.9], [812, 26, 1.25], [1215, 28, 0.6]]) siul(f, q, v, depan)
    const kipas = gain(0.045, depan); goyang(0.55, 0.014, kipas.gain); for (const [f, v] of [[402, 1], [405.6, 0.9], [804, 0.42], [811, 0.38], [1207, 0.2], [1610, 0.1]]) { const o = osc('triangle', f, gain(v, kipas)); goyang(0.21, f * 0.006, o.frequency) }
    const napas = filt('bandpass', 860, 2.2, gain(0.8, depan)); goyang(0.55, 90, napas.frequency); loop('putih', napas, 0.8)
  } else if (jenis === 'mateo') { // dua mesin bertambal: letupan hangat yang tidak rata, dengung serak, dan logam yang ikut bergetar
    loop('denyut', filt('lowpass', 900, 0.8, gain(1.25, semburan))); loop('denyut', filt('bandpass', 560, 1.3, gain(1.1, semburan)), 1.09)
    const serak = kasar(2.4, filt('lowpass', 1300, 0.7, gain(0.13, semburan))); for (const f of [116, 121.7]) { const o = osc('sawtooth', f, gain(0.5, serak)); goyang(1.7 + f / 90, 2.6, o.frequency); goyang(6.1, 1.5, o.frequency) }
    siul(476, 18, 1.0, depan, 0.03); const hangat = gain(0.05, depan); goyang(3.1, 0.018, hangat.gain); for (const f of [233, 243.4, 466]) { const o = osc('triangle', f, hangat); goyang(2.3, 4, o.frequency) } loop('denyut', filt('bandpass', 1900, 3.2, gain(1.0, depan)), 1.31); loop('denyut', filt('bandpass', 470, 1.2, gain(0.7, depan)), 0.93)
  } else if (jenis === 'alap') { // dua mesin tempur yang kuat: raungan padat di tengah, turbin yang meninggi, dan dengung kaca dari pelat asingnya
    const k = kasar(1.9, gain(0.4, semburan)); loop('putih', filt('bandpass', 560, 0.8, gain(1.25, k)), 0.75); loop('putih', filt('lowpass', 170, 0.7, gain(1.5, k)), 0.55); loop('putih', filt('bandpass', 1150, 0.7, gain(0.42, semburan)), 1); loop('pecah', filt('bandpass', 900, 0.6, gain(0.4, semburan)), 0.8)
    for (const [f, q, v] of [[1240, 34, 2.2], [1562, 38, 1.5], [2480, 44, 0.8]]) siul(f, q, v, depan, 0.008); loop('putih', filt('bandpass', 680, 0.9, gain(0.32, depan)), 0.85)
    const kaca = gain(0.02, depan); goyang(0.31, 0.009, kaca.gain); for (const f of [659, 988.5, 1318.6]) osc('sine', f, kaca)
  } else { // dua mesin baru yang ramping: nada tinggi yang bersih dan rapat, dengan desis tajam
    loop('putih', filt('bandpass', 1500, 0.55, gain(0.27, semburan)), 1); loop('putih', filt('lowpass', 260, 0.6, gain(0.42, semburan)), 0.7); loop('putih', filt('highpass', 4200, 0.6, gain(0.12, semburan)), 1.2)
    for (const [f, q, v] of [[1866, 60, 2.6], [2798, 64, 1.7], [3730, 60, 0.7]]) siul(f, q, v, depan, 0.004)
    const nada = gain(0.026, depan); for (const [f, v] of [[1864, 1], [1867.1, 0.9], [2796, 0.42], [3728, 0.16]]) { const o = osc('sine', f, gain(v, nada)); goyang(0.17, f * 0.004, o.frequency) }
    siul(933, 40, 1.0, depan, 0.004); loop('putih', filt('bandpass', 5200, 1.1, gain(0.24, depan)), 1.15); loop('putih', filt('bandpass', 700, 0.7, gain(0.16, depan)), 0.9)
  }
}

/** penguat akhir, disamakan supaya keempatnya terdengar sama keras (diukur dengan tools/deru.mjs) */
const SAMA: Record<Mesin, number> = { zainab: 0.72, cole: 1.05, mateo: 0.72, hana: 0.86, alap: 0.8 }

/** deru untuk satu adegan. null = suara belum diizinkan atau dimatikan */
export function deru() {
  const jalur = jalurSuara(); if (!jalur) return null
  const { ctx, out } = jalur; let kini: { jenis: Mesin; semua: GainNode; depan: GainNode; semburan: GainNode; teredam: BiquadFilterNode; pan: StereoPannerNode; hidup: AudioScheduledSourceNode[] } | null = null
  const padam = (t: number, lama: number) => { const k = kini; kini = null; if (!k) return; k.semua.gain.cancelScheduledValues(t); k.semua.gain.setTargetAtTime(0, t, lama / 4); for (const s of k.hidup) s.stop(t + lama + 0.1); k.hidup[0].onended = () => k.pan.disconnect() }
  return {
    /** panggil tiap bingkai. keras 0..1 untuk memudar di awal dan akhir adegan */
    ikuti(jenis: Mesin, { belakang, dekat, sisi }: Telinga, keras: number, t = ctx.currentTime) {
      if (kini?.jenis !== jenis) {
        padam(t, 0.45); const pan = ctx.createStereoPanner(), semua = ctx.createGain(), teredam = ctx.createBiquadFilter(), depan = ctx.createGain(), semburan = ctx.createGain(), hidup: AudioScheduledSourceNode[] = []
        teredam.type = 'lowpass'; teredam.Q.value = 0.4; semua.gain.value = 0; depan.connect(teredam); semburan.connect(teredam); teredam.connect(semua).connect(pan).connect(out); rakit(jenis, { ctx, depan, semburan, hidup }); for (const s of hidup) s.start(t); kini = { jenis, semua, depan, semburan, teredam, pan, hidup }
        depan.gain.value = semburan.gain.value = 0
      }
      const k = kini!, b = Math.min(1, Math.max(0, belakang * 0.5 + 0.5)), set = (p: AudioParam, v: number, laju = 0.08) => p.setTargetAtTime(v, t, laju)
      set(k.semua.gain, keras * SAMA[jenis] * dekat, 0.1); set(k.depan.gain, 1.05 - 0.8 * b); set(k.semburan.gain, 0.3 + 1.0 * b * b); set(k.teredam.frequency, 11000 - 6200 * b); set(k.pan.pan, sisi * 0.55)
    },
    lepas(t = ctx.currentTime) { padam(t, 0.3) },
  }
}
