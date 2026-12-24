#!/usr/bin/env python3
"""Gerak 1.1 di atas halaman manganya. Pakai: python3 manga/fase-1/1.1/gerak.py   -> gerak-buka.json, gerak-tutup.json, lapisan/
Titik pandang ditulis dalam pixel halaman (1536 x 1024). J = panel utuh dengan garis miringnya. Waktu dari manga/daftar-cutscene.json."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); M = f'{D}/../..'; sys.path.insert(0, f'{M}/gerak')
import jalur as j
J, J2, J3 = 'jauh', 'lebih jauh', 'termasuk yang keluar garis'
# kode: (peralihan, [(detik, J atau (x, y, perbesaran))], tambahan)
daun = lambda n, upm: dict(jenis='daun', n=n, unit=upm)
sinar = lambda x, y, r, k=.22: dict(jenis='cahaya', x=x - 768, y=y - 512, jari=r, kuat=k, denyut=.25, tempo=.2, warna='#ffd766')
G = {
'L1P1': (('gelap', 1.0), [(0, J), (1.5, J), (8, (270, 170, .92))], {}),
'L1P2': (('larut', .8), [(0, (770, 80, .85)), (3, (770, 80, .85)), (7.5, (700, 190, .8))], {}),
'L1P3': (('terbang', .7), [(0, J), (1.4, J), (4.3, (1210, 240, .8))], {}),
'L1P4': (('larut', .8), [(0, J), (1.6, J), (6, (450, 510, .6))], dict(isi=[daun(7, 65), sinar(597, 416, 90)])),
'L1P5': (('potong', 0), [(0, J), (1.2, J), (5, (1160, 500, .72))], dict(isi=[daun(4, 90)])),
'L1P6': (('larut', .6), [(0, (330, 880, .95)), (3, (285, 790, .92)), (4.6, (285, 780, .85)), (7.7, J)], dict(isi=[sinar(378, 830, 120)])),
'L1P7': (('terbang', .55), [(0, J), (.8, J), (4.4, (800, 780, .85))], {}),
'L1P8': (('terbang', .55), [(0, J), (.5, J), (2.9, (1240, 750, .92))], {}),
'L2P1': (('larut', .8), [(0, J), (1.4, J), (3, (400, 130, .5)), (4.8, (400, 130, .5)), (8.4, (1400, 340, .42)), (10, (1410, 345, .38))], dict(isi=[sinar(250, 205, 150)])),
'L2P2': (('larut', .6), [(0, J), (2.2, J), (4.6, (190, 780, .95)), (9.4, (250, 800, .72))], {}),
'L2P3': (('potong', 0), [(0, J), (1, J), (5, (650, 710, .9)), (7.2, (650, 710, .85)), (10.4, (860, 640, .8))], {}),
'L2P4': (('larut', .5), [(0, J), (3.4, J), (8.6, (1300, 560, .72))], {}),
'L3P1': (('larut', .9), [(0, J), (1.8, J), (6.3, (290, 270, .78))], {}),
'L3P2': (('potong', 0), [(0, J), (1.2, J), (4.2, (800, 260, .95))], dict(momen=[(.25, .7, .5)])),
'L3P3': (('larut', .4), [(0, (1150, 170, .95)), (4.4, (1190, 180, .82)), (7.4, (1370, 210, .72))], {}),
'L3P4': (('potong', 0), [(0, J), (2, J), (7.6, (270, 460, .85))], {}),
'L3P5': (('terbang', .6), [(0, J2), (4.1, J)], dict(isi=[daun(6, 200)])),
'L3P6': (('larut', .4), [(0, J), (.7, J), (4, (1370, 440, .82))], dict(isi=[daun(3, 300)])),
'L3P7': (('potong', 0), [(0, J), (1, J), (3.9, (200, 790, .82))], {}),
'L3P8': (('larut', .5), [(0, (690, 850, .8)), (3.7, J)], {}),
'L3P9': (('larut', .7), [(0, (1130, 860, .7)), (.8, (1130, 860, .7)), (4.4, J)], dict(isi=[daun(4, 105), sinar(1017, 770, 80)])),
'L4P1': (('larut', .7), [(0, (280, 90, .8)), (1.6, (280, 90, .8)), (4.8, (290, 260, .92))], {}),
'L4P2': (('larut', .4), [(0, J), (.8, J), (3.7, (770, 150, .88))], {}),
'L4P3': (('larut', .4), [(0, J), (1.5, J), (5.8, (1190, 140, .85))], {}),
'L4P4': (('potong', 0), [(0, J2), (.5, J), (3.4, J)], dict(momen=[(.1, .4, .5)])),
'L4P5': (('larut', .4), [(0, J), (1.4, J), (3.4, (690, 440, .85)), (7.2, (640, 540, .8))], {}),
'L4P6': (('larut', .4), [(0, J), (1.2, J), (4.8, (980, 450, .85))], {}),
'L4P7': (('larut', .5), [(0, J), (1.4, J), (5.1, (1360, 490, .9))], {}),
'L4P8': (('gelap', 1.0), [(0, J), (1, J), (4.1, (380, 830, .72))], dict(isi=[daun(3, 110)])),
'L4P9': (('larut', .8), [(0, (780, 790, .72)), (3, (790, 790, .72)), (6.8, J)], {}),
'L4P10': (('larut', .8), [(0, J), (2.4, J), (4.8, (1170, 800, .8)), (7.3, (1330, 850, .8))], {}),
'L5P1': (('potong', 0), [(0, J), (2, J), (6.7, (290, 180, .85))], {}),
'L5P2': (('larut', .5), [(0, (690, 160, .8)), (3, (700, 170, .8)), (6.5, J)], {}),
'L5P3': (('larut', .4), [(0, (1260, 170, .85)), (1.2, (1260, 170, .85)), (2.6, J3), (5.3, J3)], {}),
'L5P4': (('larut', .5), [(0, J), (1.4, J), (3.4, (240, 490, .8)), (5.1, (420, 480, .75))], {}),
'L5P5': (('larut', .4), [(0, J), (1.4, J), (4.5, (715, 500, .98))], {}),
'L5P6': (('terbang', .5), [(0, J), (1, J), (4.2, (1230, 590, .92))], {}),
'L5P7': (('potong', 0), [(0, J2), (2.1, J)], {}),
'L5P8': (('larut', .8), [(0, (690, 860, .8)), (1.6, (690, 860, .8)), (6.6, J)], dict(isi=[sinar(825, 770, 90)])),
'L5P9': (('larut', 1.4), [(0, (1270, 930, .5)), (3, (1270, 930, .5)), (9.5, J)], dict(gelap=[dict(t=0, a=0), dict(t=9.2, a=0), dict(t=10.3, a=1)])),
}
# bagian tokoh yang melewati garis panelnya, dalam pixel halaman. Warna sela krem dibuang otomatis
KELUAR = {
'L1P3': [[(1080, 0), (1262, 0), (1262, 34), (1080, 34)], [(1000, 312), (1192, 318), (1195, 345), (1180, 362), (1060, 372), (1008, 352)], [(1195, 318), (1398, 318), (1396, 362), (1350, 386), (1300, 392), (1266, 386), (1240, 350)]],
'L1P6': [[(245, 626), (345, 626), (345, 664), (245, 664)], [(476, 832), (524, 830), (612, 880), (606, 894), (560, 874), (476, 912)]],
'L2P1': [[(285, 5), (455, 5), (455, 33), (285, 33)], [(306, 505), (516, 480), (512, 560), (482, 700), (462, 850), (472, 1022), (352, 1022), (362, 940), (374, 850), (338, 700), (308, 580)]],
'L2P3': [[(980, 700), (1020, 704), (1020, 738), (980, 748)]],
'L3P2': [[(585, 0), (728, 0), (728, 34), (585, 34)], [(890, 70), (1022, 110), (1016, 126), (930, 112), (890, 118)]],
'L3P5': [[(714, 655), (792, 655), (786, 720), (714, 720)], [(886, 655), (988, 655), (982, 708), (900, 708)]],
'L4P4': [[(440, 578), (497, 578), (492, 632), (440, 692), (400, 692)], [(303, 678), (357, 678), (357, 697), (303, 697)]],
'L4P8': [[(490, 868), (557, 884), (551, 908), (490, 914)]],
'L5P3': [[(1036, 335), (1254, 335), (1248, 440), (1214, 472), (1108, 470), (1092, 392), (1046, 368)]],
}

# tambalan.png: empat kotak pengganti. kode: (kotak di tambalan, geser tegak 0 = atas .. 1 = bawah, geser mendatar)
TAMBAL = {'L1P1': ((31, 32, 752, 497), .35, .5), 'L5P5': ((785, 32, 1505, 497), .5, .35), 'L5P6': ((31, 528, 752, 993), .9, .5), 'L5P7': ((785, 528, 1505, 993), .75, .5)}

def halaman(n, panel):
    """halaman dengan panel tangan yang sudah diganti. Lembar aslinya tidak diubah"""
    a = Image.open(f'{D}/lembar-{n}.png').convert('RGB'); t = Image.open(f'{D}/tambalan.png').convert('RGB'); b = {k: [(x * 15.36, y * 10.24) for x, y in v] for k, v in panel.items() if k[1] == str(n)}
    def topeng(q, tepi=0): m = Image.new('L', a.size); d = ImageDraw.Draw(m); d.polygon(q, fill=255); tepi and d.line(q + q[:2], fill=255, width=tepi, joint='curve'); return np.array(m) > 0
    if n == 5:  # bekas jari lama yang keluar garis: sela kembali krem, langit panel 8 disalin dari sebelahnya
        v = np.array(a); a.paste(a.crop((950, 712, 1010, 730)), (890, 712)); v = np.array(a); semua = np.any([topeng(q, 7) for q in b.values()] + [topeng(q) for q in KELUAR['L5P3']], 0); m = np.zeros_like(semua); m[355:712, 780:1040] = True; v[m & ~semua] = (254, 246, 230); a = Image.fromarray(v)
    for k, (kotak, gy, gx) in TAMBAL.items():
        if k not in b: continue
        q = b[k]; xs, ys = zip(*q); w, h = round(max(xs) - min(xs)), round(max(ys) - min(ys)); p = t.crop(kotak); z = max(w / p.width, h / p.height); p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS); x, y = round((p.width - w) * gx), round((p.height - h) * gy)
        a.paste(p.crop((x, y, x + w, y + h)), (round(min(xs)), round(min(ys))), Image.fromarray((topeng(q) * 255).astype('uint8')).crop((round(min(xs)), round(min(ys)), round(min(xs)) + w, round(min(ys)) + h)))
    d = ImageDraw.Draw(a)
    for k in [k for k in b if k in TAMBAL or k == 'L5P8']: d.line(b[k] + b[k][:2], fill=(28, 20, 78), width=5, joint='curve')
    return a

def potong_keluar(kode, L):
    n = kode[1]; a = np.array(Image.open(f'{D}/lembar-{n}.png').convert('RGB')).astype(int); m = Image.new('L', (1536, 1024)); d = ImageDraw.Draw(m)
    for q in KELUAR[kode]: d.polygon(q, fill=255)
    m = (np.array(m) > 0) & ~((a[..., 0] > 236) & (a[..., 1] > 226) & (a[..., 2] > 205)); ys, xs = np.nonzero(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    Image.fromarray(np.dstack([a, m * 255]).astype('uint8')[y0:y1, x0:x1]).save(f'{L}/depan-{kode}.png'); return dict(g=f'depan-{kode}', x=float((x0 + x1) / 2 - 768), y=float((y0 + y1) / 2 - 512), tinggi=int(y1 - y0))

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); c = json.load(open(f'{M}/daftar-cutscene.json'))['cutscene']
    bentuk = {p['kode']: p['bentuk'] for m in ('buka', 'tutup') for p in c[f'1.1-{m}']['panel']}
    for i in range(1, 6): halaman(i, bentuk).save(f'{L}/lembar-{i}.png')
    for nama in ('buka', 'tutup'):
        out = []
        for p in c[f'1.1-{nama}']['panel']:
            k = p['kode']; tr, kam, lain = G[k]; b = j.titik([(x, y) for x, y in p['bentuk']]); lama = p['selesai'] - p['mulai']; xs, ys = zip(*b); ks = []
            for t, *q in kam:
                q = q[0]; ks.append(dict(t=t, **(j.utuh(b + [(u - 768, v - 512) for z in KELUAR[k] for u, v in z], 0, 1.18) if q == J3 else j.utuh(b, 0, 1.05 if q == J else 1.24) if q in (J, J2) else j.dekat(b, (q[0] - 768 - min(xs)) / (max(xs) - min(xs)), (q[1] - 512 - min(ys)) / (max(ys) - min(ys)), q[2], 0))))
            keluar = j.periksa(b, ks)
            if keluar: sys.exit(f'{k}: kamera keluar dari panel di detik {keluar}')
            if ks[-1]['t'] > lama + .3: print(k, 'kamera lebih lama dari panelnya', ks[-1]['t'], round(lama, 2))
            isi = [dict(x) for x in lain.get('isi', [])]; upm = next((x.pop('unit') for x in isi if 'unit' in x), 100)
            x = dict(kode=k, mulai=p['mulai'], selesai=p['selesai'], unit_per_meter=upm, halaman=dict(bentuk=[[round(u, 1), round(v, 1)] for u, v in b], **({'depan': [potong_keluar(k, L)]} if k in KELUAR else {})), kamera=dict(kunci=ks, hidup=[dict(jenis='ayun', kuat=1, tempo=.17), dict(jenis='ayun', sumbu='x', kuat=1.2, tempo=.13)]), isi=[dict(g=f'lembar-{k[1]}', tinggi=1024), *isi], subtitle=p['subtitle'])
            if tr[0] != 'potong': x['transisi'] = dict(jenis=tr[0], lama=tr[1])
            if 'momen' in lain: x['momen'] = [dict(t=a, jenis='guncang', kuat=u, lama=v) for a, u, v in lain['momen']]
            for z in ('catatan', 'gelap'):
                if z in lain: x[z] = lain[z]
            out.append(x)
        open(f'{D}/gerak-{nama}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in out) + '\n]}\n'); print(nama, len(out), 'panel')
