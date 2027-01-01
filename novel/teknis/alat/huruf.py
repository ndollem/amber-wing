"""Sekali jalan: ubah huruf woff2 (npm @fontsource, lisensi OFL) menjadi TTF, lalu simpan ukuran dan garis luarnya.
Pakai: python3 alat/huruf.py <folder node_modules>"""
import json, sys, os, shutil
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'huruf'); nm = sys.argv[1]
SUMBER = {'biasa': ('barlow-condensed', 500), 'tipis': ('barlow-condensed', 400), 'tebal': ('barlow-condensed', 700), 'miring': ('barlow-condensed', '500i'), 'tangan': ('kalam', 400), 'judul': ('saira-stencil-one', 400)}
ukuran = {}
for nama, (fam, w) in SUMBER.items():
    gaya = 'italic' if str(w).endswith('i') else 'normal'; w = str(w).rstrip('i')
    f = TTFont(f'{nm}/@fontsource/{fam}/files/{fam}-latin-{w}-{gaya}.woff2'); f.flavor = None; f.save(f'{here}/{nama}.ttf')
    shutil.copy(f'{nm}/@fontsource/{fam}/LICENSE', f'{here}/LISENSI-{fam}.txt')
    em, cm, gs = f['head'].unitsPerEm, f.getBestCmap(), f.getGlyphSet()
    ukuran[nama] = {'keluarga': f['name'].getDebugName(4), 'lebar': {chr(c): round(f['hmtx'][g][0] / em, 4) for c, g in cm.items()}, 'besar': round(getattr(f['OS/2'], 'sCapHeight', 700) / em, 3)}
    if nama in ('tebal', 'judul'):
        garis = {}
        for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789':
            pen = DecomposingRecordingPen(gs); gs[cm[ord(c)]].draw(pen); lp, kini = [], []
            for op, a in pen.value:
                if op == 'moveTo': kini = [a[0]]
                elif op == 'lineTo': kini.append(a[0])
                elif op == 'qCurveTo':
                    p = [kini[-1], *a]; q = []
                    for i in range(1, len(p) - 1):
                        akhir = p[-1] if i == len(p) - 2 else ((p[i][0] + p[i+1][0]) / 2, (p[i][1] + p[i+1][1]) / 2); q.append((p[i], akhir))
                    for b, c2 in q:
                        a0 = kini[-1]
                        for k in range(1, 6): t = k / 5; kini.append(tuple((1-t)**2 * a0[j] + 2*t*(1-t) * b[j] + t*t * c2[j] for j in (0, 1)))
                elif op == 'curveTo':
                    a0 = kini[-1]
                    for k in range(1, 7): t = k / 6; kini.append(tuple((1-t)**3*a0[j] + 3*t*(1-t)**2*a[0][j] + 3*t*t*(1-t)*a[1][j] + t**3*a[2][j] for j in (0, 1)))
                elif op == 'closePath': lp.append([[round(x / em, 4), round(y / em, 4)] for x, y in kini])
            garis[c] = lp
        ukuran[nama]['garis'] = garis
json.dump(ukuran, open(f'{here}/ukuran.json', 'w'), ensure_ascii=False)
print({k: v['keluarga'] for k, v in ukuran.items()})
