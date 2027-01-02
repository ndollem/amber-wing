import numpy as np
from PIL import Image
from scipy import ndimage as nd
import os,sys
NAMA='KHUSNUL KHOTIMAH'   # dari Agus, 2 Januari 2027
# pakai: python3 cover.py <cover-v3-retro.png> <logo warna-6516.png> <folder keluar>   (dua berkas itu ada di branch codex/manga)
SRC,LOGO,O=sys.argv[1:4]
HURUF=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../teknis/huruf/tebal.ttf')
MM=300/25.4
W,H=round(146*MM),round(206*MM)           # 1724 x 2433
def besar(src,box,size,pad_left=0):
    """perbesar 2 langkah: kerja di 600 dpi, tajamkan tepi tinta (toggle), turun ke 300 dpi"""
    im=Image.open(src).convert('RGB')
    if pad_left:
        a=np.asarray(im);a=np.concatenate([a[:,pad_left:0:-1],a],1);im=Image.fromarray(a)
    w,h=size
    im=im.resize((w*2,h*2),Image.LANCZOS,box=box)
    a=np.asarray(im).astype(np.float32)
    y=a@np.array([.3,.59,.11],np.float32)
    ys=nd.gaussian_filter(y,1.0)
    # tepi: dorong tiap piksel ke sisi terang atau gelap terdekat, diatur oleh kontras lokal
    for s in (2.5,):
        lo=np.empty_like(a);hi=np.empty_like(a)
        idx=nd.gaussian_laplace(y,s)
        lo=nd.minimum_filter(a,size=(3,3,1));hi=nd.maximum_filter(a,size=(3,3,1))
        k=np.clip(np.abs(idx)/1.2,0,1)[...,None]
        t=np.where(idx[...,None]>0,lo,hi)
        a=a+(t-a)*k*.45
        y=a@np.array([.3,.59,.11],np.float32)
    acak=np.random.default_rng(7)
    a=np.clip(a,0,255)
    b=np.asarray(Image.fromarray(a.astype(np.uint8)).resize((w,h),Image.LANCZOS)).astype(np.float32)
    g=nd.gaussian_filter(acak.normal(0,1,(h,w)).astype(np.float32),.55);g/=g.std()
    l=b.mean(2,keepdims=True)/255
    b+=g[...,None]*(1.2+4.5*l)          # lebih terasa di tinta terang, hampir tidak ada di gelap
    return Image.fromarray(np.clip(b,0,255).astype(np.uint8))
if __name__=='__main__':
    px=(1024+22)/146
    top=22
    im=besar(SRC,(0,top,1046,top+206*px),(W,H),22)
    from PIL import ImageDraw,ImageFont
    logo=Image.open(LOGO);bb=logo.getbbox();logo=logo.crop(bb)
    lw=round(88*MM);lh=round(lw*logo.height/logo.width);logo=logo.resize((lw,lh),Image.LANCZOS)
    print('logo mm',lw/MM,lh/MM)
    f=im.copy();x=round((3+70)*MM-lw/2);y=round((3+7)*MM);f.paste(logo,(x,y),logo)
    def nama(img,t):
        """krem judul, dengan tepi plum tipis di sekeliling huruf supaya tetap terbaca di atas pantulan amber"""
        ft=ImageFont.truetype(HURUF,round(6.2*MM));d=ImageDraw.Draw(img);yb=round((206-3-6.2)*MM)
        sp=round(1.25*MM);w=sum(d.textlength(c,font=ft)+sp for c in t)-sp;X=[];cx=(3+70)*MM-w/2
        for c in t:X.append(cx);cx+=d.textlength(c,font=ft)+sp
        h=Image.new('L',img.size,0);e=ImageDraw.Draw(h)
        for c,x in zip(t,X):e.text((x,yb),c,font=ft,fill=255,anchor='ls')
        q=np.asarray(h,np.float32)/255;j=nd.distance_transform_edt(q<.5)/MM
        k=np.clip((1.5-j)/1.1,0,1);k=.88*k*k*(3-2*k)
        A=np.asarray(img).astype(np.float32);A+=(np.array([38,23,38],np.float32)-A)*k[...,None];A+=(np.array([255,241,203],np.float32)-A)*q[...,None]
        img.paste(Image.fromarray(np.clip(A,0,255).astype(np.uint8)));print('nama mm',w/MM)
    g=f.copy();nama(g,NAMA)
    os.makedirs(O,exist_ok=True)
    f.save(O+'/cover-depan-tanpa-nama.png',dpi=(300,300))
    g.save(O+'/cover-depan-cetak.png',dpi=(300,300));g.save(O+'/cover-depan-cetak.pdf',resolution=300.0,quality=97)
    m=round(3*MM);trim=lambda i:i.crop((m,m,W-m,H-m))
    trim(g).resize((700,1000),Image.LANCZOS).save(O+'/cover-depan-kecil.png')
    # kotak potong di PDF (trim 140 x 200, bleed 3 mm)
    import pypdf
    from pypdf.generic import RectangleObject as R
    p=O+'/cover-depan-cetak.pdf';w=pypdf.PdfWriter(clone_from=p);g=w.pages[0];a,b=float(g.mediabox.width),float(g.mediabox.height);m=3*72/25.4
    g.trimbox=R((m,m,a-m,b-m));g.bleedbox=R((0,0,a,b));w.write(p)
