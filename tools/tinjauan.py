#!/usr/bin/env python3
"""Bangun halaman tinjauan panel untuk pemilik game. Pakai: python3 tools/tinjauan.py <folder-keluaran>   (jalankan tools/daftar.py dulu)
Isinya index.html, lembar PNG apa adanya, versi lama lembar yang pernah diubah (dari riwayat git), dan suara per cutscene.
Panel yang diubah atau menunggu gambar dicatat di manga/tinjauan/perubahan.json. Kunci panel dan penyimpanan nilai jangan diganti."""
import hashlib, io, json, os, shutil, subprocess, sys
from PIL import Image, ImageChops, ImageDraw

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = sys.argv[1]; T = f'{AKAR}/manga/tinjauan'
C = json.load(open(f'{T}/perubahan.json')); D = json.load(open(f'{AKAR}/manga/daftar-cutscene.json'))['cutscene']; TEPI = 10
os.makedirs(out, exist_ok=True); lembar, panel, misi = [], [], {}; W, H = 1536, 1024
for nama, c in D.items():
    m = nama.replace('-buka', '').replace('-tutup', ''); kunci = 'Prolog' if m == '0-prolog' else m
    r = misi.setdefault(kunci, {'berkas': {}, 'panel': 0}); r['panel'] += sum('gambar' in p for p in c['panel'])
    for g in c['gambar']: r['berkas'][g['berkas']] = g['ada']
    for p in c['panel']:
        if 'gambar' not in p or not c['gambar'][p['gambar']]['ada']: continue
        f = c['gambar'][p['gambar']]['berkas']; no = int(f.split('lembar-')[1][:-4]); n = int(p['kode'].split('P')[1]); lk = f'{kunci}/lembar-{no}'; im = Image.open(f'{AKAR}/{f}').convert('RGB'); assert im.size == (W, H), f
        src = f'{kunci}-lembar-{no}-{hashlib.sha1(open(f"{AKAR}/{f}", "rb").read()).hexdigest()[:8]}.png'
        if not any(l['src'] == src for l in lembar): lembar.append({'i': len(lembar), 'misi': kunci, 'g': no, 'src': src}); shutil.copyfile(f'{AKAR}/{f}', f'{out}/{src}')
        x, y, w, h = p['kotak']; a, b = max(0, round(x * W / 100) - TEPI), max(0, round(y * H / 100) - TEPI); c2, d2 = min(W, round((x + w) * W / 100) + TEPI), min(H, round((y + h) * H / 100) + TEPI)
        pid = f'{kunci}/{p["kode"]}'; e = C['keluar_garis'].get(pid, [0] * 4)  # kiri, atas, kanan, bawah dalam pixel; 0 = ikut panel
        a, b, c2, d2 = e[0] or a, min(b, e[1]) if e[1] or b < 20 else b, max(c2, e[2]), max(d2, e[3]); k = [a, b, c2 - a, d2 - b]; isi = im.crop((a, b, a + k[2], b + k[3])); q = {'id': pid, 'misi': kunci, 'g': no, 'n': n, 'l': next(l['i'] for l in lembar if l['src'] == src), 'src': src, 'k': k, 'h': hashlib.sha1(isi.tobytes()).hexdigest()[:8], 't': ' '.join(s['id'] for s in p['subtitle']), 'st': 'tunggu' if pid in C['menunggu'] else 'ubah' if pid in C['diubah'] else '', 'c': C['menunggu'].get(pid) or C['diubah'].get(pid, '')}
        au = [x for x in c['audio'] if x['ada'] and x['mulai'] <= p['mulai'] + .001]
        if au:
            x = au[-1]; q['a'] = f'{kunci}-{os.path.basename(x["berkas"])}'; q['m'] = [round(p['mulai'] - x['mulai'], 2), round(p['selesai'] - x['mulai'], 2)]; shutil.copyfile(f'{AKAR}/{x["berkas"]}', f'{out}/{q["a"]}')
        if lk in C['asal']:
            lama = subprocess.run(['git', 'show', f'{C["asal"][lk]}:{f}'], cwd=AKAR, capture_output=True, check=True).stdout; old = Image.open(io.BytesIO(lama)).convert('RGB')
            # yang ditandai "diubah" harus persis panel yang pixelnya memang berubah
            topeng = Image.new('L', (W, H)); ImageDraw.Draw(topeng).polygon([(u * W / 100, v * H / 100) for u, v in p['bentuk']], fill=255); beda = ImageChops.multiply(ImageChops.difference(im, old).convert('L').point(lambda v: 255 * (v > 12)), topeng).histogram()[255]
            if (beda > 15) != (pid in C['diubah']): sys.exit(f'{pid}: {beda} pixel berubah, tidak cocok dengan perubahan.json')
            if pid in C['diubah']: q['lama'] = f'lama-{kunci}-lembar-{no}.png'; open(f'{out}/{q["lama"]}', 'wb').write(lama)
        panel.append(q)
urut = {l['i']: (l['misi'] != 'Prolog', l['misi'], l['g']) for l in lembar}; panel.sort(key=lambda p: (urut[p['l']], p['n']))
nanti = [{'judul': k if k == 'Prolog' else f'Misi {k}', 'ada': sum(r['berkas'].values()), 'gambar': len(r['berkas']), 'panel': r['panel']} for k, r in misi.items() if not all(r['berkas'].values())]
data = json.dumps({'W': W, 'H': H, 'lembar': lembar, 'panel': panel, 'nanti': nanti}, ensure_ascii=False).replace('<', '\\u003c')
open(f'{out}/index.html', 'w').write(open(f'{T}/halaman.html').read().replace('__DATA__', data))
print(len(panel), 'panel,', len(lembar), 'lembar,', sum(p['st'] == 'ubah' for p in panel), 'diubah,', sum(p['st'] == 'tunggu' for p in panel), 'menunggu;', sum(os.path.getsize(f'{out}/{x}') for x in os.listdir(out)) // 2**20, 'MB')
