#!/usr/bin/env python3
"""Bangun berkas cutscene manga dari adegan.json: prompt per lembar gambar, teks VO per cutscene untuk TTS, potongan VO dan prompt Antigravity per misi, teks kirim ke CX per misi, dan gambar tata letak.
Pakai: python3 tools/manga.py   (butuh Pillow)
Sekalian memeriksa: dialog naskah lengkap dan utuh dalam dua bahasa, subtitle paling panjang 100 huruf, klip VO tidak kepanjangan,
dan satu panel hanya untuk satu klip, supaya tidak ada gambar yang tampil berulang."""
import glob, json, math, os, re, sys
from PIL import Image, ImageChops, ImageDraw

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = f'{AKAR}/manga'
G = json.load(open(f'{M}/gaya.json'))
KAMERA = {'reveal', 'geser', 'potong', 'banting', 'zoom-cepat', 'zoom-pelan', 'geser-kanan', 'geser-kiri', 'turun-pelan', 'naik-pelan', 'goyang-halus', 'goyang-kuat', 'diam', 'hitam'}
KATA_PER_DETIK, MAKS_KLIP = 2.2, 14
CABANG = 'claude/dazzling-ritchie-0w5tpo'
SUARA, ISI_POTONGAN, MAKS_POTONGAN = 'Enzo', 11, 20  # detik: potongan ditutup setelah cukup isi, dan tidak pernah lewat batas
TAG = {'short pause', 'long pause', 'breath', 'sigh', 'laugh', 'gasp'}
GAYA_NARATOR = 'One Indonesian storyteller telling a manga aloud, with a low-pitched voice and a crisp, eager delivery, natural and close to the listener, never like an announcer. Quoted lines are lightly acted by the same narrator, with small changes of tone only. Keep the same voice identity and the same distance to the microphone throughout.'
salah = []

def bersih(s):
    """teks tanpa tag TTS, untuk subtitle dan pemeriksaan"""
    return ' '.join(re.sub(r'<[^>]+>', ' ', s).split())

def rata(s):
    s = bersih(s); return ' '.join(re.sub(r"[^\w' ]", ' ', s.lower().replace('//', ' ').replace("'", ' ')).split())
def detik(s): return len(bersih(s).replace('//', ' ').split()) / KATA_PER_DETIK

def naskah(fase):
    t = open(f'{AKAR}/docs/naskah/fase-{fase}.md').read()
    return {k: (i, e) for k, i, e in re.findall(r'^\*\*[^*\n]+\*\* `([^`]+)`.*\n> (.+)\n>\n> \*(.+)\*$', t, re.M)}

def susun(sekat, baris):
    """panel dari garis antar baris [y kiri, y kanan] dan garis antar kolom [x atas, x bawah], dalam persen, dengan sela di antaranya"""
    L = [[3, 3]] + sekat + [[97, 97]]; out = []; pos = []
    for r, kol in enumerate(baris):
        a = [v + (1.2 if r else 0) for v in L[r]]; b = [v - (1.2 if r < len(baris) - 1 else 0) for v in L[r + 1]]; ya, yb = sum(L[r]) / 2, sum(L[r + 1]) / 2
        def sudut(s, l, geser):
            x = s[0]
            for _ in range(8): y = l[0] + (l[1] - l[0]) * (x - 2) / 96; x = s[0] + (s[1] - s[0]) * (y - ya) / (yb - ya) + geser
            return [x, l[0] + (l[1] - l[0]) * (x - 2) / 96]
        tepi = [[2, 2]] + kol + [[98, 98]]
        for c in range(len(tepi) - 1):
            kiri, kanan = .8 if c else 0, -.8 if c < len(tepi) - 2 else 0
            out.append([sudut(tepi[c], a, kiri), sudut(tepi[c + 1], a, kanan), sudut(tepi[c + 1], b, kanan), sudut(tepi[c], b, kiri)]); pos.append(f'row {r + 1}, {c + 1} of {len(tepi) - 1}')
    n = [str(len(k) + 1) for k in baris]
    return {'ket': f"{len(baris)} uneven rows with {', '.join(n[:-1])} and {n[-1]} panels. The dividing lines lean at different angles, so most panels are trapezoids and no two have the same shape", 'posisi': pos, 'bentuk': out}
for _n, _t in G['tata'].items():
    if 'baris' in _t: G['tata'][_n] = susun(_t['sekat'], _t['baris'])

def titik(b):
    """sudut panel dalam persen halaman 3:2; {"bulat": [x, y, jari-jari dalam persen tinggi]} jadi lingkaran"""
    if isinstance(b, list): return b
    x, y, r = b['bulat']; return [[x + r / 1.5 * math.cos(a * math.pi / 32), y + r * math.sin(a * math.pi / 32)] for a in range(64)]

def tata_letak():
    W, H = 1536, 1024
    for n, t in G['tata'].items():
        im = Image.new('RGB', (W, H), '#fff6e6'); d = ImageDraw.Draw(im); isi = Image.new('L', (W, H))
        for i, b in enumerate(t['bentuk'], 1):
            xy = [(x * W / 100, y * H / 100) for x, y in titik(b)]; satu = Image.new('L', (W, H)); ImageDraw.Draw(satu).polygon(xy, fill=255)
            if ImageChops.multiply(isi, satu).getbbox(): salah.append(f'tata {n}: panel {i} bertumpuk dengan panel lain')
            isi = ImageChops.lighter(isi, satu); d.polygon(xy, fill='#8f8ca4', outline='#1c1e39', width=5)
        im.save(f'{M}/tata-letak/{n}.png')

def prompt(jalur, a, n, h):
    dok = f'manga/{jalur}'; t = G['tata'][h['tata']]; jml = len(t['bentuk']); gambar = [p for p in h['panel'] if 'kode' not in p]; pos = t.get('posisi', [''] * jml)
    acuan = [f'manga/tata-letak/{h["tata"]}.png : susunan panel. Ikuti bentuk, kemiringan, dan letaknya. Warna abunya cuma tempat gambar.']
    berkas = {}
    for k in h['tokoh']:
        f = G['acuan'].get(k, f'manga/desain/{k}.png')
        if f: berkas.setdefault(f, []).append(k.upper())
    acuan += [f'{f} : desain {" dan ".join(k)}. Wajib sama persis.' for f, k in berkas.items()]
    game = 'manga/fase-1/1.1/lembar-2.png'
    acuan += [f'{x} : {k}' for x, k in h.get('acuan', {}).items()]
    acuan.append(f'{game} : acuan gaya pixel, garis, dan warna saja. Jangan tiru isi, tokoh, atau susunan panelnya.' if n == 1 else f'{dok}/lembar-{n - 1}.png : lembar sebelumnya, untuk cahaya dan tempat saja, bukan susunan panelnya. Kalau belum ada, berhenti dan katakan.')
    teks = f'The ONLY lettering allowed anywhere on the page is "{h["teks"]}", spelled exactly, only where described.' if 'teks' in h else 'No lettering of any kind anywhere on the page.'
    b = [f'Amber Wing, {a["judul"]}, lembar {n} dari {len(a["lembar"])}.', '',
         'Buat SATU gambar halaman manga dengan alat pembuat gambar (image generation) bawaanmu. Jangan menggambar lewat kode (Python, SVG, canvas). Kalau alat itu tidak tersedia, berhenti dan katakan.', '',
         f'BRANCH: codex/manga. Kalau belum ada, buat dari {CABANG}. Kalau sudah ada, gabungkan dulu perubahan terbaru dari {CABANG}.', '',
         f'CEK DULU: kalau {dok}/lembar-{n}.png sudah ada di branch codex/manga dan aku tidak meminta perbaikan, berhenti. Jangan membuat ulang.', '',
         'GAMBAR ACUAN (sudah final, sertakan saat membuat gambar. Jangan membuat ulang, membuat variasi, atau membuat lembar baru):', *[f'- {x}' for x in acuan],
         'Kalau salah satu berkas desain tokoh belum ada, berhenti dan sebutkan yang kurang. Jangan mengarang desainnya.', '',
         'PROMPT GAMBAR:', '"""', 'STYLE', *G['gaya'], '', 'PAGE',
         f'Landscape 3:2 page, 1536x1024 or larger. Exactly {jml} panels: {t["ket"]}. Read left to right, top to bottom.', *G['aturan'], teks, '',
         'SETTING', h['suasana'], '', 'CHARACTERS AND OBJECTS (identical to their reference images in every panel)', *([f'- {G["tokoh"][k]}' for k in h['tokoh']] or ['- No recognisable characters on this page.']), '',
         'PANELS', *[f'Panel {i}{f" ({q})" if q else ""}: {p["gambar"]}' for i, (p, q) in enumerate(zip(gambar, pos), 1)], '', 'BREAKOUT', h['keluar'], '"""', '',
         'HEMAT: satu kali pembuatan, tanpa variasi dan tanpa percobaan pendahuluan. Setelah jadi, periksa.',
         'Ulangi SATU kali saja, dan hanya kalau ada kesalahan besar ini:',
         f'- Jumlah panel bukan {jml}, atau urutan ceritanya salah.',
         '- Tokoh jelas bukan orang yang sama dengan acuannya, atau ada tubuh yang rusak parah.',
         *(['- Mata Bayu terlihat.'] if 'bayu' in h['tokoh'] else []),
         *(['- Mata ibu atau anak terlihat.'] if 'ibu' in h['tokoh'] else []),
         '- Ada langit biru atau pohon hijau, atau gayanya bukan pixel art.',
         'Selain itu (kemiringan panel sedikit meleset, detail baju, tulisan salah eja, noda kecil), jangan diulang. Simpan, lalu sebutkan kekurangannya. Banyak yang bisa dibetulkan tanpa gambar baru.', '',
         f'SIMPAN hasil asli tanpa diperkecil ke {dok}/lembar-{n}.png, lalu commit dan push ke codex/manga. Jangan mengubah berkas lain dan jangan membuat pull request. Tunjukkan gambarnya kepadaku.', '']
    return '\n'.join(b)

def teks_vo(a, potongan):
    v = [f'# Teks VO: {a["judul"]}', '', 'Dibuat otomatis dari `adegan.json`, jangan diedit di sini. Tiap cutscene satu rekaman. Salin **Gaya** ke kolom gaya, dan **Teks** ke kolom teks.', '']
    if set(potongan) != set(a['narator']): salah.append(f'{a["judul"]}: gaya narator tidak cocok dengan bagian {list(potongan)}')
    for nama, isi in potongan.items():
        baris = []; d = 0
        for k, (_, _, p) in enumerate(isi):
            if not p['vo']: continue
            t = ' '.join(p['vo'][0]['id'].replace('//', ' ').split()); d += detik(t) + .5 + p.get('hening', 0); akhir = k == len(isi) - 1
            # tiap ganti panel ada jeda, supaya titik pindah gambarnya mudah ditemukan di rekaman
            if not akhir and not t.endswith('...'): t += ' <long pause>' if p.get('hening', 0) >= 1 else ' <short pause>'
            baris += [t] + ([''] if p.get('hening', 0) >= 1 and not akhir else [])
        v += [f'## {nama.capitalize()}', '', f'Simpan sebagai `vo/{nama}.mp3`. Kira-kira {d:.0f} detik, {len(isi)} panel.', '', '**Gaya**', '', '```text', f'{GAYA_NARATOR} {a["narator"].get(nama, "")}', '```', '', '**Teks**', '', '```text', *baris, '```', '']
    return '\n'.join(v)

def ucapan(potongan):
    """tiap bagian: daftar (kode panel, teks TTS, jeda sesudahnya dalam detik)"""
    return {nama: [(f'L{n}P{i}', ' '.join(p['vo'][0]['id'].replace('//', ' ').split()), 1.1 if p.get('hening', 0) >= 1 else .45) for n, i, p in isi if p['vo']] for nama, isi in potongan.items()}

def pecah(jalur, a, potongan):
    """potong hanya di pergantian panel, utamakan jeda panjang, dan jangan memisahkan kalimat yang bersambung dengan ..."""
    out = []
    for nama, isi in ucapan(potongan).items():
        grup = [[]]
        for k, u in enumerate(isi):
            grup[-1].append(u); d = sum(detik(x[1]) + x[2] for x in grup[-1]); lanjut = isi[k + 1] if k + 1 < len(isi) else None
            if not lanjut or u[1].endswith('...'): continue
            ikut = detik(lanjut[1]) + (detik(isi[k + 2][1]) if lanjut[1].endswith('...') and k + 2 < len(isi) else 0)
            if (u[2] > 1 and d >= 6) or d >= ISI_POTONGAN or d + ikut > MAKS_POTONGAN: grup.append([])
        for no, x in enumerate(grup, 1):
            teks = ' '.join(t + ('' if t.endswith('...') or k == len(x) - 1 else ' <long pause>' if j > 1 else ' <short pause>') for k, (_, t, j) in enumerate(x)); d = sum(detik(t) + j for _, t, j in x)
            if d > MAKS_POTONGAN + 2: salah.append(f'{jalur} {nama} potongan {no}: {d:.0f} detik')
            out.append({'berkas': f'{nama}-{no:02d}_{x[0][0]}-{x[-1][0]}', 'cutscene': nama, 'panel': [k for k, _, _ in x], 'teks': teks, 'jeda_sesudah': 0 if no == len(grup) else x[-1][2], 'kira_kira_detik': round(d)})
        if rata(' '.join(o['teks'] for o in out if o['cutscene'] == nama)) != rata(' '.join(t for _, t, _ in isi)): salah.append(f'{jalur} {nama}: kata di potongan VO berubah')
    json.dump({'suara': SUARA, 'gaya': {n: f'{GAYA_NARATOR} {g}' for n, g in a['narator'].items()}, 'potongan': out}, open(f'{M}/{jalur}/vo-potongan.json', 'w'), ensure_ascii=False, indent=1)
    return out

def antigravity(jalur, a, pot):
    d = f'manga/{jalur}'; uji = jalur.endswith('0-prolog'); cs = list(dict.fromkeys(o['cutscene'] for o in pot))
    b = [f'Amber Wing, {a["judul"]}: suara narator, {len(pot)} potongan pendek untuk {len(cs)} cutscene ({", ".join(cs)}).', '',
        'BRANCH: antigravity/vo. Kalau belum ada, buat dari ' + CABANG + '. Kalau sudah ada, gabungkan dulu perubahan terbaru dari ' + CABANG + '.', '',
        'LANGKAH 1: SUARA', f'Suaranya harus bernama "{SUARA}". Jangan mengganti dengan suara lain, walaupun mirip.']
    b += [f'- Cari "{SUARA}" di daftar suara alat TTS-mu. Kalau tidak ada di sana, cari lewat Voices API Gemini (GET https://generativelanguage.googleapis.com/v1beta/voices, dokumentasi https://ai.google.dev/api/voices). Pakai pencarian teks, dan baca semua halaman hasilnya.',
        f'- Kalau tidak ditemukan, atau ada lebih dari satu "{SUARA}", BERHENTI. Laporkan di mana kamu mencari dan apa hasilnya. Jangan membuat audio.',
        '- Kalau ditemukan, tulis manga/vo-suara.json berisi nama, id suara, dan nama model TTS yang dipakai. Tanpa kunci API.'] if uji else [
        f'- Baca manga/vo-suara.json, dan pakai suara dan model yang tertulis di sana. Kalau berkas itu belum ada, BERHENTI: uji Prolog harus selesai dan disetujui dulu.']
    b += ['', 'LANGKAH 2: BUAT POTONGAN', f'Sumbernya {d}/vo-potongan.json. Untuk tiap isi "potongan", sesuai urutan:',
        '- Kolom teks TTS = "teks", persis. Jangan mengubah kata, menerjemahkan, atau menghapus tag seperti <short pause>. Tag itu perintah jeda, bukan untuk dibaca.',
        '- Kolom gaya (style) = "gaya" milik cutscene potongan itu, persis dan sama untuk semua potongannya. Jangan memasukkan gaya ke dalam teks. Bahasa: Indonesia (id-ID).',
        f'- Simpan sebagai WAV di {d}/vo/wav/<berkas>.wav. Kalau alatmu hanya memberi mp3, ubah ke WAV 24 kHz mono dengan ffmpeg.',
        '- Potongan yang WAV-nya sudah ada dilewati. Satu potongan satu kali buat. Ulangi sekali saja kalau ada kata hilang, tag ikut terbaca, atau suaranya jelas berubah.',
        '- Kalau kena batas kuota, berhenti dan laporkan potongan terakhir. Nanti dilanjutkan dari situ.', '']
    if uji: b += ['UJI DULU: buat 3 potongan pertama saja:', *[f'- {o["berkas"]}' for o in pot[:3]], f'Lalu jalankan: python3 tools/vo.py {jalur} --uji', 'Perintah itu membuat mp3 tiap potongan dan satu sambungan uji. BERHENTI, tunjukkan mp3-nya, dan tunggu aku mendengarkan. Lanjutkan sisanya hanya setelah aku menulis "lanjut".', '']
    b += ['LANGKAH 3: SAMBUNG DAN EKSPOR', f'Setelah semua potongan ada, jalankan: python3 tools/vo.py {jalur}', 'Butuh ffmpeg. Perintah itu merapikan hening di ujung, menyambung dari WAV dengan jeda yang benar, lalu mengekspor mp3 per potongan dan per cutscene, serta daftar waktunya. Jangan menyambung dengan cara lain.', '',
        'LANGKAH 4: SIMPAN', f'- Commit dan push {d}/vo/ ' + ('dan manga/vo-suara.json ' if uji else '') + 'ke antigravity/vo. WAV tidak ikut, sudah diabaikan lewat .gitignore, jadi jangan menghapusnya dari komputermu.',
        '- Kunci API hanya dari variabel lingkungan, dan dikirim lewat header x-goog-api-key. Jangan menuliskannya di berkas, log, URL, commit, atau jawabanmu.',
        '- Jangan mengubah berkas lain, jangan membuat pull request.', '', 'Terakhir, laporkan jumlah potongan yang jadi, yang diulang, dan yang terdengar kurang pas.', '']
    return '\n'.join(b)

def kirim(jalur, a):
    n = len(a['lembar']); d = f'manga/{jalur}'
    return '\n'.join([f'Amber Wing, {a["judul"]}: semua gambar untuk misi ini, {n} lembar.', '',
        f'BRANCH: codex/manga. Gabungkan dulu perubahan terbaru dari {CABANG}.', '',
        'Kerjakan berkas berikut satu per satu, sesuai urutan. Tiap berkas sudah lengkap dengan acuan, isi panel, dan tempat simpannya:',
        *[f'{i}. {d}/lembar-{i}-prompt.txt -> {d}/lembar-{i}.png' for i in range(1, n + 1)], '',
        'ATURAN', '- Lembar yang gambarnya sudah ada dilewati. Jangan membuat ulang.', '- Satu lembar satu kali pembuatan, tanpa variasi. Aturan mengulang ada di tiap berkas.',
        '- Commit dan push setiap satu lembar selesai, supaya tidak hilang kalau terputus.',
        '- Berhenti di tengah kalau acuannya kurang, atau kalau dua lembar berturut-turut gagal pada kesalahan besar. Katakan sebabnya.',
        '- Jangan mengubah berkas lain, jangan membuat pull request.', '', 'Setelah semua selesai, tunjukkan gambarnya berurutan dan sebutkan kekurangan tiap lembar dalam satu kalimat.', ''])

def kerjakan(f):
    a = json.load(open(f)); jalur = os.path.relpath(os.path.dirname(f), M); fase = re.search(r'fase-(\d)', jalur)[1]
    semua = {'id': '', 'en': ''}; total = klip = jml = 0
    potongan = {}; bagian = None
    for n, h in enumerate(a['lembar'], 1):
        di = f'{jalur} lembar {n}'; gambar = [p for p in h['panel'] if 'kode' not in p]
        jml += len(gambar)
        if len(gambar) != len(G['tata'][h['tata']]['bentuk']): salah.append(f'{di}: jumlah panel tidak cocok dengan {h["tata"]}')
        for k in h['tokoh']:
            if k not in G['tokoh']: salah.append(f'{di}: tokoh {k} tidak dikenal')
        for i, p in enumerate(h['panel'], 1):
            if 'bagian' in p: bagian = p['bagian']; potongan[bagian] = []
            for k in p['kamera']:
                if k not in KAMERA: salah.append(f'{di} panel {i}: gerak kamera {k} tidak dikenal')
            if len(p['vo']) > 1: salah.append(f'{di} panel {i}: lebih dari satu klip, beri panel sendiri')
            if not p['vo'] and not p.get('hening'): salah.append(f'{di} panel {i}: tanpa VO dan tanpa hening')
            total += p.get('hening', 0)
            potongan[bagian].append((n, i, p))
            for s in p['vo']:
                klip += 1; d = detik(s['id']); total += d + 0.5; nama = f'panel {i}'
                if d > MAKS_KLIP: salah.append(f'{di} {nama}: {d:.0f} detik, pecah lagi')
                for b in ('id', 'en'):
                    semua[b] += ' ' + s[b]
                    for q in re.findall(r'<([^>]+)>', s[b]):
                        if q not in TAG: salah.append(f'{di} {nama}: tag <{q}> tidak dikenal')
                    for q in s[b].split('//'):
                        if len(bersih(q)) > 100: salah.append(f'{di} {nama} {b}: subtitle {len(bersih(q))} huruf')
                if len(s['id'].split('//')) != len(s['en'].split('//')): salah.append(f'{di} {nama}: jumlah // Indonesia dan Inggris berbeda')
        # misi "bergerak" memakai latar dan potongan terpisah; prompt-nya ditulis tangan di foldernya
        if not a.get('bergerak'): open(f'{M}/{jalur}/lembar-{n}-prompt.txt', 'w').write(prompt(jalur, a, n, h))
    open(f'{M}/{jalur}/VO.md', 'w').write(teks_vo(a, potongan))
    if not a.get('bergerak'): open(f'{M}/{jalur}/KIRIM-KE-CX.txt', 'w').write(kirim(jalur, a))
    pot = pecah(jalur, a, potongan); open(f'{M}/{jalur}/KIRIM-KE-ANTIGRAVITY.txt', 'w').write(antigravity(jalur, a, pot))
    # dialog yang sudah disetujui harus utuh, kalimat demi kalimat
    dasar = naskah(fase); r = {b: rata(t) for b, t in semua.items()}
    for rentang in a['naskah']:
        (pra, awal), (_, akhir) = (x.rsplit('-', 1) for x in rentang.split('..'))
        for x in range(int(awal), int(akhir) + 1):
            kode = f'{pra}-{x:02d}'
            if kode in a['kecuali']: continue
            if kode not in dasar: salah.append(f'{jalur}: {kode} tidak terbaca dari naskah'); continue
            for b, t in zip(('id', 'en'), dasar[kode]):
                for q in re.split(r'//|(?<=[.!?])\s', t):
                    if rata(q) and rata(q) not in r[b]: salah.append(f'{jalur}: {kode} {b} berubah atau hilang: {q.strip()}')
    print(f'{jalur}: {len(a["lembar"])} lembar, {jml} panel, {klip} ucapan dalam {len(pot)} potongan VO, sekitar {total:.0f} detik')
    return len(a['lembar']), jml, klip, total

if __name__ == '__main__':
    tata_letak()
    j = [sum(x) for x in zip(*map(kerjakan, sorted(glob.glob(f'{M}/fase-*/*/adegan.json'))))]
    print(f'TOTAL: {j[0]} lembar, {j[1]} panel, {j[2]} klip, {j[3] / 60:.1f} menit')
    [print('SALAH', x) for x in salah]
    sys.exit(bool(salah))
