#!/usr/bin/env python3
"""Halaman tokoh 4.3 yang sudah dibetulkan. Pakai: python3 manga/fase-4/4.3/perbaiki.py -> halaman-dekat-1-gabungan.png dan halaman-dekat-2-gabungan.png. Berkas asli CX tidak diubah.
Panel kokpit berhadapan (dekat-1, panel 5) menggabungkan kaca dari revisi 1 dengan pilot dari gambar pertama CX, samar (pilihan pemilik game, 2026-12-30: helm samar)."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from perbaiki4 import *
KACA = [(830, 355), (832, 358), (860, 395), (900, 435), (950, 476), (1000, 502), (1050, 523), (1100, 538), (1150, 545), (1200, 547), (1250, 544), (1300, 536), (1350, 524), (1400, 509), (1450, 489), (1500, 466), (1516, 459), (1516, 355)]
BADAN = [(950, 350), (957, 385), (976, 410), (980, 440), (984, 470), (998, 503), (1062, 500), (1080, 522), (1112, 545), (1290, 548), (1330, 530), (1400, 510), (1452, 490), (1456, 440), (1448, 405), (1478, 372), (1486, 350)]
TANGAN = [(1258, 372), (1264, 366), (1278, 367), (1286, 378), (1294, 412), (1300, 440), (1302, 378), (1310, 369), (1324, 372), (1330, 400), (1334, 442), (1333, 396), (1340, 388), (1352, 390), (1357, 402), (1360, 440), (1367, 484), (1366, 512), (1350, 522), (1300, 531), (1276, 524), (1250, 508), (1224, 504), (1220, 494), (1226, 485), (1244, 482), (1270, 492), (1277, 484), (1262, 455), (1246, 428), (1230, 408), (1230, 396), (1240, 392), (1252, 398), (1270, 424), (1284, 448), (1272, 410)]
def cermin5():
    """panel 5: latar dan kacanya dari revisi 1, pilotnya dari gambar pertama CX (helm berkaca emas, telapak tangan, kain merah), samar di baliknya. Mengembalikan latar, pilot, tangan, dan awan yang lewat di depannya"""
    a, r = buka(f'{D}/halaman-dekat-1.png'), buka(f'{D}/halaman-dekat-1-revisi-1.png'); kaca = daerah(KACA) & (YY > 356)
    lama = gemuk(daerah([(1112, 355), (1262, 355), (1210, 410), (1190, 440), (1182, 470), (1120, 470), (1112, 420)]), 2) & kaca; w = kaca & daerah([(1030, 420), (1110, 400), (1112, 470), (1190, 480), (1200, 430), (1290, 380), (1300, 420), (1180, 500), (1060, 480)]) & ~lama & (r[..., 1] < 142); r = isi_bintik(r, lama, w, 12, w)   # sosok kecil di revisi 1 dihapus
    f = a.astype(float); l = f.mean(2); jenuh = np.ptp(a.astype(int), 2) > 62; coklat = np.stack([np.interp(l, [16, 50, 80, 120, 170], v) for v in ((44, 86, 122, 170, 226), (22, 44, 66, 104, 156), (34, 44, 54, 70, 104))], -1); h = np.where(jenuh[..., None], f * (1., .90, .82), coklat); merah = (f[..., 0] > f[..., 1] * 2.) & (f[..., 0] > 90) & (f[..., 2] > 40) & daerah([(1130, 415), (1212, 415), (1212, 560), (1130, 560)]); h[merah] = np.stack([np.interp(l, [40, 80, 130], v) for v in ((104, 158, 196), (22, 40, 74), (34, 46, 70))], -1)[merah]; h = np.clip(h, 0, 255).astype(np.uint8)
    b = daerah(BADAN) & kaca; helm = daerah([(1012, 350), (1012, 400), (1026, 440), (1050, 480), (1080, 504), (1110, 512), (1150, 502), (1180, 470), (1196, 420), (1192, 380), (1186, 350)]); b &= helm | ~((a[..., 0].astype(int) > 215) & (a[..., 1] > 130)); t = daerah(TANGAN) & kaca; g_ = gemuk(t, 3) & b; bju = b & ~gemuk(t, 6) & daerah([(1210, 400), (1400, 360), (1400, 500), (1210, 470)]) & (l < 90); badan = isi_bintik(h, g_, bju, 12, bju); awan = kaca & (r[..., 1] > 168) & (r[..., 0] > 225); hw = r.astype(float); z = awan & b; hw[z] = hw[z] * .25 + np.array((255, 184, 112)) * .75; return r, badan, b, h, t, awan, hw.astype(np.uint8)
AP, AT, AA = .64, .74, .56   # terlihatnya pilot, tangannya, dan awan di depannya
def satu():
    a = buka(f'{D}/halaman-dekat-1.png'); p5 = daerah([(688, 352), (1526, 352), (1526, 662), (604, 662)]); r, badan, b, h, t, awan, hw = cermin5(); q = r.astype(float)
    for w, m, k in ((badan, b, AP), (h, t, AT), (hw, awan, AA)): q[m] = q[m] * (1 - k) + w[m] * k
    a[p5] = np.clip(q, 0, 255).astype(np.uint8)[p5]; return a
def dua():
    a = buka(f'{D}/halaman-dekat-2.png'); asal = a.copy()
    # panel 4: pantulan Marsekal belum bertopi. Topinya menjadi kaca gelap, lalu rambut dan dahinya diteruskan dengan nada yang sama redupnya
    topi = daerah([(288, 440), (330, 420), (560, 408), (568, 420), (566, 500), (550, 522), (536, 520), (526, 506), (500, 490), (470, 474), (440, 466), (410, 467), (394, 471), (342, 473), (330, 482), (322, 500), (300, 516), (286, 500)]); kaca = daerah([(212, 440), (280, 436), (274, 520), (200, 560)]); a[topi] = isi_bintik(a, topi, kaca, 14, kaca)[topi]
    K = Kuas(a, (292, 416, 566, 530)); K.isi([(394, 480), (400, 440), (440, 430), (500, 440), (524, 476), (536, 520), (526, 508), (500, 492), (470, 477), (440, 470), (410, 470)], (138, 76, 64)); K.isi([(330, 500), (330, 440), (402, 430), (398, 474), (342, 476)], (96, 74, 88)); K.jadi()
    # pantulannya didekatkan satu setengah kali: tepi atas layar memotongnya tepat di atas alis, jadi ubun-ubunnya tidak perlu digambar
    m = daerah([(212, 431), (573, 411), (550, 642), (217, 642), (207, 602), (197, 574), (184, 549), (187, 526)]); ys, xs = np.nonzero(m); sy, sx = np.round(490 + (ys - 431) / 1.5).astype(int), np.round(440 + (xs - 440) / 1.5).astype(int); b = a.copy(); a[ys, xs] = b[np.clip(sy, 0, 641), sx]
    # panel 5: sarung tangannya di tangan kiri. Dilihat dari belakang, tangan kirinya ada di kiri gambar: kedua tangan bertukar tempat
    b = asal.copy(); x0, x1 = 644, 956; b[:, x0:x1 + 1] = asal[:, x0:x1 + 1][:, ::-1]; m = daerah([(646, 396), (954, 400), (954, 505), (646, 505)]) & daerah([(616, 392), (942, 400), (974, 506), (650, 506)]) & daerah([(1600 - 630, 392), (1600 - 930, 400), (1600 - 960, 506), (1600 - 664, 506)]); a[m] = b[m]
    r_ = daerah([(880, 500), (892, 500), (892, 512), (880, 512)]); polos = daerah([(850, 500), (876, 500), (876, 530), (850, 530)]); a[r_] = isi_bintik(a, r_, polos, 6, polos)[r_]
    # panel 2: Bayu bersarung tangan cokelat
    f = asal.astype(int); q = (daerah([(913, 312), (948, 312), (950, 368), (913, 364)]) | daerah([(1014, 332), (1036, 332), (1037, 372), (1014, 372)])) & (f[..., 0] > 150) & (f[..., 0] - f[..., 2] > 60); l = f.mean(2); a[q] = np.stack([np.interp(l, [110, 150, 175], v) for v in ((84, 120, 168), (46, 68, 98), (44, 52, 62))], -1).astype(np.uint8)[q]; K = Kuas(a, (908, 306, 1040, 340)); K.garis([(917, 314), (926, 316.6), (936, 315)], NAVY, 1.8); K.jadi()
    # panel 6: garis usia di wajah Solheim, seperti di lembarnya
    K = Kuas(a, (1284, 424, 1336, 474)); W = (206, 130, 94)
    for g in ([(1303, 443), (1307, 445.4), (1311, 445)], [(1321, 443), (1326, 444.6), (1329, 443.4)], [(1309, 453), (1307.6, 458), (1309, 463)], [(1331, 452), (1331.6, 457), (1330, 462)], [(1306, 429.4), (1312, 428.4), (1318, 429.2)], [(1298, 440), (1300.6, 443)]): K.garis(g, W, 1.1)
    K.jadi()
    # panel 4: bidang polos di dahinya mendapat bintik dan bayangan kulit
    q = daerah([(500, 404), (578, 404), (578, 462), (500, 462)]); u, n_ = np.unique(a[q], axis=0, return_counts=True); m = q & (a == u[n_.argmax()]).all(2); yy, xx = np.mgrid[0:1024, 0:1536]; t = ((xx + yy) % 2 * 2 - 1) * 4 + ((xx // 2 * 7 + yy // 2 * 13) % 5 - 2) * 1.6 + np.where(yy > 428 + (xx - 540) * .55, -12, 3); a[m] = np.clip(a + t[..., None], 0, 255).astype(np.uint8)[m]; return a
if __name__ == '__main__': Image.fromarray(satu()).save(f'{D}/halaman-dekat-1-gabungan.png'); Image.fromarray(dua()).save(f'{D}/halaman-dekat-2-gabungan.png')
