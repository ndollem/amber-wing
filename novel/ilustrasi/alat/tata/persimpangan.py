"""Gambar 13, pose kedua: Penjaga berlutut satu lutut. python3 persimpangan.py LEBAR SAMPEL [keluaran]
Adegannya p13() di tata2.py; di sini dua lingkarannya dicetak tegas."""
import sys;from tata2 import *;from scipy import ndimage as nd
def cetak(z,s,p,ex,butir=.09):
    H,W=z.shape[:2];e,fw,rt,up,f,cx,cy,_,_=s.cam;y,x=np.mgrid[0:H,0:W]+.5;d=((x/W-cx)[...,None]*rt+((cy-y/H)*H/W)[...,None]*up+f*fw);d/=np.linalg.norm(d,axis=-1,keepdims=True);P=e+d*np.minimum(z[...,4:5],500)
    im=np.asarray(retro(z,ex,peta=p,butir=butir)).astype(int);idx=np.argmin(((im[...,None,:]-TINTA)**2).sum(-1),-1);sal=z[...,3]==80;t=lambda c:np.arctan2(P[...,2]-c[1],P[...,0]-c[0])
    for c,a,b,g in(((1.42,1.5),.78,.66,1),((-.7,1.25),.92,.92,0)):
        th=t(c);r=np.hypot((P[...,0]-c[0])/a,(P[...,2]-c[1])/b);q=1+(.1*np.sin(th*2+.6)+.07*np.sin(th*3) if g else 0);j=(r-q)*a;ada=np.ones_like(sal) if g else abs(np.angle(np.exp(1j*(th-SELA))))>.15
        idx[sal&(j<.1)]=4;idx[sal&ada&(abs(j)<.055)]=1;idx[sal&ada&(j>=.055)&(j<.1)]=4
    k_=max(1,W//420)
    for i in(43,40,42): # tepi terang, supaya setiap anggota badan terbaca sendiri
        m=z[...,3]==i;idx[m&~nd.binary_erosion(m,iterations=k_)&~nd.binary_dilation(sal,iterations=k_)]=4
    br=z[...,3]==41;lk=nd.binary_dilation(br,iterations=max(2,W//110))&np.isin(z[...,3],(40,42,43));idx[lk]=3
    return Image.fromarray(TINTA[idx].astype(np.uint8))
if __name__=='__main__':
    W,S=int(sys.argv[1]),int(sys.argv[2]);n=sys.argv[3] if len(sys.argv)>3 else 'plat-13';s,k,p,ex=p13();z=s.gambar('p13',W,W*3//2,S,**{**GEL,**k},pantul=4);a=nd.median_filter(abu(z,ex),3)
    cetak(z,s,p,ex).save(n+'-tinta.png',dpi=(236,236));r=(np.asarray(cetak(z,s,p,ex,0).convert('L'),float)/255-.1)/.8
    Image.fromarray(((np.clip(.66*r+.34*a,0,1)*.94+.03)*255).astype(np.uint8)).save(n+'.png',optimize=True)
