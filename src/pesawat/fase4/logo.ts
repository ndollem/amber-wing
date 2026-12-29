// Logo Direktorat Langit Bersatu (United Skies Directorate). Mata yang mengawasi dari atas, ditembus anak panah yang naik; di bawahnya tiga garis lapisan langit yang makin pendek.
// Satu warna, tanpa tulisan. Sengaja tidak memakai lingkaran: cincin adalah tanda milik Penjaga.
// Bentuknya simetris kiri kanan, jadi tidak pernah terbalik di sayap atau sirip mana pun. Koordinat: x -1..1, y -1..1 (atas positif).

/** GLSL: 1.0 di dalam logo. p sudah digeser dan dibagi ukurannya */
export const LOGO_GLSL = /* glsl */ `
  float panahDir(vec2 p, float lebih){ float x = abs(p.x); return p.y < 0.96 + lebih * 2.2 - x * 2.9 && p.y > -0.5 - lebih + x * 0.95 && x < 0.44 + lebih ? 1.0 : 0.0; }
  float logoDir(vec2 p){ if (max(abs(p.x), abs(p.y)) > 1.0) return 0.0; float luar = max(length(p - vec2(0.0, -0.66)), length(p - vec2(0.0, 0.66)));
    if (panahDir(p, 0.0) > 0.5) return 1.0; if (luar < 1.17 && luar > 1.0 && panahDir(p, 0.1) < 0.5) return 1.0;
    float x = abs(p.x); return p.y < -0.62 && (abs(p.y + 0.68) < 0.045 && x < 0.42 || abs(p.y + 0.81) < 0.045 && x < 0.27 || abs(p.y + 0.94) < 0.045 && x < 0.12) ? 1.0 : 0.0; }`
/** bentuk yang sama di JavaScript, untuk gambar besarnya */
export function logoDir(x: number, y: number) {
  x = Math.abs(x); if (x > 1 || Math.abs(y) > 1) return false; const panah = (l: number) => y < 0.96 + l * 2.2 - x * 2.9 && y > -0.5 - l + x * 0.95 && x < 0.44 + l, luar = Math.max(Math.hypot(x, y + 0.66), Math.hypot(x, y - 0.66))
  return panah(0) || (luar < 1.17 && luar > 1 && !panah(0.1)) || (Math.abs(y + 0.68) < 0.045 && x < 0.42) || (Math.abs(y + 0.81) < 0.045 && x < 0.27) || (Math.abs(y + 0.94) < 0.045 && x < 0.12)
}
/** gambar logo di kanvas: pusat, setengah ukuran, warna */
export function gambarLogo(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, warna: string, /** pixel kasar, seperti di game */ petak = 1) {
  g.fillStyle = warna; const halus = petak === 1 ? 3 : 1; for (let j = -r; j < r; j += petak) for (let i = -r; i < r; i += petak) { let n = 0; for (let a = 0; a < halus; a++) for (let b = 0; b < halus; b++) if (logoDir((i + ((a + 0.5) / halus) * petak) / r, -(j + ((b + 0.5) / halus) * petak) / r)) n++; if (n) { g.globalAlpha = n / (halus * halus); g.fillRect(cx + i, cy + j, petak, petak) } } g.globalAlpha = 1
}
export const WARNA_LOGO = { terang: '#c3ccd8', gelap: '#2a2e3a' }
