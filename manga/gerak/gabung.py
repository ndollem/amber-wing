#!/usr/bin/env python3
"""Gabungkan beberapa bagian menjadi satu urutan untuk halaman tonton. Pakai:
python3 manga/gerak/gabung.py keluar.json keluar.mp3 gerak-a.json suara-a.mp3 gerak-b.json suara-b.mp3 ..."""
import json, subprocess, sys
kj, ks, *isi = sys.argv[1:]; panel, masuk, saring, t = [], [], [], 0.0
for n, (g, s) in enumerate(zip(isi[::2], isi[1::2])):
    p = json.load(open(g))['panel']; lama = p[-1]['selesai']
    for x in p: x |= {'mulai': round(x['mulai'] + t, 2), 'selesai': round(x['selesai'] + t, 2), 'subtitle': [{**q, 'mulai': round(q['mulai'] + t, 2)} for q in x['subtitle']]}
    panel += p; masuk += ['-i', s]; saring.append(f'[{n}:a]apad,atrim=0:{lama}[a{n}]'); t += lama
json.dump({'panel': panel}, open(kj, 'w'), ensure_ascii=False)
subprocess.run(['ffmpeg', '-v', 'error', '-y', *masuk, '-filter_complex', ';'.join(saring) + ';' + ''.join(f'[a{n}]' for n in range(len(saring))) + f'concat=n={len(saring)}:v=0:a=1', '-b:a', '96k', ks], check=True); print(len(panel), 'panel,', round(t, 1), 'detik')
