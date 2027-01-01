#!/usr/bin/env python3
"""Buat manga/daftar-cutscene.json: penghubung gambar, suara, dan waktu untuk pemutar cutscene di game.
Pakai: python3 tools/daftar.py   (butuh Pillow, numpy, dan ffmpeg kalau suaranya sudah ada)
Hanya membaca yang ada: adegan.json, vo-paragraf.json (kalau ada, selain itu vo-potongan.json), gaya.json, lembar-N.png, vo/. Aman dijalankan kapan saja."""
import glob, itertools, json, math, os, re, subprocess
import numpy as np
from PIL import Image
import manga as mg

M, LAJU = mg.M, 8000
MASUK = {'reveal', 'geser', 'potong', 'banting', 'zoom-cepat'}
NAMA = {'prolog': '', 'pembuka': '-buka', 'penutup': '-tutup'}
BELUM_DISETUJUI = {'1.3-tutup', '4.3-tutup', '4.5-tutup', '5.1-buka'}  # mendapat bagian sisipan dari TAMBAHAN-PLOT, menunggu pemilik game menonton
FASE_BELUM = ('6.',)
JEDA_REKAMAN = 1.1  # antara dua rekaman dalam satu cutscene

def ukur(png, bentuk):
    """cocokkan panel rancangan dengan gambar jadi: sisi panel = garis gelap dengan sela krem tepat di luarnya. Hasil dalam persen, dan jumlah sisi yang tidak ketemu"""
    im = np.asarray(Image.open(png).convert('RGB')).astype(int); H, W = im.shape[:2]; hasil, gagal = [], 0
    peta = lambda warna, batas: np.pad(np.abs(im - warna).sum(2) < batas, 200, constant_values=False)
    gelap, krem = peta([28, 30, 57], 110), peta([255, 246, 230], 45)
    # garis tepinya setebal beberapa pixel: cukup salah satu dari tiga pixel yang gelap
    gelap = gelap | np.roll(gelap, 1, 0) | np.roll(gelap, -1, 0) | np.roll(gelap, 1, 1) | np.roll(gelap, -1, 1)
    def nilai(q, luar):
        """bagian titik yang cocok; q boleh berisi banyak calon garis sekaligus (calon, titik, xy)"""
        def ambil(m, z): return m[z[..., 1].round().astype(int).clip(-200, H + 199) + 200, z[..., 0].round().astype(int).clip(-200, W + 199) + 200]
        o = q + luar * 9; tepi = (o[..., 0] < 0) | (o[..., 0] >= W) | (o[..., 1] < 0) | (o[..., 1] >= H)  # panel penuh sampai tepi halaman
        return (ambil(gelap, q) & (ambil(krem, o) | tepi)).mean(-1)
    for b in bentuk:
        p = np.array(mg.titik(b)) * [W / 100, H / 100]
        if isinstance(b, dict):
            sudut = np.linspace(0, 2 * math.pi, 120, endpoint=False); u = np.stack([np.cos(sudut), np.sin(sudut)], 1); x, y, r = b['bulat'][0] * W / 100, b['bulat'][1] * H / 100, b['bulat'][2] * H / 100; best = (0, x, y, r)
            for langkah, jauh in ((5, 60), (1, 5)):
                _, x, y, r = best
                for dx, dy, dr in itertools.product(range(-jauh, jauh + 1, langkah), range(-jauh, jauh + 1, langkah), range(-min(jauh, 30), min(jauh, 30) + 1, langkah)):
                    s = nilai(np.array([x + dx, y + dy]) + u * (r + dr), u)
                    if s > best[0]: best = (s, x + dx, y + dy, r + dr)
            if best[0] < .3: gagal += 1; hasil.append(p)
            else: hasil.append(np.array(best[1:3]) + u[::2] * best[3])
            continue
        garis = []; tengah = p.mean(0)
        for a, c in zip(p, np.roll(p, -1, 0)):
            n = np.array([-(c - a)[1], (c - a)[0]]) / np.linalg.norm(c - a); n = -n if n @ (tengah - a) > 0 else n; t = np.linspace(.05, .95, 80)[None, :, None]; best = (0, 0, 0)
            for langkah, jauh in ((5, 260), (1, 5)):
                g = np.arange(-jauh, jauh + 1, langkah); da, dc = (x.ravel() for x in np.meshgrid(best[1] + g, best[2] + g)); x, y = a + n * da[:, None], c + n * dc[:, None]
                s = nilai(x[:, None] + t * (y - x)[:, None], n); k = int((s - .0004 * (abs(da) + abs(dc))).argmax()); best = (s[k], da[k], dc[k])
            garis.append((a + n * best[1], c + n * best[2]))
        sudut = []
        for (a, b1), (c, d) in zip([garis[-1]] + garis[:-1], garis):  # sudut = perpotongan sisi sebelumnya dengan sisi ini
            u, v = b1 - a, d - c; k = u[0] * v[1] - u[1] * v[0]; w = c - a
            sudut.append(a + u * ((w[0] * v[1] - w[1] * v[0]) / k) if abs(k) > 1e-6 else c)
        hasil.append(np.array(sudut))
    return [[[round(min(max(float(x) * 100 / W, 0), 100), 2), round(min(max(float(y) * 100 / H, 0), 100), 2)] for x, y in p] for p in hasil], gagal

def hening(mp3):
    """tiap jeda di satu potongan: (tengah, panjang, lama bersuara sebelum jeda itu), dan total lama bersuara. Dalam detik"""
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(LAJU), '-'], check=True, capture_output=True).stdout, np.int16).astype(float)
    n = LAJU // 50; e = np.abs(x[:len(x) // n * n].reshape(-1, n)).max(1); sepi = e < max(150, .04 * e.max()); out = []; suara = 0
    for k, g in itertools.groupby(range(len(sepi)), lambda i: sepi[i]):
        g = list(g)
        if not k: suara += len(g)
        elif len(g) >= 8 and g[0] > 0 and g[-1] < len(sepi) - 1: out.append(((g[0] + g[-1] + 1) / 2 / 50, len(g) / 50, suara / 50))
    return out, suara / 50

def ganti(ucapan, lama, jeda):
    """waktu pergantian panel di dalam satu potongan. Yang dibandingkan lama bersuaranya saja dengan banyaknya huruf, karena panjang jeda tidak tentu"""
    huruf = [len(re.sub(r'\W', '', mg.bersih(t))) for _, t, _ in ucapan]; bagi = [sum(huruf[:i + 1]) / sum(huruf) for i in range(len(huruf) - 1)]; jeda, suara = jeda
    if len(jeda) < len(bagi): return [lama * b for b in bagi], False
    pilih = min(itertools.combinations(jeda, len(bagi)), key=lambda c: sum(abs(v - b * suara) - .8 * min(p, 1.2) for (_, p, v), b in zip(c, bagi)))
    return [x for x, _, _ in pilih], all(abs(v - b * suara) < max(1, .12 * suara) for (_, _, v), b in zip(pilih, bagi))

def cutscene(d, a, pot, nama, isi):
    """isi: daftar (bagian, [(lembar, nomor panel, data panel)])"""
    misi = os.path.relpath(d, M); gambar = sorted({n for _, x in isi for n, _, p in x if 'kode' not in p}); panel, audio = [], []; mulai = 0.0; catatan = []; bentuk = {}
    for n in gambar:
        png = f'{d}/lembar-{n}.png'; t = mg.G['tata'][a['lembar'][n - 1]['tata']]['bentuk']
        if os.path.exists(png):
            bentuk[n], g = ukur(png, t)
            if g: catatan.append(f'lembar-{n}: {g} sisi panel tidak ketemu di gambar, memakai rancangan')
        else: bentuk[n] = [[[round(x, 2), round(y, 2)] for x, y in mg.titik(b)] for b in t]
    for bagian, daftar in isi:
        ucap = mg.ucapan({bagian: daftar})[bagian]; waktu = {}; mp3 = f'{d}/vo/{bagian}.mp3'; f = f'{d}/vo/waktu.json'
        nyata = json.load(open(f)).get(bagian) if os.path.exists(f) and os.path.exists(mp3) else None; nyata = [x for x in nyata if not re.fullmatch(r'B\d+[a-z]', x['panel'][0])] if nyata else nyata; bag = [o for o in pot if o['cutscene'] == bagian]; jalan = 0.0; potongan = []
        if nyata and [x['panel'] for x in nyata] != [o['panel'] for o in bag]: catatan.append(f'{bagian}: susunan suara tidak cocok dengan naskah, dianggap belum ada'); nyata = None
        for k, o in enumerate(bag):
            u = [x for x in ucap if x[0] in o['panel']]; lama = nyata[k]['selesai'] - nyata[k]['mulai'] if nyata else sum(mg.detik(t) + j for _, t, j in u) - u[-1][2]
            awal = nyata[k]['mulai'] if nyata else jalan; f = f'{d}/vo/potongan/{o["berkas"]}.mp3'
            batas, yakin = ganti(u, lama, hening(f) if nyata and os.path.exists(f) and len(u) > 1 else ([], 0))
            if nyata and len(u) > 1 and not yakin: catatan.append(f'{o["berkas"]}: pergantian panel dikira-kira, jedanya tidak jelas')
            for (kode, _, _), x in zip(u, [0] + batas): waktu[kode] = awal + x
            jalan = awal + lama + o['jeda_sesudah']; potongan.append({'berkas': f'manga/{misi}/vo/potongan/{o["berkas"]}.mp3', 'panel': o['panel'], 'mulai': round(mulai + awal, 2), 'selesai': round(mulai + awal + lama, 2)})
        kode = [k for k, _, _ in ucap]; akhir = jalan
        for n, i, p in daftar:
            k = f'L{n}P{i}'; urut = kode.index(k); t0 = mulai + waktu[k]; ujung = waktu[kode[urut + 1]] if urut + 1 < len(kode) else akhir + p.get('hening', 0); t1 = mulai + ujung; v = p['vo'][0]
            baris = [[mg.bersih(q) for q in v[b].split('//')] for b in ('id', 'en')]; panjang = [len(q) for q in baris[0]]; s = []
            for m, (x, y) in enumerate(zip(*baris)): s.append({'mulai': round(t0 + (t1 - t0 - p.get('hening', 0) * .5) * sum(panjang[:m]) / sum(panjang), 2), 'id': x, 'en': y})
            isi_ = {'kode': k, 'mulai': round(t0, 2), 'selesai': round(t1, 2), 'masuk': next((x for x in p['kamera'] if x in MASUK), 'potong'), 'gerak': [x for x in p['kamera'] if x not in MASUK], 'subtitle': s}
            if 'kode' in p: isi_['layar_hitam'] = p['kode']
            else:
                b = bentuk[n][i - 1]; xs, ys = zip(*b); isi_ |= {'gambar': gambar.index(n), 'bentuk': b, 'kotak': [min(xs), min(ys), round(max(xs) - min(xs), 2), round(max(ys) - min(ys), 2)]}
            panel.append(isi_)
        ada = bool(nyata); audio.append({'berkas': f'manga/{misi}/vo/{bagian}.mp3', 'ada': ada, 'mulai': round(mulai, 2), 'potongan': potongan})
        mulai = panel[-1]['selesai'] + JEDA_REKAMAN
    # panel terakhir sebuah rekaman bertahan sampai rekaman berikutnya mulai
    for x, y in zip(panel, panel[1:]): x['selesai'] = y['mulai']
    g = [{'berkas': f'manga/{misi}/lembar-{n}.png', 'ada': os.path.exists(f'{d}/lembar-{n}.png')} for n in gambar]
    return {'siap': all(x['ada'] for x in g + audio), 'gambar_lengkap': all(x['ada'] for x in g), 'audio_lengkap': all(x['ada'] for x in audio), 'waktu_dari_suara': all(x['ada'] for x in audio), 'lama': panel[-1]['selesai'], 'catatan': catatan, 'gambar': g, 'audio': audio, 'panel': panel}

def bergerak(d, lama, berkas='gerak.json'):
    """cutscene dengan gerak.json: digambar PemutarGerak dari folder lapisan/. `lama` = isi yang sudah dihitung dari adegan.json, kalau ada"""
    j = json.load(open(f'{d}/{berkas}')); rel = f'manga/{os.path.relpath(d, M)}'; nama = {n for p in j['panel'] for l in p['isi'] if 'g' in l for n in [l['g'], l.get('peta')] if n} | {p['transisi']['air'] for p in j['panel'] if p.get('transisi', {}).get('air')} | {'daun' for p in j['panel'] for l in p['isi'] if l.get('jenis') == 'daun'}
    g = [{'berkas': f'{rel}/lapisan/{n}.png', 'ada': os.path.exists(f'{d}/lapisan/{n}.png')} for n in sorted(nama)]
    if lama and 'suara' not in j: c = lama; [p.pop(k, None) for p in c['panel'] for k in ('gambar', 'bentuk', 'kotak', 'masuk', 'gerak', 'layar_hitam')]
    else:
        ada = os.path.exists(f'{M}/../{j["suara"]}'); c = {'waktu_dari_suara': ada, 'lama': j['panel'][-1]['selesai'], 'catatan': [], 'audio': [{'berkas': j['suara'], 'ada': ada, 'mulai': 0.0}], 'panel': [{k: p[k] for k in ('kode', 'mulai', 'selesai', 'subtitle')} for p in j['panel']]}
    if lama and 'suara' not in j and all('mulai' in p for p in j['panel']): c['panel'] = [{k: p[k] for k in ('kode', 'mulai', 'selesai', 'subtitle')} for p in j['panel']]; c['lama'] = j['panel'][-1]['selesai']  # susunan panel dan waktunya yang dipakai adalah yang ada di berkas gerak
    lengkap, suara = all(x['ada'] for x in g), all(x['ada'] for x in c['audio'])
    return {'siap': lengkap and suara, 'gambar_lengkap': lengkap, 'audio_lengkap': suara, 'gerak': f'{rel}/{berkas}', **{k: v for k, v in c.items() if k not in ('siap', 'gambar_lengkap', 'audio_lengkap', 'gambar')}, 'gambar': g}

if __name__ == '__main__':
    out = {}
    for f in sorted(glob.glob(f'{M}/fase-*/*/adegan.json')):
        d = os.path.dirname(f); a = json.load(open(f)); pot = json.load(open(next(x for x in (f'{d}/vo-paragraf.json', f'{d}/vo-potongan.json') if os.path.exists(x))))['potongan']; pot = [o for o in pot if 'sesudah' not in o]; misi = os.path.basename(d); kelompok = {}; bagian = None
        for n, h in enumerate(a['lembar'], 1):
            for i, p in enumerate(h['panel'], 1):
                if 'bagian' in p: bagian = p['bagian']
                kelompok.setdefault(misi + NAMA[re.sub(r'-\d+$', '', bagian)], {}).setdefault(bagian, []).append((n, i, p))
        for nama, isi in kelompok.items(): out[nama] = cutscene(d, a, pot, nama, list(isi.items()))
    for f in sorted(glob.glob(f'{M}/fase-*/*/gerak.json')): d = os.path.dirname(f); out[os.path.basename(d)] = bergerak(d, out.get(os.path.basename(d)))
    for f in sorted(glob.glob(f'{M}/fase-*/*/gerak-*.json')):  # satu berkas gerak per cutscene, misalnya 1.1/gerak-buka.json
        d, b = os.path.split(f); n = f'{os.path.basename(d)}-{b[6:-5]}'
        if n in out or 'suara' in json.load(open(f)): out[n] = bergerak(d, out.get(n), b)  # misi tanpa adegan.json menyebut rekamannya sendiri di berkas gerak
    for n in BELUM_DISETUJUI & set(out) | {n for n in out if n.startswith(FASE_BELUM)}: out[n] |= {'siap': False, 'catatan': out[n]['catatan'] + ['belum disetujui pemilik game']}
    json.dump({'versi': 1, 'satuan': 'waktu dalam detik sejak cutscene mulai; bentuk dan kotak dalam persen lebar dan tinggi gambar', 'cutscene': out}, open(f'{M}/daftar-cutscene.json', 'w'), ensure_ascii=False, indent=1)
    for k, c in out.items(): print(f"{k:10} {'SIAP ' if c['siap'] else 'belum'} gambar {sum(x['ada'] for x in c['gambar'])}/{len(c['gambar'])}, suara {sum(x['ada'] for x in c['audio'])}/{len(c['audio'])}, {len(c['panel'])} panel, {c['lama']:.0f} detik", *c['catatan'], sep='\n  ' if c['catatan'] else ' ')
