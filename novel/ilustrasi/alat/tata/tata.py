import sys;from ruang import *
G=lambda a,**k:dict(alb=(a,)*3,**k);E_=lambda e,a=0.:dict(alb=(a,)*3,emi=(e,)*3)
GEL=dict(sky0=(.004,)*3,sky1=(.004,)*3,skyh=(.01,)*3)
def rot(ax,deg):
    a=math.radians(deg);return dict(x=M_(pitch=deg),y=M_(yaw=deg),z=M_(roll=deg))[ax]
def penjaga(s,M,T=3.5,id=40,nu=12,**p):
    """T meter, menghadap +z lokal. titik lokal dalam meter"""
    k=T/1.7;q=dict(baju=G(.3),kulit=G(.34),tebal=.5,id=id);H=p.pop('kepala',None);C=np.array(p.get('dada') or (0,1.35*k,0),float);
    if H is None:H=C+[0,.27*k,.02*k]
    orang(s,T,M=M,kepala=tuple(np.asarray(H,float)-[0,.0,0]),**q,**p);s.elips(H,(.075*k,.14*k,.1*k),M=M,id=id,**G(.4))
    s.elips(C+np.array([0,-.06*k,.075*k]),(.075*k,.075*k,.03*k),M=M,id=41,**E_(5))
def topi(s,H,M,id=20,arah=0,k=1,telinga=True,kacamata=True,a=.16):
    """topi penerbang dengan telinga panjang dan kacamata; menghadap +z lokal"""
    H=np.asarray(H,float);s.elips(H+[0,.045*k,-.01*k],(.108*k,.115*k,.125*k),M=M,id=id,**G(a))
    if telinga:
        for g in(-1,1): s.kapsul(H+np.array([g*.1,.0,-.0])*k,H+np.array([g*.125,-.17,.0])*k,.042*k,.032*k,M=M,id=id,**G(a))
    if kacamata:
        for g in(-1,1): s.elips(H+np.array([g*.042,.02,.1])*k,(.038*k,.038*k,.025*k),M=M,id=22,**G(.9))
def medan(s,x,z,h,emiV=None,**k): X,Z=np.meshgrid(x,z);return s.jala(np.stack([X,h(X,Z),Z],-1),None,False,emiV=emiV,**k)
def lempeng(s,c,r,n,**k): # cakram menghadap n
    n=n_(n);x=n_(np.cross(n,[0,1,0] if abs(n[1])<.9 else [1,0,0]));y=np.cross(n,x);u=np.linspace(0,2*np.pi,49);P=np.asarray(c,float)+r*(np.cos(u)[:,None]*x+np.sin(u)[:,None]*y)
    for a,b in zip(P[:-1],P[1:]): s.tri([c,a,b],**k)
R_=np.random.default_rng
def dunia(k,u,v,jarak): # titik dunia di posisi gambar (u,v dari kiri atas, tegak 2:3)
    e=np.array(k['mata'],float);fw=n_(np.array(k['ke'],float)-e);rt=n_(np.cross(fw,[0,1,0]));up=np.cross(rt,fw);a=math.radians(k.get('miring',0));rt,up=rt*math.cos(a)+up*math.sin(a),up*math.cos(a)-rt*math.sin(a);f=.5/math.tan(math.radians(k['fov'])/2)
    return e+jarak*(fw+rt*(u-.5)/f+up*(.5-v)*1.5/f)
def p04():
    s=Adegan()
    s.quad((-900,0,-60),(900,0,-60),(900,0,900),(-900,0,900),id=50,alb=(.55,)*3,tipe=3)
    # titian dari kiri pandangan +z: -x = kanan gambar
    yT=.55
    for i in range(44): s.kotak((-9.9+i*.22-.1,yT-.05,-.55),(-9.9+i*.22+.1,yT,.55),id=51,**G(.2))
    for x in np.arange(-9,-.2,1.7):
        for z in(-.5,.5): s.kapsul((x,-.5,z),(x,yT+.25,z),.06,id=51,**G(.18))
    # anak, 1,25 m, melayang di ujung titian, menghadap +x (kiri gambar)
    A=M_((.66,.0,.0),90);k=1.25/1.7
    orang(s,1.25,M=A,pinggul=(0,.68,-.03),dada=(0,.96,.1),kepala=(0,1.17,.14),tkr=(.05,1.13,.3),skr=(1,-.6,.3),tkn=(-.13,.68,.36),skn=(-1,-.5,.2),kkn=(-.08,.27,.02),kkr=(.08,.25,.06),lkn=(0,1,1),lkr=(0,1,1),baju=G(.5),kulit=G(.6),celana=G(.25),rambut=G(.06),id=20)
    # penjaga 3,5 m, berlutut dan membungkuk di ujung titian
    P=M_((-.95,yT,.05),90)
    s.kapsul((0,1.78,-.35),(0,2.12,.1),.2,.2,M=P,id=40,**G(.3));s.kapsul((0,2.12,.1),(0,1.8,.66),.2,.19,M=P,id=40,**G(.3));penjaga(s,P,3.5,pinggul=(0,1.76,-.4),dada=(0,1.8,.66),kepala=(0,1.5,1.16),tkr=(.06,.78,1.45),skr=(1,.2,.4),tkn=(-.42,.75,.6),skn=(-1,0,-.3),kkn=(-.22,.16,-.62),kkr=(.22,.16,-.1),lkn=(0,.1,1),lkr=(0,.1,1),tangan_k=dict(kr=((0,-.35,1),(0,-1,-.4),.05),kn=((0,-1,.1),(1,0,0),.1)))
    # rumah panggung
    for x,z,q in((-16,15,1.),(-24,26,1.1),(3.5,20,1.1),(8,31,1.1),(1.5,42,1.1),(-31,40,1.2)):
        for dx in(-1.6,1.6):
            for dz in(-1.3,1.3): s.kapsul((x+dx,-1,z+dz),(x+dx,1.5,z+dz),.09,id=51,**G(.16))
        s.kotak((x-2*q,1.5,z-1.7),(x+2*q,3.5*q,z+1.7),id=51,**G(.2));y=3.4*q;h=6.2*q
        for g in(-1,1): s.quad((x-2.6*q,y,z+g*2.4),(x+2.6*q,y,z+g*2.4),(x+1.7*q,h,z),(x-1.7*q,h,z),id=51,**G(.14))
        for g in(-1,1): s.tri([(x+g*2.6*q,y,z-2.4),(x+g*2.6*q,y,z+2.4),(x+g*1.7*q,h,z)],id=51,**G(.14))
    # tebing dan matahari
    r=R_(4)
    for cx,cz,w,h in((-190,230,46,150),(14,240,42,118),(-270,300,70,190),(85,300,70,170)):
        u=np.linspace(0,2*np.pi,40);v=np.linspace(0,1,16);U,V=np.meshgrid(u,v);rr=w*(1-.55*V**2.2)*(1+.1*np.sin(5*U+3*V)+.07*np.sin(11*U-4*V));rr=np.where(V>.985,0,rr)
        s.jala(np.stack([cx+rr*np.cos(U),h*V+4*np.sin(3*U)*V,cz+rr*np.sin(U)],-1),None,id=52,**G(.09))
    lempeng(s,(-262,118,700),62,(.3,0,-1),id=53,**E_(7))
    return s,dict(mata=(1.75,.2,-3.5),ke=(-.3,1.42,.2),fov=58,miring=4,sky0=(.1,)*3,sky1=(.07,)*3,skyh=(.75,)*3,fog=.0009,fogc=(.5,)*3),{50:[(0,0),(.3,2),(.55,3),(.82,4)],53:[(0,4)],52:[(0,0),(.28,1)],-1:[(0,1),(.5,3),(.86,4)],20:[(0,0),(.3,3),(.6,4)],40:[(0,2),(.5,3),(.72,4)],41:[(0,4)],51:[(0,0),(.3,1),(.5,3),(.75,4)]},1.1
def p05():
    s=Adegan();J=np.eye(4)
    s.model('alap',J,{0:G(.3),1:G(.5),2:dict(alb=(.95,)*3,tipe=1),3:G(.2),4:G(.5),'lain':G(.3)},id=10,buang=lambda P,i,m:(i==0)&(P[:,1]>.35)&(P[:,2]>-6.3)&(P[:,2]<-1.9)&(abs(P[:,0])<.6)|(i==1)&(P[:,2]>-4.6))
    import json
    for q in [np.array(q) for q in json.load(open(AKAR+'novel/teknis/model/alap.json'))['potongan'][1]['rings']][1:-1]:
        if q[0,2]>-4.6: continue
        q=q[q[:,1]>.7];q=q[np.argsort(np.arctan2(q[:,1]-.7,q[:,0]))]
        for u,v in zip(q[:-1],q[1:]): s.kapsul(u*[.96,.985,1],v*[.96,.985,1],.022,nu=8,nv=2,id=13,**G(.12))
    s.kotak((-.5,.45,-6.2),(.5,.98,-5.55),id=11,**G(.06))
    for x in(-.24,0,.24): lempeng(s,(x,.8,-5.54),.085,(0,.1,1),id=12,**E_(.9))
    # kaca spion 46 x 17 cm, 95 cm dari mata
    mata=np.array([.33,1.47,-3.95]);m=np.array([.1,1.6,-5.3]);tuju=np.array([40.,64,900]);n=n_(n_(mata-m)+n_(tuju-m));x=n_(np.cross([0,1,0],n));y=np.cross(n,x)
    def kt(w,h,d): return m+x*w+y*h+n*d
    w,h=.33,.135;s.quad(kt(-w,-h,0),kt(w,-h,0),kt(w,h,0),kt(-w,h,0),id=60,alb=(.97,)*3,tipe=3)
    for a,b in(((-w,-h),(w,-h)),((w,-h),(w,h)),((w,h),(-w,h)),((-w,h),(-w,-h))): s.kapsul(kt(*a,0),kt(*b,0),.014,id=11,**G(.1))
    s.kapsul(kt(0,h,-.01),kt(0,h+.09,-.04),.014,id=11,**G(.1))
    # Bayu
    p=M_((-.13,0,-4.5),180);H=(0,1.17,.02);orang(s,1.72,M=p,pinggul=(0,.45,-.05),dada=(0,.89,-.02),kepala=H,tkr=(-.05,.72,.5),skr=(.6,-.8,0),tkn=(-.33,.6,.3),kkn=(-.1,.3,.8),kkr=(.1,.3,.8),tangan_k=dict(kr=((-.2,.3,1),(-1,0,0),-.15)),baju=G(.32),kulit=G(.6),id=20);topi(s,H,p,id=20);s.kapsul((.05,.3,-5.2),(.05,.82,-5.0),.025,id=11,**G(.1))
    # jet Raka 18 m, 470 m di belakang, sayap miring
    d=n_(tuju-m);s.model('alap',M_(m+d*170,62,4,24),{'lain':G(.05)},id=61)
    # dinding armada: lambung runcing 250-400 m, 1600 m di belakang
    r=R_(2)
    for i in range(17):
        X=-760+i*100+r.uniform(-30,30);hh=r.uniform(170,330);v=np.linspace(0,1,20)[:,None];u=np.linspace(0,2*np.pi,20,endpoint=False)[None];w_=.17*hh*np.sin(np.pi*np.clip(v,0,1)**.7)**.8+.5
        Y=-160+hh*1.25*v;cx=X+.3*hh*v**2*(1 if i%2 else -1);R=np.stack([cx+w_*np.cos(u)+0*Y,Y+0*u,1500+r.uniform(-120,120)+.5*w_*np.sin(u)],-1)
        s.jala(R,None,True,emiV=lambda P,a=Y.min(),b=hh*1.25:np.repeat((.25+2.2*np.clip(1-abs((P[:,1]-a)/b-.45)*1.7,0,1)**1.5*(.55+.45*np.sin(P[:,0]*.06+P[:,1]*.03)))[:,None],3,1),id=62,**G(.2))
    s.quad((-1500,-160,1900),(1500,-160,1900),(1500,420,1900),(-1500,420,1900),id=62,**E_(.35))
    for X,Z,q in((-120,900,1),(260,800,1.2)): s.kapsul((X,-160,Z),(X+60*q,420,Z+30),9*q,46*q,id=63,**G(.25))
    s.quad((-6000,-160,-9000),(6000,-160,-9000),(6000,-160,6000),(-6000,-160,6000),id=64,alb=(.12,)*3,tipe=2)
    for X,Z in((-180,760),(90,1000),(240,620),(-60,540)): s.elips((X,-158,Z),(40,8,20),id=65,**E_(3))
    s.kotak((-16,-160,-1500),(6,-150,-1440),id=63,**G(.05));s.elips((-5,-147,-1438),(2,2,2),id=65,**E_(9))
    return s,dict(mata=mata,ke=(.06,1.42,-5.3),fov=43,miring=-6,sky0=(.02,)*3,sky1=(.008,)*3,skyh=(.12,)*3),{10:[(0,0)],11:[(0,0),(.4,1)],13:[(0,0)],12:[(0,3),(.8,4)],20:[(0,0),(.34,1),(.55,3),(.75,4)],22:[(0,4)],60:[(0,0),(.3,2),(.5,3),(.75,4)],64:[(0,0),(.4,3)],-1:[(0,0),(.42,1),(.7,4)],63:[(0,0)]},1.5
def p06():
    s=Adegan();yD=17.
    # jalan layang putus
    s.kotak((-4.6,yD-1.1,-60),(4.6,yD,0),id=70,**G(.2));
    for z in(-9,-38): s.kotak((-1.6,-20,z-1.3),(1.6,yD-1.1,z+1.3),id=70,**G(.15))
    for g in(-1,1): s.kotak((g*4.6-.15,yD,-60),(g*4.6+.15,yD+.95,-5.2 if g>0 else -11),id=70,**G(.26))
    s.kotak((-4.5,yD,-.3),(4.6,yD+.98,0),id=74,**G(.5));s.quad((-4.5,yD+.02,-14),(4.4,yD+.02,-14),(4.4,yD+.02,-.3),(-4.5,yD+.02,-.3),id=74,**G(.5));r=R_(1)
    for i in range(16):
        x=r.uniform(-4.4,4.4);a=np.array([x,yD-.5,-.2]);b=a+[r.uniform(-.3,.3),r.uniform(-.9,.4),r.uniform(.7,2)];s.kapsul(a,b,.03,id=70,nu=6,**G(.1));s.kapsul(b,b+[0,-.5,.25],.03,id=70,nu=6,**G(.1))
    for i in range(7):
        x=-4.6+i*1.45;s.kotak((x,yD-1.1-r.uniform(0,.5),-.1),(x+1.2,yD-.25,r.uniform(.2,.9)),id=70,**G(.18))
    # Bayu berdiri, condong, dua tangan di pagar
    B=M_((-1.5,yD,-.72));H=(0,1.56,.34);orang(s,1.72,M=B,pinggul=(0,.92,-.02),dada=(0,1.3,.2),kepala=H,tkn=(-.3,.99,.52),tkr=(.3,.99,.52),skn=(-1,.1,-.4),skr=(1,.1,-.4),kkn=(-.16,.08,-.2),kkr=(.15,.08,.1),tangan_k=dict(kn=((0,-.2,1),(0,-1,0),.1),kr=((0,-.2,1),(0,-1,0),.1)),baju=G(.35),kulit=G(.65),id=20);topi(s,H,B)
    T=M_((-3.65,yD,-1.0),-130);H=(0,.92,.06);orang(s,1.95,M=T,tebal=1.45,pinggul=(0,.17,0),dada=(0,.6,.03),kepala=H,tkn=(-.16,.55,.5),skn=(-1,-.3,0),tkr=(.28,.3,.5),skr=(1,-.3,0),kkn=(-.2,.1,.95),kkr=(.2,.1,.85),lkn=(0,1,.2),lkr=(0,1,.2),baju=G(.38),kulit=G(.65),rambut=G(.06),id=21);s.elips((0,1.06,.0),(.13,.07,.13),M=T,id=23,**G(.2));s.kotak((-2.6,yD+.98,-.26),(-2.38,yD+1.07,-.14),id=24,**E_(.8,.5))
    # kota damar: menara berlapis emas, terang dari dalam dan dari bawah
    em=lambda P:np.repeat((1.5*np.exp(-np.clip(P[:,1],0,999)/22)+.05+.13*(np.sin(P[:,1]*.9)>.4))[:,None]*1.,3,1)
    def menara(x,z,w,d,h,t=None):
        n=max(8,int(h/3.4));y=np.linspace(-20,h,n);c=[(-1,-1),(1,-1),(1,1),(-1,1)];R=np.array([[(x+a*w/2*(1-.25*max(0,(q-h*.93)/(h*.07+1))),q,z+b*d/2*(1-.25*max(0,(q-h*.93)/(h*.07+1)))) for a,b in c] for q in y]);
        for i in range(4):
            j=(i+1)%4;s.jala(np.stack([R[:,i],R[:,j]],1),None,False,emiV=(lambda P:(t or em)(np.repeat(np.round(P[:,1:2]/3.4)*3.4,3,1))),id=71,**G(.28))
        s.quad(*R[-1],id=71,**G(.3))
    r=R_(7)
    for i in range(420):
        z=130+1100*r.random()**1.3;x=r.uniform(-.35,1.9)*(z+70);
        if abs(x-.86*z+18)<30+.03*z and 90<z<330: continue
        h=r.uniform(18,60)+(r.random()<.35)*r.uniform(30,130)*min(1,z/260);menara(x,z,r.uniform(12,26),r.uniform(12,26),h)
    menara(205,250,24,24,60,lambda P:np.repeat((.05+.5*np.exp(-np.clip(P[:,1],0,99)/12))[:,None],3,1));s.elips((190,38,236),(1.7,1.2,1.7),id=72,**E_(12))
    medan(s,np.linspace(-500,1900,120),np.linspace(6,1000,90),lambda X,Z:3+2.5*np.sin(X*.03+1)*np.sin(Z*.025)-9*np.exp(-(Z-6)/16),emiV=lambda P:np.repeat((.9+.5*np.sin(P[:,0]*.05+.7*np.sin(P[:,2]*.03)))[:,None]*np.clip((P[:,2]-4)/50,.12,1)[:,None],3,1),id=73,**G(.3))
    return s,dict(mata=(-12.5,yD+1.7,-10.5),ke=(-2.0,yD+3.1,-.3),fov=40,miring=-5,sky0=(.02,)*3,sky1=(.006,)*3,skyh=(.22,)*3,fog=.00075,fogc=(.42,)*3),{74:[(0,1),(.75,3)],70:[(0,0),(.38,1),(.66,3)],71:[(0,0),(.3,1),(.47,3),(.78,4)],73:[(0,2),(.3,3),(.72,4)],72:[(0,4)],-1:[(0,0),(.42,1)],20:[(0,0),(.4,1),(.58,3),(.76,4)],21:[(0,0),(.4,1),(.58,3),(.76,4)],23:[(0,1)],24:[(0,4)]},1.25
def p07():
    s=Adegan();r=R_(5)
    def dinding(x0,g,seed):
        z=np.linspace(-260,1500,70);y=np.array([0,40,42,95,98,160,163,235,240,320,326,420,430,520]);o=np.array([0,0,22,26,46,50,72,78,100,108,132,140,170,178]);Z,Y=np.meshgrid(z,y);O=np.repeat(o[:,None],70,1);R=np.stack([g*(x0+O*1.5+26*np.sin(Z*.011+seed)+14*np.sin(Z*.031+2*seed)+5*np.sin(Z*.09+Y*.2)),Y,Z],-1);s.jala(R,None,id=80,**G(.3))
    dinding(62,1,.6);dinding(70,-1,2.9)
    medan(s,np.linspace(-150,150,40),np.linspace(-260,1500,60),lambda X,Z:-2+abs(X)*.05,id=80,**G(.25));s.quad((-20,.2,-260),(20,.2,-260),(20,.2,1500),(-20,.2,1500),id=81,alb=(.7,)*3,tipe=3)
    M=M_((-10,700,500),24,-20,33);s.model('lumbung',M,{0:G(.4),6:E_(.62,.2),2:E_(5.),'lain':G(.35)},id=82,buang=lambda P,i,m:np.isin(i,[2,3,4,8,9,10]))
    c=pindah(np.array([[-60,-215,-60]]),M)[0]
    for i in range(520):
        t=r.random()**.8;p=c+np.array([-300*t*r.uniform(-.6,1.5),r.uniform(-560,330)*t,-r.uniform(.1,1.0)*820*t])+r.normal(0,45,3);d=np.linalg.norm(p-[0,8,-60]);q=d*.0019*r.uniform(.7,3.2)**1.3;s.elips(p,(q,q,q),id=83,nu=10,nv=7,**E_(.5 if r.random()<.1 else 5))
    kj=dict(mata=(10,7,-60),ke=(-6,345,300),fov=66,miring=-4);s.model('walet',M_(tuple(dunia(kj,.43,.36,330)),-150,62,20),{'lain':G(.05)},id=84);s.model('cole',M_(tuple(dunia(kj,.57,.33,330)),150,60,-25),{'lain':G(.05)},id=84)
    return s,dict(mata=(10,7,-60),ke=(-6,345,300),fov=66,miring=-4,sky0=(.3,)*3,sky1=(.06,)*3,skyh=(.9,)*3),{80:[(0,0),(.34,1),(.62,3)],81:[(0,0),(.35,1),(.6,3),(.8,4)],82:[(0,0),(.25,2),(.6,3),(.83,4)],83:[(0,1),(.6,3),(.7,4)],84:[(0,0)],-1:[(0,0),(.36,1),(.62,3)]},1.2
def p08():
    s=Adegan();AM={0:G(.16),1:G(.55),2:dict(alb=(.95,)*3,tipe=1),3:G(.2),11:G(.25),'lain':G(.14)}
    s.model('alap2',np.eye(4),AM,id=10,buang=lambda P,i,m:(i!=2)&(P[:,1]>.35)&(P[:,2]>-7.9)&(P[:,2]<-3.2)&(abs(P[:,0])<.52))
    U=M_((0,4.1,-1.0),0,0,180);s.model('cermin',U,{0:dict(alb=(.5,)*3,tipe=2),2:dict(alb=(.95,)*3,tipe=1),'lain':E_(.8,.3)},id=11,buang=lambda P,i,m:(i>=19)|(i==4)&(P[:,2]<4)&(P[:,1]>.35)|((i==0)&(P[:,1]>.3)&(abs(P[:,2]+3.2)<3.2)))
    # kubah kaca kapal cermin
    u=np.linspace(0,np.pi,24);v=np.linspace(0,np.pi,24);V,Uu=np.meshgrid(v,u);s.jala(pindah(np.stack([.62*np.sin(V)*np.cos(Uu),.28+1.0*np.sin(V)*np.sin(Uu),-3.9-2.5*np.cos(V)],-1),U),pindah(np.stack([np.sin(V)*np.cos(Uu),.6*np.sin(V)*np.sin(Uu),-.25*np.cos(V)],-1),U,True),id=12,alb=(.95,)*3,tipe=1)
    for z in(-5.9,-4.3,-2.5):
        q=math.sqrt(max(0,1-((z+3.9)/2.5)**2));a=np.linspace(0,np.pi,16);P=pindah(np.stack([.62*q*np.cos(a),.28+1.0*q*np.sin(a),0*a+z],-1),U)
        for m,n in zip(P[:-1],P[1:]): s.kapsul(m,n,.02,nu=6,nv=2,id=13,**G(.5))
    for z,w,h in((-7.2,.3,.85),(-5.4,.55,1.25),(-3.9,.5,1.12)):
        a=np.linspace(0,np.pi,14);P=np.stack([w*np.cos(a),.25+(h-.22)*np.sin(a),0*a+z],-1)
        for m,n in zip(P[:-1],P[1:]): s.kapsul(m,n,.02,nu=6,nv=2,id=13,**G(.6))
    p=M_((0,-.35,-4.95),180);H=(.02,1.2,-.1);orang(s,1.72,M=p,pinggul=(0,.45,0),dada=(0,.9,0),kepala=H,tkr=(.2,1.0,.42),skr=(1,-.6,0),tkn=(-.2,.7,.5),kkn=(-.1,.3,.8),kkr=(.1,.3,.8),tangan_k=dict(kr=((.1,.7,.6),(0,.6,1),.3)),baju=G(.35),kulit=G(.7),id=20);topi(s,(0,1.22,-.1),p@M_((0,1.22,-.1),pitch=-62)@M_((0,-1.22,.1)))
    q=U@M_((0,-.32,-3.9),180);kp=pindah(np.array([[0,1.15,.1]]),q)[0];tp=kp+[-.4,-.3,-.08];iq=np.linalg.inv(q);ar=lambda d:tuple(q[:3,:3].T@np.array(d,float));orang(s,1.78,M=q,pinggul=(0,.45,0),dada=(0,.88,.05),kepala=(0,1.15,.1),tkn=tuple((iq@np.append(tp+[.02,.2,.03],1))[:3]),skn=(-1,-.8,-.2),tkr=(.3,.45,.35),kkn=(-.1,.3,.8),kkr=(.1,.3,.8),tangan_k=dict(kn=(ar((-.1,-1,0)),ar((-1,-.2,-.35)),.32)),baju=G(.18),kulit=E_(.5,.6),helm=E_(.55,.4),id=21)
    for g in(-1,1): s.elips((g*.06,1.2,.27),(.035,.035,.02),M=q,id=22,**E_(5))
    yS=-7.5;s.quad((-4000,yS,-4000),(4000,yS,-4000),(4000,yS,4000),(-4000,yS,4000),id=50,alb=(.93,)*3,tipe=3)
    r=R_(3)
    for i in range(40): x=-3000+150*i;h=r.uniform(60,210);s.tri([(x-260,yS,3600),(x+260,yS,3600),(x+r.uniform(-60,60),h,3600)],id=52,**G(.1))
    lempeng(s,(1150,330,3550),150,(0,0,-1),id=53,**E_(9))
    for i in range(16): s.elips((r.uniform(-3000,3000),r.uniform(900,2600),3900+r.uniform(0,500)),(r.uniform(400,1100),r.uniform(30,80),60),id=54,nu=24,**G(.5))
    return s,dict(mata=(-2.5,1.75,-7.3),ke=(.0,2.35,-4.75),fov=47,miring=-9,sky0=(.3,)*3,sky1=(.2,)*3,skyh=(.95,)*3,sun=(.3,.1,1),sunc=(2.5,)*3),{10:[(0,0),(.4,1),(.62,3),(.82,4)],11:[(0,2),(.5,3),(.75,4)],12:[(0,2)],13:[(0,0),(.5,4)],50:[(0,1),(.5,3),(.8,4)],52:[(0,1)],53:[(0,4)],54:[(0,1)],-1:[(0,1),(.55,3),(.82,4)],20:[(0,0),(.35,1),(.55,3),(.75,4)],21:[(0,2),(.45,3),(.7,4)],22:[(0,4)]},.9
