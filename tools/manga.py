#!/usr/bin/env python3
"""Bangun berkas cutscene manga dari adegan.json: prompt per lembar gambar, lembar rekaman VO, dan gambar tata letak.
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
salah = []

def rata(s): return ' '.join(re.sub(r"[^\w' ]", ' ', s.lower().replace('//', ' ').replace("'", ' ')).split())
def detik(s): return len(s.replace('//', ' ').split()) / KATA_PER_DETIK

def naskah(fase):
    t = open(f'{AKAR}/docs/naskah/fase-{fase}.md').read()
    return {k: (i, e) for k, i, e in re.findall(r'^\*\*[^*\n]+\*\* `([^`]+)`.*\n> (.+)\n>\n> \*(.+)\*$', t, re.M)}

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
    acuan += [f'manga/desain/{k}.png : desain {k.upper()}, sekaligus acuan gaya pixel. Tokohnya wajib sama persis.' for k in h['tokoh']]
    game = 'manga/fase-1/1.1/lembar-2.png'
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

def kerjakan(f):
    a = json.load(open(f)); jalur = os.path.relpath(os.path.dirname(f), M); fase = re.search(r'fase-(\d)', jalur)[1]
    semua = {'id': '', 'en': ''}; total = klip = jml = 0
    v = [f'# Rekaman VO: {a["judul"]}', '', 'Dibuat otomatis dari `adegan.json`, jangan diedit di sini. Satu baris tabel = satu berkas suara, simpan di folder `vo/`.', '', 'Tanda `//` cuma ganti subtitle, bukan jeda. Teks dalam tanda kutip = narator menirukan tokoh, tipis saja, tetap suara narator.', '', f'**Suara latar:** {a["suara"]}', '']
    for n, h in enumerate(a['lembar'], 1):
        di = f'{jalur} lembar {n}'; gambar = [p for p in h['panel'] if 'kode' not in p]
        jml += len(gambar)
        if len(gambar) != len(G['tata'][h['tata']]['bentuk']): salah.append(f'{di}: jumlah panel tidak cocok dengan {h["tata"]}')
        for k in h['tokoh']:
            if k not in G['tokoh']: salah.append(f'{di}: tokoh {k} tidak dikenal')
        v += [f'## Lembar {n}', '', '| Berkas | Panel | Teks | Nada | Kira-kira |', '|---|---|---|---|---|']
        for i, p in enumerate(h['panel'], 1):
            if 'bagian' in p: v.append(f'| | | **{p["bagian"].capitalize()} misi** | | |')
            for k in p['kamera']:
                if k not in KAMERA: salah.append(f'{di} panel {i}: gerak kamera {k} tidak dikenal')
            if len(p['vo']) > 1: salah.append(f'{di} panel {i}: lebih dari satu klip, beri panel sendiri')
            if not p['vo'] and not p.get('hening'): salah.append(f'{di} panel {i}: tanpa VO dan tanpa hening')
            total += p.get('hening', 0)
            for s in p['vo']:
                klip += 1; d = detik(s['id']); total += d + 0.5; nama = f'v{klip:02d}'
                if d > MAKS_KLIP: salah.append(f'{di} {nama}: {d:.0f} detik, pecah lagi')
                for b in ('id', 'en'):
                    semua[b] += ' ' + s[b]
                    for q in s[b].split('//'):
                        if len(q.strip()) > 100: salah.append(f'{di} {nama} {b}: subtitle {len(q.strip())} huruf')
                if len(s['id'].split('//')) != len(s['en'].split('//')): salah.append(f'{di} {nama}: jumlah // Indonesia dan Inggris berbeda')
                v.append(f'| `{nama}` | {"layar hitam" if "kode" in p else i} | {s["id"]} | {s["nada"]} | {d:.0f} dtk |')
        v.append('')
        open(f'{M}/{jalur}/lembar-{n}-prompt.txt', 'w').write(prompt(jalur, a, n, h))
    open(f'{M}/{jalur}/VO.md', 'w').write('\n'.join(v))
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
    print(f'{jalur}: {len(a["lembar"])} lembar, {jml} panel, {klip} klip VO, sekitar {total:.0f} detik')
    return len(a['lembar']), jml, klip, total

if __name__ == '__main__':
    tata_letak()
    j = [sum(x) for x in zip(*map(kerjakan, sorted(glob.glob(f'{M}/fase-*/*/adegan.json'))))]
    print(f'TOTAL: {j[0]} lembar, {j[1]} panel, {j[2]} klip, {j[3] / 60:.1f} menit')
    [print('SALAH', x) for x in salah]
    sys.exit(bool(salah))
