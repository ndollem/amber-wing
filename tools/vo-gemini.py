#!/usr/bin/env python3
"""Buat suara narator lewat Gemini API, satu berkas per paragraf VO.md.
Pakai: python3 tools/vo-gemini.py fase-1/0-prolog 1-3          paragraf 1 sampai 3, yang sudah ada dilewati
       python3 tools/vo-gemini.py fase-1/0-prolog 2 --ulang    buat ulang paragraf 2 saja, rekaman lama disimpan sebagai .lama.wav
       python3 tools/vo-gemini.py fase-1/0-prolog              semua yang belum ada
       tambah --daftar untuk hanya menulis pembagian paragraf, tanpa memanggil API
Kunci API hanya dari GEMINI_API_KEY. Keluaran: vo-paragraf.json (pembagian dan panelnya), vo/wav/<berkas>.wav,
vo/catatan.json (teks dan gaya yang dipakai tiap rekaman). Setelah itu sambung dengan tools/vo.py."""
import base64, io, json, os, re, sys, time, urllib.error, urllib.request, wave
import manga as mg

MODEL, API, COBA = 'gemini-3.8-flash-tts', 'https://generativelanguage.googleapis.com/v1beta', 4

def paragraf(d):
    """paragraf VO.md dengan panelnya. Tiap baris VO.md adalah satu panel, urutannya sama dengan vo-potongan.json"""
    lama = json.load(open(f'{d}/vo-potongan.json')); md = open(f'{d}/VO.md').read(); out = []; gaya = {}
    for bagian in re.split(r'^## ', md, flags=re.M)[1:]:
        nama = re.search(r'`vo/(.+?)\.mp3`', bagian)[1]; gaya[nama], teks = re.findall(r'```text\n(.*?)\n```', bagian, re.S)
        kode = [(k, o) for o in lama['potongan'] if o['cutscene'] == nama for k in o['panel']]; blok = [[b for b in x.split('\n') if b.strip()] for x in re.split(r'\n\s*\n', teks)]
        if sum(map(len, blok)) != len(kode): sys.exit(f'{nama}: {sum(map(len, blok))} baris di VO.md, {len(kode)} panel di vo-potongan.json')
        rata = lambda s: ' '.join(mg.bersih(s).split())
        if rata(teks) != rata(' '.join(o['teks'] for o in lama['potongan'] if o['cutscene'] == nama)): sys.exit(f'{nama}: kata di VO.md berbeda dari vo-potongan.json')
        for no, b in enumerate(blok, 1):
            panel = [kode.pop(0)[0] for _ in b]; isi = ' '.join(x.strip() for x in b)
            jeda = 0 if no == len(blok) else 1.1 if isi.endswith('<long pause>') else .45  # jeda di ujung diisi vo.py saat menyambung
            isi = re.sub(r'(\s*<(short|long) pause>)+$', '', isi); kira = mg.detik(isi) + .45 * isi.count('<short pause>') + 1.1 * isi.count('<long pause>')
            out.append({'berkas': f'{nama}-p{no:02d}_{panel[0]}-{panel[-1]}', 'cutscene': nama, 'panel': panel, 'teks': isi, 'jeda_sesudah': jeda, 'kira_kira_detik': round(kira)})
    return {'suara': lama['suara'], 'gaya': gaya, 'potongan': out}

def panggil(suara, gaya, teks):
    """satu permintaan TTS, hasilnya isi berkas WAV"""
    kunci = os.environ.get('GEMINI_API_KEY') or sys.exit('GEMINI_API_KEY belum diisi')
    badan = {'contents': [{'role': 'user', 'parts': [{'text': teks, 'speechMetadata': {'style': gaya}}]}],
             'generationConfig': {'responseModalities': ['AUDIO'], 'temperature': 1, 'speechConfig': {'voiceConfig': suara}}}
    for ke in range(1, COBA + 1):
        try:
            r = urllib.request.Request(f'{API}/models/{MODEL}:generateContent', json.dumps(badan).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': kunci})
            j = json.load(urllib.request.urlopen(r, timeout=300)); break
        except urllib.error.HTTPError as e:
            pesan = e.read().decode(errors='replace').replace(kunci, '***')[:1200]
            if e.code not in (429, 500, 502, 503, 504) or ke == COBA: raise RuntimeError(f'HTTP {e.code}: {pesan}') from None
            print(f'  HTTP {e.code}, coba lagi'); time.sleep(10 * ke)
    c = (j.get('candidates') or [{}])[0]; data = [p['inlineData'] for p in c.get('content', {}).get('parts', []) if 'inlineData' in p]
    if not data or c.get('finishReason', 'STOP') != 'STOP': raise RuntimeError(f'audio tidak lengkap: finishReason {c.get("finishReason")}, {j.get("promptFeedback")}')
    mentah = b''.join(base64.b64decode(x['data']) for x in data); jenis = data[0].get('mimeType', '')
    if mentah[:4] == b'RIFF' and len(data) == 1: return mentah
    if not re.search('l16|pcm', jenis, re.I): raise RuntimeError(f'format audio tidak dikenal: {jenis}')
    laju = re.search(r'rate=(\d+)', jenis); b = io.BytesIO()
    with wave.open(b, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(int(laju[1]) if laju else 24000); w.writeframes(mentah)
    return b.getvalue()

def ucapkan(nama, gaya, teks):
    """suara menurut namanya. Bentuk kedua hanya dipakai kalau yang pertama ditolak, dan suaranya tetap sama"""
    try: return panggil({'prebuiltVoiceConfig': {'voiceName': nama}}, gaya, teks), 'prebuiltVoiceConfig.voiceName'
    except RuntimeError as e:
        if not str(e).startswith('HTTP 400'): raise
        print(f'  prebuiltVoiceConfig ditolak: {e}\n  mencoba voiceConfig.voice'); return panggil({'voice': nama}, gaya, teks), 'voice'

if __name__ == '__main__':
    arg = [a for a in sys.argv[1:] if not a.startswith('--')]; ulang = '--ulang' in sys.argv
    if not 1 <= len(arg) <= 2 or set(a for a in sys.argv[1:] if a.startswith('--')) - {'--ulang', '--daftar'}: sys.exit(__doc__)
    if ulang and len(arg) < 2: sys.exit('--ulang harus menyebut paragrafnya, misalnya: 2 --ulang')
    d = f'{mg.M}/{arg[0]}'; j = paragraf(d); semua = j['potongan']; json.dump(j, open(f'{d}/vo-paragraf.json', 'w'), ensure_ascii=False, indent=1)
    awal, _, akhir = (arg[1] if len(arg) > 1 else f'1-{len(semua)}').partition('-'); awal, akhir = int(awal), int(akhir or awal)
    if not 1 <= awal <= akhir <= len(semua): sys.exit(f'paragraf harus antara 1 dan {len(semua)}')
    if '--daftar' in sys.argv: sys.exit(print(*[f'{n}. {o["berkas"]}: {o["teks"]}' for n, o in enumerate(semua, 1)], sep='\n'))
    os.makedirs(f'{d}/vo/wav', exist_ok=True); c = f'{d}/vo/catatan.json'; catatan = json.load(open(c)) if os.path.exists(c) else {}
    for n, o in list(enumerate(semua, 1))[awal - 1:akhir]:
        wav, gaya = f'{d}/vo/wav/{o["berkas"]}.wav', j['gaya'][o['cutscene']]
        # WAV tidak ikut ke repo; di komputer baru mp3 potongannya sudah cukup sebagai tanda sudah ada
        if not ulang and (os.path.exists(wav) or os.path.exists(f'{d}/vo/potongan/{o["berkas"]}.mp3')):
            x = catatan.get(o['berkas'], {}); beda = x and (x['teks'], x['gaya'], x['suara']) != (o['teks'], gaya, j['suara'])
            print(f'{n}. {o["berkas"]}: sudah ada, dilewati' + ('. PERIKSA: teks atau gayanya sudah berubah sejak direkam, pakai --ulang' if beda else '')); continue
        print(f'{n}. {o["berkas"]}: membuat')
        try: isi, bentuk = ucapkan(j['suara'], gaya, o['teks'])
        except (RuntimeError, OSError) as e: sys.exit(f'GAGAL di paragraf {n}: {e}')
        if os.path.exists(wav): os.replace(wav, wav[:-4] + '.lama.wav')
        open(wav, 'wb').write(isi); catatan[o['berkas']] = {'model': MODEL, 'suara': j['suara'], 'gaya': gaya, 'teks': o['teks']}
        json.dump(catatan, open(c, 'w'), ensure_ascii=False, indent=1)
        with wave.open(wav) as w: print(f'   {w.getnframes() / w.getframerate():.1f} detik, perkiraan {o["kira_kira_detik"]}, lewat {bentuk}')
