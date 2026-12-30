"""Garis panel sebenarnya di halaman CX: sela krem yang menyambung ke tepi halaman dipisahkan, sisanya panel. Hasil: [poligon] urut baca (atas ke bawah, kiri ke kanan)."""
import cv2, numpy as np
from PIL import Image
def panel(f, n, bulat=.90):
    a = np.array(Image.open(f).convert('RGB')).astype(int); krem = ((np.abs(a - (255, 246, 230)).max(2) < 26)).astype(np.uint8); krem = np.pad(krem, 1, constant_values=1); _, lb = cv2.connectedComponents(krem, connectivity=4); luar = (lb == lb[0, 0])[1:-1, 1:-1]; m = (~luar).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    jm, lb, st, ct = cv2.connectedComponentsWithStats(m, connectivity=4); U = sorted(range(1, jm), key=lambda i: -st[i][4])[:n]; out = []
    for i in U:
        c = max(cv2.findContours((lb == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea); (x, y), (w, h), _ = cv2.fitEllipse(c); luas = cv2.contourArea(c); hull = cv2.convexHull(c)
        if abs(luas / (np.pi * w * h / 4) - 1) < .035 and min(w, h) / max(w, h) > .8 and cv2.matchShapes(c, cv2.ellipse2Poly((int(x), int(y)), (int(w / 2), int(h / 2)), 0, 0, 360, 5).reshape(-1, 1, 2), 1, 0) < .01: q = [(round(x + (w + h) / 4 * np.cos(t), 1), round(y + (w + h) / 4 * np.sin(t), 1)) for t in np.linspace(0, 2 * np.pi, 33)[:-1]]
        else: q = [(int(u), int(v)) for u, v in cv2.approxPolyDP(c, .008 * cv2.arcLength(c, True), True)[:, 0]]
        out.append((st[i], q))
    B = []
    for s, q in sorted(out, key=lambda z: z[0][1] + z[0][3] / 2):
        cy = s[1] + s[3] / 2
        for b in B:
            if abs(b[0][0][1] + b[0][0][3] / 2 - cy) < 90: b.append((s, q)); break
        else: B.append([(s, q)])
    return [q for b in B for s, q in sorted(b, key=lambda z: z[0][0] + z[0][2] / 2)]
if __name__ == '__main__':
    import sys
    from PIL import ImageDraw, ImageFont
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40); I = []
    for g in sys.argv[2:]:
        g, n = g.split(':'); im = Image.open(g).convert('RGB'); d = ImageDraw.Draw(im); P = panel(g, int(n))
        for i, q in enumerate(P): d.line([*q, q[0]], fill=(0, 255, 255), width=4); [d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=(255, 0, 0)) for x, y in q[:12]]; x, y = np.mean(q, 0); d.text((x, y), str(i + 1), font=f, fill=(255, 255, 255), stroke_width=4, stroke_fill=(0, 0, 0))
        print(g.split('/')[-1], len(P), [len(q) for q in P]); I.append(im.resize((768, 512)))
    o = Image.new('RGB', (768 * 3, 516 * ((len(I) + 2) // 3))); [o.paste(x, (i % 3 * 768, i // 3 * 516)) for i, x in enumerate(I)]; o.save(sys.argv[1])
