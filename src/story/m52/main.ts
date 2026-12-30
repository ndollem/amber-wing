// Misi 5.2 Dua Front: pemain memilih satu dari dua panggilan di peta, lalu pesawatnya. Yang tidak dipilih jatuh. Kedua frontnya misi utuh dengan dunianya sendiri (depan.ts).
import { t } from '../../i18n'
import { loading } from '../../logo'
import { beep } from '../../sound'
import type { MissionHost, MissionStage } from '../missions'
import { pilihan, type Front } from '../save'
import type { Pesawat } from '../fase5/tempur'
import { loadFront } from './depan'
import { makePeta } from './peta'

export function load(host: MissionHost): MissionStage | null {
  const q = new URLSearchParams(location.search), dari = pilihan()['5.2']?.front; let front: Front = (q.get('front') as Front) ?? dari ?? 'tembok', pesawat: Pesawat = (q.get('pesawat') as Pesawat) ?? 'alap', hidup = new AbortController(), dalam: MissionStage | null = null, menunggu = false
  /** dunia front ini dilepas dulu sebelum yang lain dibuat, supaya memori HP tidak dobel */
  const buat = () => { hidup.abort(); hidup = new AbortController(); dalam = loadFront({ ...host, signal: hidup.signal, radio: host.radio, scene: host.scene, get win() { return host.win }, get fail() { return host.fail }, set win(f) { host.win = f }, set fail(f) { host.fail = f } }, front, pesawat) }
  host.signal.addEventListener('abort', () => hidup.abort()); buat(); if (!dalam) return null
  const peta = makePeta(host.signal)
  return {
    idle: () => { peta.tutup(); menunggu = false; dalam?.idle() },
    start(level, quick, from) {
      // percobaan ulang tetap di front yang sama; memilih lagi lewat lembar misi
      if ((quick && !menunggu) || q.has('front') || q.has('pilot')) { dalam?.start(level, quick, from); return }
      menunggu = true; dalam?.pause(true); peta.buka(front, pesawat, (f, p) => {
        const ganti = f !== front || p !== pesawat; front = f; pesawat = p; beep(700, 0.12, 0.05, 1050)
        const mulai = () => { if (host.signal.aborted) return; menunggu = false; dalam?.start(level, quick, from) }
        if (!ganti) { peta.tutup(); mulai(); return }
        loading(t(f === 'tembok' ? 'm52.keT' : 'm52.keJ')); setTimeout(() => { if (host.signal.aborted) return; buat(); peta.tutup(); document.getElementById('load')?.remove(); mulai() }, 60)
      })
    },
    retry: () => dalam?.retry(), pause: on => { if (!menunggu) dalam?.pause(on) },
  }
}
