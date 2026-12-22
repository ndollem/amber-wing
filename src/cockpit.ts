// Kokpit: kanopi, HUD, dan panel instrumen. Digambar per pixel ke satu buffer seukuran layar internal,
// tata letak mengikuti footage (koordinat dasar 640x360, dipusatkan di layar yang lebih lebar).
import { heightAt } from './world'

/** titik bidik (tengah HUD) dan tepi atas panel, dalam baris pixel. Panel menempel di bawah layar, HUD mengisi sisanya */
export const LAYOUT = { sight: 140, panel: 226 }

export interface Dash {
  speed: number; alt: number; agl: number; climb: number; yaw: number; pitch: number; roll: number; turn: number; burn: number
  ammo: number; incoming: boolean; rollNow: boolean; rollReady: boolean; auto: boolean; x: number; z: number; time: number
  blips: { x: number; z: number; kind: 0 | 1 | 2 }[] // musuh, musuh terkunci, misil musuh
}

const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0 }
const K = {
  green: rgb('#5fe39a'), dim: rgb('#2f7a5c'), frame: rgb('#15142a'), rim: rgb('#c98a5e'), shield: rgb('#1b1a2f'), base: rgb('#25233a'),
  plate: rgb('#3b3853'), lite: rgb('#5a5676'), dark: rgb('#191829'), face: rgb('#12121f'), ring: rgb('#2b2940'), white: rgb('#e9e4ea'), grey: rgb('#8f8aa3'),
  red: rgb('#e8402c'), amber: rgb('#ffb03a'), yellow: rgb('#ffd766'), orange: rgb('#ff8a3c'), sky: rgb('#7f9fd8'), earth: rgb('#8a4f34'),
}
const RADAR = ['#1a0f0c', '#4a240c', '#8f4c12', '#d98a24', '#ffd766'].map(rgb)

// huruf 3x5: tiap angka = satu baris (bit kiri = 4)
const FONT: Record<string, string> = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555',
  O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
  0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717', '.': '00002', ':': '02020', '/': '11244', '-': '00700', '+': '02720',
}

export function makeCockpit(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  let W = 0, H = 0, img: ImageData, buf: Uint32Array, still: Uint32Array, ox = 0, oy = 0, off = 0 // off = selisih tinggi layar dari 360 baris
  // radar: pixel kipas diurutkan menurut sudut, diperbarui sedikit demi sedikit oleh garis sapuan
  const RX = 319, RY = 327, RR = 74, HALF = 0.56, NM = 1852
  const fan: { a: number; x: number; y: number; r: number }[] = []
  for (let y = -RR; y <= 0; y++) for (let x = -44; x <= 44; x++) { const r = Math.hypot(x, y), a = Math.atan2(x, -y); if (r < RR && r > 2 && Math.abs(a) < HALF) fan.push({ a, x, y, r }) }
  fan.sort((p, q) => p.a - q.a)
  const echo = new Uint32Array(fan.length).fill(RADAR[0])
  let sweep = 0, sweepDir = 1

  // --- primitif; koordinat dasar 640x360, digeser ox (tengah) dan oy (animasi naik-turun)
  const px = (x: number, y: number, c: number) => { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x >= 0 && x < W && y >= 0 && y < H) buf[y * W + x] = c }
  const rect = (x: number, y: number, w: number, h: number, c: number) => {
    const x0 = Math.max(0, Math.round(x) + ox), x1 = Math.min(W, Math.round(x + w) + ox)
    if (x1 > x0) for (let j = Math.max(0, Math.round(y) + oy), e = Math.min(H, Math.round(y + h) + oy); j < e; j++) buf.fill(c, j * W + x0, j * W + x1)
  }
  const line = (x0: number, y0: number, x1: number, y1: number, c: number) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))))
    for (let i = 0; i <= n; i++) px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c)
  }
  const box = (x: number, y: number, w: number, h: number, c: number) => { rect(x, y, w, 1, c); rect(x, y + h - 1, w, 1, c); rect(x, y, 1, h, c); rect(x + w - 1, y, 1, h, c) }
  const disc = (x: number, y: number, r: number, c: number) => { for (let j = -r; j <= r; j++) { const k = Math.floor(Math.sqrt(r * r + r * 0.8 - j * j)); rect(x - k, y + j, k * 2 + 1, 1, c) } }
  const text = (s: string | number, x: number, y: number, c: number, align = 0) => {
    const t = String(s); x = Math.round(x - align * (t.length * 4 - 1))
    for (const ch of t) { const g = FONT[ch]; if (g) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if ((+g[j] >> (2 - i)) & 1) px(x + i, y + j, c); x += 4 }
  }
  /** jarum: sudut 0 = atas, searah jarum jam */
  const needle = (x: number, y: number, a: number, r0: number, r1: number, c: number) => line(x + Math.sin(a) * r0, y - Math.cos(a) * r0, x + Math.sin(a) * r1, y - Math.cos(a) * r1, c)

  // --- bagian yang tidak berubah
  const plate = (x: number, y: number, w: number, h: number) => {
    rect(x, y, w, h, K.plate); rect(x, y, w, 1, K.lite); rect(x, y, 1, h, K.lite); rect(x, y + h - 1, w, 1, K.dark); rect(x + w - 1, y, 1, h, K.dark)
    for (const [i, j] of [[2, 2], [w - 4, 2], [2, h - 4], [w - 4, h - 4]]) rect(x + i, y + j, 2, 2, K.grey)
  }
  const gauge = (x: number, y: number, r: number, ticks: number, from = 0, to = Math.PI * 2) => {
    disc(x, y, r + 1, K.ring); disc(x, y, r, K.face)
    for (let i = 0; i <= ticks; i++) needle(x, y, from + ((to - from) * i) / ticks, r - (i % 2 ? 2 : 4), r - 1, i % 2 ? K.grey : K.white)
  }
  const switches = (x: number, w: number) => {
    plate(x, 259, w, 92)
    for (let i = 0; i < Math.floor((w - 14) / 11); i++) for (let j = 0; j < 5; j++) {
      const sx = x + 12 + i * 11, sy = 271 + j * 16, on = (i * 7 + j * 13 + x) % 5 < 2
      if (j === 2) { disc(sx + 1, sy, 2, K.grey); px(sx + 1, sy, K.white) } else if (j === 4) { rect(sx - 1, sy - 2, 4, 4, K.dark); rect(sx, sy - 1, 2, 2, K.grey) }
      else { rect(sx - 1, sy - 4, 4, 9, K.dark); rect(sx, on ? sy - 3 : sy + 1, 2, 3, K.white) }
    }
  }
  const LIGHTS = ['PULL', 'LOW', 'SINK', 'OVER G', 'A/B', 'MSL', 'ROLL', 'AUTO']
  const A0 = -2.4, A1 = 2.4 // rentang jarum gauge kecil

  function drawStill() {
    buf = still; buf.fill(0); oy = 0
    const PANEL_Y = LAYOUT.panel
    const cx = ox + 320
    // tiang kanopi di kedua sisi, sisi dalamnya kena cahaya matahari
    for (let y = 0; y < PANEL_Y + 24; y++) {
      const t = y / (PANEL_Y + 14), x = 6 + 56 * t ** 2.1 + t * 4
      for (const s of [0, 1]) for (let i = 0; i < 6; i++) { const X = s ? W - 1 - Math.round(x) - i : Math.round(x) + i; buf[y * W + X] = i === (s ? 0 : 5) || i === (s ? 5 : 0) ? (i === (s ? 5 : 0) ? K.rim : K.lite) : K.frame }
    }
    // pelindung silau melengkung + dasar panel
    for (let x = 0; x < W; x++) {
      const k = (x - cx) / (W / 2), top = Math.round(PANEL_Y + 23 * k * k)
      for (let y = top; y < H; y++) buf[y * W + x] = y === top && Math.abs(k) > 0.12 ? K.rim : y < top + 13 ? K.shield : y < top + 15 ? K.dark : K.base
    }
    // kaca HUD
    for (const x of [229, 411]) { rect(x, 25, 2, PANEL_Y - 25, K.frame); px(x === 229 ? 231 : 410, 60, K.lite) }
    rect(235, 19, 172, 2, K.frame); line(230, 25, 235, 20, K.frame); line(229, 25, 234, 20, K.frame); line(411, 25, 406, 20, K.frame); line(412, 25, 407, 20, K.frame)

    oy = off
    const left = -ox
    if (left < -8) switches(left + 3, -left - 6)
    switches(3, 69)
    // tuas gas
    plate(76, 245, 38, 106); text('THRUST', 95, 249, K.grey, 0.5); rect(86, 259, 5, 81, K.dark); rect(98, 259, 5, 81, K.dark)
    for (let i = 0; i < 9; i++) rect(93, 262 + i * 9, 3, 1, i < 2 ? K.red : K.grey)
    text('A', 107, 259, K.red); text('B', 107, 266, K.red); text('I', 80, 333, K.grey)
    // enam instrumen
    plate(116, 245, 153, 106)
    gauge(143, 272, 23, 16, -2.4, 2.4); text(1, 128, 276, K.grey); text(3, 134, 260, K.grey); text(5, 149, 260, K.grey); text(7, 155, 276, K.grey); text('KT', 140, 285, K.grey)
    gauge(193, 272, 23, 0); gauge(243, 272, 23, 20); text(0, 242, 257, K.grey); text(2, 254, 267, K.grey); text(8, 230, 267, K.grey)
    gauge(143, 324, 23, 0); text('L', 126, 324, K.grey); text('R', 158, 324, K.grey)
    gauge(193, 324, 23, 0); gauge(243, 324, 23, 12, -Math.PI, Math.PI); text(10, 240, 308, K.grey); text(20, 252, 313, K.grey); text(10, 240, 336, K.grey); text(20, 252, 331, K.grey)
    // layar peta
    plate(275, 245, 90, 106); rect(278, 248, 84, 88, K.dark); rect(280, 249, 80, 85, rgb('#0b0a12'))
    for (let i = 0; i < 5; i++) { rect(284 + i * 16, 340, 9, 5, K.dark); rect(286 + i * 16, 342, 5, 2, i === 1 ? K.amber : K.grey) }
    // mesin
    plate(372, 245, 70, 106); text('RPM', 407, 247, K.grey, 0.5); text('EGT', 407, 284, K.grey, 0.5); text('FUEL FLOW', 407, 321, K.grey, 0.5)
    for (const x of [390, 424]) for (const y of [267, 304]) { gauge(x, y, 14, 8, A0, A1); needle(x, y, 2.1, 10, 13, K.red); needle(x, y, 2.4, 10, 13, K.red) }
    text('L', 376, 329, K.grey); text('R', 376, 338, K.grey); rect(382, 328, 52, 7, K.dark); rect(382, 337, 52, 7, K.dark)
    // jam + lampu
    plate(449, 245, 66, 106); gauge(468, 267, 17, 12); text('LOCAL', 490, 253, K.grey); rect(488, 261, 23, 9, K.dark); text('TIME', 490, 274, K.lite)
    switches(519, 118)
    const right = W - ox
    if (right > 648) switches(640, right - 643)
  }

  // --- bagian yang bergerak
  function hud(d: Dash) {
    const g = K.green, cx = 320, cy = LAYOUT.sight, lo = off, F = 338 // pixel per radian, cocok dengan fov kamera
    const inHud = (x: number, y: number) => x > 262 && x < 380 && y > 44 && y < 214 + off
    // alas gelap tembus pandang supaya angka terbaca di depan langit terang
    const glass = 0x9a2a1814
    rect(cx - 9, 24, 18, 9, glass); rect(234, cy - 5, 21, 11, glass); rect(385, cy - 5, 24, 11, glass)
    rect(233, 180 + lo, 29, 27, glass); rect(377, 180 + lo, 31, d.burn > 0.4 ? 18 : 9, glass); rect(233, cy - 45, 11, 9, glass); rect(398, cy - 45, 11, 9, glass)
    // tangga pitch, sejajar dengan horizon dunia
    const cr = Math.cos(d.roll), sr = -Math.sin(d.roll)
    const at = (u: number, v: number): [number, number] => [cx + u * cr + v * sr, cy - u * sr + v * cr]
    const seg = (u0: number, v0: number, u1: number, v1: number, dash = false) => {
      const [x0, y0] = at(u0, v0), [x1, y1] = at(u1, v1), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1))
      for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n; if (inHud(x, y) && (!dash || i % 6 < 4)) px(x, y, g) }
    }
    for (let p = -60; p <= 60; p += 10) {
      const v = (d.pitch - (p * Math.PI) / 180) * F
      if (Math.abs(v) > 110) continue
      if (p === 0) { seg(-75, v, -14, v); seg(14, v, 75, v); continue }
      const e = p > 0 ? 5 : -5
      for (const s of [-1, 1]) { seg(14 * s, v, 36 * s, v, p < 0); seg(36 * s, v, 36 * s, v + e) }
      const [tx, ty] = at(45, v); if (inHud(tx - 4, ty) && inHud(tx + 4, ty)) text(Math.abs(p), tx, ty - 2, g, 0.5)
    }
    // penanda arah terbang
    for (let a = 0; a < 6.28; a += 0.35) px(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, g)
    line(cx - 10, cy, cx - 5, cy, g); line(cx + 5, cy, cx + 10, cy, g); line(cx, cy - 8, cx, cy - 5, g)
    // pita heading
    const hdg = ((-d.yaw * 180) / Math.PI % 360 + 360) % 360
    for (let h = Math.ceil((hdg - 24) / 5) * 5; h <= hdg + 24; h += 5) {
      const x = cx + (h - hdg) * 2.6, big = h % 10 === 0
      line(x, 34, x, big ? 37 : 35, g); if (big && Math.abs(x - cx) > 12) text(String(Math.round((((h % 360) + 360) % 360) / 10)).padStart(2, '0'), x, 26, g, 0.5)
    }
    box(cx - 9, 24, 18, 9, g); text(String(Math.round(hdg) % 360).padStart(3, '0'), cx, 26, g, 0.5)
    // kecepatan & ketinggian
    for (let i = -4; i <= 4; i++) if (i) { rect(256 - (i % 2 ? 2 : 4), cy + i * 9 + ((d.speed % 10) / 10) * 9 - 4, i % 2 ? 2 : 4, 1, K.green); rect(385, cy + i * 9 + ((d.alt % 100) / 100) * 9 - 4, i % 2 ? 2 : 4, 1, K.green) }
    text('KT', 235, cy - 43, g); box(234, cy - 5, 21, 11, g); text(Math.round(d.speed), 252, cy - 2, g, 1)
    text('FT', 400, cy - 43, g); box(385, cy - 5, 24, 11, g); text(Math.round(d.alt / 10) * 10, 406, cy - 2, g, 1)
    const G = Math.min(6, 1 / Math.max(0.2, Math.cos(d.turn * 1.12)))
    text('G ' + G.toFixed(1), 235, 182 + lo, g); text('MSL ' + d.ammo, 235, 191 + lo, g)
    for (let i = 0; i < 4; i++) if (i < d.ammo) rect(235 + i * 4, 199 + lo, 3, 6, g); else box(235 + i * 4, 199 + lo, 3, 6, K.dim)
    text('R ' + Math.round(d.agl * 3.85), 406, 182 + lo, g, 1); if (d.burn > 0.4) text('A/B', 406, 191 + lo, g, 1)
    if (d.incoming && d.time * 5 % 1 > 0.35) { box(290, 206 + lo, 61, 11, K.orange); text('MISSILE', 321, 209 + lo, K.orange, 0.5) }
  }

  function panel(d: Dash, dt: number) {
    const w = (n: number) => Math.sin(d.time * n)
    // tuas
    const ty = 322 - d.burn * 58
    for (const x of [84, 96]) { rect(x, ty, 9, 5, d.burn > 0.4 ? K.red : K.white); rect(x, ty + 4, 9, 1, K.dark) }
    // kecepatan, sikap, ketinggian
    needle(143, 272, -2.4 + (d.speed / 800) * 4.8, -4, 17, K.white); disc(143, 272, 2, K.grey)
    const c = Math.cos(d.roll), s = -Math.sin(d.roll), po = Math.max(-14, Math.min(14, d.pitch * 26))
    for (let y = -19; y <= 19; y++) for (let x = -19; x <= 19; x++) {
      if (x * x + y * y > 370) continue
      const u = x * c - y * s, v = x * s + y * c - po
      px(193 + x, 272 + y, Math.abs(v) < 0.6 || (Math.abs(v % 7) < 0.55 && Math.abs(v) > 3 && Math.abs(v) < 16 && Math.abs(u) < (Math.abs(v) > 10 ? 3 : 6)) ? K.white : v < 0 ? K.sky : K.earth)
    }
    line(182, 272, 188, 272, K.orange); line(198, 272, 204, 272, K.orange); px(193, 272, K.orange)
    needle(243, 272, ((d.alt % 1000) / 1000) * 6.283, -3, 18, K.white); needle(243, 272, ((d.alt % 10000) / 10000) * 6.283, 0, 11, K.amber); disc(243, 272, 2, K.grey)
    rect(232, 277, 23, 9, K.dark); box(232, 277, 23, 9, K.grey); text(String(Math.round(d.alt / 10) * 10).padStart(5, '0'), 244, 279, K.yellow, 0.5)
    // belok & slip, kompas, laju naik
    needle(143, 326, d.turn * 0.9, 0, 18, K.white)
    for (let i = -12; i <= 12; i++) for (let k = 0; k < 4; k++) px(143 + i, 338 - (i * i) / 40 + k, rgb('#c9c7a0'))
    disc(143 + d.turn * 8, 339, 1, K.dark)
    for (let i = 0; i < 24; i++) needle(193, 324, d.yaw + (i / 24) * 6.283, i % 2 ? 20 : 18, 22, i % 2 ? K.grey : K.white)
    for (const [t, a] of [['N', 0], ['E', 1], ['S', 2], ['W', 3]] as const) { const q = d.yaw + (a * Math.PI) / 2; text(t, 193 + Math.sin(q) * 13, 324 - Math.cos(q) * 13 - 2, t === 'N' ? K.orange : K.white, 0.5) }
    line(193, 318, 193, 330, K.orange); line(187, 323, 199, 323, K.orange); line(190, 329, 196, 329, K.orange); line(193, 300, 193, 303, K.yellow)
    needle(243, 324, -Math.PI / 2 + Math.max(-1, Math.min(1, d.climb / 110)) * 2.4, -3, 17, K.white); disc(243, 324, 2, K.grey)
    // radar
    const from = sweep; sweep += sweepDir * dt * 0.95; if (Math.abs(sweep) > HALF) { sweepDir = -sweepDir; sweep = Math.sign(sweep) * HALF }
    const lo = Math.min(from, sweep) - 0.02, hi = Math.max(from, sweep) + 0.02, sy = Math.sin(d.yaw), cyw = Math.cos(d.yaw), u = NM / RR
    fan.forEach((p, i) => {
      if (p.a >= lo && p.a <= hi) {
        const f = -p.y * u, r = p.x * u, h = heightAt(d.x - sy * f + cyw * r, d.z - cyw * f - sy * r)
        echo[i] = RADAR[h < 0 ? 0 : Math.min(4, Math.max(0, Math.floor(0.7 + h / 85 + Math.random() * 1.5)))]
      }
      px(RX + p.x, RY + p.y, echo[i])
    })
    for (const r of [RR, RR / 2]) for (let a = -HALF; a <= HALF; a += 2.4 / r) needle(RX, RY, a, r, r, K.amber)
    needle(RX, RY, -HALF, 0, RR, RADAR[2]); needle(RX, RY, HALF, 0, RR, RADAR[2]); needle(RX, RY, sweep, 0, RR - 1, K.yellow)
    for (const b of d.blips) {
      const dx = b.x - d.x, dz = b.z - d.z, f = (-sy * dx - cyw * dz) / u, r = (cyw * dx - sy * dz) / u
      if (Math.hypot(f, r) > RR - 2 || Math.abs(Math.atan2(r, f)) > HALF) continue
      if (b.kind === 2 && d.time * 6 % 1 < 0.4) continue
      const col = b.kind ? K.red : K.white; rect(RX + r - 1, RY - f - 1, 3, 3, col); if (b.kind === 1) box(RX + r - 3, RY - f - 3, 7, 7, K.red)
    }
    px(RX, RY, K.white); text('MAP', 282, 251, K.amber); text('1.0NM', 358, 251, K.amber, 1)
    text(String(Math.round(((-d.yaw * 180) / Math.PI % 360 + 360) % 360)).padStart(3, '0'), 282, 328, K.amber); text('R' + Math.round(d.agl * 3.85), 358, 328, K.amber, 1)
    // mesin
    for (const [i, x] of [390, 424].entries()) {
      const rpm = 76 + d.burn * 21 + w(3 + i) * 1.4, egt = 67 + d.burn * 13 + w(2.3 + i) * 1.2
      for (const [y, v] of [[267, rpm], [304, egt]]) { needle(x, y, A0 + (v / 105) * (A1 - A0), 0, 10, y > 280 ? K.amber : K.white); text(Math.round(v), x, y + 6, K.yellow, 0.5) }
      const n = Math.round(6 + d.burn * 9 + w(5 + i)); for (let k = 0; k < n; k++) rect(384 + k * 3, 329 + i * 9, 2, 5, k < 9 ? K.green : k < 13 ? K.amber : K.red)
    }
    // jam
    const now = new Date(), mi = now.getMinutes(), se = now.getSeconds(), ho = now.getHours()
    needle(468, 267, ((ho % 12) + mi / 60) * 0.5236, 0, 8, K.white); needle(468, 267, mi * 0.10472, 0, 13, K.white); needle(468, 267, se * 0.10472, -3, 13, K.orange)
    text(String(ho).padStart(2, '0') + ':' + String(mi).padStart(2, '0'), 490, 263, K.yellow)
    // lampu status
    const blink = d.time * 5 % 1 > 0.4
    const on = [d.auto && blink, d.agl < 110, d.climb < -28, Math.abs(d.turn) > 0.92, d.burn > 0.4, d.incoming ? blink : d.ammo > 0, d.rollNow ? blink : false, d.auto]
    const col = [K.red, K.yellow, K.yellow, K.orange, K.orange, d.incoming ? K.red : K.yellow, K.green, K.green]
    LIGHTS.forEach((t, i) => {
      const x = 452 + (i % 2) * 31, y = 290 + (i >> 1) * 14, lit = on[i]
      rect(x, y, 29, 12, K.dark); if (lit) { rect(x + 1, y + 1, 27, 10, col[i]); rect(x + 1, y + 1, 27, 1, K.white) }
      text(t, x + 14.5, y + 4, lit ? K.dark : i === 6 && d.rollReady ? K.grey : K.lite, 0.5)
    })
  }

  return {
    resize(w: number, h: number) {
      W = w; H = h; off = Math.max(-75, h - 360); LAYOUT.panel = 226 + off; LAYOUT.sight = 140 + Math.round(off / 2); ox = Math.floor((w - 640) / 2); canvas.width = w; canvas.height = h
      img = ctx.createImageData(w, h); still = new Uint32Array(w * h)
      drawStill()
    },
    /** show 0..1: kokpit naik dari bawah layar */
    draw(show: number, d: Dash, dt: number) {
      canvas.style.display = show > 0 ? 'block' : 'none'
      if (show <= 0) return
      buf = new Uint32Array(img.data.buffer); oy = Math.round((1 - show) * 250)
      buf.fill(0, 0, oy * W); buf.set(still.subarray(0, (H - oy) * W), oy * W)
      if (show > 0.75) hud(d)
      oy += off; panel(d, dt)
      ctx.putImageData(img, 0, 0)
    },
  }
}
