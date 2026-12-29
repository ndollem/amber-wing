// Misi 6.5 Siap?: berpamitan, delapan gerbang dari misi pertama, satu cincin, dan dua akhir. Tidak ada senjata, HUD, musuh, gagal, atau bintang.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { Flight, PIPIT, type Input } from '../../flight'
import { t, type Key } from '../../i18n'
import { rakit, type Rancangan } from '../../pesawat/fase3/alat'
import { USULAN } from '../../pesawat/bentuk'
import { cat } from '../../pesawat/cat'
import { soloOutline } from '../../jet'
import { LAMPU_TERAS } from '../../pesawat/fase6/akhir'
import { BENIH } from '../../pesawat/fase6/laut'
import { HANA, KERUMUNAN, LARAS, MARSEKAL, SEKAR, TOGAR, WULAN } from '../../pesawat/fase6/orang'
import { makeRing } from '../../ring'
import { beep, buzz, flyby, hush, water, whoosh } from '../../sound'
import { SUN, heightAt, smooth } from '../../world'
import { denah } from '../m11/bangunan'
import { RUNWAY, academy, cleared, makeLine, type Line } from '../m11/course'
import { makeGate } from '../m11/view'
import type { MissionHost } from '../missions'
import type { Code } from '../naskah.gen'
import { WHO } from '../radio'
import { pilih, pilihan } from '../save'
import { akhirPenjaga, akhirSiap, type Akhir } from './akhir'
import { bingkai, el, tulis, type Run6 } from './bingkai'
import { makeFajar } from './fajar'
import { beda, sudutKe } from './tempur'

type G = Record<string, { value: number }>
const INGAT: Record<number, Code> = { 0: '6.5-09', 2: '6.5-10', 5: '6.5-11' }, TTI = 4.3, LAMA_CINCIN = 15, JENDELA = { late: 0.35, early: 0.95 }
class Siap implements Run6 {
  f = new Flight({ ...PIPIT }); hp = 0; maxHp = 0; time = 0; phase = 'pamit'; checkpoint = 0; t = 0; gerbang = 0; line: Line | null = null; /** sisa detik di cincin */ tti = 9; dijawab: 'siap' | 'penjaga' | null = null
  on = { gerbang: (_: number) => {}, mati: () => {}, cincin: () => {}, pita: () => {}, jawab: (_: 'siap' | 'penjaga') => {} }; private pita = false
  get flying() { return this.phase === 'terbang' || (this.phase === 'cincin' && !this.dijawab) }
  reset(_: Level, dari = 0) { this.f = new Flight({ ...PIPIT, margin: 40 }); this.time = this.t = this.gerbang = 0; this.phase = ['pamit', 'terbang', 'cincin'][dari]; this.tti = 9; this.dijawab = null; this.pita = false; if (this.line) this.letak(dari) }
  letak(dari: number) { const L = this.line!, g = dari === 2 ? L.gates[7] : L.gates[0], i = Math.max(0, Math.round((g.s - (dari === 2 ? -260 : 760)) / 10)); this.f.pos.set(L.x[i], Math.max(L.y[i], 90), L.z[i]); this.f.yaw = L.yaw[i]; if (dari === 2) { this.gerbang = 8; this.f.pos.y = 190 } }
  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.phase === 'pamit') return; if (this.phase === 'terbang') {
      this.time += dt; const g = this.line!.gates[this.gerbang]; f.step(dt, { ...inp, burner: false }); if (!g) return; const dx = g.x - f.pos.x, dz = g.z - f.pos.z, L = Math.hypot(dx, dz), maju = -Math.sin(g.yaw) * dx - Math.cos(g.yaw) * dz; const s = beda(sudutKe(f.pos, new THREE.Vector3(g.x, 0, g.z)), f.yaw); f.yaw += s * dt * (Math.abs(inp.x) < 0.15 ? 0.45 : 0.08) * (L > 160 ? 1 : 0); if (Math.abs(inp.y) < 0.15) f.pos.y += (Math.max(70, g.y) - f.pos.y) * dt * 0.25
      if (maju < 12 && L < 420) { this.gerbang++; this.on.gerbang(this.gerbang - 1); if (this.gerbang === 8) this.on.mati() } if (this.gerbang === 8 && this.t > 0) { this.phase = 'layang'; this.t = 0 } return }
    if (this.phase === 'layang' || this.phase === 'cincin') { // tanpa mesin: melayang pelan ke arah matahari terbit
      const arah = Math.atan2(-SUN.x, -SUN.z); f.power = 0.72; f.step(dt, { ...inp, x: inp.x * 0.35, y: inp.y * 0.2, burner: false }); f.yaw += beda(arah, f.yaw) * dt * 0.35; const y = Math.max(0, heightAt(f.pos.x, f.pos.z)); f.pos.y += ((this.phase === 'cincin' ? 150 : 170) + y * 0.6 - f.pos.y) * dt * 0.3
      if (this.phase === 'layang') { if (this.t > 13) { this.phase = 'cincin'; this.t = 0; this.tti = TTI; this.on.cincin() } return }
      if (this.dijawab) return; if (this.t > 3) this.tti -= (dt * TTI) / LAMA_CINCIN; if (!this.pita && this.tti < JENDELA.early) { this.pita = true; this.on.pita() } if (this.tti <= 0) { this.dijawab = 'siap'; this.t = 0; this.on.jawab('siap') } }
  }
  rolled() { if (this.phase === 'cincin' && !this.dijawab) { this.dijawab = 'penjaga'; this.t = 0; this.on.jawab('penjaga') } }
}
export function load(host: MissionHost) {
  const run = new Siap()
  return bingkai(host, run, { id: '6.5', kelas: 'f6-malam', polos: true, lepas: 0, sisa: 0, tanpaMatahari: true, tanpaMisil: true, rig: { shape: academy, bare: cleared, plan: denah(cleared), theme: 'petang', skin: 'pipit', size: 1.9 }, bot: () => { const inp: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }; return () => inp },
    rakit(b) {
      const { rig } = b, { scene, uniforms, camera, jet, fx } = rig, U = uniforms as never, v = new THREE.Vector3(), h = new THREE.Vector3(), line = (run.line = makeLine()), fajar = makeFajar(scene, uniforms), gates = line.gates.map((g, i) => makeGate(scene, uniforms, g, line.gates[i + 1])); gates.forEach((g, i) => { if (i % 3 === 1) g.mesh.rotation.z = (i % 2 ? 1 : -1) * 0.07 })
      const api: THREE.Object3D[] = []; jet.group.traverse(o => { if ((o as THREE.Mesh).geometry instanceof THREE.LatheGeometry) api.push(o) }); const [ex, ey, ez] = USULAN.pipit.engines[0], padam = new THREE.Mesh(new THREE.CircleGeometry(0.92, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color().setStyle('#2d1b30', THREE.LinearSRGBColorSpace), toneMapped: false })); padam.position.set(ex, ey, ez + 0.05); padam.scale.setScalar(USULAN.pipit.engines[0][3] ?? 0.62); jet.group.add(padam) // semburan mesin: padam sesudah gerbang kedelapan
      if (rig.wrap) for (const w of Object.values(rig.wrap as unknown as G)) w.value = 0.82
      const O = new THREE.Vector3(RUNWAY.x - 205, 0, RUNWAY.z + 50); O.y = heightAt(O.x, O.z) + 0.05; const grup = new THREE.Group(); grup.position.copy(O); scene.add(grup); const taruh = (r: Rancangan, x: number, z: number, a: number, s = 1) => { const m = rakit(U, r); m.position.set(x, 0, z); m.rotation.y = a; m.scale.setScalar(s); grup.add(m); return m }
      const bangun = pilihan()['5.2']?.front === 'terjun' ? 'laras' : 'togar', q = new URLSearchParams(location.search); type O6 = { id: string; nama: Key | null; siapa: string; m: THREE.Group; p: [number, number, number]; kode: Code[]; dulu?: boolean; sudah: boolean; u: { value: number } }
      const org = (id: string, siapa: string, r: Rancangan, x: number, z: number, a: number, kode: Code[], nama: Key | null = null, dulu = false): O6 => { const m = taruh(r, x, z, a); (m.userData.gerak as G).uRemang.value = 1; return { id, nama, siapa, m, p: [x, 1.55, z], kode, dulu, sudah: false, u: (m.userData.gerak as G).uBungkus } }
      const teras = taruh(LAMPU_TERAS, 7.6, -1.8, -0.35), P: O6[] = [org('hana', 'HANA', HANA, -5.2, 0.9, Math.PI - 0.25, ['6.5-03']), org('wulan', 'WULAN', WULAN, -1.6, 1.8, Math.PI, ['6.5-04']), org('bangun', bangun === 'laras' ? 'LARAS' : 'TOGAR', bangun === 'laras' ? LARAS : TOGAR, -9.2, -0.4, Math.PI - 0.6, []), org('marsekal', 'MARSEKAL', MARSEKAL, 7.6 + 2.05 * Math.cos(-0.35), -1.8 + 2.05 * Math.sin(0.35), -0.35 + Math.PI - 0.3, ['6.5-05']), org('lain', 'SEMUA', KERUMUNAN(18, 'selimut', 15, 4), -3.5, -6.2, Math.PI, [], 'm65.semua'), org('sekar', 'SEKAR', SEKAR, 3.6, 0.2, Math.PI + 0.35, ['6.5-06', '6.5-07', '6.5-08'], null, true)]; P[3].m.position.y = 0.08; P[4].p = [-4.5, 2.4, -6]
      const pg = USULAN.pipitParkir.geo(), pipit = new THREE.Group(); pipit.add(new THREE.Mesh(pg, cat(uniforms, USULAN.pipitParkir, '#d8452f')), new THREE.Mesh(pg, soloOutline(uniforms))); for (const m of pipit.children) m.frustumCulled = false; pipit.position.set(7.5, 2.5, -12); pipit.rotation.y = 2.3; grup.add(pipit)
      const lampu = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color().setStyle('#ffd98a', THREE.LinearSRGBColorSpace), toneMapped: false }), 46), M = new THREE.Matrix4(); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 2.5 + Math.sqrt(i) * 1.9; lampu.setMatrixAt(i, M.makeTranslation(Math.cos(a) * r - 0.5, 0.16, Math.sin(a) * r * 0.7 - 2)) } lampu.frustumCulled = false; grup.add(lampu)
      const benih = rakit(U, BENIH), aBenih = (benih.userData.gerak as G).uAkar, orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color().setStyle('#fff3cf', THREE.LinearSRGBColorSpace), toneMapped: false })), halo = new THREE.Mesh(orb.geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color().setStyle('#ffb93c', THREE.LinearSRGBColorSpace), side: THREE.BackSide, toneMapped: false })); halo.scale.setScalar(1.6); orb.add(halo); benih.visible = orb.visible = false; scene.add(benih, orb); const R = makeRing(uniforms, JENDELA); R.ring.visible = false; R.ring.frustumCulled = false; R.ring.renderOrder = 12; scene.add(R.ring)
      const tombol = el('button', 'f6-siap') as HTMLButtonElement, petunjuk = el('div', 'f6-petunjuk'), nama = P.map(() => el('button', 'f6-orang') as HTMLButtonElement), radioZ = el('button', 'f6-orang') as HTMLButtonElement; for (const n of [tombol, ...nama, radioZ]) { n.type = 'button'; n.hidden = true; document.body.append(n) } const lapis = el('i', 'f6-kilat'); lapis.style.background = '#f0a83a'; b.dunia.append(lapis, petunjuk); petunjuk.hidden = true
      let mode: 'jauh' | 'dekat' | 'menjawab' | 'cahaya' | 'habis' = 'jauh', siapa: O6 | null = null, mt = 0, zainab = false, akhir: Akhir | null = null, amber = 0, tutup = 0, sempit = 42, tanya6 = false; const camP = new THREE.Vector3(), camL = new THREE.Vector3(), mauP = new THREE.Vector3(), mauL = new THREE.Vector3()
      host.signal.addEventListener('abort', () => { for (const n of [tombol, ...nama, radioZ]) n.remove(); akhir?.lepas(); document.body.classList.remove('f6-cincin') }); const sentuh = (n: HTMLElement, f: () => void) => n.addEventListener('pointerdown', e => { e.stopPropagation(); if (rig.paused || b.mode !== 'main') return; f() }, { signal: host.signal })
      const mulaiJawab = (o: O6 | null, kode: Code[]) => { siapa = o; if (kode.length) host.radio.say(kode, true); mode = 'menjawab'; mt = 0 }
      sentuh(tombol, () => { if (akhir) { akhir.tekan?.(); return } if (mode !== 'dekat' || !siapa) return; tombol.hidden = true; beep(523, 0.5, 0.04); buzz(20); mulaiJawab(siapa, siapa.dulu ? [] : siapa.kode) }); sentuh(radioZ, () => { if (mode !== 'jauh') return; zainab = true; mulaiJawab(null, ['6.5-02']) })
      nama.forEach((n, i) => sentuh(n, () => { const o = P[i]; if (mode !== 'jauh' || o.sudah) return; siapa = o; mode = 'dekat'; mt = 0; if (o.dulu) host.radio.say(o.kode, true); beep(700, 0.05, 0.03) }))
      run.on = { gerbang: i => { beep(660, 0.12, 0.03, 880); gates.forEach((g, k) => { g.u.uState.value = k === run.gerbang ? 1 : 0 }); if (INGAT[i]) b.say([INGAT[i]]); if (i % 2) flyby() }, mati: () => { rig.shake = 0.5; beep(180, 0.3, 0.06, 90); buzz([60, 40, 60]); benih.visible = true; benih.position.copy(run.f.pos); benih.scale.setScalar(2.2); aBenih.value = 0; hush(true) }, cincin: () => { document.body.classList.add('f6-cincin'); water(0) }, pita: () => { host.radio.say(['6.5-12'], true); buzz(50) },
        jawab: a => { document.body.classList.remove('f6-cincin'); tutup = 0; const d = pilihan()['6.5'] ?? {}; pilih('6.5', { ...d, [a]: true }); if (a === 'penjaga') { whoosh(); host.radio.clear(); host.radio.say(['6.5-18']) } else { host.radio.clear(); host.radio.say(['6.5-13']) } } }
      const selesaiAkhir = () => { akhir?.lepas(); akhir = null; b.film = false; b.lewati = null; tombol.hidden = true; hush(false); b.menang(0.01, () => ({ stars: [true, true, true], akhir: run.dijawab ?? 'siap' })) }
      const pilihDekat = () => { if (!siapa) return; const [x, , z] = siapa.p, kerumun = siapa.id === 'lain', j = kerumun ? 12 : 4.5; mauP.copy(O).add(v.set(x + (kerumun ? 0 : 0.7), kerumun ? 3.4 : siapa.id === 'marsekal' ? 1.35 : 1.55, z + j)); mauL.copy(O).add(v.set(x + (kerumun ? 0 : 0.1), kerumun ? 1.1 : siapa.id === 'marsekal' ? 0.95 : 1.28, z)) }
      return {
        mulai(_, dari) { akhir?.lepas(); akhir = null; for (const o of P) { o.sudah = false; o.u.value = 0 } zainab = false; siapa = null; mode = dari ? 'habis' : 'jauh'; mt = 0; amber = tutup = 0; b.gelap = 1; benih.visible = orb.visible = R.ring.visible = false; gates.forEach((g, i) => { g.u.uState.value = i === run.gerbang ? 1 : 0 }); (teras.userData.gerak as G).uNyala.value = 0; document.body.classList.toggle('f6-cincin', dari === 2); mauP.copy(O).add(v.set(1.2, 3.4, 15.5)); mauL.copy(O).add(v.set(0.8, 1.2, -2)); camP.copy(mauP).add(v.set(-6, 3, 6)); camL.copy(mauL); uniforms.uClear.value = dari ? 0.04 : 0.14; fajar.uGaris.value = dari ? 0.8 : 0; fajar.uSilau.value = 0; fajar.uNaik.value = -0.2; jet.group.visible = dari > 0; hush(true); if (q.has('akhir')) { run.phase = 'cincin'; run.dijawab = q.get('akhir') as 'siap'; run.t = 6; amber = 1 } },
        latar() { akhir?.lepas(); akhir = null; for (const n of [tombol, ...nama, radioZ]) n.hidden = true; uniforms.uClear.value = 0.1; fajar.uGaris.value = 0.6; fajar.uSilau.value = 0; if (run.line) { run.letak(1); jet.group.visible = true } },
        step(dt, T) {
          if (akhir) { if (akhir.step(dt, T)) selesaiAkhir(); return } mt += dt; b.gelap = Math.max(0, b.gelap - dt * 0.7)
          if (run.phase === 'pamit') {
            if (mode === 'jauh') { mauP.copy(O).add(v.set(1.2 + Math.sin(T * 0.13) * 0.8, 3.4, 15.5)); mauL.copy(O).add(v.set(0.8, 1.2, -2)) } else if (mode !== 'habis') pilihDekat()
            if (mode === 'dekat' && siapa) { const siap = siapa.dulu ? mt > 2 && !host.radio.busy : mt > 1.1; if (siap) tombol.hidden = false }
            if (mode === 'menjawab' && mt > 0.9 && !host.radio.busy) { if (!siapa) { mode = 'jauh' } else { mode = 'cahaya'; mt = 0; if (siapa.id === 'marsekal') { (teras.userData.gerak as G).uNyala.value = 1; beep(1200, 0.03, 0.03) } b.mekar.di(v.copy(O).add(h.set(siapa.p[0], 1, siapa.p[2])), siapa.id === 'lain' ? 11 : 2.4); beep(523, 1.6, 0.035, 659) } }
            if (mode === 'cahaya' && siapa) { siapa.u.value = Math.min(1, mt / 2.8); if (mt > 3.6) { siapa.sudah = true; const akhirnya = siapa.id === 'sekar'; siapa = null; mode = akhirnya ? 'habis' : 'jauh'; mt = 0 } }
            if (mode === 'habis') { mauP.copy(O).add(v.set(5, 2.2, 9)); mauL.copy(O).add(v.set(6, 1.6, -9)); if (mt > 4) b.gelap = Math.min(1, b.gelap + dt * 1.4); if (mt > 5.4) { run.phase = 'terbang'; run.t = 0; run.letak(1); jet.group.visible = true; rig.snap(); b.gelap = 1; mode = 'habis' } }
            const k = 1 - Math.exp(-dt * 2.1); camP.lerp(mauP, k); camL.lerp(mauL, k); return }
          // fajar: garis jingga tumbuh selama terbang
          if (run.phase === 'terbang') { fajar.uGaris.value = Math.min(1, 0.25 + run.gerbang * 0.1); uniforms.uClear.value += (0.05 + 0.02 * run.gerbang - uniforms.uClear.value) * dt * 0.5; return }
          if (run.phase === 'layang') { const k = run.t; benih.position.y = Math.max(1, benih.position.y - (20 + 14 * k) * dt); benih.position.z -= 0; if (benih.position.y <= 1.5) { if (!aBenih.value) { fx.water(benih.position.x, benih.position.z); beep(330, 1.6, 0.05, 660) } benih.scale.setScalar(9); aBenih.value = Math.min(1, aBenih.value + dt / 3.4) } if (k > 7.6 && !tanya6) { tanya6 = true; beep(1480, 0.42, 0.045, 1480); setTimeout(() => { if (!host.signal.aborted) beep(1110, 0.7, 0.045, 1108) }, 520) } fajar.uSilau.value = smooth(5, 13, k) * 0.95; fajar.uNaik.value = -0.2 + 0.32 * smooth(4, 13, k); uniforms.uClear.value += (0.3 - uniforms.uClear.value) * dt * 0.3; return }
          tanya6 = false; const k = run.t, madu = smooth(1, 13, run.dijawab ? 13 : k); uniforms.uClear.value = 0.3 + 0.7 * madu; fajar.uSilau.value = 0.95 * (1 - madu); fajar.uNaik.value = 0.12 + 0.12 * madu; fajar.uSisa.value = 0.02
          orb.visible = true; const jauh = run.dijawab === 'penjaga' ? 60 : Math.max(0, run.tti / TTI) * 900 + 14; v.set(-Math.sin(run.f.yaw), 0.42, -Math.cos(run.f.yaw)).normalize(); orb.position.copy(run.f.pos).addScaledVector(v, jauh); orb.scale.setScalar(4 + 2 * Math.sin(T * 0.9) * 0.2)
          if (run.dijawab) { const siap = run.dijawab === 'siap'; if (siap) amber = Math.min(1, amber + dt / 3.2); if (run.t > (siap ? 7 : 9) && !host.radio.busy) { tutup += dt; b.gelap = siap ? 0 : Math.min(1, tutup / 1.4); if (tutup > (siap ? 0.2 : 1.5)) { b.film = true; b.lewati = selesaiAkhir; b.gelap = 0; amber = 0; lapis.style.opacity = '0'; /* layar damarnya sekarang digambar adegan akhir sendiri */ akhir = siap ? akhirSiap(rig, b.dunia, { x: RUNWAY.x, z: RUNWAY.z }) : akhirPenjaga(rig, b.dunia, on => { tulis(tombol, t('f6.siap')); tombol.hidden = !on }) } } }
        },
        kamera() { if (run.phase !== 'pamit') return false; camera.position.copy(camP); camera.lookAt(camL); sempit += ((mode !== 'jauh' && mode !== 'habis' && !!siapa && siapa.id !== 'lain' ? 29 : 42) - sempit) * 0.04; camera.fov = sempit; rig.lens(); return true },
        ganti() { if (!akhir) return false; akhir.gambar(); return true },
        draw(live) {
          tulis(tombol, t('f6.siap')); const jauh = b.mode === 'main' && run.phase === 'pamit' && mode === 'jauh' && mt > 1.5 && !rig.paused; petunjuk.hidden = !jauh || P.some(o => o.sudah); tulis(petunjuk, t('m65.sentuh')); const sisa = P.filter(o => !o.sudah)
          const letak: [number, number, number][] = []; P.forEach((o, i) => { const n = nama[i]; n.hidden = !jauh || o.sudah || (!!o.dulu && (sisa.length > 1 || !zainab)); if (n.hidden) return; tulis(n, o.nama ? t(o.nama) : WHO[o.siapa][document.documentElement.lang === 'en' ? 'en' : 'id']); n.style.setProperty('--who', WHO[o.siapa].color); v.copy(O).add(h.set(o.p[0], o.p[1] + 0.55, o.p[2])).project(camera); const w = n.offsetWidth, X = Math.min(innerWidth - w - 8, Math.max(8, ((v.x + 1) * innerWidth) / 2 - w / 2)); let Y = Math.max(64, ((1 - v.y) * innerHeight) / 2 - n.offsetHeight); for (const [a, c, d] of letak) if (X < a + d + 6 && X + w > a - 6 && Math.abs(Y - c) < 54) Y = Math.max(8, c - 54); letak.push([X, Y, w]); n.style.left = `${X}px`; n.style.top = `${Y}px` }); radioZ.hidden = !jauh || zainab; if (!radioZ.hidden) { tulis(radioZ, t('m65.radio')); radioZ.style.setProperty('--who', WHO.ZAINAB.color); radioZ.style.left = '14px'; radioZ.style.top = `${innerHeight - 66}px` } if (mode !== 'dekat' || run.phase !== 'pamit') tombol.hidden = true
          const nyala = run.phase === 'terbang' || b.mode === 'latar'; for (const m of api) m.visible = nyala; padam.visible = !nyala; grup.visible = run.phase === 'pamit' || b.mode === 'latar'; jet.group.visible = run.phase !== 'pamit'; R.ring.visible = b.mode === 'main' && run.phase === 'cincin' && !run.dijawab && run.tti < 9; if (R.ring.visible) { v.copy(run.f.pos).project(camera); R.uniforms.uAt.value.set(v.x, v.y); R.uniforms.uTti.value = Math.max(0, run.tti) } b.kilat = 0; lapis.style.opacity = amber.toFixed(3); void live; rig.reticle(false)
        }, state: () => ({ gerbang: run.gerbang, mode, siapa: siapa?.id, sudah: P.filter(o => o.sudah).length, tti: +run.tti.toFixed(2), dijawab: run.dijawab, akhir: !!akhir }),
      }
    } })
}
