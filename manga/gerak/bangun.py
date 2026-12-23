#!/usr/bin/env python3
"""Satukan cutscene bergerak menjadi satu halaman. Pakai:
python3 manga/gerak/bangun.py fase-1/0-prolog keluaran.html --judul="..." --ket="..." [--lapisan=folder]
Waktu dan subtitle dari manga/daftar-cutscene.json, gerak dari gerak.json, suara apa adanya."""
import base64, json, os, subprocess, sys
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); arg = [x for x in sys.argv[1:] if not x.startswith('--')]; ops = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--'))
d = f'{A}/{arg[0]}'; lap = ops.get('lapisan', f'{d}/lapisan'); gerak = json.load(open(f'{d}/gerak.json'))['panel']; c = json.load(open(f'{A}/daftar-cutscene.json'))['cutscene'][os.path.basename(arg[0])]
waktu = {p['kode']: p for p in c['panel']}; pakai = {n for p in gerak for l in p['isi'] if 'g' in l for n in [l['g'], *[x for h in l.get('hidup', []) for x in h.get('gambar', [])]]}
kurang = sorted(n for n in pakai if not os.path.exists(f'{lap}/{n}.png'))
if kurang: sys.exit('lapisan belum ada: ' + ', '.join(kurang))
for p in gerak: p |= {k: waktu[p['kode']][k] for k in ('mulai', 'selesai', 'subtitle')}
akhir = gerak[-1]['selesai']; mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{A}/../{c["audio"][0]["berkas"]}', '-t', str(akhir), '-c', 'copy', '-f', 'mp3', '-'], capture_output=True, check=True).stdout
b = lambda x, m: f'data:{m};base64,' + base64.b64encode(x).decode()
data = {'gambar': {n: b(open(f'{lap}/{n}.png', 'rb').read(), 'image/png') for n in sorted(pakai)}, 'suara': b(mp3, 'audio/mpeg'), 'panel': gerak}
h = open(f'{A}/gerak/halaman.html').read().replace('__PEMUTAR__', open(f'{A}/gerak/pemutar.js').read()).replace('__JUDUL__', ops['judul']).replace('__KET__', ops['ket']).replace('__BAHAN__', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
open(arg[1], 'w').write(h); print(len(gerak), 'panel,', len(pakai), 'lapisan,', os.path.getsize(arg[1]) // 1024, 'KB')
