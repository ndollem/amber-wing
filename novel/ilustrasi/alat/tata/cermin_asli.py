"""Gambar 8, cara baru: dua jet asli dari game, kokpit lengkap, pose dari panel cutscene 4.3.
Dipakai: python3 cermin_asli.py LEBAR SAMPEL [nama]"""
import sys;from kokpit import *
from scipy import ndimage as nd
MADU=(.98,.72,.34)
RODA=lambda i:((i>=49)&(i<=51))|(i>=88)
# ---------------------------------------------------------------- kokpit yang dipakai ulang
def kokpit(s,M,z,lebar,bibir,dasar,depan,belakang,naik=0,id=200,tudung_=.17):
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
    zp=z-.86;K((-l+.03,bibir-.42,zp-.1),(l-.03,bibir+min(.1,tudung_),zp),2,.1)
    for x,y,r in((-.27,-.06,.07),(-.09,-.04,.075),(.09,-.04,.075),(.27,-.06,.07),(-.18,-.24,.06),(0,-.24,.065),(.18,-.24,.06)):
        a=np.linspace(0,2*np.pi,17);c=np.array([x,bibir+y,zp+.008])
        for p,q in zip(a[:-1],a[1:]): s.kapsul(c+r*np.array([math.cos(p),math.sin(p),0]),c+r*np.array([math.cos(q),math.sin(q),0]),.006,nu=6,nv=2,id=id+4,**o,**G(.7))
        s.kapsul(c,c+r*.75*np.array([math.sin(x*9+1),math.cos(x*9+1),0]),.005,nu=6,nv=2,id=id+4,**o,**G(.7))
    u=np.linspace(0,np.pi,24);tudung=np.stack([np.stack([(l-.05)*np.cos(u),bibir+.02+tudung_*np.sin(u)**.8*k,0*u+q],-1) for q,k in((zp+.1,1.),(zp-.2,.95),(depan+.02,.3))]);s.jala(pindah(tudung,M),None,id=id+3,**G(.1))
    ys=dasar+.34+naik;K((-.23,ys-.16,z-.42),(.23,ys,z+.1),5,.13)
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
# ---------------------------------------------------------------- pilot yang duduk, tubuh utuh
def pilot(s,M,pinggul,dada,yaw,leher,baju,celana,id,tinggi=1.74,lebar=.225,siku_k=None,siku_i=None,tk=None,ti=None,lutut=.44,kerah=None,garis=None,sabuk_=None):
    """pilot menghadap -z (lokal kokpit). yaw = putaran dada, positif ke kiri pilot. tk/ti = pergelangan kanan/kiri.
    Badannya satu permukaan dari pinggul sampai leher, jadi tidak pernah terputus. Mengembalikan fungsi titik di kulit badan."""
    P,C,N=map(lambda q:np.array(q,float),(pinggul,dada,leher));k=tinggi/1.74
    # t: 0 pinggul, .38 pinggang, .78 dada, .95 bahu, 1.12 pangkal leher, 1.25 leher
    T=np.array([-.12,0,.2,.42,.66,.84,.96,1.05,1.14,1.3]);A=np.array([.13,.172,.165,.15,.178,.2,.2,.15,.075,.06])*k*lebar/.225;B=np.array([.1,.125,.115,.108,.128,.13,.112,.09,.07,.06])*k
    from scipy.interpolate import PchipInterpolator as Pc
    fa,fb=Pc(T,A),Pc(T,B)
    def pusat(t): return P+(C-P)*t if t<1 else C+(N-C)*(t-1)/.3
    def kerangka(t):
        y=math.radians(yaw)*np.clip(t,0,1)**1.2;f=np.array([-math.sin(y),0,-math.cos(y)]);u=n_(pusat(t+.03)-pusat(t-.03));f=n_(f-(f@u)*u);return pusat(t),np.cross(f,u),u,f # kanan, atas, depan
    def kulit(t,a,d=0):
        """a = 0 di depan dada, positif ke kanan pilot (radian)"""
        c,r,u,f=kerangka(t);e=.82;ca,sa=math.cos(a),math.sin(a);return c+r*(np.sign(sa)*abs(sa)**e*(float(fa(t))+d))+f*(np.sign(ca)*abs(ca)**e*(float(fb(t))+d))
    R=np.array([[kulit(t,a) for a in np.linspace(0,2*np.pi,48,endpoint=False)] for t in np.linspace(-.12,1.3,60)]);s.jala(pindah(R,M)[:,::-1],None,True,id=id,**baju)
    o=dict(M=M,nu=20,nv=7)
    bahu={}
    for g,w,sk in((1,tk,siku_k),(-1,ti,siku_i)):
        c,r,u,f=kerangka(.93);S=c+r*g*(float(fa(.93))+.012*k);bahu[g]=S;w=np.array(w,float);e,w=dua(S,w,.285*k,.255*k,sk);s.elips(S,(.072*k,)*3,M=M,id=id,nu=24,nv=14,**baju)
        s.kapsul(S,S+(e-S)*.55,.066*k,.056*k,id=id+1,**o,**baju);s.kapsul(S+(e-S)*.5,e,.057*k,.048*k,id=id+1,**o,**baju);s.kapsul(e,e+(w-e)*.5,.049*k,.045*k,id=id+1,**o,**baju);s.kapsul(e+(w-e)*.45,w,.046*k,.034*k,id=id+1,**o,**baju);bahu[g*2]=(S,e,w)
    for g in(-1,1):
        c,r,u,f=kerangka(0);S=c+r*g*.09*k;L=S+f*lutut*k+np.array([0,.05,0]);s.kapsul(S,L,.088*k,.062*k,id=id+2,**o,**celana);s.kapsul(L,L+np.array([0,-.3,.06])*k,.06*k,.045*k,id=id+2,**o,**celana)
    if kerah:
        for g in(-1,1):
            q=[kulit(t,g*a,.014) for t,a in((1.24,2.9),(1.22,1.9),(1.17,1.0),(1.07,.25))]
            for a,b in zip(q[:-1],q[1:]): s.kapsul(a,b,.019,id=id+3,M=M,nu=10,nv=3,**kerah)
    if garis:
        for L in garis:
            for (t0,a0),(t1,a1) in zip(L[:-1],L[1:]):
                q=[kulit(t0+(t1-t0)*v,a0+(a1-a0)*v,.002) for v in np.linspace(0,1,7)]
                for a,b in zip(q[:-1],q[1:]): s.kapsul(a,b,.0055,id=id+4,M=M,nu=6,nv=2,**E_(2))
    if sabuk_:
        for g in(-1,1):
            q=[kulit(t,g*a,.012) for t,a in((1.06,2.4),(1.06,1.7),(1.0,1.2),(.85,1.0),(.6,.85),(.35,.65),(.15,.3),(.1,.05))]
            for v in np.linspace(-.016,.016,4):
                for a,b in zip(q[:-1],q[1:]): s.kapsul(a+np.array([v,0,0]),b+np.array([v,0,0]),.008,id=sabuk_,M=M,nu=8,nv=2,**G(.3))
        for g in(-1,1):
            q=[kulit(.1,g*a,.012) for a in(0,.5,1.1,1.7)]
            for a,b in zip(q[:-1],q[1:]): s.kapsul(a,b,.02,id=sabuk_,M=M,nu=8,nv=2,**G(.3))
        s.elips(kulit(.1,0,.016),(.035,.035,.02),M=M,id=sabuk_+1,**G(.8))
    return kulit,bahu
def normal_kubah(st,lw,yk,q,j,n=40):
    """titik dan arah keluar kaca kubah"""
    a=lengkung(st,lw,yk,q,n);b=lengkung(st,lw,yk,q+.02,n);du=a[j+1]-a[j-1];dv=b[j]-a[j];m=n_(np.cross(du,dv));m=m if m@(a[j]-np.array([0,a[0][1]+.25,q]))>0 else -m;return a[j],m
H_,DZ,ROL=3.5,-1.9,180
zB=-5.72;zR=-3.84
TELAPAK=(-4.4,6) # letak telapak di kubah Cermin: z lokal, nomor titik lengkung
def adegan(kaca=False):
    s=Adegan();I=np.eye(4);U=M_((0,H_,DZ),0,0,ROL);mata=np.array(KAM['mata'])
    if not os.path.exists(D+'alap2-h.bin'): pecah('alap2',lambda a,b,i:(i==0)&(b[:,1]>.05)&(b[:,2]>-8)&(a[:,2]<-2.8)&(a[:,0]<.8)&(b[:,0]>-.8),6)
    if not os.path.exists(D+'cermin-h.bin'): pecah('cermin',lambda a,b,i:(i==0)&(b[:,1]>.1)&(b[:,2]>-6.2)&(a[:,2]<-2)&(a[:,0]<.8)&(b[:,0]>-.8),6)
    dB,bB=-7.0,-5.27;dR,bR=-5.25,-3.35;lB,yB=rel_kulit('alap2',KB,(-8.4,-2.7));lR,yR=rel_kulit('cermin',KX,(-6.3,-2.9))
    lub=lambda P,i,m:(i==2)|RODA(i)|(i==0)&(P[:,1]>.1)&(P[:,2]>dB+.02)&(P[:,2]<bB)&(abs(P[:,0])<lB(P[:,2])-.02)
    G2=lambda m:G({1:.5,3:.3,4:.8,7:.2,8:.05,10:.6,11:.3}.get(m,.2))
    z=np.fromfile(D+'alap2-h.bin',np.float32).reshape(-1,20);bag=np.unique(z[:,18]).astype(int)
    for i in bag:
        if not(i==2 or RODA(np.array(i))): s.model('alap2-h',I,G2,id=300+i,buang=lambda P,j,m,i=i:lub(P,j,m)|(j!=i))
    for i in range(19): s.model('cermin-h',U,{0:dict(alb=(.62,)*3,tipe=2),12:E_(1.1),11:G(.25),'lain':G(.5)},id=500+i,buang=lambda P,j,m,i=i:(j!=i)|((j==0)|(j==4))&(P[:,1]>.1)&(P[:,2]>dR)&(P[:,2]<bR)&(abs(P[:,0])<lR(P[:,2])-.02))
    # rel kubah; satu lengkung kaca depan di jet Bayu saja
    rangka_kaca(s,KB,lB,yB,I,(-7.5,),(-8.3,-2.75),240);rangka_kaca(s,KX,lR,yR,U,(),(-6.3,-2.95),241)
    NB,NR=.12,.1 # kursi dinaikkan supaya bahu di atas bibir kokpit
    kokpit(s,I,zB,.53,atap('alap2',.53,dB,bB),-.42,dB,bB,id=200,naik=NB);kokpit(s,U,zR,.43,atap('cermin',.43,dR,bR),-.3,dR,bR,id=210,naik=NR)
    # Bayu: bahu sedikit ke arah kita, tangan kanan bertumpu di rel, kepala rebah ke sandaran
    kl,bh=pilot(s,I,(0,.06+NB,zB),(0,.53+NB,zB+.08),-22,(0,.67+NB,zB+.06),G(.42),G(.36),230,1.72,.222,siku_k=(.7,-.9,.3),siku_i=(-.7,-1,0),tk=(lB(-6.12)-.05,yB(-6.12)+.05,-6.06),ti=(-.03,.18+NB,zB-.46),kerah=G(.75),sabuk_=220)
    S,e,w=bh[2];tangan(s,w,n_([-.02,-.02,-1]),(0,-1,0),1.05,kiri=False,jari=.06,id=236,**G(.6))
    S,e,w=bh[-2];tangan(s,w,n_([.3,-.2,-1]),(1,0,0),1.05,kiri=True,jari=.02,id=236,**G(.6))
    K0=np.array([0,.83+NB,zB+.02]);s.kepala0=pindah(K0,I)
    # Raka, terbalik: badan berputar ke kiri, ke telapak kirinya di kaca
    g,nn=normal_kubah(KX,lR,yR,TELAPAK[0],40-1-TELAPAK[1]);nn=n_(nn);tg=np.array([0,1.,0])*.8+np.array([0,0,-.45]);tg=n_(tg-(tg@nn)*nn);tl=g-nn*.02-tg*.1
    gr=[[(1.02,0),(.3,0)],[(.93,0),(.8,.32)],[(.93,0),(.8,-.32)],[(.7,0),(.58,.3)],[(.7,0),(.58,-.3)]]
    P1=(0,.2+NR,zR-.02);C1=(-.1,.68+NR,zR-.18);L1=(-.105,.81+NR,zR-.21)
    kl,bh=pilot(s,U,P1,C1,40,L1,G(.34),G(.34),250,1.82,.236,siku_i=(-.9,-.5,.7),siku_k=(.8,-1,0),ti=tl,tk=(.03,.3+NR,zR-.46),garis=gr,sabuk_=222)
    S,e,w=bh[-2];print('pergelangan meleset',np.linalg.norm(w-tl).round(3));tangan(s,w,tg,nn,1.12,kiri=True,jari=.3,M=U,id=257,**G(.7));S,e,w=bh[2];tangan(s,w,n_([-.2,-.3,-1]),(-1,0,0),1.08,kiri=False,jari=.02,M=U,id=258,**G(.34))
    s.telapak=(pindah(g,U),n_(U[:3,:3]@nn),n_(U[:3,:3]@tg))
    K1=np.array([-.11,.985+NR,zR-.23]);rr=np.array((.132,.15,.15));HM=U@M_(K1,0);muka=n_([-.72,.6,-.3]);f,x,y=tempurung(s,HM,rr,muka,252,253,(1.08,.78))
    c0=HM[:3,3];arah=n_(n_(mata-c0)+n_(K0-c0));sp=n_(np.cross(arah,n_(mata-c0)));nl=lambda w:n_(HM[:3,:3].T@w);print('pantulan dari tengah kaca (derajat)',math.degrees(math.acos(np.clip(nl(arah)@muka,-1,1))).__round__())
    for g_ in(-1,1): c=nl(n_(arah+sp*.2*g_))*rr*1.01;s.elips(c,(.022,.022,.022),M=HM,id=254,nu=20,nv=12,**E_(5))
    # syal: lilitan di leher, dua ujung jatuh ke arah Bayu
    nk=np.array(L1)+[0,-.035,0];a=np.linspace(0,2*np.pi,21)
    for p,q_ in zip(a[:-1],a[1:]):
        for h in(0,.03): s.kapsul(nk+[.088*math.cos(p),h+.014*math.sin(2*p),.085*math.sin(p)],nk+[.088*math.cos(q_),h+.014*math.sin(2*q_),.085*math.sin(q_)],.03,M=U,nu=12,nv=4,id=255,**G(.5))
    for d,ak in(((-.05,.36,-.13),0),((-.12,.27,-.1),1)):
        k0=nk+[-.05,0,-.085];w=lambda t:k0+np.array(d)*t+np.array([.02*math.sin(t*5),0,.018*math.cos(t*4)]);v=np.linspace(0,1,9)
        for t0,t1 in zip(v[:-1],v[1:]): [s.kapsul(w(t0)+np.array([0,0,z_]),w(t1)+np.array([0,0,z_]),.016,M=U,nu=8,nv=3,id=255,**G(.5)) for z_ in(-.016,.0,.016)]
    yS=-7.5;s.quad((-4000,yS,-4000),(4000,yS,-4000),(4000,yS,4000),(-4000,yS,4000),id=70,alb=(.9,)*3,tipe=3)
    s.leher=np.array([0,.71+NB,zB+.03]);s.kepala=(pindah(K0,I),pindah(K1,U));s.J=I
    if kaca:
        s.jala(kubah(KB,lB,yB,(-8.35,-2.75)),None,id=260,**G(.5));s.jala(pindah(kubah(KX,lR,yR,(-6.28,-2.95)),U),None,id=261,**G(.5))
    return s
KAM=dict(mata=(2.5,1.74,-5.35),ke=(0,1.83,-6.15),fov=57,miring=11)
CAH=dict(sky0=(.35,)*3,sky1=(.28,)*3,skyh=(1.0,)*3,sun=(-.35,.16,.75),sunc=(3.2,)*3,sunr=.03)
if __name__=='__main__':
    W=int(sys.argv[1]);sp=int(sys.argv[2]);nm=sys.argv[3] if len(sys.argv)>3 else 'c8'
    for a in sys.argv[4:]: k,v=a.split('=',1);KAM[k]=eval(v)
    s=adegan();z=s.gambar(nm,W,W*3//2,sp,**KAM,**CAH);np.save(D+nm+'.npy',z)
    k=adegan(True);y=k.gambar(nm+'k',W,W*3//2,6,**KAM,**CAH);np.save(D+nm+'-kaca.npy',y)
    Image.fromarray((np.clip((z[...,:3]*.9)**(1/2.2),0,1)*255).astype('uint8')).save(D+nm+'-abu.png')
    for n,p in zip(('bayu','raka'),s.kepala): print(n,s.titik(p))
    print('telapak',s.titik(s.telapak[0]));json.dump(dict(leher=[float(q) for q in (*s.titik(s.leher)[0:1][0:1],)] if 0 else list(map(float,s.titik(s.leher))),W=W),open(D+nm+'.json','w'))
