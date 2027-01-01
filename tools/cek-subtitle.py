#!/usr/bin/env python3
"""Cocokkan teks bawah cutscene Fase 3 dengan kalimat yang diucapkan narator: python3 tools/cek-subtitle.py [--ke bahan-fase3]
Memakai waktu-baris.json dari sesi manga. Keluar 1 kalau ada kalimat yang tidak pernah tertulis, atau teksnya kosong lebih dari 0,7 detik saat kalimatnya diucapkan."""
import argparse, json, os, subprocess, sys
p = argparse.ArgumentParser(); p.add_argument('--ke', default='bahan-fase3'); p.add_argument('--dari', default='origin/claude/dazzling-ritchie-0w5tpo'); a = p.parse_args(); buruk = 0
for id, c in json.load(open(f'{a.ke}/manga/daftar-cutscene.json'))['cutscene'].items():
    if not c.get('paket'): continue
    q = json.load(open(f"{a.ke}/{c['paket']}")); r = subprocess.run(['git', 'show', f"{a.dari}:{os.path.dirname(c['paket'])}/vo/waktu-baris.json"], capture_output=True)
    if r.returncode: print(id, 'tanpa waktu-baris'); continue
    w = json.loads(r.stdout)
    r = subprocess.run(['git', 'show', f"{a.dari}:{os.path.dirname(c['paket'])}/vo/waktu-cabang.json"], capture_output=True); w |= json.loads(r.stdout) if r.returncode == 0 else {}  # 5.2: tiap cabang punya rekamannya sendiri
    def tertulis(t):
        z = [z for z in q['panel'] if z['mulai'] <= t][-1]; s = [s for s in z['subtitle'] if s['mulai'] <= t]; return s[-1]['id'] if s else ''
    for x in q['audio']:
        for b in w[os.path.basename(x['berkas'])[:-4]]['baris']:
            m, s = x['mulai'] + b['mulai'], x['mulai'] + b['selesai']; n = max(1, int((s - m - .3) / .05)); kosong = sum(tertulis(m + .3 + i * .05) != b['id'] for i in range(n)) * .05
            if kosong > .7: buruk += 1; print(f"{id:10} {m:6.1f}-{s:6.1f}  tidak terbaca {kosong:4.1f} dari {s - m:4.1f} dtk  {b['id'][:70]}")
print('kalimat bermasalah:', buruk); sys.exit(1 if buruk else 0)
