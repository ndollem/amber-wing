// Daftar misi Fase 6. Hanya ikut terpasang di halaman Fase 6.
import type { Mission } from '../missions'
import { load as loadM61 } from './m61'
import { load as loadM62 } from './m62'
import { load as loadM63 } from './m63'
import { load as loadM64 } from './m64'
import { load as loadM65 } from './m65'
export const MISI6: Mission[] = [{ id: '6.1', load: loadM61, seamless: true }, { id: '6.2', load: loadM62, seamless: true }, { id: '6.3', load: loadM63, seamless: true }, { id: '6.4', load: loadM64, seamless: true }, { id: '6.5', load: loadM65, seamless: true, polos: true }]
