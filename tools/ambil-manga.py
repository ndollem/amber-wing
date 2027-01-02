#!/usr/bin/env python3
"""Ambil bahan cutscene manga yang sudah `siap` ke game: python3 tools/ambil-manga.py [--dari REF] [--ke public/manga] [--tajam] [--gerak 0-prolog ...] [--lembar] [--uji 1.1-buka ...]
Membaca manga/daftar-cutscene.json dari branch sesi manga, tanpa mengubah apa pun di sana. Jalankan sebelum `npm run build`.
- Hanya cutscene yang `siap` yang gambar dan suaranya ikut. Daftarnya disalin apa adanya; game memutuskan dari `siap`.
- Gambar menjadi WebP kualitas 92 (--tajam = lossless, kira-kira empat kali lebih besar). Jalur berkas tetap, hanya .png menjadi .webp.
- Format lembar lama (tanpa `gerak`) hanya ikut dengan --lembar, karena pemilik game memilih pola panel bergerak.
- Panel bergerak: kalau folder cutscene punya gerak.json, bahannya dijadikan satu paket.json bersama mesin manga/gerak/pemutar.js. Dipakai kalau daftarnya
  menulis `"gerak": "manga/fase-N/<nama>/gerak.json"` dan `siap`, atau kalau namanya disebut di --gerak (untuk mencoba yang belum ditandai).
- --hanya 3.,4.: hanya adegan yang namanya berawalan itu. Bahan Fase 3 dan 4 diambil ke bahan-fase3/manga (npm run bahan:fase3), terpisah dari Fase 1 dan 2.
- --uji: untuk menguji pemutar. Lembar atau suara yang belum ada diganti tiruan, dan adegannya ditandai siap. Nama yang tidak ada di daftar (misalnya 2.1-tengah) dibuatkan paket gerak tiruan. Pakai hanya dengan --ke dist/manga, jangan diterbitkan."""
from concurrent.futures import ThreadPoolExecutor
import argparse, hashlib, io, json, math, os, shutil, subprocess, sys
from PIL import Image, ImageDraw

p = argparse.ArgumentParser(); p.add_argument('--dari', default='origin/claude/dazzling-ritchie-0w5tpo'); p.add_argument('--ke', default='public/manga'); p.add_argument('--hanya', default='', help='awalan nama adegan, misalnya 3. untuk Fase 3'); p.add_argument('--tajam', action='store_true'); p.add_argument('--gerak', nargs='*', default=[]); p.add_argument('--lembar', action='store_true'); p.add_argument('--uji', nargs='*', default=[]); a = p.parse_args()
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ke = os.path.join(root, a.ke)
if (a.uji or a.gerak) and os.path.normpath(a.ke).split(os.sep)[0] == 'public': sys.exit('--uji dan --gerak tidak boleh masuk ke public/: pakai --ke dist/manga')
def baca(f):
    r = subprocess.run(['git', 'show', f'{a.dari}:{f}'], cwd=root, capture_output=True); return r.stdout if r.returncode == 0 else None
d = json.loads(baca('manga/daftar-cutscene.json') or sys.exit(f'tidak ada daftar di {a.dari}'))
d['cutscene'] = {k: c for k, c in d['cutscene'].items() if k.startswith(tuple(a.hanya.split(',')))}
assert d['versi'] == 1, f"versi daftar {d['versi']} belum dikenal; samakan dulu src/story/manga-kamera.ts"

def tiruan(f):  # lembar tiruan: panel sesuai rancangan, dengan kodenya
    im = Image.new('RGB', (1536, 1024), '#fff6e6'); g = ImageDraw.Draw(im); warna = ['#7a68a2', '#c98a35', '#93303f', '#2f6f94', '#a3a352', '#b9602f']; n = 0
    for c in d['cutscene'].values():
        for q in c['panel']:
            if q.get('gambar') is None or c['gambar'][q['gambar']]['berkas'] != f: continue
            t = [(x * 15.36, y * 10.24) for x, y in q['bentuk']]; g.polygon(t, fill=warna[n % 6], outline='#1c1e39', width=5); x, y, w, h = q['kotak']; g.text(((x + w / 2) * 15.36, (y + h / 2) * 10.24), f"{q['kode']}\nTIRUAN", fill='#fff6e6', anchor='mm', font_size=44, align='center'); n += 1
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()

MESIN = 'gerak/pemutar.js'; KOTAK = 8_000_000  # gambar satu adegan (WebP berurutan) digabung ke berkas sebesar ini: puluhan unduhan kecil menjadi beberapa saja, dan halaman game hanya boleh berisi 512 berkas
def simpan(f, isi):
    keluar = os.path.join(ke, f); os.makedirs(os.path.dirname(keluar), exist_ok=True); open(keluar, 'wb').write(isi); return len(isi)
def lossless(isi):  # panelnya kecil (sekitar 490 pixel) dan sebagian berisi peta data, jadi tidak boleh ada mutu yang hilang
    b = io.BytesIO(); Image.open(io.BytesIO(isi)).save(b, 'WEBP', lossless=True, method=6, exact=True); return b.getvalue()
def amplop(mp3, mulai, lama):
    """keras suara 0..1, 20 angka per detik sejak cutscene mulai; hitungannya sama dengan manga/gerak/bangun.py"""
    import numpy as np
    out = np.zeros(int(lama * 20) + 2)
    for isi, m in zip(mp3, mulai):
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], input=isi, capture_output=True, check=True).stdout
        v = np.abs(np.frombuffer(pcm, '<i2').astype(float)); v = v[:len(v) // 400 * 400].reshape(-1, 400).mean(1); v = np.convolve(v, [.25, .5, .25], 'same'); i = int(m * 20); n = min(len(v), len(out) - i); out[i:i + n] = np.clip(v[:n] / max(1, np.percentile(v, 97)), 0, 1)
    return [round(float(x), 2) for x in out]
def lengkapi_subtitle(nama, c, folder):
    """kalimat yang masih diucapkan saat panel berganti, atau yang teksnya tertinggal di daftar, ditambahkan ke panelnya. Sumbernya vo/waktu-baris.json dari sesi manga; yang sudah tertulis tidak diubah"""
    r = baca(f'{folder}/vo/waktu-baris.json'); w = json.loads(r) if r else {}; r = baca(f'{folder}/vo/waktu-cabang.json'); w |= json.loads(r) if r else {}; n = 0
    for x in c['audio']:
        for b in (w.get(os.path.basename(x['berkas'])[:-4]) or {}).get('baris', []):
            m, s = x['mulai'] + b['mulai'], x['mulai'] + b['selesai']
            for q in c['panel']:
                if min(s, q['selesai']) - max(m, q['mulai']) > .4 and all(t['id'] != b['id'] for t in q['subtitle']): q['subtitle'] = sorted(q['subtitle'] + [{'mulai': round(max(m, q['mulai']), 2), 'id': b['id'], 'en': b['en']}], key=lambda t: t['mulai']); n += 1
    if n: print(f'{nama}: {n} teks bawah dilengkapi')
def susun_subtitle(nama, c, folder):
    """waktu semua subtitle diambil dari rekamannya (vo/waktu-baris.json), termasuk kalimat yang masih diucapkan saat panel berganti"""
    w = json.loads(baca(f'{folder}/vo/waktu-baris.json'))
    for q in c['panel']: q['subtitle'] = []
    for x in c['audio']:
        for b in w[os.path.basename(x['berkas'])[:-4]]['baris']:
            m, s = x['mulai'] + b['mulai'], x['mulai'] + b['selesai']
            for q in c['panel']:
                if min(s, q['selesai']) - max(m, q['mulai']) > .25: q['subtitle'].append({'mulai': round(q['mulai'] if m - q['mulai'] < .9 and not q['subtitle'] else m, 2), 'id': b['id'], 'en': b['en']})
def paket(nama, c, f):
    """satukan gerak, waktu, subtitle, gambar, dan suara satu cutscene. Mengembalikan jalur paket dan beratnya"""
    keluar = os.path.basename(f).replace('gerak', 'paket')  # pembuka dan penutup satu misi bisa tinggal di folder yang sama
    if a.hanya and nama[0] >= '3': lengkapi_subtitle(nama, c, os.path.dirname(f))  # Fase 3 ke atas; Fase 1 dan 2 sudah dipasang dan disetujui apa adanya
    if nama == '1.3-tutup': susun_subtitle(nama, c, os.path.dirname(f))  # bagian barunya memakai waktu perkiraan, sampai tiga detik terlalu awal
    folder = os.path.dirname(f); gerak = json.loads(baca(f))['panel']; waktu = {q['kode']: q for q in c['panel']}; kurang = [q['kode'] for q in gerak if q['kode'] not in waktu]
    if kurang: sys.exit(f"{nama}: panel {', '.join(kurang)} ada di gerak.json tetapi tidak di daftar")
    dari_daftar = {os.path.basename(x['berkas'])[:-4] for x in c.get('gambar', []) if '/lapisan/' in x['berkas']}
    pakai = sorted(dari_daftar) or sorted({n for q in gerak for l in q['isi'] if 'g' in l for n in [l['g'], *([l['peta']] if 'peta' in l else []), *[x for h in l.get('hidup', []) for x in h.get('gambar', [])]]}); berat = 0; gambar = {}; rel = os.path.relpath(folder, 'manga')
    def satu(n): isi = baca(f'{folder}/lapisan/{n}.png'); return n, lossless(isi) if isi else None
    with ThreadPoolExecutor() as kerja: hasil = list(kerja.map(satu, pakai))
    kotak = []; isi_kotak = []; tag = keluar[:-5].replace('paket', 'gambar')
    def tutup():
        nonlocal berat
        if isi_kotak: f = f'{rel}/{tag}-{len(kotak)}.webp'; berat += simpan(f, b''.join(isi_kotak)); kotak[-1]['berkas'] = f'manga/{f}'; kotak[-1]['besar'] = sum(map(len, isi_kotak)); isi_kotak.clear()
    for n, b in hasil:
        if b is None: sys.exit(f'{nama}: lapisan {n}.png belum ada')
        if not isi_kotak or sum(map(len, isi_kotak)) + len(b) > KOTAK: tutup(); kotak.append({'isi': []})
        kotak[-1]['isi'].append([n, sum(map(len, isi_kotak)), len(b)]); isi_kotak.append(b); gambar[n] = ''  # alamatnya diisi game sesudah kotaknya diambil
    tutup()
    suara = [baca(x['berkas']) or sys.exit(f"{nama}: {x['berkas']} belum ada") for x in c['audio']]
    for x, isi in zip(c['audio'], suara): berat += simpan(os.path.relpath(x['berkas'], 'manga'), isi)
    for q in gerak: q |= {k: waktu[q['kode']][k] for k in ('mulai', 'selesai', 'subtitle')}
    lama = gerak[-1]['selesai']; isi = {'mesin': f'manga/{MESIN}', 'lama': lama, 'gambar': gambar, 'kotak': kotak, 'audio': [{k: x[k] for k in ('berkas', 'mulai')} for x in c['audio'] if x['mulai'] < lama], 'amplop': amplop(suara, [x['mulai'] for x in c['audio']], lama), 'panel': gerak}
    berat += simpan(MESIN, baca('manga/' + MESIN) or sys.exit('mesin pemutar.js tidak ada')) + simpan(f'{rel}/{keluar}', json.dumps(isi, ensure_ascii=False, separators=(',', ':')).encode()); return f'manga/{rel}/{keluar}', berat
def paket_tiruan(nama):
    """enam panel warna polos dengan nama panelnya, nada tiap pergantian: untuk menguji tempatnya di permainan sebelum bahannya ada"""
    rel = f'uji/{nama}'; gambar = {}; panel = []; berat = 0
    for i, (w, masuk) in enumerate(zip(['#2f6f94', '#93303f', '#c98a35', '#7a68a2', '#b9602f', '#1c1e39'], ['reveal', 'geser', 'potong', 'geser', 'banting', 'geser'])):
        im = Image.new('RGB', (488, 317), w); g = ImageDraw.Draw(im); [g.line([(x, 0), (x - 120, 317)], fill='#fff6e6', width=1) for x in range(0, 640, 40)]; g.text((244, 150), f'{nama}\nPANEL {i + 1} TIRUAN', fill='#fff6e6', anchor='mm', font_size=34, align='center'); b = io.BytesIO(); im.save(b, 'PNG'); berat += simpan(f'{rel}/panel-{i + 1}.webp', lossless(b.getvalue())); gambar[f'panel-{i + 1}'] = f'manga/{rel}/panel-{i + 1}.webp'
        panel.append({'kode': f'U{i + 1}', 'mulai': i * 2.5, 'selesai': i * 2.5 + 2.5, 'unit_per_meter': 60, 'masuk': masuk, 'kamera': {'kunci': [{'t': 0, 'zoom': 1}, {'t': 2.5, 'zoom': 1.12}]}, 'isi': [{'g': f'panel-{i + 1}', 'tinggi': 334}], 'subtitle': [{'mulai': i * 2.5, 'id': f'Teks tiruan panel {i + 1}.', 'en': f'Placeholder line {i + 1}.'}]})
    beat = '+'.join(f'between(t,{i * 2.5},{i * 2.5 + .12})' for i in range(6)); f = os.path.join(ke, rel, 'suara.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f"aevalsrc='0.25*sin(2*PI*660*t)*({beat})':d=15:s=22050", '-b:a', '48k', f], check=True)
    isi = {'mesin': f'manga/{MESIN}', 'lama': 15, 'gambar': gambar, 'audio': [{'berkas': f'manga/{rel}/suara.mp3', 'mulai': 0}], 'amplop': amplop([open(f, 'rb').read()], [0], 15), 'panel': panel}; berat += simpan(MESIN, baca('manga/' + MESIN)) + simpan(f'{rel}/paket.json', json.dumps(isi, ensure_ascii=False).encode()); return f'manga/{rel}/paket.json', berat

shutil.rmtree(ke, ignore_errors=True); os.makedirs(ke); jumlah = berat = 0; sudah = set()
for nama, c in d['cutscene'].items():
    uji = nama in a.uji; gerak = c.get('gerak') if c['siap'] else None
    if nama in a.gerak: gerak = next((x for x in [c.get('gerak'), os.path.dirname(c['audio'][0]['berkas']).removesuffix('/vo') + '/gerak.json'] if x and baca(x)), None) or sys.exit(f'{nama}: gerak.json tidak ditemukan')
    if gerak: c['paket'], n = paket(nama, c, gerak); c['siap'] = True; berat += n; jumlah += 1; continue
    if uji and c.get('gerak'): c['paket'], n = paket_tiruan(nama); c['siap'] = True; berat += n; jumlah += 1; continue
    if not uji and not a.lembar: c['siap'] = False
    if not (c['siap'] or uji): continue
    for i, x in enumerate(c['gambar'] + c['audio']):
        f = x['berkas']; keluar = os.path.join(ke, os.path.relpath(f, 'manga')); os.makedirs(os.path.dirname(keluar), exist_ok=True)
        if f in sudah: continue
        isi = baca(f)
        if isi is None and not uji: sys.exit(f'{nama} ditandai siap, tetapi {f} tidak ada. Minta sesi manga menjalankan tools/daftar.py lagi')
        if f.endswith('.png'):
            keluar = keluar[:-4] + '.webp'; Image.open(io.BytesIO(isi or tiruan(f))).convert('RGB').save(keluar, 'WEBP', method=6, **({'lossless': True} if a.tajam else {'quality': 92}))
        elif isi: open(keluar, 'wb').write(isi)
        else:  # suara tiruan: nada pendek tiap pergantian panel, supaya ketepatan waktunya bisa didengar
            akhir = c['audio'][c['audio'].index(x) + 1]['mulai'] - 1.1 if x is not c['audio'][-1] else c['lama']; lama = akhir - x['mulai']; beat = '+'.join(f"between(t,{q['mulai'] - x['mulai']:.2f},{q['mulai'] - x['mulai'] + .12:.2f})" for q in c['panel'] if x['mulai'] <= q['mulai'] < akhir) or '0'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f"aevalsrc='0.25*sin(2*PI*660*t)*({beat})':d={lama:.2f}:s=22050", '-b:a', '48k', keluar], check=True)
        sudah.add(f); jumlah += 1; berat += os.path.getsize(keluar)
    if uji: c['siap'] = True
for nama in a.uji:
    if nama not in d['cutscene']: x, n = paket_tiruan(nama); d['cutscene'][nama] = {'siap': True, 'lama': 15, 'gambar': [], 'audio': [], 'panel': [], 'paket': x}; berat += n; jumlah += 1
if not (a.lembar or a.uji): d['cutscene'] = {k: c for k, c in d['cutscene'].items() if c['siap']}  # yang belum siap tidak usah ikut: berat dan spoiler
# versi tiap berkas: game menyimpannya di HP, dan mengunduh ulang hanya yang sidik jarinya berubah
d['bahan'] = {f'manga/{os.path.relpath(f, ke)}': [hashlib.sha256(isi).hexdigest(), len(isi)] for r, _, ff in sorted(os.walk(ke)) for f in sorted(os.path.join(r, x) for x in ff) for isi in [open(f, 'rb').read()]}
json.dump(d, open(os.path.join(ke, 'daftar-cutscene.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
siap = [k for k, c in d['cutscene'].items() if c['siap']]
print(f"siap: {', '.join(siap) or 'belum ada, game memakai teks'}. {jumlah} berkas, {berat / 1e6:.1f} MB ke {a.ke}")
