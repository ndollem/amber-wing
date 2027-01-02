import sys;from tata2 import *;from tinta_balkon import PETA as PB
import os
R=AKAR+'manga/novel/tata-letak/';O=os.environ.get('TATA_PRATINJAU',D+'pratinjau/');os.makedirs(R,exist_ok=True);os.makedirs(O,exist_ok=True)
L=[]
for n in range(3,16):
    if n==3: z=np.load('balkon-B2.npy');p,ex=PB,1.5
    else: z=np.load(f'p{n:02d}.npy');_,_,p,ex=globals()[f'p{n:02d}']()
    from scipy import ndimage as nd
    a=nd.median_filter(abu(z,ex),3);r=np.asarray(retro(z,ex,peta=p,butir=0).convert('L'),float)/255;r=(r-.1)/.8
    g=np.clip(.62*r+.38*a,0,1)*.94+.03;G_=Image.fromarray((g*255).astype(np.uint8));G_.save(R+f'plat-{n:02d}.png',optimize=True);G_.save(O+f'plat-{n:02d}.png')
    c=retro(z,ex,peta=p);c.save(O+f'plat-{n:02d}-tinta.png',dpi=(236,236));L.append((n,c,G_));print(n,z.shape,flush=True)
from PIL import ImageDraw,ImageFont
F=ImageFont.truetype(AKAR+'novel/teknis/huruf/tebal.ttf',44)
for nama,k in(('semua',1),('abu',2)):
    w,h=400,600;S=Image.new('RGB',(4*(w+16)+16,3*(h+74)+16),(247,240,225));d=ImageDraw.Draw(S)
    for i,q in enumerate(L[1:]): x=16+(i%4)*(w+16);y=16+(i//4)*(h+74);S.paste(q[k].resize((w,h),Image.LANCZOS).convert('RGB'),(x,y));d.text((x+w/2,y+h+8),str(q[0]),font=F,fill=(38,24,36),anchor='ma')
    S.save(D+nama+'.png');
    if k==1: S.save(O+'12-adegan.jpg',quality=93)
