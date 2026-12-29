// Perlengkapan layar bersama misi Fase 5: kondisi jet, papan tugas, papan latihan, penanda, tombol tahan, cincin tembakan, tombol Lewati, dan alat pembeku gambar untuk uji.
import * as THREE from 'three'
import { onScreen } from '../../enemies'
import { onLang, t, type Key } from '../../i18n'
import { makeRing } from '../../ring'
import { beep, buzz, danger, flyby, water } from '../../sound'
import { $ } from '../../stage'
import { tombolKecil } from '../../tombol'
import type { MissionHost } from '../missions'
import type { Rig } from '../rig'
import type { Cahaya, Jendela } from './cahaya'

export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '') => { const n = document.createElement(tag); n.className = cls; return n }
export const tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }
/** kelas tombol yang tampil: b-misil, b-suar, b-rem, b-miring, b-polos (tanpa Roll) */
export type Tombol = 'b-misil' | 'b-suar' | 'b-rem' | 'b-miring' | 'b-polos'

export function makeAlat({ signal, radio }: MissionHost, kelas: string) {
  const body = document.body.classList, semua = new Set<string>(['ms-f5', kelas]); body.add('ms-f5', kelas); radio.patient = true
  const amber = el('span', 'ms-amber'), hitam = el('span', 'ms-black'), putih = el('span', 'f5-putih'), debu = el('span', 'ms-debu'), papan = el('div', 'ms-task'), judul = el('b'), meter = el('i'), angka = el('span'), kecil = el('small'), jam = el('div', 'f5-jam')
  meter.append(angka); papan.append(judul, meter, kecil); papan.hidden = jam.hidden = true; const dunia = $('ms-world'); dunia.replaceChildren(debu, amber, putih, papan, jam, hitam)
  const ajar = el('div', 'ms-ajar'), aKe = el('small'), aJudul = el('b'), aIsi = el('span'), aLewat = el('button'); ajar.hidden = true; ajar.setAttribute('role', 'status'); aLewat.type = 'button'; ajar.append(aKe, aJudul, aIsi, aLewat); document.body.append(ajar)
  let lewatiLatihan = () => {}, lewatiFilm = () => {}; aLewat.addEventListener('pointerdown', e => e.stopPropagation(), { signal }); aLewat.addEventListener('click', e => { e.stopPropagation(); lewatiLatihan() }, { signal })
  const lewati = el('button', 'ms-lewati'); lewati.type = 'button'; lewati.hidden = true; tombolKecil(lewati, 'lewati', 'story.skip'); lewati.addEventListener('click', () => lewatiFilm(), { signal }); document.body.append(lewati)
  let hearts: HTMLElement[] = [], isiAjar: (() => void) | null = null; onLang(() => { tulis(aLewat, t('m35.lewati')); isiAjar?.() }, signal)
  const nama: { n: Element; lama: Key; baru: Key }[] = []; onLang(() => nama.forEach(k => tulis(k.n, t(k.baru))), signal)
  signal.addEventListener('abort', () => { ajar.remove(); lewati.remove(); for (const k of semua) document.body.classList.remove(k); for (const id of ['bank', 'brake', 'rear']) $(id).className = 'ngarai'; $('flare').className = ''; nama.forEach(k => tulis(k.n, t(k.lama))); danger(false); water(0); radio.patient = false })
  const alat = {
    amber, hitam, putih, debu, papan, jam, lewati, dunia,
    /** kelas di body yang ikut dibersihkan saat keluar */ kelas(k: string, on: boolean) { semua.add(k); body.toggle(k, on) },
    /** ganti nama tombol selama misi ini */ namai(id: string, lama: Key, baru: Key) { const n = $(id).querySelector('.tb-nama')!; n.classList.remove('kenal'); nama.push({ n, lama, baru }); tulis(n, t(baru)) },
    tambah(...n: HTMLElement[]) { n.forEach(k => dunia.insertBefore(k, hitam)) },
    hati(hp: number, dari: number) { if (hearts.length !== dari) { hearts = Array.from({ length: dari }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < hp ? 'on' : '' }) },
    /** papan tugas di kiri atas: satu tujuan, satu meter (0..1, kosong = tanpa meter), satu baris kecil */
    tugas(w: string | null, isi?: number, tanda = '', ket = '', panas = false) { papan.hidden = w === null; if (w === null) return; tulis(judul, w); meter.hidden = isi === undefined; if (isi !== undefined) { meter.style.setProperty('--k', `${Math.round(isi * 100)}%`); meter.classList.toggle('hot', panas); tulis(angka, tanda) } kecil.hidden = !ket; tulis(kecil, ket) },
    /** papan latihan: satu langkah pada satu waktu */
    ajar(langkah: { n: number; dari: number; judul: Key; isi: Key; beres?: boolean } | null) { isiAjar = langkah && (() => { tulis(aKe, t('f5.langkah', { n: langkah.n, of: langkah.dari })); tulis(aJudul, t(langkah.beres ? 'f5.bagus' : langkah.judul)); aIsi.hidden = !!langkah.beres; tulis(aIsi, t(langkah.isi)); ajar.classList.toggle('beres', !!langkah.beres) }); ajar.hidden = !langkah; alat.kelas('f5-latih', !!langkah); isiAjar?.() },
    set padaLewatiLatihan(f: () => void) { lewatiLatihan = f }, set padaLewati(f: () => void) { lewatiFilm = f },
    /** tombol yang ditahan */
    tahan(id: string, key: string, set: (on: boolean) => void) { const n = $(id); n.addEventListener('pointerdown', e => { n.setPointerCapture((e as PointerEvent).pointerId); set(true) }, { signal }); for (const k of ['pointerup', 'pointercancel']) n.addEventListener(k, () => set(false), { signal }); addEventListener('keydown', e => { if (e.code === key) set(true) }, { signal }); addEventListener('keyup', e => { if (e.code === key) set(false) }, { signal }); addEventListener('blur', () => set(false), { signal }) },
    /** kumpulan penanda yang dipakai ulang tiap bingkai: mulai(), lalu pasang() sebanyak yang perlu, lalu selesai() */
    penanda(max: number) {
      const list = Array.from({ length: max }, () => { const n = el('span'); n.hidden = true; dunia.insertBefore(n, jam); return n }); let k = 0
      return { mulai() { k = 0 }, pasang(rig: Rig, cls: string, p: THREE.Vector3, w = '', tepi = true, inset: [number, number] = [190, 120]) { const n = list[k++]; if (!n) return null; const c = n.classList.contains('edge') ? `${cls} edge` : cls; if (n.className !== c) n.className = c; tulis(n, w); rig.pin(n, p, tepi, inset); return n }, selesai() { for (; k < max; k++) list[k].hidden = true } }
    },
    /** cahaya bercincin: bola yang datang, cincin di sekitar jet, bunyi, dan tombol Roll yang menyala */
    cincin(rig: Rig, tune: () => Jendela & { cue: boolean }, level: () => string) {
      const { scene, uniforms, fx } = rig, rings: Record<string, ReturnType<typeof makeRing>> = {}, back = new THREE.Vector3(); let alarm = false, bip = 0, dalam = false
      const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(3.4); orb.add(halo); orb.visible = false; scene.add(orb)
      const ringOf = () => (rings[level()] ??= (() => { const r = makeRing(uniforms, tune()); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
      return {
        orb, mulai() { bip = 0; dalam = false; beep(392, 0.4, 0.05, 523) }, lolos() { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30); rig.shake = Math.max(rig.shake, 0.25) },
        step(dt: number, n: Cahaya, sunyi = false) {
          orb.visible = n.ada; if (n.ada) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) } if (n.live !== alarm) danger((alarm = n.live))
          if (!n.live || sunyi) return; const now = n.now(tune()); if ((bip -= dt) < 0) { bip = now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (now && !dalam) { dalam = true; buzz(70) }
        },
        /** panggil sebelum rig.draw. Hasilnya: cincin sedang tampil */
        gambar(n: Cahaya | null, jet: THREE.Vector3) { const on = !!n?.live && n.tti < 2.6; for (const k in rings) rings[k].ring.visible = false; alat.kelas('ms-ring', on); if (on) { const r = ringOf(); onScreen(rig.camera, jet, back); r.ring.visible = true; r.uniforms.uAt.value.set(back.x, back.y); r.uniforms.uTti.value = Math.max(0, n!.tti) } return on },
        diam() { orb.visible = false; if (alarm) danger((alarm = false)); for (const k in rings) rings[k].ring.visible = false; alat.kelas('ms-ring', false) },
      }
    },
  }
  return alat
}
export type Alat = ReturnType<typeof makeAlat>

/** alat uji: jalankan misi cepat sampai syaratnya terpenuhi, lalu bekukan gambarnya. &lagi=0.5 = sekian detik sesudahnya, &lihat=x,y,z,a,b,c = kamera bebas. Acara 'uji-maju' memajukan 1/20 detik untuk rekaman */
export function beku(rig: Rig, q: URLSearchParams, o: { maju(dt: number): void; draw(): void; ambil(): boolean; info(): object }) {
  const maju = () => { rig.time = rig.uniforms.uTime.value += 1 / 60; o.maju(1 / 60) }; let sejak = -1; const lagi = Number(q.get('lagi') ?? 0); o.draw()
  for (let i = 0; i < 60 * 500; i++) { maju(); if (sejak < 0 && o.ambil()) sejak = 0; if (sejak >= 0 && (sejak += 1 / 60) >= lagi) break }
  addEventListener('uji-maju', () => { for (let i = 0; i < 3; i++) maju(); o.draw() }); o.draw()
  if (q.has('lihat')) { const [x, y, z, a, b, c] = q.get('lihat')!.split(',').map(Number); rig.camera.position.set(x, y, z); rig.camera.lookAt(a, b, c); rig.camera.fov = 50; rig.lens(); rig.uniforms.uCam.value.copy(rig.camera.position); rig.renderer.render(rig.scene, rig.camera) }
  document.body.dataset.ready = JSON.stringify({ ...o.info(), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
  return { idle() {}, start() {}, retry() {}, pause() {} }
}
