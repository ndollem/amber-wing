// Gambar untuk tempur.ts: kapal pengejar, misil, titik cahaya, cincin, kotak bidik, dan penanda. Dipakai semua misi tempur sejak Fase 4.
import { searah } from './searah'
import * as THREE from 'three'
import { onScreen } from '../enemies'
import { makeRing } from '../ring'
import { beep, boom, buzz, danger, flyby, hurtSound, launch } from '../sound'
import { $ } from '../stage'
import { cincin } from '../tombol'
import { hullMat, seed } from './m21/view'
import { inMirror } from './mirror'
import type { Rig } from './rig'
import type { Tempur } from './tempur'

const el = (cls: string, tag = 'span') => { const n = document.createElement(tag); n.className = cls; return n }
/** bola cahaya tembakan Penjaga */
export function bolaCahaya(scene: THREE.Scene) { const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(3.2); orb.add(halo); orb.visible = false; inMirror(orb); scene.add(orb); return orb }

export function makeLayarTempur(rig: Rig, T: () => Tempur, { kapal = 12, besar = 13 } = {}) {
  const { scene, uniforms, jet, fx, camera } = rig, v = new THREE.Vector3(), p = new THREE.Vector3(), geo = seed(), kulit = hullMat(uniforms, false)
  const lambung = Array.from({ length: kapal }, () => { const m = new THREE.Mesh(geo, kulit); m.name = 'kapal'; m.scale.setScalar(besar); m.renderOrder = 6; m.rotation.order = 'YXZ'; m.visible = false; m.frustumCulled = false; inMirror(m); scene.add(m); return m })
  const pool = Array.from({ length: 8 }, () => { const m = jet.buildMissile(); m.scale.setScalar(2.4); m.visible = false; scene.add(m); return { m, puff: 0 } }), orb = bolaCahaya(scene)
  const rings: Record<string, ReturnType<typeof makeRing>> = {}, ringOf = () => (rings[T().tune.early] ??= (() => { const r = makeRing(uniforms, T().tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  const kotak = Array.from({ length: kapal }, () => el('ms-foe')), lock = el('ms-lock'), amber = el('ms-amber'); lock.append(document.createElement('b')); const isi = cincin('missile', T().penuh)
  let beepT = 0, inside = false, alarm = false, lockT = 0, amberT = 0
  return {
    /** untuk dimasukkan ke #ms-world */ nodes: [amber, ...kotak, lock], orb, lambung,
    ringing: () => !!T().shot?.live && T().shot!.tti < 2.6,
    /** bunyi dan getar yang sama di semua misi */
    pasang(o: Tempur['on'] = {}): Tempur['on'] { return { ...o,
      tembak: n => { beepT = 0; inside = false; beep(392, 0.4, 0.05, 523); o.tembak?.(n) }, hindar: n => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30); rig.shake = Math.max(rig.shake, 0.25); o.hindar?.(n) },
      kena: n => { hurtSound(); amberT = 1; rig.shake = 0.8; buzz([120, 50, 160]); o.kena?.(n) }, gores: e => { fx.flare(e.pos); boom('air', [e.pos.x, e.pos.y, e.pos.z]); o.gores?.(e) },
      jatuh: (e, mine) => { if (e.jenis !== 'kecil') { o.jatuh?.(e, mine); return } fx.kill(e.pos); boom('air', [e.pos.x, e.pos.y, e.pos.z]); if (mine) buzz(40); o.jatuh?.(e, mine) } } },
    tembak() { if (T().fire()) launch(); else beep(220, 0.1, 0.04) },
    bersih() { if (alarm) danger((alarm = false)); orb.visible = false; amberT = 0; for (const o of pool) o.m.visible = false; for (const m of lambung) m.visible = false },
    step(dt: number) {
      const a = T(), n = a.shot; lambung.forEach((m, i) => { const e = a.foes.filter(e => e.jenis === 'kecil')[i]; m.visible = !!e && !(e.state === 'jatuh' && e.t > 0.25); if (e) { m.position.copy(e.pos); m.rotation.set(0, e.yaw, e.bank); if (e.state !== 'jatuh') searah(m, dt) } })
      pool.forEach((o, i) => { const m = a.rockets[i]; o.m.visible = !!m; if (m) { o.m.position.copy(m.pos); o.m.lookAt(v.copy(m.pos).sub(m.dir)); if ((o.puff += dt) > 0.018) { o.puff = 0; fx.trail(m.pos) } } })
      orb.visible = !!n && !n.sunyi; if (n && !n.sunyi) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) } if (!!n?.live !== alarm) danger((alarm = !!n?.live))
      if (n?.live) { if ((beepT -= dt) < 0) { beepT = a.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2 * n.lambat)); if (a.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (a.now && !inside) { inside = true; buzz(70) } }
      if (a.lock >= 1 && lockT < 1) beep(1320, 0.05, 0.03); lockT = a.lock; amberT = Math.max(0, amberT - dt / 2)
    },
    /** live = sedang bertempur; tanda = kapal kecil diberi kotak */
    draw(live: boolean, tanda = true, /** pusat cincin, kalau bukan di jet pemain */ di?: THREE.Vector3) {
      const a = T(), ringing = live && !!a.shot?.live && a.shot.tti < 2.6, cls = document.body.classList; cls.toggle('ms-ring', ringing); amber.style.opacity = (amberT * 0.8).toFixed(3)
      const lain = live && tanda && !ringing ? a.foes.filter(e => e.jenis === 'kecil' && e.state !== 'jatuh' && e.state !== 'mundur' && e !== a.prey) : []; kotak.forEach((n, i) => { const e = lain[i]; if (!e) n.hidden = true; else rig.pin(n, p.copy(e.pos).setY(e.pos.y + 10), !e.ke, [178, 118]) })
      const prey = live ? a.prey : null; lock.hidden = !prey; if (prey) { rig.pin(lock, p.copy(prey.pos), false); lock.classList.toggle('on', a.lock >= 1); lock.style.setProperty('--k', `${Math.round(a.lock * 100)}%`) }
      isi(a.ammo, a.isi ? a.reload : 0); $('missile').className = a.ammo ? (prey && a.lock >= 1 ? 'now' : '') : 'wait'
      const r = ringOf(); for (const k in rings) rings[k].ring.visible = false; if (ringing) { r.ring.visible = true; onScreen(camera, di ?? a.f.pos, p); r.uniforms.uAt.value.set(p.x, p.y); r.uniforms.uTti.value = Math.max(0, a.shot!.tti) }
      return ringing
    },
    /** sesudah rig.draw: tombol Roll */
    tombol(live: boolean) { const a = T(); if (live && a.tune.cue && a.now && !a.f.rollWait) $('fire').className = 'now'; else if (live && a.f.rollWait > 0) $('fire').className = 'wait' },
  }
}
