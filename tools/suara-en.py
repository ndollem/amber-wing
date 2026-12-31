#!/usr/bin/env python3
"""Pasang narator Inggris ke bahan cutscene: python3 tools/suara-en.py [--dari REF] [adegan ...]
Jalankan sesudah tools/ambil-manga.py. Membaca <adegan>/en/vo/*.mp3 dan waktu-baris.json, lalu menulis:
- manga/<...>/en/<nama>.mp3 : rekamannya, tanpa diubah
- manga/suara-en.json : per paket: rekaman, lama, amplop, `baris` = [detik suara, id, en] tiap kalimat, dan `waktu` = pasangan [detik suara Inggris, detik gambar] di tiap panel dan kalimat.
  Titik kalimat (dan panel yang berbagi kalimat) dibuang kalau membuat gambar bergerak lebih lambat dari 0,6 atau lebih cepat dari 1,7 kali
Gerak dan gambarnya tidak disentuh: game memutar jam Inggris, lalu mencari detik gambarnya lewat `waktu`.
Kalau satu kalimat direkam ulang: perbarui mp3 dan waktu-baris.json di branch rekaman, lalu jalankan `python3 tools/suara-en.py --dari REF 1.2-buka`. Adegan lain tidak berubah."""
import argparse, hashlib, json, os, re, subprocess, sys
import numpy as np
# kata di tengah kalimat yang harus jatuh pas dengan gambarnya: (detik di suara Indonesia, detik di suara Inggris), diukur dari jeda suaranya. Ukur lagi kalau rekamannya diganti
KATA = {'4.2-tutup': [(30.67, 32.28), (32.51, 35.11), (33.67, 36.31), (36.61, 39.96)]}  # tiga lingkaran Cole: Jepang, Kano, Amazon
p = argparse.ArgumentParser(); p.add_argument('--dari', default='origin/claude/keen-heisenberg-2cgkxw'); p.add_argument('--ke', default='public'); p.add_argument('adegan', nargs='*'); a = p.parse_args()
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); pub = os.path.join(root, a.ke)
baca = lambda f: subprocess.run(['git', 'show', f'{a.dari}:{f}'], cwd=root, capture_output=True, check=True).stdout
def cabang(f):
    """penutup yang bercabang (5.2): rekaman tiap cabang punya waktu barisnya sendiri"""
    r = subprocess.run(['git', 'show', f'{a.dari}:{f}/waktu-cabang.json'], cwd=root, capture_output=True); return {k: {'panel': [], **v} for k, v in json.loads(r.stdout).items()} if r.returncode == 0 else {}
def pcm(isi):
    v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], input=isi, capture_output=True, check=True).stdout, '<i2').astype(float); return np.abs(v), len(v) / 8000
def keras(v):  # sama dengan amplop() di ambil-manga.py
    v = v[:len(v) // 400 * 400].reshape(-1, 400).mean(1); v = np.convolve(v, [.25, .5, .25], 'same'); return np.clip(v / max(1, np.percentile(v, 97)), 0, 1)
d = json.load(open(f'{pub}/manga/daftar-cutscene.json')); f_en = f'{pub}/manga/suara-en.json'; hasil = json.load(open(f_en)) if a.adegan and os.path.exists(f_en) else {}
for id, c in d['cutscene'].items():
    if a.adegan and id not in a.adegan: continue
    q = json.load(open(f"{pub}/{c['paket']}")); folder = os.path.dirname(c['paket']); w = json.loads(baca(f'{folder}/en/vo/waktu-baris.json')); w |= cabang(f'{folder}/en/vo')
    titik = {}; baris = []; audio = []; amp = []; geser = 0.0; panel = {x['kode']: x for x in q['panel']}; akhir_id = 0
    for i, x in enumerate(q['audio']):
        nama = os.path.basename(x['berkas'])[:-4]; isi = baca(f'{folder}/en/vo/{nama}.mp3'); v, lama = pcm(isi); _, lama_id = pcm(open(f"{pub}/{x['berkas']}", 'rb').read()); keluar = f'{folder}/en/{nama}.mp3'; os.makedirs(os.path.dirname(f'{pub}/{keluar}'), exist_ok=True); open(f'{pub}/{keluar}', 'wb').write(isi)
        if i: geser += x['mulai'] - akhir_id  # jeda antar rekaman sama dengan versi Indonesia
        audio.append({'berkas': keluar, 'mulai': round(geser, 3)}); amp.append((geser, keras(v)))
        # rekaman Fase 3 memakai kode halaman (B1, B2, ...), bukan kode panel: semua panel di rentang rekaman ini dipakai, dan awal panelnya dihitung dari kalimat pertamanya
        batas = q['audio'][i + 1]['mulai'] if i + 1 < len(q['audio']) else 1e9; rentang = {z['kode'] for z in q['panel'] if x['mulai'] - 0.01 <= z['mulai'] < batas}
        # kode halaman bisa kebetulan sama dengan kode panel (4.2 penutup), jadi dari Fase 3 ke atas kodenya harus menyebut semua panel di rentang itu
        halaman = any(y['kode'] not in panel for y in w[nama]['panel']) or (int(re.search(r'fase-(\d)', folder)[1]) >= 3 and {y['kode'] for y in w[nama]['panel']} != rentang)
        isi_panel = [z for z in q['panel'] if x['mulai'] - 0.01 <= z['mulai'] < batas] if halaman else [panel[y['kode']] for y in w[nama]['panel']]
        if not halaman:
            for y in w[nama]['panel']: titik[panel[y['kode']]['mulai']] = (geser + y['mulai'], not y.get('perkiraan'))
        # kalimat di tengah panel: subtitle berturutan yang kalimatnya sama dihitung satu
        subs = [s for z in isi_panel for s in z['subtitle']]; unik = [s for k, s in enumerate(subs) if not k or s['en'] != subs[k - 1]['en']]
        if [s['en'] for s in unik] != [b['en'] for b in w[nama]['baris']]: sys.exit(f'{id}/{nama}: kalimat rekaman tidak sama dengan subtitle Inggris di game')
        for s, b in zip(unik, w[nama]['baris']): titik.setdefault(s['mulai'], (geser + b['mulai'], False)); baris.append([round(geser + b['mulai'], 2), b['id'], b['en']])
        if halaman:
            awal = {s['mulai']: b['mulai'] for s, b in zip(unik, w[nama]['baris'])}
            for z in isi_panel:
                if z['subtitle'] and z['subtitle'][0]['mulai'] in awal: titik.setdefault(z['mulai'], (geser + max(0, awal[z['subtitle'][0]['mulai']] - (z['subtitle'][0]['mulai'] - z['mulai'])), False))
        akhir_id = x['mulai'] + lama_id; geser += lama; titik.setdefault(akhir_id, (geser, False))
    for g, e in KATA.get(id, []): titik.setdefault(g, (e, False))
    lama = geser + max(0.6, q['lama'] - akhir_id); titik[q['lama']] = (lama, True); titik[0.0] = (0.0, True)
    # urut dan selalu maju di kedua jam. Titik panel (tetap) menang atas titik kalimat yang berimpit dengannya
    rapi = []
    for g, (e, tetap) in sorted(titik.items()):
        if rapi and (g - rapi[-1][1] < 0.12 or e - rapi[-1][0] < 0.12):
            if tetap and not rapi[-1][2]: rapi.pop()
            elif g < q['lama']: continue
            else: rapi.pop()
        rapi.append((round(e, 3), round(g, 3), tetap))
    while True:
        laju = [(y[1] - x[1]) / (y[0] - x[0]) for x, y in zip(rapi, rapi[1:])]; buruk = [(abs(np.log(laju[k])), n) for k in range(len(laju)) if not 0.6 <= laju[k] <= 1.7 for n in (k, k + 1) if not rapi[n][2]]
        if not buruk: break
        rapi.pop(max(buruk)[1])
    rapi = [(e, g) for e, g, _ in rapi]
    out = np.zeros(int(lama * 20) + 2)
    for m, v in amp: k = int(m * 20); n = min(len(v), len(out) - k); out[k:k + n] = v[:n]
    hasil[c['paket']] = {'audio': audio, 'lama': round(lama, 2), 'baris': baris, 'waktu': rapi, 'amplop': [round(float(x), 2) for x in out]}
    laju = [(round((g2 - g1) / (e2 - e1), 2), g1) for (e1, g1), (e2, g2) in zip(rapi, rapi[1:])]
    print(f"{id:11} {q['lama']:7.2f} -> {lama:7.2f} dtk ({(lama / q['lama'] - 1) * 100:+.0f}%)  titik {len(rapi):3}  laju gambar {min(laju)[0]:.2f} di {min(laju)[1]:.1f} sampai {max(laju)[0]:.2f} di {max(laju)[1]:.1f}")
open(f_en, 'w').write(json.dumps(hasil, ensure_ascii=False, separators=(',', ':')))
pakai = {x['berkas'] for c in hasil.values() for x in c['audio']} | {'manga/suara-en.json'}; d['bahan'] = {k: v for k, v in d['bahan'].items() if '/en/' not in k} | {f: [hashlib.sha256(open(f'{pub}/{f}', 'rb').read()).hexdigest(), os.path.getsize(f'{pub}/{f}')] for f in sorted(pakai)}
d['suara'] = {'en': 'manga/suara-en.json'}; json.dump(d, open(f'{pub}/manga/daftar-cutscene.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(f"{len(pakai)} berkas, {sum(d['bahan'][f][1] for f in pakai) / 1e6:.1f} MB")
