#!/usr/bin/env python3
"""Halaman perbandingan usulan logo. Pakai: python3 manga/logo/halaman.py tangkapan-menu.png keluar.html   (setelah logo.py)
Tangkapan menu: layar judul game 844 x 390 dengan kepadatan 2 dan tulisan judulnya disembunyikan."""
import base64, io, os, sys
from PIL import Image
U = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'usulan')
def uri(a, f='PNG', **k): b = io.BytesIO(); a.save(b, f, **k); return f'data:image/{f.lower()};base64,' + base64.b64encode(b.getvalue()).decode()
buka = lambda n: Image.open(f'{U}/{n}.png').convert('RGBA')
def kali(a, z, w=None):
    a = a.resize((a.width * z, a.height * z), 0)
    return Image.merge('RGBA', [Image.new('L', a.size, c) for c in w] + [a.getchannel('A')]) if w else a
menu = Image.open(sys.argv[1]).convert('RGB')
ISI = {
 1: ('Jet di dalam damar', 'Setetes damar yang menyala, dengan jet diam di dalamnya. Ini gambar inti cerita: sesuatu yang tertidur di dalam cahaya.', 'Lambangnya paling mudah dikenali saat kecil, dan maknanya makin dalam setelah pemain tahu ceritanya.', 'Tulisannya dua baris, jadi lebih tinggi di menu.'),
 2: ('Menembus cincin', 'Jet yang sedang berguling melewati cincin yang menutup. Sayap dan siripnya keluar dari lingkaran.', 'Paling terasa seperti gamenya: kecepatan dan gerakan roll. Satu baris, jadi paling hemat tempat di menu.', 'Hurufnya paling ramping, dan lambangnya paling rumit saat kecil.'),
 3: ('M bertemu W', 'Huruf M di AMBER tepat berada di atas W di WING, dan keduanya saling mencerminkan. Di titik temunya ada sebutir damar, dan dari kaki W keluar sayap.', 'Tulisannya paling besar dan paling mudah dibaca dari jauh.', 'Lambangnya berupa bentuk, bukan gambar. Orang yang belum tahu gamenya tidak langsung melihat jet.'),
}
bag = []
for n, (nama, ide, plus, minus) in ISI.items():
    l, e = buka(f'{n}-logo'), buka(f'{n}-lambang'); m = menu.copy(); b = kali(l, 3); m.paste(b, ((m.width - b.width) // 2, max(8, 236 - b.height)), b)
    ikon = Image.new('RGBA', (64, 64), (28, 30, 57, 255)); ikon.paste(e, (8, 8), e); ik = uri(kali(ikon, 6)); alt = f'Usulan {n}, {nama}'
    logo, satu, gelap = uri(kali(l, 6)), uri(kali(buka(f'{n}-logo-satu'), 4, (255, 255, 255))), uri(kali(buka(f'{n}-logo-satu'), 4, (20, 18, 42)))
    bag.append(f'''<section id="u{n}"><header><span class="no">{n}</span><div><h2>{nama}</h2><p>{ide}</p></div></header>
<div class="dua"><figure class="gelap"><img class="logo" src="{logo}" alt="{alt} di latar gelap"></figure><figure class="terang"><img class="logo" src="{logo}" alt="{alt} di latar terang"></figure></div>
<div class="dua"><figure><img class="penuh" src="{uri(m.convert('RGB'), 'WEBP', quality=88)}" alt="{alt} di layar menu game"><figcaption>Di layar menu game, ukuran ponsel mendatar</figcaption></figure>
<figure><div class="judul"><img src="{logo}" alt="{alt} di layar judul Prolog"></div><figcaption>Di layar judul Prolog</figcaption></figure></div>
<div class="tiga"><figure><div class="ikon"><img src="{ik}" width="96" height="96" alt="Ikon besar usulan {n}"><img class="bulat" src="{ik}" width="96" height="96" alt="Ikon bulat usulan {n}"><img src="{ik}" width="48" height="48" alt="Ikon 48 pixel usulan {n}"></div><figcaption>Ikon aplikasi: 96 px, bulat, dan 48 px</figcaption></figure>
<figure><div class="satu g"><img src="{satu}" alt="{alt} putih"></div><figcaption>Satu warna, terang</figcaption></figure><figure><div class="satu t"><img src="{gelap}" alt="{alt} hitam"></div><figcaption>Satu warna, gelap</figcaption></figure></div>
<p class="nilai"><b>Kuatnya:</b> {plus}</p><p class="nilai"><b>Yang perlu diingat:</b> {minus}</p></section>''')
ringkas = ''.join(f'<a href="#u{n}"><img src="{uri(kali(buka(f"{n}-logo"), 3))}" alt="{ISI[n][0]}"><span>{n}. {ISI[n][0]}</span></a>' for n in ISI)
open(sys.argv[2], 'w').write(f'''<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Usulan logo Amber Wing</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=M+PLUS+Rounded+1c:wght@400;700&display=swap"><style>
:root{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1a1830;color:#f6e7d8;font:17px/1.55 "M PLUS Rounded 1c",system-ui,sans-serif}}main{{max-width:1180px;margin:auto;padding:32px 16px 72px}}
h1,h2{{font-family:"Dela Gothic One",system-ui,sans-serif;font-weight:400;line-height:1.15;margin:0;text-wrap:balance}}h1{{font-size:clamp(28px,4.4vw,44px)}}h2{{font-size:clamp(22px,3vw,30px)}}p{{margin:6px 0 0;max-width:68ch}}
nav{{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:24px}}nav a{{display:grid;gap:12px;align-content:space-between;justify-items:center;padding:20px 16px 14px;background:#0d0c18;border-radius:12px;color:inherit;text-decoration:none;font-weight:700}}nav a:hover{{background:#241f44}}nav a:focus-visible{{outline:3px solid #ffd766;outline-offset:2px}}nav img{{width:100%;max-width:300px;height:110px;object-fit:contain}}
section{{margin-top:64px;scroll-margin-top:16px}}section header{{display:flex;gap:16px;align-items:flex-start;margin-bottom:20px}}.no{{flex:none;display:grid;place-items:center;width:52px;height:52px;border-radius:10px;background:#ffd766;color:#1a1830;font:400 28px/1 "Dela Gothic One",system-ui,sans-serif}}
figure{{margin:0}}figcaption{{font-size:14px;color:#c6bad8;margin-top:6px}}img{{image-rendering:pixelated;display:block}}.penuh{{image-rendering:auto;width:100%;border-radius:8px}}.dua,.tiga{{display:grid;gap:14px;margin-top:14px}}.dua{{grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}}.tiga{{grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}}
.gelap,.terang,.judul,.satu,.ikon{{border-radius:8px;display:flex;align-items:center;justify-content:center}}.gelap,.judul,.g{{background:#0d0c18}}.terang,.t{{background:#f6ecd6}}.gelap,.terang{{padding:7%;aspect-ratio:2/1}}.logo{{width:100%;height:100%;object-fit:contain}}.judul{{aspect-ratio:844/390}}.judul img{{width:64%;max-height:62%;object-fit:contain}}.satu{{height:140px;padding:24px}}.satu img{{max-width:100%;max-height:100%;object-fit:contain;image-rendering:auto}}.ikon{{gap:18px;height:140px;background:#3b3456}}.ikon img{{border-radius:22%;image-rendering:auto}}.ikon .bulat{{border-radius:50%}}.nilai{{margin-top:12px}}
</style></head><body><main><h1>Tiga usulan logo Amber Wing</h1><p>Semuanya pixel art yang digambar dengan kode, jadi hurufnya tepat dan tetap tajam di ukuran apa pun. Pilih satu nomor. Warna, bentuk huruf, dan lambang masih bisa disetel, atau digabung dari dua usulan.</p><nav aria-label="Lompat ke usulan">{ringkas}</nav>{''.join(bag)}</main></body></html>''')
print(os.path.getsize(sys.argv[2]) // 1024, 'KB')
