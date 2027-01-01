// Perlengkapan bersama tiap misi: dunia, Pipit, kamera kejar, HUD, dan loop gambar. Aturan dan benda khasnya ada di folder misi.
import * as THREE from 'three'
import { onScreen } from '../enemies'
import { damp, lerp, type Flight } from '../flight'
import { makeFx } from '../fx'
import type { Rencana } from '../bangunan'
import { makeUniforms, setMapSize, setTheme, type Theme } from '../glsl'
import { t } from '../i18n'
import { makeInput } from '../input'
import type { Siang } from '../langit'
import type { Rancangan } from '../pesawat/fase3/alat'
import { makeJet, type Skin } from '../jet'
import { makeSea } from '../sea'
import { makeSky } from '../sky'
import { cincin } from '../tombol'
import { beep, buzz, engine, hurtSound, listen, setVoice, whoosh } from '../sound'
import { $, makeStage } from '../stage'
import { makeTerrain, setDune, setAkhir, setLapis, setQuality, setSnow } from '../terrain'
import { buildWorld, heightAt, type Bare, type Shape } from '../world'
import type { MissionHost } from './missions'
import type { Code } from './naskah.gen'
import { tertahan } from '../layar'
import type { PipitEngine } from './pipit'

export const FOV = 58
export const put = (id: string, text: string) => { const n = $(id); if (n.textContent !== text) n.textContent = text }

export interface RigSetup {
  /** jarak kabut menutup penuh (m); bawaannya setengah petak */ kabut?: number
  shape: Shape; bare?: Bare; /** bangunan pulau dan akademi */ plan?: Rencana; /** semua lampu bangunan padam */ gelap?: boolean; /** pesawat pemain: nama lama, atau rancangan Fase 3 */ skin?: Skin | Rancangan; /** warna ekor */ tail?: string; size?: number; theme?: Theme; /** langit biru sesudah perisai runtuh, untuk tema siang dan fajar */ langit?: Siang; /** medan bersalju; angka = hanya di atas ketinggian itu (m) */ snow?: boolean | number; /** tinggi lautan pasir kelabu, misi 2.2 */ dune?: { h: number; x: number; z: number; r: number }
  /** jet pemain sekarang; berganti tiap percobaan */
  flight(): Flight
  /** cahaya langit yang memantul ke dinding teduh, 0..1 */ pantul?: number; /** warna batu berlapis, dibuat sesudah temanya dipasang */ lapis?(): string; /** warna medan khusus, GLSL yang mengisi col (setAkhir di terrain.ts) */ medan?(): string
  /** true = pemain boleh roll */
  canRoll(): boolean
  /** misi ini punya kamera atas */ top?: boolean
  /** jalur sempit: kamera maju mendekati jet kalau ada batu di belakang, tidak naik ke atasnya */ tight?: boolean
  missile?(): void
  flare?(): void
  /** tombol Roll dipakai untuk hal lain di misi ini, misalnya mengayun beban */
  swing?(): boolean
  /** roll benar-benar dimulai */
  rolled?(): void
  /** true = Roll jalan begitu tombol ditekan, tidak menunggu jari diangkat */
  urgent?(): boolean
}
export function makeRig({ signal, radio }: MissionHost, set: RigSetup) {
  const camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 3, 20000), stage = makeStage(camera, signal)
  if (!stage) return null
  const { renderer, el } = stage
  setTheme(set.theme ?? 'senja', set.langit); setMapSize(12288, set.kabut, set.pantul); setLapis(set.lapis?.() ?? ''); setAkhir(set.medan?.() ?? ''); setQuality(2); setDune(set.dune?.h ?? 0, set.dune ?? null); setSnow(!!set.snow, typeof set.snow === 'number' ? set.snow : -99)
  const world = buildWorld(set.shape, set.plan?.bare ?? set.bare), uniforms = makeUniforms(world), scene = new THREE.Scene()
  makeSky(scene, uniforms); makeSea(scene, uniforms)
  const updateTerrain = makeTerrain(scene, world, uniforms), jet = makeJet(scene, uniforms, set.skin ?? 'pipit', set.tail), fx = makeFx(scene, uniforms)
  const updateHouses = set.plan?.pasang(scene, uniforms, set.gelap)
  jet.group.scale.setScalar(set.size ?? 1.9); let coughing = false; setVoice((set.skin ?? 'pipit') === 'pipit' ? 'pipit' : 'jet'); signal.addEventListener('abort', () => setVoice('jet'))
  const panas = cincin('fire', 1), input = makeInput(el, $('fire'), $('view'), $('missile'), $('flare'), { roll: () => { if (set.swing) { if (set.swing()) whoosh(); return } if (set.canRoll() && set.flight().roll()) { whoosh(); set.rolled?.() } }, missile: () => set.missile?.(), flare: () => set.flare?.(), heading: () => set.flight().yaw, urgent: () => set.urgent?.() ?? false, noCockpit: true, noTop: !set.top }, signal)
  const eul = new THREE.Euler(0, 0, 0, 'YXZ'), off = new THREE.Vector3(), v = new THREE.Vector3(), camP = new THREE.Vector3(), camQ = new THREE.Quaternion(), said = new Set<Code>()
  let camYaw = 0, camPitch = 0, camRoll = 0, sayT = 0, orbit = 0, smoke = 0

  const ukur = new URLSearchParams(location.search).has('ukur') // tools/uji-hidung.cjs
  const rig = {
    world, camera, renderer, el, scene, uniforms, jet, fx, input, time: 0, shake: 0, paused: false,
    /** damar yang merambat di tiap jenis bangunan */ wrap: updateHouses?.wrap,
    /** 1..0: permainan mulai pelan lalu ke laju biasa, sesudah adegan di tengah misi */ ease: 0,
    /** tulisan besar sesaat di tengah atas */
    msg(text: string, good: boolean, sec = 1.2) { const m = $('msg'); m.textContent = text; m.className = good ? 'good' : 'bad'; sayT = sec },
    get talking() { return sayT > 0 },
    /** ucapkan sekali saja per percobaan penuh; mengulang tidak mengulang obrolan */
    say(codes: Code[], soon = false) { const fresh = codes.filter(c => !said.has(c)); if (!fresh.length) return; fresh.forEach(c => said.add(c)); radio.say(fresh, soon) },
    forget() { said.clear() },
    clear() { radio.clear(); $('msg').textContent = ''; sayT = 0; rig.shake = 0 },
    cough() { rig.msg(t('m11.cough'), false, 1.8); beep(180, 0.3, 0.06, 90); buzz([60, 40, 60]); rig.shake = Math.max(rig.shake, 0.5) },
    /** kamera tepat di belakang jet, tanpa sisa gerak */
    snap() { camYaw = set.flight().yaw; camPitch = camRoll = 0; jet.trailReset() },
    turnBack() { camYaw += Math.PI },
    pose(dt: number, shiver = 0) {
      const f = set.flight(), g = jet.group, a = Math.sin(rig.time * 38) * 0.06 * shiver
      g.position.copy(f.pos); g.position.y += a; g.rotation.set(f.pitch, f.yaw - f.turn * 0.12, f.bank + f.spin + a * 0.05)
      // roda Pipit: keluar saat diam di landasan, masuk sesudah lepas landas. Gambarnya diangkat supaya bannya pas di tanah; letak terbangnya sendiri tidak berubah
      const high = f.pos.y - Math.max(0, heightAt(f.pos.x, f.pos.z)); jet.gear.visible = (set.skin ?? 'pipit') === 'pipit' && high < 16 && (jet.gear.visible || f.speed < 5); if (jet.gear.visible) g.position.y += 1.7 * Math.min(1, Math.max(0, (16 - high) / 9))
      jet.trailStep(dt)
    },
    /** bagian langkah yang sama di semua misi: waktu, pesan, efek, dan kamera */
    tick(dt: number) {
      const f = set.flight()
      const k = f.knocked; if (k) { fx.scrape(f.pos, v.set(k.nx, k.ny, k.nz).clone(), f.vel, 20); rig.shake = Math.max(rig.shake, 0.7); hurtSound(); buzz([60, 30, 40]) } // membentur bangunan
      radio.step(dt); fx.step(dt); rig.shake = Math.max(0, rig.shake - dt * 1.9)
      if (sayT > 0 && (sayT -= dt) <= 0) $('msg').textContent = ''
      camYaw += Math.atan2(Math.sin(f.yaw - camYaw), Math.cos(f.yaw - camYaw)) * damp(4.6, dt); camPitch = lerp(camPitch, f.pitch * 0.75, damp(3.5, dt)); camRoll = lerp(camRoll, f.bank * 0.42, damp(3.5, dt))
    },
    /** asap mesin tua saat panas */
    exhaust(dt: number, m: PipitEngine, always = false) { smoke -= dt; if (smoke < 0 && (m.heat > 0.78 || m.cough || always)) { smoke = m.cough ? 0.05 : 0.16; fx.damaged(v.set(0, 0, 8.6).applyMatrix4(jet.group.matrixWorld), m.cough > 1.6) } },
    /** kamera menu: rendah, berayun pelan di sekitar jet yang parkir di ketinggian y */
    orbit(dt: number, y: number) {
      const p = set.flight().pos, a = 0.62 + Math.sin((orbit += dt) * 0.12) * 0.3
      camera.position.set(p.x + Math.cos(a) * 40, y + 9, p.z + Math.sin(a) * 40); camera.lookAt(v.set(p.x + 8, p.y + 5, p.z)); camera.fov = 50; rig.lens(); jet.reticle.visible = false
    },
    /** look 0..1 = kamera naik dan menunduk, supaya permukaan di depan jet lebih terlihat */
    chase(tremble = 0, look = 0) {
      const f = set.flight()
      camera.fov = FOV + f.burn * 7; camQ.setFromEuler(eul.set(camPitch - 0.07 - look * 0.085, camYaw, camRoll))
      camP.copy(f.pos).add(off.set(0, 9 + look * 5, 45 + f.burn * 8).applyQuaternion(camQ)); if (set.tight) for (let k = 0; k < 7 && heightAt(camP.x, camP.z) > camP.y - 5; k++) camP.lerp(f.pos, 0.13)
      else camP.y = Math.max(camP.y, Math.max(0, heightAt(camP.x, camP.z)) + 8)
      const s = rig.shake * rig.shake * 3 + f.burn * 0.2 + tremble
      camera.position.copy(camP); camera.quaternion.copy(camQ); camera.position.x += Math.sin(rig.time * 61) * s; camera.position.y += Math.sin(rig.time * 73 + 1) * s; rig.lens()
    },
    lens() { camera.updateProjectionMatrix(); camera.updateMatrixWorld() },
    reticle(on: boolean) { const f = set.flight(); jet.reticle.visible = on; jet.reticle.position.set(0, 0, -700).applyEuler(eul.set(f.pitch - f.sy * 0.2, f.yaw - f.sx * 0.42, 0)).add(f.pos) },
    /** tempel elemen HUD ke titik dunia; edge = menempel ke tepi kalau di luar layar */
    pin(n: HTMLElement, p: THREE.Vector3, edge: boolean, /** sisa tepi kiri dan kanan yang dipakai panel, untuk yang di luar layar */ inset: [number, number] = [0, 0]) {
      const ok = onScreen(camera, p, v)
      n.hidden = !ok && !edge; if (n.hidden) return
      const x = ((v.x + 1) * innerWidth) / 2, m = ok ? 0 : Math.max(52, n.offsetWidth / 2 + 8) // tulisan di tepi jangan terpotong
      n.classList.toggle('edge', !ok); n.style.transform = `translate(${Math.min(innerWidth - m - (ok ? 0 : inset[1]), Math.max(m + (ok ? 0 : inset[0]), x))}px,${((1 - v.y) * innerHeight) / 2}px) translate(-50%,-50%)`
    },
    /** gambar satu frame, termasuk tombol burner */
    draw(m: PipitEngine) {
      const f = set.flight(), fire = $('fire'); coughing = m.cough > 0
      jet.u.uBurn.value = m.cough ? 0.05 + 0.4 * Math.random() : f.burn * 0.9; jet.u.uGround.value.y = Math.max(0, heightAt(f.pos.x, f.pos.z)); uniforms.uCam.value.copy(camera.position)
      fire.className = m.cough ? 'cough' : ''; panas(0, m.cough ? 1 : m.heat)
      updateTerrain(camera.position); updateHouses?.(camera.position); if (ukur) (window as unknown as { adegan: object }).adegan = { scene, camera, jet: jet.group, time: rig.time }; renderer.render(scene, camera)
    },
    /** state: isi data-state untuk alat uji. quiet = mesin tidak berbunyi. main = turunkan kualitas kalau berat */
    run(o: { step(dt: number): void; frame(): void; quiet(): boolean; playing(): boolean; burn(): number; top?(): number; state(): object; speed: number }) {
      let last = performance.now(), frames = 0, mark = last, slow = 0, quality = 2
      requestAnimationFrame(function frame(now) {
        if (signal.aborted) return
        const stop = rig.paused || !$('panel').hidden || tertahan(), real = stop ? 0 : Math.min(0.05, Math.max(0, now - last) / 1000), dt = real * (1 - 0.7 * rig.ease); last = now; rig.ease = Math.max(0, rig.ease - real / 1.6)
        if (dt) for (let k = 0; k < o.speed; k++) { rig.time += dt; uniforms.uTime.value = rig.time; o.step(dt) }
        if (document.body.classList.contains('ms-manga') || document.body.classList.contains('ms-hanggar')) { requestAnimationFrame(frame); return } // tertutup penuh oleh cutscene atau hanggar: jangan menguras baterai
        o.frame(); frames++
        listen(camera); engine(o.burn(), set.flight().turn, 0, o.top?.() ?? 0, stop || o.quiet(), undefined, coughing)
        if (now - mark > 1000) {
          const fps = Math.round((frames * 1000) / (now - mark)); frames = 0; mark = now
          slow = fps < 40 && o.playing() && !stop ? slow + 1 : 0
          if (slow >= 3 && quality > 0) { setQuality(--quality); slow = 0 }
          $('fps').textContent = `${fps} fps${quality < 2 ? ` / ${t('hud.lite', { n: 2 - quality })}` : ''}`
          el.dataset.state = JSON.stringify({ ...o.state(), tris: renderer.info.render.triangles, calls: renderer.info.render.calls, quality })
        }
        requestAnimationFrame(frame)
      })
    },
  }
  return rig
}
export type Rig = NonNullable<ReturnType<typeof makeRig>>
