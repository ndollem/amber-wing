#!/usr/bin/env python3
"""Satukan cutscene bergerak menjadi satu halaman. Pakai:
python3 manga/gerak/bangun.py fase-1/0-prolog keluaran.html --judul="..." --ket="..." [--lapisan=folder] [--sampai=9] [--uji=gerak.json: waktu dari berkas itu sendiri, tanpa suara kecuali --suara=x.mp3]
Waktu dan subtitle dari manga/daftar-cutscene.json, gerak dari gerak.json, suara apa adanya."""
import base64, json, os, subprocess, sys
import numpy as np, io
from PIL import Image
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); arg = [x for x in sys.argv[1:] if not x.startswith('--')]; ops = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--'))
d = f'{A}/{arg[0]}'; lap = ops.get('lapisan', f'{d}/lapisan'); gerak = json.load(open(ops.get('uji', f'{d}/gerak.json')))['panel'][:int(ops.get('sampai', 9999))]
c = {'panel': gerak} if 'uji' in ops else json.load(open(f'{A}/daftar-cutscene.json'))['cutscene'][os.path.basename(arg[0])]
waktu = {p['kode']: p for p in c['panel']}; pakai = {n for p in gerak for l in [*p['isi'], *([{'g': 'daun'}] if 'halaman' in p and any(q.get('jenis') == 'daun' for q in p['isi']) else [])] if 'g' in l for n in [l['g'], *([l['peta']] if 'peta' in l else []), *[x for h in l.get('hidup', []) for x in h.get('gambar', [])]]} | {x['g'] for p in gerak for x in p.get('halaman', {}).get('depan', [])}
kurang = sorted(n for n in pakai if not os.path.exists(f'{lap}/{n}.png'))
if kurang: sys.exit('lapisan belum ada: ' + ', '.join(kurang))
for p in gerak: p |= {k: waktu[p['kode']][k] for k in ('mulai', 'selesai', 'subtitle')}
akhir = gerak[-1]['selesai']; sumber = ['-i', ops['suara']] if 'suara' in ops else ['-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono'] if 'uji' in ops else ['-i', f'{A}/../{c["audio"][0]["berkas"]}']
mp3 = subprocess.run(['ffmpeg', '-v', 'error', *sumber, '-t', str(akhir), *([] if 'uji' in ops and 'suara' not in ops else ['-c', 'copy']), '-f', 'mp3', '-'], capture_output=True, check=True).stdout
pcm = subprocess.run(['ffmpeg', '-v', 'error', *sumber, '-t', str(akhir), '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
v = np.abs(np.frombuffer(pcm, '<i2').astype(float)); v = v[:len(v) // 400 * 400].reshape(-1, 400).mean(1); v = np.convolve(v, [.25, .5, .25], 'same'); amplop = [round(float(x), 2) for x in np.clip(v / max(1, np.percentile(v, 97)), 0, 1)]  # keras suara, 20 angka per detik
b = lambda x, m: f'data:{m};base64,' + base64.b64encode(x).decode()
def gambar(f):  # halaman utuh besar sekali sebagai PNG; panel kecil dan peta gerak tetap tanpa susut
    if Image.open(f).width < 1000 and not ('-L' in f and 'peta-' not in f): return b(open(f, 'rb').read(), 'image/png')
    x = io.BytesIO(); (Image.open(f) if '-L' in f else Image.open(f).convert('RGB')).save(x, 'WEBP', quality=92, method=4); return b(x.getvalue(), 'image/webp')
data = {'gambar': {n: gambar(f'{lap}/{n}.png') for n in sorted(pakai)}, 'suara': b(mp3, 'audio/mpeg'), 'panel': gerak, 'amplop': amplop}
h = open(f'{A}/gerak/halaman.html').read().replace('__PEMUTAR__', open(f'{A}/gerak/pemutar.js').read()).replace('__JUDUL__', ops['judul']).replace('__KET__', ops['ket']).replace('__BAHAN__', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
open(arg[1], 'w').write(h); print(len(gerak), 'panel,', len(pakai), 'lapisan,', os.path.getsize(arg[1]) // 1024, 'KB')
