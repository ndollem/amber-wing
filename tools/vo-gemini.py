#!/usr/bin/env python3
"""Buat suara narator lewat Gemini API, satu berkas per paragraf VO.md. Paragraf yang terlalu panjang dipecah di pergantian panel.
Pakai: python3 tools/vo-gemini.py fase-1/0-prolog 1-3 --versi=a          paragraf 1 sampai 3, yang sudah ada dilewati
       python3 tools/vo-gemini.py fase-1/0-prolog 2 --versi=a --ulang    buat ulang paragraf 2 saja, rekaman lama disimpan sebagai .lama.wav
       python3 tools/vo-gemini.py fase-1/0-prolog --versi=a              semua yang belum ada
       python3 tools/vo-gemini.py fase-2/2.1-tengah --naskah=<berkas.md> --daftar   misi tanpa VO.md: bagian dan gayanya
           diambil dari docs/naskah/vo/, disimpan ke vo-paragraf.json, dan dipakai seterusnya tanpa --naskah.
           --revisi=v3 menamai rekamannya tengah-v3-pNN supaya yang lama tidak tertimpa, --jeda=0.1 mengatur jeda antarbagian (detik);
           bagian yang diakhiri <long pause> selalu diikuti hening 1,8 detik
       python3 tools/vo-gemini.py fase-2/2.1 --naskah=<2.1.md> --arahan=manga/fase-2/arahan-vo.json --daftar   satu berkas berisi beberapa adegan:
           emosi, gaya, jeda, dan titik pecah tiap bagian dari arahan-vo.json; gaya dasar naskah tidak dipakai karena menceritakan satu adegan penuh
       tambah --daftar untuk hanya menulis pembagian paragraf, tanpa memanggil API
Model, gaya, dan suara tiap versi diatur di manga/vo-suara.json: ciri suara di suaranya, gaya pendek hanya untuk suasana.
Kunci API hanya dari GEMINI_API_KEY. Keluaran: vo-paragraf.json (pembagian dan panelnya), vo/<versi>/wav/<berkas>.wav,
vo/<versi>/catatan.json (teks, gaya, token, dan biaya tiap rekaman). Setelah itu sambung dengan tools/vo.py --versi=<versi>."""
import base64, datetime, io, itertools, json, math, os, re, sys, time, urllib.error, urllib.request, wave
from concurrent.futures import ThreadPoolExecutor
import manga as mg

API, COBA = 'https://generativelanguage.googleapis.com/v1beta', 4
MAKS = 27  # detik. Paragraf yang lebih panjang dipecah, supaya tetap bisa diulang sebagian
# USD per 1 juta token (masuk, audio): sampai 31 Desember 2026, lalu sesudahnya. Sumber: daftar harga Google, salinan 28 Oktober 2026
HARGA = {'gemini-3.8-flash-lite-tts': ((.5, 6), (1, 12))}

def biaya(model, pakai):
    """token dan biaya USD dari usageMetadata"""
    masuk, keluar = pakai.get('promptTokenCount', 0), pakai.get('candidatesTokenCount', 0); h = HARGA.get(model)
    if h: h = h[datetime.date.today() > datetime.date(2026, 12, 31)]
    return {'token_masuk': masuk, 'token_audio': keluar, 'usd': round((masuk * h[0] + keluar * h[1]) / 1e6, 6) if h else None}

def lama(baris): return sum(mg.detik(x) + 1.1 * x.count('<long pause>') + .45 * x.count('<short pause>') for x in baris)

def pecah(b):
    """satu paragraf menjadi bagian yang sama panjang, tidak memutus kalimat bersambung '...', dan sebisanya tidak di tengah percakapan"""
    if lama(b) <= MAKS: return [b]
    boleh = [i for i in range(1, len(b)) if not re.sub(r'(\s*<[^>]+>)+$', '', b[i - 1]).endswith('...')]; awal = math.ceil(lama(b) / MAKS)
    for n in range(awal, len(boleh) + 2):
        pilihan = []
        for c in itertools.combinations(boleh, n - 1):
            x = [b[i:j] for i, j in zip((0, *c), (*c, len(b)))]; t = [lama(y) for y in x]
            if max(t) <= MAKS: pilihan.append((sum((y - lama(b) / n) ** 2 for y in t) + 12 * sum(re.sub(r'^(<[^>]+>\s*)+', '', b[i]).startswith('"') for i in c), x))
        if pilihan: return min(pilihan)[1]
    return [[x] for x in b]

def paragraf(d):
    """paragraf VO.md dengan panelnya. Tiap baris VO.md adalah satu panel, urutannya sama dengan vo-potongan.json"""
    lama = json.load(open(f'{d}/vo-potongan.json')); md = open(f'{d}/VO.md').read(); out = []
    for bagian in re.split(r'^## ', md, flags=re.M)[1:]:
        nama = re.search(r'`vo/(.+?)\.mp3`', bagian)[1]; _, teks = re.findall(r'```text\n(.*?)\n```', bagian, re.S)
        kode = [(k, o) for o in lama['potongan'] if o['cutscene'] == nama for k in o['panel']]; blok = [[b for b in x.split('\n') if b.strip()] for x in re.split(r'\n\s*\n', teks)]
        if sum(map(len, blok)) != len(kode): sys.exit(f'{nama}: {sum(map(len, blok))} baris di VO.md, {len(kode)} panel di vo-potongan.json')
        rata = lambda s: ' '.join(mg.bersih(s).split())
        if rata(teks) != rata(' '.join(o['teks'] for o in lama['potongan'] if o['cutscene'] == nama)): sys.exit(f'{nama}: kata di VO.md berbeda dari vo-potongan.json')
        blok = [y for x in blok for y in pecah(x)]
        for no, b in enumerate(blok, 1):
            panel = [kode.pop(0)[0] for _ in b]; isi = ' '.join(x.strip() for x in b)
            jeda = 0 if no == len(blok) else 1.1 if isi.endswith('<long pause>') else .45  # jeda di ujung diisi vo.py saat menyambung
            isi = re.sub(r'(\s*<(short|long) pause>)+$', '', isi); kira = mg.detik(isi) + .45 * isi.count('<short pause>') + 1.1 * isi.count('<long pause>')
            out.append({'berkas': f'{nama}-p{no:02d}_{panel[0]}-{panel[-1]}', 'cutscene': nama, 'panel': panel, 'teks': isi, 'jeda_sesudah': jeda, 'kira_kira_detik': round(kira)})
    f = f'{d}/vo-paragraf.json'  # bagian sisipan yang tidak ada di VO.md: bertanda 'sesudah', berisi nama rekaman di depannya
    for o in json.load(open(f))['potongan'] if os.path.exists(f) else []:
        if 'sesudah' in o: out.insert([x['berkas'] for x in out].index(o['sesudah']) + 1, o)
    return {'potongan': out}

def dari_naskah(d, f, revisi, sela):
    """bagian '### n. Judul' dari docs/naskah/vo/, masing-masing dengan gayanya: gaya dasar ditambah baris Gaya"""
    md = open(f).read(); kepala, *isi = re.split(r'^### ', md, flags=re.M); dasar = re.search(r'```text\n(.*?)\n```', kepala, re.S)[1].strip(); cs = os.path.basename(d).split('-')[-1]; out = []
    revisi = f'-{revisi}' if revisi else ''
    if not revisi and os.path.exists(f'{d}/vo-paragraf.json'): sys.exit('sudah ada pembagian sebelumnya, beri --revisi= supaya rekaman lama tidak tertimpa')
    for no, b in enumerate(isi, 1):
        judul = re.match(r'(\d+)\. (.+)', b); teks = re.search(r'\*\*Teks\*\* \((?:kira-kira|rekaman) (\d+) detik\)\s*```text\n(.*?)\n```', b, re.S)
        if int(judul[1]) != no: sys.exit(f'nomor bagian tidak urut: {judul[0]}')
        tetap = re.search(r'TETAP, rekaman `(.+?)`', b)
        out.append({'berkas': tetap[1] if tetap else f'{cs}{revisi}-p{no:02d}', 'cutscene': cs, 'panel': [f'B{no}'], 'judul': judul[2].strip(), 'gaya': f'{dasar} {re.search(r"[*][*]Gaya[.][*][*] (.+)", b)[1].strip()}',
                    'teks': re.sub(r'\s*<long pause>$', '', ' '.join(teks[2].split())), 'jeda_sesudah': 0 if no == len(isi) else 1.8 if teks[2].strip().endswith('<long pause>') else sela, 'kira_kira_detik': int(teks[1])})
    return {'potongan': out}

def dari_arahan(d, f, arahan):
    """adegan '## Pembuka: ...' dan '## Penutup: ...' dari satu naskah. Bagian dipecah hanya di tempat emosinya berbalik, menurut 'mulai' di arahan"""
    A = json.load(open(arahan)); out = []
    for cs, daftar in A['adegan'][os.path.basename(d)].items():
        md = open(f).read(); blok = re.search(rf'^## {cs.capitalize()}(?: [A-Z])?: .*?(?=^## |\Z)', md, re.M | re.S); blok = blok[0] if blok else md; naskah = {}  # tanpa judul adegan: seluruh berkas satu adegan
        for b in re.split(r'^### ', blok, flags=re.M)[1:]:
            no, judul = re.match(r'(\d+[a-z]?)\. (.+)', b).groups(); detik, teks = re.search(r'\*\*Teks\*\* \(kira-kira (\d+) detik\)\s*```text\n(.*?)\n```', b, re.S).groups(); naskah[no] = (judul.strip(), int(detik), ' '.join(teks.split()))
        if {str(x['bagian']) for x in daftar} != set(naskah): sys.exit(f'{cs}: arahan tidak mencakup semua bagian')
        for no, (judul, detik, teks) in naskah.items():
            x = [a for a in daftar if str(a['bagian']) == no]; awal = [0] + [teks.index(a['mulai']) for a in x[1:]] + [len(teks)]
            for k, a in enumerate(x):
                isi = re.sub(r'(\s*<(short|long) pause>)+$', '', teks[awal[k]:awal[k + 1]].strip()); huruf = 'abc'[k] if len(x) > 1 else ''
                out.append({'berkas': f'{cs}-p{no.zfill(2 + (not no.isdigit()))}{huruf}', 'bagian': no, 'cutscene': cs, 'panel': [f'B{no}{huruf}'], 'judul': judul, 'emosi': a['emosi'], 'gaya': a['gaya'] if a.get('mesin') else f'{a["gaya"]} {A["sifat"]}', 'teks': isi, **({'lafal': a['lafal']} if 'lafal' in a else {}), 'jeda_sesudah': a['jeda_sesudah'], 'kira_kira_detik': max(1, round(detik * len(isi) / len(teks)))})
        kata = lambda s: ' '.join(re.sub(r'<[^>]+>', ' ', s).split())
        if kata(' '.join(o['teks'] for o in out if o['cutscene'] == cs)) != kata(' '.join(naskah[n][2] for n in naskah)): sys.exit(f'{cs}: kata berubah')
    return {'potongan': out}

def panggil(model, suara, gaya, teks):
    """satu permintaan TTS, hasilnya isi berkas WAV dan usageMetadata"""
    kunci = os.environ.get('GEMINI_API_KEY') or sys.exit('GEMINI_API_KEY belum diisi')
    badan = {'contents': [{'role': 'user', 'parts': [{'text': teks, 'speechMetadata': {'style': gaya}}]}],
             'generationConfig': {'responseModalities': ['AUDIO'], 'temperature': 1, 'speechConfig': {'voiceConfig': suara}}}
    for ke in range(1, COBA + 1):
        try:
            r = urllib.request.Request(f'{API}/models/{model}:generateContent', json.dumps(badan).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': kunci})
            j = json.load(urllib.request.urlopen(r, timeout=300)); break
        except urllib.error.HTTPError as e:
            pesan = e.read().decode(errors='replace').replace(kunci, '***')[:1200]
            if e.code not in (429, 500, 502, 503, 504) or ke == COBA: raise RuntimeError(f'HTTP {e.code}: {pesan}') from None
            print(f'  HTTP {e.code}, coba lagi'); time.sleep(10 * ke)
    c = (j.get('candidates') or [{}])[0]; data = [p['inlineData'] for p in c.get('content', {}).get('parts', []) if 'inlineData' in p]
    if not data or c.get('finishReason', 'STOP') != 'STOP': raise RuntimeError(f'audio tidak lengkap: finishReason {c.get("finishReason")}, {j.get("promptFeedback")}')
    mentah = b''.join(base64.b64decode(x['data']) for x in data); jenis = data[0].get('mimeType', '')
    if mentah[:4] == b'RIFF' and len(data) == 1: return mentah, j.get('usageMetadata', {})
    if not re.search('l16|pcm', jenis, re.I): raise RuntimeError(f'format audio tidak dikenal: {jenis}')
    laju = re.search(r'rate=(\d+)', jenis); b = io.BytesIO()
    with wave.open(b, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(int(laju[1]) if laju else 24000); w.writeframes(mentah)
    return b.getvalue(), j.get('usageMetadata', {})

def lafal(teks, daftar):
    """ganti nama dengan ejaan bantu, hanya untuk teks yang dikirim ke TTS. Subtitle, naskah, dan vo-paragraf.json tetap ejaan asli"""
    return re.sub(r'\b(' + '|'.join(map(re.escape, daftar)) + r')\b', lambda m: daftar[m[1]], teks) if daftar else teks

def ucapkan(model, nama, gaya, teks):
    """suara menurut namanya. Bentuk kedua hanya dipakai kalau yang pertama ditolak, dan suaranya tetap sama"""
    try: return panggil(model, {'prebuiltVoiceConfig': {'voiceName': nama}}, gaya, teks)
    except RuntimeError as e:
        if not str(e).startswith('HTTP 400'): raise
        print(f'  prebuiltVoiceConfig ditolak: {e}\n  mencoba voiceConfig.voice'); return panggil(model, {'voice': nama}, gaya, teks)

if __name__ == '__main__':
    arg = [a for a in sys.argv[1:] if not a.startswith('--')]; ulang = '--ulang' in sys.argv
    if not 1 <= len(arg) <= 2 or {a for a in sys.argv[1:] if a.startswith('--') and not a.startswith(('--versi=', '--naskah=', '--revisi=', '--jeda=', '--arahan='))} - {'--ulang', '--daftar'}: sys.exit(__doc__)
    S = json.load(open(f'{mg.M}/vo-suara.json')); versi = next((a[8:] for a in sys.argv if a.startswith('--versi=')), ''); MODEL, gaya = S['model'], S['gaya']
    if '--daftar' not in sys.argv and versi not in S['versi']: sys.exit(f'sebutkan --versi=, pilihannya: {", ".join(S["versi"])}')
    if ulang and len(arg) < 2: sys.exit('--ulang harus menyebut paragrafnya, misalnya: 2 --ulang')
    d = f'{mg.M}/{arg[0]}'; opsi = dict(a[2:].split('=', 1) for a in sys.argv if a.startswith('--') and '=' in a); naskah = opsi.get('naskah'); os.makedirs(d, exist_ok=True)
    j = dari_arahan(d, naskah, opsi['arahan']) if 'arahan' in opsi else dari_naskah(d, naskah, opsi.get('revisi'), float(opsi.get('jeda', 1.1))) if naskah else paragraf(d) if os.path.exists(f'{d}/VO.md') else json.load(open(f'{d}/vo-paragraf.json')); semua = j['potongan']; json.dump(j, open(f'{d}/vo-paragraf.json', 'w'), ensure_ascii=False, indent=1)
    awal, _, akhir = (arg[1] if len(arg) > 1 else f'1-{len(semua)}').partition('-'); awal, akhir = int(awal), int(akhir or awal)
    if not 1 <= awal <= akhir <= len(semua): sys.exit(f'paragraf harus antara 1 dan {len(semua)}')
    if '--daftar' in sys.argv: sys.exit(print(*[f'{n}. {o["berkas"]}: {o["teks"]}' for n, o in enumerate(semua, 1)], sep='\n'))
    suara, v = S['versi'][versi]['suara'], f'{d}/vo/{versi}'; os.makedirs(f'{v}/wav', exist_ok=True); c = f'{v}/catatan.json'; catatan = json.load(open(c)) if os.path.exists(c) else {}
    f = S['versi'][versi].get('lafal'); bantu = json.load(open(f'{mg.M}/{f}'))['ejaan_bantu'] if f else {}  # daftar pelafalan, dan 'lafal' per bagian untuk yang masih meleset
    kerja, gagal = [], []; kolam = ThreadPoolExecutor(3)
    for n, o in list(enumerate(semua, 1))[awal - 1:akhir]:
        # WAV tidak ikut ke repo; di komputer baru mp3 potongannya sudah cukup sebagai tanda sudah ada
        if not ulang and (os.path.exists(f'{v}/wav/{o["berkas"]}.wav') or os.path.exists(f'{v}/potongan/{o["berkas"]}.mp3')):
            x = catatan.get(o['berkas'], {}); beda = x and (x['teks'], x['gaya'], x['suara'], x['model']) != (o['teks'], o.get('gaya', gaya), suara, MODEL)
            print(f'{n}. {o["berkas"]}: sudah ada, dilewati' + ('. PERIKSA: teks, gaya, suara, atau modelnya sudah berubah sejak direkam, pakai --ulang' if beda else '')); continue
        kerja.append((n, o, kolam.submit(ucapkan, MODEL, suara, o.get('gaya', gaya), lafal(o['teks'], bantu | o.get('lafal', {})))))
    for n, o, tugas in kerja:
        wav = f'{v}/wav/{o["berkas"]}.wav'
        try: isi, pakai = tugas.result()
        except (RuntimeError, OSError) as e: gagal.append(n); print(f'{n}. {o["berkas"]}: GAGAL, {e}'); continue
        if os.path.exists(wav): os.replace(wav, wav[:-4] + '.lama.wav')
        open(wav, 'wb').write(isi); b = biaya(MODEL, pakai); dulu = catatan.get(o['berkas'], {})
        catatan[o['berkas']] = {'model': MODEL, 'suara': suara, 'gaya': o.get('gaya', gaya), 'teks': o['teks'], **b, 'rekaman_ke': dulu.get('rekaman_ke', 0) + 1, 'usd_semua_rekaman': round(dulu.get('usd_semua_rekaman', 0) + (b['usd'] or 0), 6)}
        json.dump(catatan, open(c, 'w'), ensure_ascii=False, indent=1)
        with wave.open(wav) as w: print(f'{n}. {o["berkas"]}: {w.getnframes() / w.getframerate():.1f} detik, perkiraan {o["kira_kira_detik"]}. Token {b["token_masuk"]} masuk, {b["token_audio"]} audio, biaya USD {b["usd"]}', flush=True)
    if gagal: sys.exit(f'Gagal: {gagal}. Jalankan lagi, yang sudah jadi dilewati')
