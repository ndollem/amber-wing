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
# ---- cara lukis yang menyatu dengan gambar CX: tanpa garis tepi, tepi krem kasar di sisi terang, bayangan tinta di sisi gelap
C=lambda *v:np.array(v,float)
RONA=dict(putih=[(0,C(58,36,58)),(.22,C(92,62,92)),(.42,C(150,112,122)),(.58,C(226,188,142)),(.8,C(248,216,162)),(1,C(252,228,182))],
 ungu=[(0,C(40,25,40)),(.3,C(66,42,66)),(.55,C(98,66,94)),(.8,C(128,90,112)),(1,C(190,140,130))],toska=[(0,C(36,28,38)),(.4,C(46,54,54)),(.7,C(84,96,84)),(1,C(170,166,128))],
 mas=[(0,C(70,40,38)),(.4,C(150,86,42)),(.75,C(222,146,62)),(1,C(250,214,150))],gelap=[(0,C(36,23,34)),(.6,C(58,38,50)),(1,C(110,78,82))],biru=[(0,C(38,28,42)),(.3,C(52,58,68)),(.6,C(92,108,104)),(.85,C(150,156,130)),(1,C(222,206,160))],
 pasir=[(0,C(64,40,50)),(.35,C(128,84,70)),(.65,C(206,156,100)),(1,C(250,222,172))],jingga=[(0,C(44,25,36)),(.22,C(70,38,38)),(.42,C(122,64,42)),(.6,C(174,94,52)),(.82,C(202,122,66)),(1,C(244,200,138))],krem=[(0,C(48,28,38)),(.3,C(92,56,54)),(.55,C(168,118,92)),(.75,C(234,196,146)),(1,C(252,228,180))],
 anggur=[(0,C(40,23,36)),(.4,C(78,36,44)),(.75,C(122,56,54)),(1,C(206,140,104))],kaca=[(0,C(44,27,38)),(.35,C(78,44,44)),(.62,C(150,88,48)),(.85,C(232,160,78)),(1,C(253,226,170))])
def halus_dalam(t,ada,d,sg):
    """buram yang tidak menyeberang ke bagian lain yang jaraknya jauh berbeda"""
    o=t*ada;w=ada.astype(float);D=np.where(ada,d,0);m=nd.gaussian_filter(D,sg)/np.maximum(nd.gaussian_filter(w,sg),1e-6);b=np.exp(-((D-m)/np.maximum(.06*D,1e-6))**2)*w+1e-4*w
    return nd.gaussian_filter(o*b,sg)/np.maximum(nd.gaussian_filter(b,sg),1e-9)
def geser(q,dy,dx,isi):
    r=np.full_like(q,isi);H,W=q.shape;r[max(0,dy):H+min(0,dy),max(0,dx):W+min(0,dx)]=q[max(0,-dy):H-max(0,dy),max(0,-dx):W-max(0,dx)];return r
def lukis(k,t,Q,ada,d,cat,arah,S,terang=(.0,1.),tepi=1.5,butir=.05,n=3,patah=.5,tambah=0.):
    """cat(k,Q) = peta nama warna per piksel; arah = arah datang cahaya di layar (x kanan, y bawah)"""
    H,W=k.shape;g=bising(H,W,.75*S,n);g2=bising(H,W,(.9*S,2.6*S),n+1);u=halus_dalam(t,ada,d,2.2*S);u=(u-terang[0])/(terang[1]-terang[0])+tambah;u=u+butir*(.7*g+.6*g2)*(1.6-1.2*np.clip(u,0,1));o=np.zeros((H,W,3))
    for nama,m in cat.items():
        R=RONA[nama];x=[r[0] for r in R];m=m&ada;o[m]=np.stack([np.interp(u[m],x,[r[1][i] for r in R]) for i in range(3)],-1)
    D=np.where(ada,d,1e5);a=np.array(arah,float);a/=np.hypot(*a);lebar=(tepi+.22*tepi*g2+.12*g)*S;tr=np.zeros((H,W));gl=np.zeros((H,W))
    for i in range(1,int(tepi*S*2.2)+2):
        dy,dx=[int(round(v*i)) for v in(a[1],a[0])];tr=np.maximum(tr,(geser(D,-dy,-dx,1e5)-D>patah)&ada&(i<=lebar));gl=np.maximum(gl,(geser(D,dy,dx,1e5)-D>patah)&ada&(i<=lebar*1.25))
    o=np.where((gl>0)[...,None],o*.5+C(44,26,38)*.5,o);kr=C(252,226,174);return np.where((tr>0)[...,None],o*.12+kr*.88,o)
def satukan(o,ada,A,S,n=11,kuat=5.):
    """perkecil, samakan ketajaman, lalu beri butir kertas sekasar gambar CX"""
    H,W=A.shape[:2];f=lambda q:q.reshape(H,S,W,S,-1).mean((1,3));w=f(ada.astype(float));c=f(o*ada[...,None])/np.maximum(w,1e-6);i=nd.distance_transform_edt(w[...,0]<=0,return_distances=False,return_indices=True);c=c[i[0],i[1]];c=nd.gaussian_filter(c,(.3,.3,0));w=nd.gaussian_filter(w,(.35,.35,0))
    g=bising(H,W,.62,n);b=bising(H,W,.8,n+1);L=c@[.3,.59,.11]/255;c=c+(g*kuat*(.35+.65*L))[...,None];c=np.where((b>3.0)[...,None],c*.55+C(250,214,150)*.45,c);c=np.where((b<-3.2)[...,None],c*.6+C(70,42,52)*.4,c);return A*(1-w)+c*w
def bilah(Q,y0,y1,n):
    """mulut udara: bilah lurus sejajar, bukan kipas"""
    return ((Q[...,1]-y0)/(y1-y0)*n)%1
