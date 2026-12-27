#!/usr/bin/env python3
"""Sambung potongan suara narator satu misi menjadi satu berkas per cutscene.
Pakai: python3 tools/vo.py fase-1/1.2          semua potongan harus sudah ada
       python3 tools/vo.py fase-1/0-prolog --uji   potongan yang sudah ada saja, sambungannya bernama uji-*
       tambah --rata untuk menyeragamkan volume: potongan di luar rentang RATA digeser ke tepi rentangnya, dinamikanya tetap
       tambah --versi=a untuk mengambil dari vo/a/ (lihat tools/vo-gemini.py). Tanpa --uji, hasil akhirnya tetap ke vo/
Pembagiannya dari vo-paragraf.json (tools/vo-gemini.py) kalau ada, selain itu vo-potongan.json.
Masukan: vo/wav/<berkas>.wav, atau vo/potongan/<berkas>.mp3 kalau WAV-nya tidak ada. Keluaran di vo/: potongan/<berkas>.mp3, <cutscene>.mp3, waktu.json. Butuh ffmpeg."""
import array, json, os, re, shutil, subprocess, sys, tempfile, wave

RATA = (-21, -17)  # LUFS
LAJU, AMBANG, SISA = 24000, 260, .06  # hening di ujung dipotong sampai tersisa SISA detik

def ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)

def baca(p):
    """WAV apa pun menjadi 24 kHz mono 16 bit, tanpa hening di kedua ujung"""
    with tempfile.TemporaryDirectory() as t:
        ff('-i', p, '-ar', str(LAJU), '-ac', '1', '-c:a', 'pcm_s16le', f'{t}/a.wav')
        with wave.open(f'{t}/a.wav') as w: x = array.array('h', w.readframes(w.getnframes()))
    n = LAJU // 100; keras = [i for i in range(0, len(x), n) if max(map(abs, x[i:i + n])) > AMBANG]
    if not keras: sys.exit(f'{p}: tidak ada suara')
    s = int(SISA * LAJU); return x[max(0, keras[0] - s):keras[-1] + n + s]

def ratakan(x):
    with tempfile.TemporaryDirectory() as t:
        def wav(p, y):
            with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(LAJU); w.writeframes(y.tobytes())
        wav(f'{t}/a.wav', x); e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{t}/a.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        l = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]); g = min(max(l, RATA[0]), RATA[1]) - l
        if abs(g) < .1 or l < -60: return x
        ff('-i', f'{t}/a.wav', '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:level=false:latency=true', '-ar', str(LAJU), '-ac', '1', '-c:a', 'pcm_s16le', f'{t}/b.wav')
        with wave.open(f'{t}/b.wav') as w: return array.array('h', w.readframes(w.getnframes()))

def tulis(x, mp3):
    with tempfile.TemporaryDirectory() as t:
        with wave.open(f'{t}/a.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(LAJU); w.writeframes(x.tobytes())
        ff('-i', f'{t}/a.wav', '-c:a', 'libmp3lame', '-b:a', '96k', mp3)

if __name__ == '__main__':
    argumen = [a for a in sys.argv[1:] if not a.startswith('--')]; uji = '--uji' in sys.argv
    if len(argumen) != 1: sys.exit(__doc__)
    d = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'manga', argumen[0])
    v = os.path.join(d, 'vo', next((a[8:] for a in sys.argv if a.startswith('--versi=')), '')).rstrip('/')
    pot = json.load(open(next(f for f in (f'{d}/vo-paragraf.json', f'{d}/vo-potongan.json') if os.path.exists(f))))['potongan']
    sumber = lambda o: next((f for f in (f'{v}/wav/{o["berkas"]}.wav', f'{v}/potongan/{o["berkas"]}.mp3') if os.path.exists(f)), None); ada = sumber
    kurang = [o['berkas'] for o in pot if not ada(o)]
    if kurang and not uji: sys.exit('Belum ada:\n' + '\n'.join(kurang))
    pot = [o for o in pot if ada(o)]
    if not pot: sys.exit('Belum ada potongan sama sekali di vo/wav/')
    akhir = v if uji else f'{d}/vo'  # versi yang dipilih diekspor ke vo/
    for x in {v, akhir}: os.makedirs(f'{x}/potongan', exist_ok=True)
    waktu = {}
    for c in dict.fromkeys(o['cutscene'] for o in pot):
        gabung = array.array('h'); daftar = []
        for o in (o for o in pot if o['cutscene'] == c):
            f = sumber(o); x = baca(f)
            if '--rata' in sys.argv and f.endswith('.wav'): x = ratakan(x)  # mp3 potongan sudah diratakan saat dibuat
            if f.endswith('.wav'): tulis(x, f'{v}/potongan/{o["berkas"]}.mp3')
            if akhir != v: shutil.copyfile(f'{v}/potongan/{o["berkas"]}.mp3', f'{akhir}/potongan/{o["berkas"]}.mp3')
            mulai = len(gabung) / LAJU; gabung.extend(x)
            daftar.append({'panel': o['panel'], 'mulai': round(mulai, 3), 'selesai': round(len(gabung) / LAJU, 3)})
            detik = len(x) / LAJU
            if not .5 < detik / o['kira_kira_detik'] < 1.8: print(f'PERIKSA {o["berkas"]}: {detik:.1f} detik, perkiraan {o["kira_kira_detik"]}')
            gabung.extend([0] * int(o['jeda_sesudah'] * LAJU))
        nama = ('uji-' if uji else '') + c; tulis(gabung, f'{akhir}/{nama}.mp3'); waktu[c] = daftar
        print(f'{nama}.mp3: {len(daftar)} potongan, {len(gabung) / LAJU:.1f} detik')
    if not uji: json.dump(waktu, open(f'{akhir}/waktu.json', 'w'), indent=1)
