"""Menggambar jet asli dari game dalam warna tinta, untuk ditempel ke gambar jadi. Kode bahan: 0 badan, 1 aksen, 2 lampu, 3 logam, 4 putih, 5 kaca, 6 kedua, 7 bingkai, 8 gelap, 9 ban, 10 semburan, 11 toska, 12 sarang"""
from ruang import *
from scipy import ndimage as nd
PL,UN,TS,OR,KR=[c for c in TINTA];AB=np.array([176,96,44.]);MR=np.array([170,58,44.]);LI=UN*.55+KR*.45
def campur(a,b,k):return np.asarray(a)*(1-k)+np.asarray(b)*k
def bising(H,W,sg,n):q=nd.gaussian_filter(np.random.default_rng(n).normal(0,1,(H,W)),sg);return q/q.std()
def potret(nama,jet,M,cam,W,H,spp=30,buang=None,tambah=None,cahaya={},bayang_lantai=None):
    """kembalikan (z, kode bahan, letak setempat, abu-abu, jarak)"""
    s=Adegan();kode=[0,1,2,3,4,5,6,7,8,9,11,12]
    for k in kode:s.model(jet,M,{k:dict(alb=(.06,)*3 if k in(8,9) else (.62,)*3),'lain':None},id=100+k,buang=buang)
    if tambah:tambah(s,M)
    o=dict(sky0=(.28,)*3,sky1=(.9,)*3,skyh=(.75,)*3,sun=(-.5,.8,.35),sunc=(1.5,)*3,sunr=.06,pantul=3);o.update(cahaya);z=s.gambar(nama,W,H,spp,**cam,**o)
    e,fw,rt,up,f,cx,cy,_,_=s.cam;y,x=np.mgrid[0:H,0:W]+.5;d=((x/W-cx)[...,None]*rt+((cy-y/H)*H/W)[...,None]*up+f*fw);d/=np.linalg.norm(d,axis=-1,keepdims=True)
    P=e+d*np.minimum(z[...,4:5],900);Q=(P-M[:3,3])@np.linalg.inv(M[:3,:3]).T;return z,z[...,3].astype(int)-100,Q,nd.median_filter(abu(z,1.),3),z[...,4],s
def warnai(k,t,Q,resep,n=1,butir=.05):
    """resep[bahan] = daftar (batas terang, warna) atau fungsi(Q) yang mengembalikan peta pilihan"""
    H,W=k.shape;s=W/1024;b=.6*bising(H,W,.8*s,n)+.55*bising(H,W,(1.1*s,2.6*s),n+1);t=np.maximum(t+butir*b,0);o=np.zeros((H,W,3))
    for i,R in resep.items():
        for syarat,ramp in (R if callable(R[0][0]) else [(None,R)]):
            m=(k==i) if syarat is None else (k==i)&syarat(Q)
            for a,c in ramp:o[m&(t>=a)]=c
    return o
def garis_tepi(o,ada,k,d,px,warna=PL,dalam=.035):
    """garis gelap di tepi luar dan di patahan dalam"""
    n=max(1,round(px));D=np.where(ada,d,1e5);r=(nd.grey_dilation(D,2*n+1)-D>dalam*D)&ada;e=ada&~nd.binary_erosion(ada,iterations=n);b=np.zeros_like(ada)
    for a in(0,1):b|=(np.roll(k,1,a)!=k)&ada
    o[r|e]=warna;o[b&~e]=campur(0,1,.5)*o[b&~e]+.5*warna;return o
def tempel(A,o,ada,kali):
    """A gambar HxW, o dan ada pada ukuran kali lebih besar; tepinya dihaluskan"""
    H,W=A.shape[:2];f=lambda q:q.reshape(H,kali,W,kali,-1).mean((1,3));w=f(ada.astype(float));c=f(o*ada[...,None])/np.maximum(w,1e-6);return A*(1-w)+c*w
