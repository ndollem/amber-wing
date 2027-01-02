"""Gambar 8, cara baru: dua jet asli dari game, kokpit lengkap, pose dari panel cutscene 4.3.
Dipakai: python3 cermin_asli.py LEBAR SAMPEL [nama]"""
import sys;from kokpit import *
from scipy import ndimage as nd
MADU=(.98,.72,.34)
RODA=lambda i:((i>=49)&(i<=51))|(i>=88)
# ---------------------------------------------------------------- kokpit yang dipakai ulang
def kokpit(s,M,z,lebar,bibir,dasar,depan,belakang,kemudi=(0,0),id=200):
    """kokpit satu kursi, pilot menghadap -z, pinggulnya di z. bibir = tinggi tepi kokpit, dasar = lantai.
    Panel instrumen DI DEPAN pilot, konsol di kiri dan kanan, tongkat di antara lutut, kursi dengan sandaran kepala."""
    o=dict(M=M);l=lebar
    K=lambda a,b,i,g: s.kotak(a,b,id=id+i,**o,**G(g))
    K((-l,dasar-.05,depan),(l,dasar,belakang),0,.05)
    zt=np.linspace(depan,belakang,16);yt=np.array([bibir(q) for q in zt]) if callable(bibir) else 0*zt+bibir;bibir=float(np.interp(z,zt,yt))
    for g in(-1,1):
        for a,b,c,d in zip(zt[:-1],zt[1:],yt[:-1],yt[1:]):
            s.tri(pindah(np.array([[(g*l,dasar,a),(g*l,dasar,b),(g*l,d+.015,b)],[(g*l,dasar,a),(g*l,d+.015,b),(g*l,c+.015,a)]]),M),id=id,**G(.07));
    for q,k in((0,yt[0]),(-1,yt[-1])): s.kapsul((-l,k+.01,zt[q]),(l,k+.01,zt[q]),.026,M=M,nu=10,nv=3,id=id+6,**G(.3))
    if 1:
      for g in(-1,1):
        K((min(g*(l-.03),g*.29),dasar,z-.95),(max(g*(l-.03),g*.29),bibir-.2,belakang),1,.12)
        for i in range(7): s.elips((g*(.34+.07*(i%2)),bibir-.19,z-.75+.13*i),(.013,.01,.013),id=id+4,nu=8,nv=5,**o,**E_(1.4))
    K((-l,dasar,depan),(l,yt[0]-.01,depan+.05),0,.06);K((-l,dasar,belakang-.06),(l,yt[-1]-.01,belakang),0,.07)
    zp=z-.86;K((-l+.03,bibir-.42,zp-.1),(l-.03,bibir+.1,zp),2,.1)
    for x,y,r in((-.27,-.06,.07),(-.09,-.04,.075),(.09,-.04,.075),(.27,-.06,.07),(-.18,-.24,.06),(0,-.24,.065),(.18,-.24,.06)):
        a=np.linspace(0,2*np.pi,17);c=np.array([x,bibir+y,zp+.008])
        for p,q in zip(a[:-1],a[1:]): s.kapsul(c+r*np.array([math.cos(p),math.sin(p),0]),c+r*np.array([math.cos(q),math.sin(q),0]),.006,nu=6,nv=2,id=id+4,**o,**G(.7))
        s.kapsul(c,c+r*.75*np.array([math.sin(x*9+1),math.cos(x*9+1),0]),.005,nu=6,nv=2,id=id+4,**o,**G(.7))
    u=np.linspace(0,np.pi,24);tudung=np.stack([np.stack([(l-.05)*np.cos(u),bibir+.02+.17*np.sin(u)**.8*k,0*u+q],-1) for q,k in((zp+.1,1.),(zp-.2,.95),(depan+.02,.3))]);s.jala(pindah(tudung,M),None,id=id+3,**G(.1))
    ys=dasar+.34;K((-.23,ys-.16,z-.42),(.23,ys,z+.1),5,.13)
    for a,b,r in(((-.17,ys,z+.13),(-.17,ys+.62,z+.22),.07),((0,ys,z+.14),(0,ys+.66,z+.23),.075),((.17,ys,z+.13),(.17,ys+.62,z+.22),.07)): s.kapsul(a,b,r,id=id+5,**o,**G(.14))
    s.kotak((-.15,ys+.7,z+.18),(.15,ys+.98,z+.3),id=id+5,**o,**G(.2))
    s.kapsul((0,dasar,z-.52),(0,ys+.2,z-.5),.018,id=id+1,**o,**G(.2));s.kapsul((0,ys+.16,z-.5),(0,ys+.29,z-.48),.026,id=id+1,**o,**G(.2))
    return ys
def atap(nama,x,zmin,zmax,bagian=0):
    """tinggi kulit jet di garis x = +-x, supaya bibir kokpit menempel di badan pesawat"""
    z=np.fromfile(D+nama+'.bin',np.float32).reshape(-1,20);z=z[z[:,18]==bagian];P=z[:,:9].reshape(-1,3,3).astype(float);o=[]
    for q in np.linspace(zmin,zmax,24):
        a,b,c=P[:,0],P[:,1],P[:,2];d=(b[:,0]-a[:,0])*(c[:,2]-a[:,2])-(c[:,0]-a[:,0])*(b[:,2]-a[:,2])
        with np.errstate(all='ignore'): u=((x-a[:,0])*(c[:,2]-a[:,2])-(c[:,0]-a[:,0])*(q-a[:,2]))/d;v=((b[:,0]-a[:,0])*(q-a[:,2])-(x-a[:,0])*(b[:,2]-a[:,2]))/d
        k=(u>=-.001)&(v>=-.001)&(u+v<=1.001);y=(a[:,1]+u*(b[:,1]-a[:,1])+v*(c[:,1]-a[:,1]))[k];o.append(y.max() if len(y) else np.nan)
    o=np.array(o);k=~np.isnan(o);zz=np.linspace(zmin,zmax,24);return lambda q:np.interp(q,zz[k],o[k])
def sabuk(s,M,dada,pinggul,id=220,lebar=.1):
    """dua tali bahu dan satu tali pinggang di depan badan (pilot menghadap -z)"""
    d,p=np.array(dada,float),np.array(pinggul,float)
    for g in(-1,1):
        L=[d+[g*lebar,.13,.06],d+[g*lebar,.1,-.1],d+[g*(lebar-.01),-.08,-.165],d+[g*.06,-.26,-.16],p+[g*.02,.1,-.15]]
        for a,b in zip(L[:-1],L[1:]): s.kapsul(a,b,.021,M=M,nu=8,nv=3,id=id,**G(.2))
        s.kapsul(p+[g*.02,.09,-.155],p+[g*.19,.05,-.03],.021,M=M,nu=8,nv=3,id=id,**G(.2))
def tempurung(s,M,r,muka,id_k,id_v,jendela=(1.02,.72),nu=200,nv=130):
    """helm bulat tertutup: cangkang toska dengan kaca visor madu di arah muka (lokal M, muka = vektor satuan)"""
    u=np.linspace(0,2*np.pi,nu+1)[None];v=np.linspace(-np.pi/2,np.pi/2,nv)[:,None];d=np.stack([np.cos(v)*np.cos(u),np.sin(v)+0*u,np.cos(v)*np.sin(u)],-1)
    f=n_(muka);at=np.array([0,1.,0]) if abs(f[1])<.95 else np.array([0,0,1.]);x=n_(np.cross(at,f));y=np.cross(f,x);a=np.arctan2(d@x,d@f);b=np.arcsin(np.clip(d@y,-1,1));m=((np.abs(a)/jendela[0])**3+(np.abs(b+.05)/jendela[1])**3)<1
    R=d*np.array(r);P=pindah(R,M)
    q=m[:-1,:-1]&m[1:,1:]
    for w,id_,g in((q,id_v,E_(.9,.3)),(~q,id_k,G(.35))):
        i,j=np.nonzero(w);A,B,C,E=P[i,j],P[i,j+1],P[i+1,j+1],P[i+1,j];s.tri(np.concatenate([np.stack([A,B,C],1),np.stack([A,C,E],1)]),np.concatenate([np.stack([n_(k-M[:3,3]) for k in(A,B,C)],1),np.stack([n_(k-M[:3,3]) for k in(A,C,E)],1)]),id=id_,**g)
    t=np.linspace(0,2*np.pi,49);e=lambda q:np.sign(q)*np.abs(q)**(2/3);L=[]
    for k in t: aa,bb=jendela[0]*e(math.cos(k)),jendela[1]*e(math.sin(k))-.05;L.append((f*math.cos(aa)*math.cos(bb)+x*math.sin(aa)*math.cos(bb)+y*math.sin(bb))*np.array(r)*1.01)
    for p,q_ in zip(L[:-1],L[1:]): s.kapsul(p,q_,.008,M=M,nu=8,nv=2,id=id_k,**G(.2))
    return f,x,y
H_,DZ,ROL=3.72,-1.9,180
zB=-5.72;zR=-3.84
def rel_kulit(nama,st,zu,n=60):
    """garis temu kaca kubah dengan kulit badan: fungsi setengah lebar dan tinggi di setiap z"""
    from scipy.interpolate import PchipInterpolator as Pc
    zz=np.linspace(*zu,n);L=Pc(np.array(st)[:,0],np.array(st)[:,1])(zz);Y=[]
    for q,l in zip(zz,L): Y.append(float(atap(nama,max(.03,float(l)),q-.02,q+.02)(q)))
    Y=nd.gaussian_filter1d(np.array(Y),2);return (lambda q:np.interp(q,zz,L)),(lambda q:np.interp(q,zz,Y))
def rangka_kaca(s,st,lw,yk,M,zs,zu,id,r=.022):
    for q in zs: rantai(s,lengkung(st,lw,yk,q),r,M=M,id=id,**G(.4))
    for g in(-1,1): rantai(s,np.array([[g*lw(v),yk(v)+.01,v] for v in np.linspace(*zu,60)]),r*1.3,M=M,id=id,**G(.4))
def lengkung(st,lw,yk,q,n=40):
    from scipy.interpolate import PchipInterpolator as Pc
    b=float(Pc(np.array(st)[:,0],np.array(st)[:,2])(q));u=np.linspace(0,np.pi,n);a,y0=float(lw(q)),float(yk(q));return np.stack([a*np.cos(u)*(1-.08*np.sin(u)**2),y0+max(.01,b-y0)*np.sin(u)**.85,0*u+q],-1)
def kubah(st,lw,yk,zu,nz=70): return np.array([lengkung(st,lw,yk,q) for q in np.linspace(*zu,nz)])
KB=[(-8.5,.1,.5),(-7.8,.37,.7),(-6.8,.53,1.02),(-5.6,.59,1.28),(-4.4,.57,1.3),(-3.2,.5,1.2),(-2.6,.46,1.15)]
def adegan(kaca=False):
    s=Adegan();I=np.eye(4);U=M_((0,H_,DZ),0,0,ROL)
    if not os.path.exists(D+'alap2-h.bin'): pecah('alap2',lambda a,b,i:(i==0)&(b[:,1]>.05)&(b[:,2]>-8)&(a[:,2]<-2.8)&(a[:,0]<.8)&(b[:,0]>-.8))
    if not os.path.exists(D+'cermin-h.bin'): pecah('cermin',lambda a,b,i:(i==0)&(b[:,1]>.1)&(b[:,2]>-6.2)&(a[:,2]<-2)&(a[:,0]<.8)&(b[:,0]>-.8),6)
    dB,bB=-7.0,-5.27;dR,bR=-5.25,-3.35
    lB,yB=rel_kulit('alap2',KB,(-8.4,-2.7));lR,yR=rel_kulit('cermin',KX,(-6.3,-2.9))
    lub=lambda P,i,m:(i==2)|RODA(i)|(i==0)&(P[:,1]>.1)&(P[:,2]>dB+.02)&(P[:,2]<bB)&(abs(P[:,0])<lB(P[:,2])-.02)
    G2=lambda m:G({1:.5,3:.3,4:.8,7:.2,8:.05,10:.6,11:.3}.get(m,.2))
    z=np.fromfile(D+'alap2-h.bin',np.float32).reshape(-1,20);bag=np.unique(z[:,18]).astype(int);mat={int(i):int(z[z[:,18]==i][0,19]) for i in bag}
    for i in bag: s.model('alap2-h',I,G2,id=300+i,buang=lambda P,j,m,i=i:lub(P,j,m)|(j!=i)) if not(i==2 or RODA(np.array(i))) else None
    z=np.fromfile(D+'cermin-h.bin',np.float32).reshape(-1,20)
    for i in range(19): s.model('cermin-h',U,{0:dict(alb=(.62,)*3,tipe=2),12:E_(1.1),11:G(.25),'lain':G(.5)},id=500+i,buang=lambda P,j,m,i=i:(j!=i)|((j==0)|(j==4))&(P[:,1]>.1)&(P[:,2]>dR)&(P[:,2]<bR)&(abs(P[:,0])<lR(P[:,2])-.02))
    # kaca: bingkai selalu ada, lembar kacanya untuk foto kedua
    rangka_kaca(s,KB,lB,yB,I,(-7.45,-5.1),(-8.3,-2.75),240);rangka_kaca(s,KX,lR,yR,U,(-5.45,-3.2),(-6.3,-2.95),241)
    kokpit(s,I,zB,.53,atap('alap2',.53,dB,bB),-.42,dB,bB,id=200);kokpit(s,U,zR,.43,atap('cermin',.43,dR,bR),-.3,dR,bR,id=210)
    # Bayu 1,72 m: pinggul di dudukan, punggung di sandaran, kepala rebah ke bantalan, menengadah
    B=M_((0,0,0),180);lo=lambda *q:(-q[0],q[1],-q[2])
    P0=(0,.06,zB);C0=(0,.52,zB+.07);K0=(.0,.83,zB+.03)
    orang(s,1.72,M=B,pinggul=lo(*P0),dada=lo(*C0),kepala=lo(*K0),tkn=lo(.02,.16,zB-.47),skn=lo(.7,-1,0),tkr=lo(-.4,.3,zB-.42),skr=lo(-.6,-1,.2),kkn=lo(.15,-.28,zB-.9),kkr=lo(-.15,-.28,zB-.9),lkn=(0,1,0),lkr=(0,1,0),baju=G(.42),kulit=G(.75),id=230,idt=231,idl=230)
    sabuk(s,I,C0,P0)
    T=M_(K0,180,-50);s.J=I
    # Raka 1,76 m: terbalik, tertahan sabuk. tangan kirinya di kaca, di sisi yang menghadap Bayu dan kita
    P1=(0,.2,zR-.02);C1=(0,.67,zR-.06);K1=(0,.98,zR-.08)
    q=busur(KX,-4.43,.42);j=19;g=q[j];nn=n_(np.array([g[0]/.5,(g[1]-.42)/.95,-.12]));tg=n_(np.cross(nn,[0,0,1.]));tg=tg if tg[1]>0 else -tg;tg=n_(tg*.75+np.array([0,0,-.9]));tg=n_(tg-(tg@nn)*nn);tl=g-nn*.03-tg*.1
    s.telapak=(pindah(g,U),n_(U[:3,:3]@nn),n_(U[:3,:3]@tg))
    orang(s,1.76,M=U@B,pinggul=lo(*P1),dada=lo(*C1),kepala=lo(*K1),tkr=lo(*tl),skr=lo(-.9,-.6,.35),tkn=lo(.02,.34,zR-.47),skn=lo(.7,-1,0),kkn=lo(.14,-.1,zR-.9),kkr=lo(-.14,-.1,zR-.9),lkn=(0,1,0),lkr=(0,1,0),tangan_k=dict(kr=(lo(*tg),lo(*nn),.34)),baju=G(.34),kulit=G(.42),helm=G(.3),id=250,idt=251,idl=250)
    sabuk(s,U,C1,P1,id=221)
    d0=np.array(C1);p0=np.array(P1);ax=n_(p0-d0)
    def dada(t,x): c=d0+(p0-d0)*t;return c+np.array([x,0,-math.sqrt(max(0,.172**2-x*x))*1.0])
    for L in ([(-.2,0),(.1,0),(.45,0),(.8,0)],[(.1,0),(-.05,.09),(-.1,.14)],[(.1,0),(-.05,-.09),(-.1,-.14)],[(.45,0),(.3,.1),(.28,.14)],[(.45,0),(.3,-.1),(.28,-.14)],[(.8,0),(.66,.1)],[(.8,0),(.66,-.1)]):
        for a,b in zip(L[:-1],L[1:]): s.kapsul(dada(*a),dada(*b),.007,M=U,nu=6,nv=2,id=256,**E_(2))
    HM=U@M_((K1[0],K1[1]+.02,K1[2]),0);f,x,y=tempurung(s,HM,(.16,.178,.18),n_([-.55,.7,-.35]),252,253)
    # pantulan kacamata Bayu: di titik helm yang memantulkan Bayu ke kamera
    c0=HM[:3,3];arah=n_(n_(np.array(KAM['mata'])-c0)+n_(np.array(K0)-c0));sp=n_(np.cross(arah,n_(np.array(KAM['mata'])-c0)));nl=lambda w:n_(HM[:3,:3].T@w)
    for g_ in(-1,1): c=nl(n_(arah+sp*.2*g_))*np.array((.16,.178,.18))*1.01;s.elips(c,(.026,.026,.026),M=HM,id=254,nu=20,nv=12,**E_(5))
    # syal di leher: lilitan, lalu dua ujungnya jatuh ke arah Bayu
    nk=np.array([0,.8,zR-.07]);a=np.linspace(0,2*np.pi,17)
    for p,q_ in zip(a[:-1],a[1:]): s.kapsul(nk+[.1*math.cos(p),.015*math.sin(2*p),.1*math.sin(p)],nk+[.1*math.cos(q_),.015*math.sin(2*q_),.1*math.sin(q_)],.034,M=U,nu=10,nv=3,id=255,**G(.5))
    for d in((-.12,.3,-.14),(-.2,.22,-.05)):
        k0=nk+[-.07,0,-.08]
        for t0,t1 in zip(np.linspace(0,1,7)[:-1],np.linspace(0,1,7)[1:]): w=lambda t:k0+np.array(d)*t+np.array([.025*math.sin(t*6),0,.02*math.cos(t*5)]);s.kapsul(w(t0),w(t1),.03-.012*t0,.03-.012*t1,M=U,nu=8,nv=3,id=255,**G(.5))
    yS=-7.5;s.quad((-4000,yS,-4000),(4000,yS,-4000),(4000,yS,4000),(-4000,yS,4000),id=70,alb=(.9,)*3,tipe=3)
    s.kepala=(pindah(np.array(K0),I),pindah(np.array(K1),U))
    if kaca:
        s.jala(kubah(KB,lB,yB,(-8.35,-2.75)),None,id=260,**G(.5));s.jala(pindah(kubah(KX,lR,yR,(-6.28,-2.95)),U),None,id=261,**G(.5))
    return s
KAM=dict(mata=(3.2,1.62,-3.75),ke=(.0,1.84,-6.5),fov=45,miring=13)
CAH=dict(sky0=(.35,)*3,sky1=(.28,)*3,skyh=(1.0,)*3,sun=(-.35,.16,.75),sunc=(3.2,)*3,sunr=.03)
if __name__=='__main__':
    W=int(sys.argv[1]);sp=int(sys.argv[2]);nm=sys.argv[3] if len(sys.argv)>3 else 'c8'
    for a in sys.argv[4:]: k,v=a.split('=',1);KAM[k]=eval(v)
    s=adegan();z=s.gambar(nm,W,W*3//2,sp,**KAM,**CAH);np.save(D+nm+'.npy',z)
    k=adegan(True);y=k.gambar(nm+'k',W,W*3//2,6,**KAM,**CAH);np.save(D+nm+'-kaca.npy',y)
    Image.fromarray((np.clip((z[...,:3]*.9)**(1/2.2),0,1)*255).astype('uint8')).save(D+nm+'-abu.png')
    for n,p in zip(('bayu','raka'),s.kepala): print(n,s.titik(p))
    print('telapak',s.titik(s.telapak[0]))
