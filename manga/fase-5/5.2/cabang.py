#!/usr/bin/env python3
"""Penutup 5.2 punya dua cabang: pemain memilih Tembok Besar atau Air Terjun. Rekamannya satu berkas berisi kedua cabang; di sini dipotong menjadi dua, tanpa merekam ulang, dalam dua bahasa.
Hasil: vo/tembok.mp3, vo/terjun.mp3 (dan en/vo/...), dan waktu barisnya di vo/waktu-cabang.json. Pakai: python3 manga/fase-5/5.2/cabang.py"""
import json, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); CABANG = {'tembok': ((0, 3), (7, 17)), 'terjun': ((3, 7), (7, 17))}   # nomor baris
for q in ('', 'en/'):
    f = f'{D}/{q}vo'; B = json.load(open(f'{f}/waktu-baris.json'))['penutup']['baris']; T = lambda i: (B[i - 1]['selesai'] + B[i]['mulai']) / 2 if 0 < i < len(B) else (0. if i == 0 else None); out = {}
    for n, bagian in CABANG.items():
        filt, baris, t0 = [], [], 0.
        for j, (a, z) in enumerate(bagian):
            p, s = T(a), T(z); filt.append(f'[0:a]atrim=start={p:.3f}' + (f':end={s:.3f}' if s else '') + f',asetpts=PTS-STARTPTS[a{j}]'); baris += [{**B[i], 'mulai': round(B[i]['mulai'] - p + t0, 2), 'selesai': round(B[i]['selesai'] - p + t0, 2)} for i in range(a, z)]; t0 += (s or 0) - p
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{f}/penutup.mp3', '-filter_complex', ';'.join(filt) + ';' + ''.join(f'[a{j}]' for j in range(len(filt))) + f'concat=n={len(filt)}:v=0:a=1[o]', '-map', '[o]', '-codec:a', 'libmp3lame', '-b:a', '192k', f'{f}/{n}.mp3'], check=True); out[n] = {'baris': baris}
    json.dump(out, open(f'{f}/waktu-cabang.json', 'w'), ensure_ascii=False, indent=1); print(q or 'id', {n: (len(v['baris']), v['baris'][-1]['selesai']) for n, v in out.items()})
