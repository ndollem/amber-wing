// Laut berpulau di bawah jalur 5.3 dan 5.4.
import { CELL, N, fbm, smooth, type Shape } from '../../world'

export const lautPulau: Shape = H => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = fbm(i / N, j / N, 6, 4, 830) - 0.16, x = i * CELL, z = j * CELL; H[j * N + i] = c > 0 ? 70 * (1 - Math.exp(-c * 9)) + 60 * fbm(x / 12288, z / 12288, 30, 3, 840) * smooth(0.02, 0.2, c) : -60 * (1 - Math.exp(c * 8)) } }
