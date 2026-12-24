// Mesin tua Pipit: burner memanaskannya, dan kalau kepanasan ia batuk sebentar. Dipakai semua misi yang memakai Pipit.
import { clamp, type Flight } from '../flight'

const COUGH = 2.6
export class PipitEngine {
  /** panas 0..1, dan sisa detik batuk */
  heat = 0; cough = 0
  onCough?: () => void
  reset() { this.heat = this.cough = 0 }
  /** limit = detik burner sampai kepanasan. Hasilnya: burner benar-benar menyala atau tidak */
  step(dt: number, want: boolean, limit: number, f: Flight) {
    const on = want && !this.cough
    this.heat = clamp(this.heat + (on ? dt / limit : -dt / 6), 0, 1)
    if (this.cough > 0) this.cough = Math.max(0, this.cough - dt)
    else if (this.heat >= 1) { this.cough = COUGH; this.onCough?.() }
    f.power = this.cough ? 0.74 : 1
    return on
  }
}
