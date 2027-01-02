"""Gambar 5, 8, dan 15: orang di dalam kokpit, dalam ukuran asli. Dipakai: python3 kokpit.py LEBAR SAMPEL 5 8 15"""
import sys,json;from tata2 import *
MERAH=(176,52,44)
def cincin(nama,i): return [np.array(q) for q in json.load(open(AKAR+f'novel/teknis/model/{nama}.json'))['potongan'][i]['rings']]
def rel(s,R,y0,M=None,r=.022,**k):
    """bingkai kaca: lengkung di atas y0"""
    q=R[R[:,1]>y0];q=q[np.argsort(np.arctan2(q[:,1]-y0,q[:,0]))]
    for u,v in zip(q[:-1],q[1:]): s.kapsul(u,v,r,M=M,nu=8,nv=2,**k)
def kursi(s,M,z=-4.2,y=.42,gel=.12,id=14):
    """kursi lontar 50 cm lebar: dudukan, sandaran miring, bantalan kepala, dua rel"""
    o=dict(M=M,id=id);s.kotak((-.24,y-.14,z-.5),(.24,y,z),**o,**G(gel))
    for a,b,r in(((-.17,y,z+.02),(-.17,y+.72,z+.13),.075),((0,y,z+.02),(0,y+.72,z+.13),.08),((.17,y,z+.02),(.17,y+.72,z+.13),.075)): s.kapsul(a,b,r,**o,**G(gel))
    s.kotak((-.15,y+.74,z+.06),(.15,y+1.0,z+.2),**o,**G(gel*1.5))
    for x in(-.27,.27): s.kapsul((x,y-.1,z+.08),(x,y+1.03,z+.22),.022,**o,**G(gel*2.2))
def kain(s,w,e,M=None,id=23,r=.047,lilit=((.035,.012),(.07,-.012),(-.05,.03))):
    """kain di pergelangan: dua lilitan, simpul, dua ujung"""
    w,e=np.array(w,float),np.array(e,float);u=n_(e-w);x=n_(np.cross(u,[0,1,0]));y=np.cross(u,x);a=np.linspace(0,2*np.pi,15)
    for t,m in lilit:
        P=[w+u*(t+m*np.cos(q))+(x*np.cos(q)+y*np.sin(q))*(r if t>0 else r*1.02) for q in a]
        for p,q in zip(P[:-1],P[1:]): s.kapsul(p,q,.016,M=M,nu=8,nv=2,id=id,**G(.5))
    k=w+u*.05+y*r*1.1;s.elips(k,(.024,)*3,M=M,id=id,**G(.5))
    for d in((.5,-.7,.5),(-.3,-.9,.3)): s.kapsul(k,k+np.array(d)*.16,.014,.02,M=M,id=id,**G(.5))
def from_halus():
    from balkon_kokpit import halus;halus()
def p05b():
    """Bayu menoleh ke belakang; kamera di udara di depan kiri kokpitnya, Raka 135 m di belakang"""
    s=Adegan();I=np.eye(4)
    buka=lambda P,i,m:(i==1)|(i==0)&(P[:,1]>.5)&(P[:,2]>-6.15)&(P[:,2]<-2.9)&(abs(P[:,0])<.5)
    uB=lambda P:(P[:,1]>3.35)&(abs(P[:,0])>1.6)
    if not os.path.exists(D+'alap-h.bin'): from_halus()
    s.model('alap-h',I,{0:G(.34),3:G(.2),4:G(.5),'lain':G(.34)},id=10,buang=lambda P,i,m:buka(P,i,m)|uB(P));s.model('alap-h',I,{'lain':G(.6)},id=15,buang=lambda P,i,m:~uB(P))
    R=cincin('alap',1)
    for q in((R[0]+2*R[1])/3,R[2]*.35+R[3]*.65): rel(s,q,.7,r=.026,id=13,**G(.5))
    # bibir bukaan kokpit, lantai, dinding, konsol samping
    bib=[(0,.84,-6.3),(.3,.8,-6.12),(.47,.84,-5.5),(.52,.9,-4.5),(.47,.98,-3.5),(.3,1.02,-2.95),(0,1.04,-2.75)]
    for g in(-1,1):
        for a,b in zip(bib[:-1],bib[1:]): s.kapsul((g*a[0],*a[1:]),(g*b[0],*b[1:]),.035,id=13,**G(.4))
        s.kotak((min(g*.5,g*.47),.1,-6.1),(max(g*.5,g*.47),.9,-2.9),id=11,**G(.1));s.kotak((min(g*.47,g*.3),.5,-5.5),(max(g*.47,g*.3),.72,-3.9),id=11,**G(.16))
        for i in range(9): s.elips((g*(.345+.07*(i%2)),.73,-5.4+.15*i),(.014,.014,.014),id=12,**E_(1.6))
    s.kotak((-.5,.05,-6.1),(.5,.12,-2.9),id=11,**G(.06));s.kotak((-.48,.1,-3.9),(.48,1.0,-3.0),id=11,**G(.08))
    # panel instrumen di depan lutut dan topi panel; tanpa kaca bidik, karena bingkainya terbaca seperti spion
    s.kotak((-.46,.45,-5.72),(.46,.93,-5.62),id=11,**G(.12))
    u=np.linspace(0,np.pi,20);s.jala(np.stack([np.stack([.46*np.cos(u),.86+.15*np.sin(u),0*u+z],-1) for z in(-6.1,-5.5)]),None,id=14,**G(.13))
    kursi(s,I,z=-4.28,y=.46)
    # Bayu 1,72 m: badan memutar 50 derajat ke kanan, kepala menoleh jauh ke belakang
    B=M_((0,0,-4.52),128);iB=np.linalg.inv(B);lo=lambda *q:tuple((iB@np.array([*q,1.]))[:3]);ar=lambda *q:tuple(iB[:3,:3]@np.array(q,float))
    tk=np.array([-.02,.86,-5.02]);H=lo(.05,1.345,-4.5)
    o=orang(s,1.72,M=B,pinggul=lo(0,.56,-4.42),dada=lo(.02,1.05,-4.52),kepala=H,tkr=lo(*(tk+[-.06,.03,.09])),skr=ar(-1,-.35,-.1),tkn=lo(.47,1.0,-4.42),skn=ar(.6,-1,-.5),kkn=lo(.13,.3,-5.35),kkr=lo(-.13,.3,-5.35),lkn=(0,1,0),lkr=(0,1,0),tangan_k=dict(kr=(ar(.55,-.1,-.75),ar(1,0,.4),-.16),kn=(ar(.35,-.25,.75),ar(.4,-1,0),-.05)),baju=G(.42),kulit=G(.75),id=20,idt=25,idl=27)
    T=M_((.05,1.345,-4.5),50,-4);topi(s,(0,0,0),T,id=21,a=.3);s.elips((0,-.01,.0),(.078,.11,.098),M=T,id=25,**G(.7))
    sb=np.array(lo(.02,1.05,-4.52))+[.19,-.01,0];eb,_=dua(sb,lo(*(tk+[-.06,.03,.09])),.283,.253,ar(-1,-.35,-.1));s.kapsul(sb+(eb-sb)*.42,sb+(eb-sb)*.6,.058,.056,M=B,id=28,**G(.5))
    for g in(-1,1): # bilah mulut udara
        s.kotak((min(g*1.08,g*1.88),-.52,-3.62),(max(g*1.08,g*1.88),.74,-3.61),id=17,**G(.02))
        for y in np.arange(-.5,.72,.17): s.kotak((min(g*1.06,g*1.9),y,-3.72),(max(g*1.06,g*1.9),y+.045,-3.62),id=16,**G(.5))
    s.J=I
    w=tk+[-.06,.03,.09];e=np.array([-.3,.82,-4.72]);kain(s,w,e)
    s.kapsul((0,.3,-5.1),tk+[0,.05,0],.02,id=14,**G(.2));s.kapsul(tk+[0,-.05,0],tk+[.0,.09,0],.026,id=14,**G(.2))
    # Raka: 18 m, sayap miring, sendirian di depan armada
    d=n_(np.array([.50,.05,1.]));JR=M_(np.array([0,1.4,-4.5])+d*135,68,3,-22);uj=lambda P:(P[:,1]>3.35)&(abs(P[:,0])>1.6)
    s.model('alap',JR,{'lain':G(.05)},id=61,buang=lambda P,i,m:uj(P));s.model('alap',JR,{'lain':G(.5)},id=68,buang=lambda P,i,m:~uj(P))
    # dinding armada: haluan melengkung runcing setinggi 200 sampai 480 m, 1,4 km di belakang
    r=R_(5)
    def haluan(x,h,w,lk,z,id):
        t=np.linspace(0,1,24);L=np.stack([x-w*(1-t**1.6)+lk*h*t**2,-150+h*t,0*t+z],-1);K=np.stack([x+w*(1-t**1.6)+lk*h*t**2,-150+h*t,0*t+z],-1)
        for i in range(23): s.quad(L[i],K[i],K[i+1],L[i+1],id=id,**E_(.3))
        for i in range(23): s.kapsul(L[i],L[i+1],3.2*z/1400,nu=6,nv=2,id=69,**E_(4))
    for i in [i for i in range(18) if i not in(9,10,11,12)]: haluan(-900+i*150+r.uniform(-30,30),r.uniform(380,560),r.uniform(75,110),.28,1750,70)
    for x,h,w in((-420,560,150),(-90,420,110),(190,520,130),(950,640,170),(1290,560,150),(1700,680,190),(2100,560,170)): haluan(x,h,w,.3,1400,62)
    X,Y=np.meshgrid(np.linspace(-3500,3800,60),np.linspace(-150,1100,40));s.jala(np.stack([X,Y,0*X+2100],-1),None,False,emiV=lambda P:np.repeat((1.5*np.exp(-np.clip(P[:,1]+150,0,9e9)/330)*(.8+.3*np.sin(P[:,0]*.004+P[:,1]*.011))+2.2*np.exp(-((P[:,0]-1010)/300)**2-((P[:,1]+60)/260)**2))[:,None],3,1),id=60,**G(0))
    for X,Z,q in((-10,1330,.8),(1420,1300,1.2)): [s.elips((X-.25*h+25*np.sin(h*.02),-150+h,Z),(28*q+h*.13,40,20),id=63,nu=16,nv=8,**G(.1)) for h in range(0,900,32)]
    s.quad((-6000,-150,-9000),(6000,-150,-9000),(6000,-150,6000),(-6000,-150,6000),id=64,alb=(.16,)*3,tipe=2)
    k=dict(mata=(-1.12,2.28,-6.45),ke=(.42,1.38,-3.6),fov=56,miring=9)
    e=np.array(k['mata']);p=dunia(k,.10,.415,1.)-e;p=e+p*(-149.5-e[1])/p[1];F=M_(p,150,skala=max(1,np.linalg.norm(p-e)/950))
    s.kotak((-7,0,-26),(7,6,26),M=F,id=66,**G(.05));s.kotak((-5,6,-14),(5,11,18),M=F,id=66,**G(.06));s.elips((0,15,-10),(2,2,2),M=F,id=67,**E_(9))
    return s,dict(**k,sky0=(.02,)*3,sky1=(.008,)*3,skyh=(.16,)*3,sun=(-.25,.75,.6),sunc=(1.0,)*3,sunr=.3),{10:[(0,0),(.33,1),(.66,3),(.84,4)],15:[(0,3)],16:[(0,1),(.3,3)],17:[(0,0)],11:[(0,0),(.42,1)],13:[(0,1),(.34,3),(.55,4)],14:[(0,0),(.3,1),(.6,3)],12:[(0,3)],20:[(0,1),(.54,3),(.72,4)],27:[(0,1),(.54,3),(.72,4)],28:[(0,3)],21:[(0,0),(.34,1),(.60,3),(.78,4)],25:[(0,3),(.5,4)],22:[(0,3)],23:[(0,5)],61:[(0,0)],68:[(0,5)],62:[(0,2)],70:[(0,2)],69:[(0,4)],60:[(0,0),(.3,1),(.52,3),(.8,4)],64:[(0,0),(.36,1),(.52,3),(.8,4)],66:[(0,0)],67:[(0,4)],-1:[(0,0),(.42,1),(.7,4)],63:[(0,0)]},1.7
def pecah(nama,pilih,kali=4):
    """memecah segitiga di sekitar bukaan kokpit supaya tepinya rapi: nama.bin -> nama-h.bin"""
    z=np.fromfile(D+nama+'.bin',np.float32).reshape(-1,20).astype(float);P=z[:,:9].reshape(-1,3,3);k=pilih(P.min(1),P.max(1),z[:,18]);T=z[k]
    for _ in range(kali):
        P=T[:,:9].reshape(-1,3,3);N=T[:,9:18].reshape(-1,3,3);e=((0,1),(1,2),(2,0));m=[(P[:,a]+P[:,b])/2 for a,b in e];n=[(N[:,a]+N[:,b])/2 for a,b in e]
        T=np.concatenate([np.hstack([*a,*b,T[:,18:]]) for a,b in(((P[:,0],m[0],m[2]),(N[:,0],n[0],n[2])),((m[0],P[:,1],m[1]),(n[0],N[:,1],n[1])),((m[2],m[1],P[:,2]),(n[2],n[1],N[:,2])),((m[0],m[1],m[2]),(n[0],n[1],n[2])))])
    np.vstack([z[~k],T]).astype(np.float32).tofile(D+nama+'-h.bin')
def busur(st,zq,dasar,n=26):
    """penampang kubah kaca: st = (z, setengah lebar, puncak)"""
    from scipy.interpolate import PchipInterpolator as Pc
    st=np.array(st);a=Pc(st[:,0],st[:,1])(zq);b=Pc(st[:,0],st[:,2])(zq);u=np.linspace(0,np.pi,n);return np.stack([a*np.cos(u)*(1-.1*np.sin(u)**2),dasar+(b-dasar)*np.sin(u)**.9,0*u+zq],-1)
K2=[(-8.5,.12,.46),(-7.8,.39,.68),(-6.8,.55,1.02),(-5.6,.61,1.28),(-4.4,.58,1.3),(-3.2,.5,1.2),(-2.6,.46,1.15)]
KX=[(-6.42,.03,.45),(-5.97,.3,.6),(-5.2,.52,1.1),(-4.4,.6,1.44),(-3.6,.59,1.51),(-2.8,.5,1.33),(-2.1,.4,1.03)]
def rantai(s,q,r,**k):
    for a,b in zip(q[:-1],q[1:]): s.kapsul(a,b,r,nu=8,nv=2,**k)
def p08b():
    """jet Bayu (Alap Mk II) di bawah, kapal Cermin terbalik di atasnya; kepala ke kepala 1,8 m"""
    s=Adegan();I=np.eye(4);h=3.95;dz=-1.5;U=M_((0,h,dz),0,0,180)
    pecah('alap2',lambda a,b,i:(i==0)&(b[:,1]>.05)&(b[:,2]>-8)&(a[:,2]<-2.8)&(a[:,0]<.8)&(b[:,0]>-.8));pecah('cermin',lambda a,b,i:(i==0)&(b[:,1]>.1)&(b[:,2]>-6.2)&(a[:,2]<-2)&(a[:,0]<.8)&(b[:,0]>-.8))
    s.model('alap2-h',I,{0:G(.2),1:G(.62),3:G(.2),7:G(.25),8:G(.2),10:G(.3),11:G(.4),'lain':G(.16)},id=10,buang=lambda P,i,m:(i==2)|(i==0)&(P[:,1]>.1)&(P[:,2]>-7.7)&(P[:,2]<-3.3)&(abs(P[:,0])<.56))
    for zq in(-7.35,-5.75,-4.0): rantai(s,busur(K2,zq,.48),.022,id=13,**G(.6))
    for k in(0,-1): rantai(s,np.array([busur(K2,v,.48)[k] for v in np.linspace(-8.3,-2.7,20)]),.032,id=13,**G(.5))
    s.kotak((-.55,-.62,-7.7),(.55,-.55,-3.3),id=14,**G(.06));s.kotak((-.55,-.6,-4.5),(.55,.62,-3.6),id=14,**G(.08));s.kotak((-.5,-.1,-6.85),(.5,.5,-6.72),id=14,**G(.1))
    u=np.linspace(0,np.pi,20);s.jala(np.stack([np.stack([.5*np.cos(u),.46+.14*np.sin(u),0*u+z],-1) for z in(-7.3,-6.6)]),None,id=14,**G(.13))
    kursi(s,I,z=-4.95,y=-.02)
    for g in(-1,1): s.kotak((min(g*.54,g*.5),-.6,-7.7),(max(g*.54,g*.5),.42,-3.4),id=14,**G(.07))
    # Bayu 1,72 m, kepala menengadah
    B=M_((0,0,-5.1),180);iB=np.linalg.inv(B);lo=lambda *q:tuple((iB@np.array([*q,1.]))[:3]);ar=lambda *q:tuple(iB[:3,:3]@np.array(q,float))
    hk=np.array([-.24,.56,-5.62]);orang(s,1.72,M=B,pinggul=lo(0,.1,-5.08),dada=lo(0,.56,-4.98),kepala=lo(0,.87,-4.98),tkr=lo(*hk),skr=ar(-.7,-1,.1),tkn=lo(.2,.2,-5.5),skn=ar(.6,-1,.2),kkn=lo(.14,-.2,-5.95),kkr=lo(-.14,-.2,-5.95),lkn=(0,1,0),lkr=(0,1,0),tangan_k=dict(kr=(ar(.35,.55,-.75),ar(.3,.9,.5),.1)),baju=G(.45),kulit=G(.8),id=20,idt=25,idl=27)
    T=M_((0,.9,-5.0),180,-58);topi(s,(0,0,0),T,id=21,a=.3);s.elips((0,-.02,.03),(.076,.108,.098),M=T,id=25,**G(.75))
    for g in(-1,1): s.kapsul((g*.105,.84,-4.97),(g*.13,.64,-4.93),.042,.032,id=21,**G(.3))
    sb=np.array([-.19,.55,-4.98]);eb,_=dua(sb,hk,.283,.253,(-.7,-1,.1));s.kapsul(sb+(eb-sb)*.42,sb+(eb-sb)*.62,.057,.055,id=28,**G(.5));kain(s,hk,eb,lilit=((.03,.012),(.06,-.012)),r=.043)
    # kapal Cermin, terbalik, dengan pilotnya
    s.model('cermin-h',U,{0:dict(alb=(.5,)*3,tipe=2),12:E_(1.2),11:G(.5),'lain':E_(.8,.3)},id=11,buang=lambda P,i,m:(i>=19)|((i==0)&(P[:,1]>.2)&(abs(P[:,2]+4.1)<1.75)&(abs(P[:,0])<.55)))
    for zq in(-5.5,-3.1): rantai(s,busur(KX,zq,.42),.02,M=U,id=18,**G(.5))
    for k in(0,-1): rantai(s,np.array([busur(KX,v,.42)[k] for v in np.linspace(-6.35,-2.2,20)]),.03,M=U,id=18,**G(.5))
    s.kotak((-.45,-.3,-5.6),(.45,-.25,-2.6),M=U,id=19,**G(.1));s.kotak((-.4,-.3,-3.2),(.4,.8,-2.7),M=U,id=19,**G(.1))
    Q=M_((0,0,-3.84),180);iQ=np.linalg.inv(Q);lq=lambda *q:tuple((iQ@np.array([*q,1.]))[:3]);aq=lambda *q:tuple(iQ[:3,:3]@np.array(q,float))
    q=busur(KX,-4.42,.42);j=8;g=q[j];nn=n_(np.array([g[0]/.5,(g[1]-.42)/.9,0]));tg=n_(np.array([-nn[1],nn[0],-.25]));telapak=g-nn*.035-tg*.09
    orang(s,1.76,M=U@Q,pinggul=lq(0,.34,-3.75),dada=lq(.05,.84,-3.88),kepala=lq(-.04,1.12,-3.74),tkn=lq(*telapak),skn=aq(.8,-1,.1),tkr=lq(-.2,.45,-4.25),kkn=lq(.12,.1,-4.6),kkr=lq(-.12,.1,-4.6),lkn=(0,1,0),lkr=(0,1,0),tangan_k=dict(kn=(aq(*tg),aq(*nn),.34)),baju=G(.22),kulit=E_(2.2,.6),helm=E_(.28,.4),id=24,idt=26,idl=29)
    kp=np.array([-.04,1.14,-3.74])
    for g_ in(-1,1): s.elips((kp[0]+.05*g_+.03,kp[1]+.03,kp[2]-.155),(.032,.032,.025),M=U,id=22,**E_(5))
    for d in((.25,-.15,-.1),(.3,-.05,.05)): s.kapsul((.06,.93,-3.85),np.array([.06,.93,-3.85])+np.array(d)*.55,.02,.014,M=U,id=23,**G(.5))
    yS=-7.5;s.quad((-4000,yS,-4000),(4000,yS,-4000),(4000,yS,4000),(-4000,yS,4000),id=50,alb=(.93,)*3,tipe=3)
    r=R_(3);k=dict(mata=(-2.25,1.72,-7.1),ke=(.05,1.9,-5.05),fov=53,miring=-9)
    for i in range(16): x=-1400+430*i;hh=r.uniform(90,260);s.tri([(x-520,yS,3600),(x+520,yS,3600),(x+r.uniform(-160,160),hh,3600)],id=52,**G(.1))
    p=dunia(k,.13,.50,1.)-np.array(k['mata']);p=np.array(k['mata'])+p*3400/p[2];s.elips(p,(260,260,260),id=53,nu=40,nv=24,**E_(9))
    for i in range(16): s.elips((r.uniform(-500,4500),r.uniform(700,2600),3900+r.uniform(0,500)),(r.uniform(400,1100),r.uniform(30,80),60),id=54,nu=24,**G(.5))
    s.J=np.diag([9999,9999,9999,1.]).astype(float)
    return s,dict(**k,sky0=(.3,)*3,sky1=(.2,)*3,skyh=(.95,)*3,sun=(1,.3,.6),sunc=(2.2,)*3),{10:[(0,0),(.4,1),(.66,3),(.84,4)],11:[(0,2),(.66,3),(.85,4)],13:[(0,0),(.42,3),(.62,4)],14:[(0,0),(.75,1)],18:[(0,3),(.6,4)],19:[(0,1)],50:[(0,1),(.5,3),(.8,4)],52:[(0,1)],53:[(0,4)],54:[(0,1)],-1:[(0,1),(.55,3),(.82,4)],20:[(0,1),(.37,3),(.66,4)],27:[(0,1),(.37,3),(.66,4)],21:[(0,0),(.36,1),(.6,3)],25:[(0,3),(.55,4)],26:[(0,3),(.8,4)],24:[(0,0),(.5,3)],29:[(0,0),(.5,3)],22:[(0,4)],23:[(0,5)],28:[(0,3)]},.95
KC=[(-6.5,.05,.75),(-5.8,.5,1.4),(-4.8,.71,1.94),(-3.8,.7,1.9),(-2.7,.5,1.55)]
def p15b():
    """Pipit (Bayu) dan jet Cole miring saling bersandar, kubah kacanya bersentuhan di titik nol; kamera di antara dua hidungnya"""
    s=Adegan();cp=np.array([0,1.6,-2.1]);cc=np.array([0,1.05,-4.7]);RP=M_((0,0,0),-7,0,36);RC=M_((0,0,0),9,0,-36)
    P=M_(tuple(np.array([1.14,0,0])-RP[:3,:3]@cp),-7,0,36);C=M_(tuple(np.array([-.8,.0,0])-RC[:3,:3]@cc),9,0,-36)
    pecah('pipit',lambda a,b,i:(i==1)&(b[:,1]>.6)&(b[:,2]>-4)&(a[:,2]<-.5));pecah('cole',lambda a,b,i:(i==0)&(b[:,1]>.3)&(b[:,2]>-6.7)&(a[:,2]<-2.5)&(a[:,0]<.9)&(b[:,0]>-.9))
    s.model('pipit-h',P,{0:G(.75),6:G(.28),3:G(.3),7:G(.3),'lain':G(.6)},id=10,buang=lambda Q,i,m:(i==3)|(i==4)|(i==6)|(i==1)&(Q[:,1]>.8)&(Q[:,2]>-3.6)&(Q[:,2]<-.9)&(abs(Q[:,0])<1.0))
    s.model('cole-h',C,{0:G(.24),1:G(.45),3:G(.3),8:G(.1),4:G(.8),'lain':G(.3)},id=11,buang=lambda Q,i,m:(i>=10)&(i<=12)|(i==0)&(Q[:,1]>.45)&(Q[:,2]>-6.3)&(Q[:,2]<-2.9)&(abs(Q[:,0])<.66));s.model('cole-orbit',C,{1:G(.35),4:G(.35),'lain':G(.3)},id=12)
    KP_=[(-4.25,.05,1.3),(-3.9,.6,2.0),(-3.3,.95,2.5),(-2.6,1.1,2.75),(-1.7,1.07,2.7),(-.95,1.0,2.45)]
    for zq in(-3.35,-1.2): rantai(s,busur(KP_,zq,1.25),.026,M=P,id=14,**G(.4))
    for k in(0,-1): rantai(s,np.array([busur(KP_,v,1.25)[k] for v in np.linspace(-4.15,-1.0,20)]),.045,M=P,id=14,**G(.4))
    for zq in(-5.75,-3.3): rantai(s,busur(KC,zq,.72),.025,M=C,id=13,**G(.4))
    for k in(0,-1): rantai(s,np.array([busur(KC,v,.72)[k] for v in np.linspace(-6.4,-2.8,20)]),.035,M=C,id=13,**G(.4))
    u=np.linspace(0,np.pi,20)
    # kokpit Pipit: lantai, panel, kursi
    s.kotak((-.95,.55,-3.5),(.95,.62,-.9),M=P,id=15,**G(.06));s.kotak((-.95,.6,-1.25),(.95,1.5,-1.1),M=P,id=15,**G(.08))
    s.jala(pindah(np.stack([np.stack([.7*np.cos(u),1.3+.28*np.sin(u),0*u+z],-1) for z in(-3.7,-2.95)]),P),None,id=15,**G(.12));s.kotak((-.68,.7,-3.0),(.68,1.34,-2.92),M=P,id=15,**G(.12))
    kursi(s,P,z=-1.72,y=1.27,gel=.14,id=16)
    # kokpit Cole
    s.kotak((-.58,-.1,-6.2),(.58,0,-2.9),M=C,id=15,**G(.06));s.kotak((-.58,0,-3.95),(.58,.9,-3.7),M=C,id=15,**G(.08))
    for g in(-1,1): s.kotak((min(g*.6,g*.56),0,-6.2),(max(g*.6,g*.56),.7,-2.9),M=C,id=15,**G(.07))
    s.jala(pindah(np.stack([np.stack([.52*np.cos(u),.7+.16*np.sin(u),0*u+z],-1) for z in(-6.3,-5.65)]),C),None,id=15,**G(.12));s.kotak((-.5,.2,-5.72),(.5,.72,-5.65),M=C,id=15,**G(.12))
    kursi(s,C,z=-4.38,y=.42,gel=.14,id=16)
    Y=M_((0,0,0),180);lo=lambda *q:(-q[0],q[1],-q[2]);ar=lambda M,d:tuple((M@Y)[:3,:3].T@np.array(d,float))
    # Bayu, tanpa topi: buku jari tangan KIRI di kaca, tepat di titik sentuh
    tP=(np.linalg.inv(P)@np.array([.05,-.02,-.12,1]))[:3];uP=n_(tP-np.array([-.42,1.96,-1.95]));wP=tP-uP*.11
    orang(s,1.72,M=P@Y,pinggul=lo(-.1,1.4,-1.85),dada=lo(-.2,1.84,-1.88),kepala=lo(-.25,2.17,-1.93),tkr=lo(*wP),skr=lo(-.3,-1,-.5),tkn=lo(.27,1.5,-2.3),skn=lo(.6,-1,.1),kkn=lo(.14,1.02,-2.7),kkr=lo(-.14,1.02,-2.7),lkn=(0,1,0),lkr=(0,1,0),tangan_k=dict(kr=(lo(*uP),ar(P,(0,.3,-1)),-.3)),baju=G(.4),kulit=G(.75),id=20,idt=25,idl=27)
    HP=P@M_((-.25,2.17,-1.93),180+22,0,0);s.elips((0,.05,-.025),(.088,.1,.1),M=HP,id=24,**G(.05))
    for a in np.linspace(-1.1,1.1,7): s.kapsul((.06*a,.11,.03),(.085*a,.19-.03*abs(a),.05),.022,.008,M=HP,id=24,**G(.05))
    for g in(-1,1): s.elips((g*.032,.012,.093),(.014,.01,.01),M=HP,id=24,**G(.03))
    s.kapsul((.03,-.045,.095),(.075,-.05,.16),.004,M=HP,id=28,**G(.9))
    w,e=np.array(lo(*wP)),np.array(lo(-.3,1.7,-2.0));kain(s,w,e,M=P@Y,r=.036,lilit=((.02,0),)) if 0 else [s.kapsul(w+n_(e-w)*.03+.038*(np.cos(a)*q1+np.sin(a)*q2),w+n_(e-w)*.03+.038*(np.cos(a+.5)*q1+np.sin(a+.5)*q2),.007,M=P@Y,id=23,nu=6,nv=2,**G(.5)) for q1 in [n_(np.cross(n_(e-w),[0,1,0]))] for q2 in [np.cross(n_(e-w),q1)] for a in np.arange(0,6.3,.5)]
    # Cole, topi rajut: telapak tangan KANAN rata di kaca, di seberangnya
    tC=(np.linalg.inv(C)@np.array([-.05,.0,-.12,1]))[:3];nC=n_(np.linalg.inv(C)[:3,:3]@np.array([1.,0,0]));gC=n_(np.cross(nC,[0,0,1.])*-1+np.array([0,0,-.2]));gC=gC if gC[1]>0 else -gC;gC=n_(gC-(gC@nC)*nC);wC=tC-nC*.03-gC*.09
    orang(s,1.85,M=C@Y,tebal=1.15,pinggul=lo(.02,.58,-4.52),dada=lo(.12,1.06,-4.56),kepala=lo(.15,1.43,-4.6),tkn=lo(*wC),skn=lo(.7,-1,-.3),tkr=lo(-.3,.72,-5.0),skr=lo(-.6,-1,0),kkn=lo(.15,.18,-5.5),kkr=lo(-.15,.18,-5.5),lkn=(0,1,0),lkr=(0,1,0),tangan_k=dict(kn=(lo(*gC),lo(*nC),.3)),baju=G(.4),kulit=G(.75),id=21,idt=26,idl=29)
    HC=C@M_((.15,1.43,-4.6),180-22);s.elips((0,.075,-.01),(.108,.1,.122),M=HC,id=22,**G(.6));s.kapsul((-.085,.035,.07),(.085,.05,.07),.022,M=HC,id=22,**G(.7));s.elips((0,.19,-.02),(.035,.035,.035),M=HC,id=22,**G(.7))
    s.elips((0,-.055,.09),(.03,.022,.018),M=HC,id=24,**G(.03))
    Rb=6371.;s.elips((0,-Rb-430,500),(Rb,Rb,Rb),id=80,nu=400,nv=400,**G(.16));r=R_(4);puncak=np.array([90,255,900.])
    for x0 in(-1150,-480,560,1250):
        a=np.array([x0,-620,1500.]);m=np.array([x0*1.05,60,1250.]);u=np.linspace(0,1,40)[:,None];q=(1-u)**2*a+2*u*(1-u)*m+u*u*puncak
        for v,w in zip(q[:-1],q[1:]): s.kapsul(v,w,7,nu=6,nv=2,id=70,**E_(3))
    s.elips(puncak,(26,26,26),id=71,**E_(10))
    for i in range(90): d=n_(r.normal(size=3)*[1,1,.3]+[0,.4,1]);s.elips(d*6000,(9,)*3,id=72,nu=6,nv=4,**E_(6))
    s.J=np.diag([9999.,9999,9999,1])
    return s,dict(mata=(.0,1.0,-2.75),ke=(.02,.12,0),fov=54,miring=5,sky0=(.03,)*3,sky1=(.03,)*3,skyh=(.03,)*3,sun=(.75,.45,-.6),sunc=(4,)*3,sunr=.01),{10:[(0,0),(.3,1),(.55,3),(.8,4)],11:[(0,0),(.26,2),(.66,3)],12:[(0,0),(.34,1),(.78,3)],13:[(0,1),(.3,3),(.5,4)],14:[(0,1),(.3,3),(.5,4)],15:[(0,0),(.55,1)],16:[(0,0),(.3,1)],20:[(0,1),(.52,3),(.76,4)],27:[(0,1),(.52,3),(.76,4)],21:[(0,1),(.52,3),(.76,4)],29:[(0,1),(.52,3),(.76,4)],25:[(0,1),(.25,3),(.55,4)],26:[(0,1),(.25,3),(.55,4)],24:[(0,0),(.1,1)],28:[(0,4)],22:[(0,3),(.8,4)],23:[(0,5)],80:[(0,0),(.3,2),(.62,4)],70:[(0,3)],71:[(0,4)],72:[(0,4)],-1:[(0,0)]},.9
def cetak(z,s,ex,peta,butir=.09):
    """enam tinta: lima yang biasa dan merah, dengan garis panel di kulit jet"""
    import ruang;from balkon_kokpit import garis,lok;T=ruang.TINTA;ruang.TINTA=np.vstack([TINTA,[MERAH]]).astype(float)
    try: a=np.asarray(retro(z,ex,peta=peta,butir=butir)).copy()
    finally: ruang.TINTA=T
    jet=z[...,3].astype(int)==10
    if jet.any() and hasattr(s,'J'):
        W=z.shape[1];P,Q=lok(z,s);L,K=garis(Q,np.clip(z[...,4]/(s.cam[4]*W)*1.1,.004,.05));P6=np.vstack([TINTA,[MERAH]]);ix=np.argmin(((a[...,None,:].astype(int)-P6)**2).sum(-1),-1)
        d=jet&L;ix[d]=np.array([1,0,0,1,3,5])[ix[d]];d=jet&K;ix[d]=np.array([1,3,3,1,3,5])[ix[d]];a=P6[ix].astype(np.uint8)
    tp=z[...,3].astype(int)==15  # ujung sirip jingga diberi tepi gelap supaya lepas dari langit terang
    if tp.any():
        from scipy import ndimage as nd
        a=a.copy();a[tp&~nd.binary_erosion(tp,iterations=max(1,z.shape[1]//300))]=TINTA[0]
    return Image.fromarray(a)
def simpan(n,z,s,p,ex):
    """plat-0n.png abu-abu untuk CX, dan pratinjau berwarna untuk dilihat"""
    from scipy import ndimage as nd
    R=AKAR+'manga/novel/tata-letak/';O=os.environ.get('TATA_PRATINJAU',D+'pratinjau/');os.makedirs(O,exist_ok=True)
    r=(np.asarray(cetak(z,s,ex,p,butir=0).convert('L'),float)/255-.1)/.8;a=nd.median_filter(abu(z,ex),3)
    Image.fromarray(((np.clip(.66*r+.34*a,0,1)*.94+.03)*255).astype(np.uint8)).save(R+f'plat-{int(n):02d}.png',optimize=True)
    cetak(z,s,ex,p).save(O+f'plat-{int(n):02d}-tinta.png',dpi=(236,236))
if __name__=='__main__':
    W,S=int(sys.argv[1]),int(sys.argv[2])
    for n in sys.argv[3:]:
        s,k,p,ex=globals()[f'p{int(n):02d}b']();z=s.gambar('k'+n,W,W*3//2,S,**{**GEL,**k},pantul=4);cetak(z,s,ex,p).save(f'k{n}.png')
        if W>=1024: simpan(n,z,s,p,ex)
