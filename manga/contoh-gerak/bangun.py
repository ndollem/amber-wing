#!/usr/bin/env python3
"""Satukan halaman contoh gerak menjadi satu berkas. Pakai: python3 manga/contoh-gerak/bangun.py <keluaran.html>"""
import base64, glob, json, os, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); b = lambda x, m: f'data:{m};base64,' + base64.b64encode(x).decode()
suara = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/../fase-1/1.1/vo/pembuka.mp3', '-t', '9.2', '-c', 'copy', '-f', 'mp3', '-'], capture_output=True, check=True).stdout
data = {'gambar': {os.path.basename(f)[:-4]: b(open(f, 'rb').read(), 'image/png') for f in sorted(glob.glob(f'{D}/lapisan/*.png'))}, 'suara': b(suara, 'audio/mpeg')}
open(sys.argv[1], 'w').write(open(f'{D}/halaman.html').read().replace('__BAHAN__', json.dumps(data))); print(os.path.getsize(sys.argv[1]) // 1024, 'KB')
