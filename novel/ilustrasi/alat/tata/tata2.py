from tata import *
def p09():
    s=Adegan()
    # kabin gelap dan bingkai pintu 1,7 x 2,1 m, sudut bulat. kamera di dalam (z<0) melihat +z
    def kusen(r0,z0,z1,w,h,y0,id,**k):
        a=np.linspace(0,2*np.pi,65);c,d=np.cos(a),np.sin(a);f=lambda e:np.sign(e)*abs(e)**.45;return np.stack([w*f(c),y0+h/2+h/2*f(d)],-1)
    P=kusen(0,0,0,.95,2.25,-.05,1);Q=kusen(0,0,0,1.06,2.48,-.16,1);B=np.stack([P[:,0]*9,(P[:,1]-1)*7+1],-1)
    Z=lambda p,z:np.column_stack([p,np.full(len(p),z)])
    s.jala(np.stack([Z(B,-.02),Z(Q,-.02),Z(Q,-.07),Z(P,-.07),Z(P,.12),Z(B,.13)]),None,id=90,**G(.1))
    for i in range(0,64,2): p=(P[i]+Q[i])/2;s.elips((p[0],p[1],-.075),(.014,.014,.01),id=90,nu=8,nv=5,**G(.3))
    s.kotak((-4,-.1,-4),(4,0,.1),id=90,**G(.12))
    # Mama Rosa 1,52 m, dari belakang, di ambang pintu. menghadap +z: kanannya di -x = kanan gambar
    k=1.52/1.7;R=M_((.16,0,-.32),0);H=(0,1.4,.02);orang(s,1.52,M=R,tebal=1.32,pinggul=(0,.82,0),dada=(0,1.13,0),kepala=H,tkn=(-.42,1.52,.42),skn=(-1,-.6,0),tkr=(.62,1.0,.28),skr=(.6,-1,-.2),tangan_k=dict(kn=((-.05,1,.12),(0,-.1,1),.07),kr=((.3,.6,.5),(1,0,0),.05)),baju=G(.2),kulit=G(.55),rok=(.3,.36,G(.16)),rambut=G(.3),id=20)
    s.elips((0,1.49,.0),(.27,.025,.27),M=R,id=23,**G(.14));s.elips((0,1.55,.0),(.125,.13,.135),M=R,id=23,**G(.14))
    for g in(-1,1): s.kapsul((g*.075,1.33,-.09),(g*.1,.86,-.2),.03,.02,M=R,id=24,**G(.45))
    a=np.linspace(0,2*np.pi,33);s.jala(pindah(np.stack([np.stack([.12*np.cos(a),0*a+1.27,.11*np.sin(a)],-1),np.stack([.3*np.cos(a),0*a+1.1,.22*np.sin(a)],-1),np.stack([.34*np.cos(a),.92-.16*np.maximum(0,-np.sin(a)),.28*np.sin(a)],-1)]),R),None,id=25,**G(.6))
    # lembah
    yG=-2.9;r=R_(8)
    def h(X,Z):
        d=np.hypot(X,Z);y=yG+.25*np.sin(X*.05)*np.sin(Z*.04);b=np.clip((Z-95-.25*X)/260,0,1);return y+b**1.5*150*(1+.15*np.sin(X*.02)+.1*np.sin(X*.05+Z*.03))+np.floor(b*9)*3
    medan(s,np.linspace(-420,420,110),np.linspace(.6,420,150),h,id=80,**G(.5))
    for j,(z,H_,f,g) in enumerate(((900,420,.006,.4),(1700,900,.0035,.35),(3000,1700,.002,.3))):
        x=np.linspace(-2.2*z,2.2*z,160);y=H_*(.55+.3*np.sin(x*f+j*2)+.18*np.sin(x*f*2.7+j)+.07*np.sin(x*f*7));s.jala(np.stack([np.stack([x,0*x-50,0*x+z],-1),np.stack([x,y,0*x+z],-1)]),None,id=81+j,**G(g))
    # Mateo lari 24 m, jet jingga 12 m di 44 m, gereja, sekolah di punggung gunung
    T=M_((-3.6,yG+.1,11.5),-12);orang(s,1.72,M=T,tebal=1.28,pinggul=(0,.9,0),dada=(0,1.28,.14),kepala=(0,1.52,.26),tkn=(-.32,1.12,.42),skn=(-.3,-1,-.6),tkr=(.34,.98,-.22),skr=(.3,-.4,-1),kkn=(-.1,.42,-.55),kkr=(.1,.06,.42),lkn=(0,-.3,1),baju=G(.22),kulit=G(.55),rambut=G(.2),id=21)
    J=M_((-9.5,yG+2.0,27),-118);s.elips((0,0,0),(1.25,1.35,5.6),M=J,id=26,**G(.3));s.elips((0,1.15,2.3),(.62,.7,1.5),M=J,id=27,**G(.8))
    for g in(-1,1):
        s.tri([[(0,.5,1.4),(g*6,.7,-.8),(g*6,.7,-2.2)],[(0,.5,1.4),(g*6,.7,-2.2),(0,.5,-1.8)]],M_ if 0 else None,id=26,**G(.3)) if 0 else s.tri(pindah(np.array([[(0,.5,1.4),(g*6,.7,-.8),(g*6,.7,-2.2)],[(0,.5,1.4),(g*6,.7,-2.2),(0,.5,-1.8)]]),J),id=26,**G(.3))
        s.tri(pindah(np.array([[(g*.5,.6,-4),(g*1.1,2.8,-5.6),(g*.5,.6,-5.6)]]),J),id=26,**G(.3));s.kapsul((g*1.3,-.8,-.5),(g*1.3,-2,-.5),.1,M=J,id=26,**G(.1))
    s.kapsul((0,-.8,3.4),(0,-2,3.4),.1,M=J,id=26,**G(.1))
    s.kotak((9,yG-1,66),(16,yG+5,80),id=28,**G(.9));s.quad((8.6,yG+5,65.5),(12.5,yG+8,65.5),(12.5,yG+8,80),(8.6,yG+5,80),id=28,**G(.5));s.quad((16.4,yG+5,65.5),(12.5,yG+8,65.5),(12.5,yG+8,80),(16.4,yG+5,80),id=28,**G(.5));s.tri([(9,yG+5,66),(16,yG+5,66),(12.5,yG+8,66)],id=28,**G(.9));s.kotak((11,yG,64.5),(14,yG+11,66),id=28,**G(.9))
    X,Z=-118,300;y=float(h(np.array(X*1.),np.array(Z*1.)));s.kotak((X-9,y-3,Z-5),(X+9,y+5,Z+5),id=29,**G(.2));s.quad((X-10,y+5,Z-6),(X+10,y+5,Z-6),(X+10,y+8.5,Z+4),(X-10,y+8.5,Z+4),id=28,**G(.95));s.kapsul((X+12,y,Z),(X+12,y+17,Z),.35,id=29,**G(.1));s.kotak((X+5,y+12.5,Z-.2),(X+12,y+17,Z+.2),id=29,**G(.2))
    return s,dict(mata=(-.12,2.05,-1.2),ke=(-.62,.95,1.2),fov=68,miring=-8,sky0=(.5,)*3,sky1=(.62,)*3,skyh=(1.5,)*3,sun=(-.75,.33,.55),sunc=(9,)*3,sunr=.01),{90:[(0,0),(.5,1)],20:[(0,0),(.5,1),(.68,3),(.8,4)],23:[(0,0),(.55,3)],24:[(0,0),(.5,1),(.7,4)],25:[(0,1),(.5,3),(.72,4)],80:[(0,1),(.42,3),(.8,4)],81:[(0,1)],82:[(0,1),(.62,3)],83:[(0,3)],-1:[(0,3),(.8,4)],21:[(0,0),(.55,3)],26:[(0,0),(.5,3)],27:[(0,4)],28:[(0,3),(.6,4)],29:[(0,0)]},.95
def p10():
    s=Adegan();r=R_(3)
    # lorong: penampang telur, tinggi 620 m, lebar 420 m, panjang 3 km
    th=np.linspace(-.5*np.pi,1.5*np.pi,73);zz=np.concatenate([np.linspace(-40,600,50),np.linspace(640,3200,60)])
    R=np.array([np.stack([(90+6*np.sin(z*.004))*np.cos(th)*(1-.22*np.sin(th)),250+310*np.sin(th),0*th+z],-1) for z in zz])
    def em(P): d=np.clip(P[:,2]/2600,0,1);sel=.72+.28*np.sin(P[:,2]*.35)*np.sin(np.arctan2(P[:,1]-250,P[:,0])*190);return np.repeat(((.1+2.6*d**1.3)*sel)[:,None],3,1)
    s.jala(R,None,False,emiV=em,id=80,**G(.35))
    def birai(y,g,w=5):
        if y==250 and g==-1: w=12
        t=math.asin((y-250)/310);x=90*math.cos(t)*(1-.22*math.sin(t));s.kotak((min(g*x*1.02,g*(x-w)),y-2.2,-40),(max(g*x*1.02,g*(x-w)),y,3200),id=81,**G(.22));return g*(x-min(w,6.3)+1.5)
    for y in(60,150,250,350,440):
        for g in(-1,1):
            x=birai(y,g)
            for z in np.arange(16 if y==250 and g==-1 else 30,1900,26 if y!=250 else 9):
                if z>900 and r.random()<.4: continue
                pass
                M=M_((x,y,z+r.uniform(-4,4)),(90 if g<0 else -90)+r.uniform(-25,25));T=r.uniform(3.3,3.8)*(1 if z<300 else 1.25);k=T/1.7
                if z<130: penjaga(s,M,T,tkn=(-.3*k,1.5*k,.14*k),tkr=(.3*k,1.5*k,.14*k),skn=(-1,-.5,0),skr=(1,-.5,0),tangan_k=dict(kn=((0,1,0),(0,0,1),.12),kr=((0,1,0),(0,0,1),.12)),id=40)
                else:
                    o=dict(M=M,id=40,nu=6,nv=3,**G(.34));s.kapsul((0,.05*k,0),(0,.95*k,0),.07*k,**o);s.kapsul((0,.95*k,0),(0,1.4*k,0),.09*k,**o);s.elips((0,1.62*k,0),(.075*k,.13*k,.09*k),M=M,id=40,nu=8,nv=6,**G(.4))
                    for q in(-1,1): s.kapsul((q*.12*k,1.36*k,0),(q*.3*k,1.16*k,.05*k),.03*k,**o);s.kapsul((q*.3*k,1.16*k,.05*k),(q*.3*k,1.72*k,.13*k),.025*k,**o)
                    s.elips((0,1.28*k,.07*k),(.09*k,)*3,M=M,id=41,nu=6,nv=4,**E_(7))
    # yang paling ujung: 3,5 m, dekat kamera, agak membungkuk, tangan turun. kanan gambar = -x
    yb=250;x=-90+7-2.0;F=M_((x+3.45,yb,7.0),28);penjaga(s,F,3.5,pinggul=(0,1.9,-.1),dada=(0,2.66,.16),kepala=(.06,3.1,.5),tkn=(-.46,1.42,.28),tkr=(.46,1.42,.3),skn=(-1,0,-.4),skr=(1,0,-.4),id=42)
    s.elips((0,2.56,.08),(.13,.17,.13),M=F,id=41,**E_(3.5))
    # empat jet berderet 18 sampai 24 m, menuju kita
    kl=dict(mata=(x+5.2,yb+3.3,.4),ke=(-50,256,160),fov=62,miring=7)
    for i,(n,uu,vv,jr) in enumerate((('amber-wing',.33,.45,62),('cole',.45,.474,105),('cermin',.525,.489,170),('walet',.575,.498,260))):
        X,Y,Z=dunia(kl,uu,vv,jr)
        s.model(n,M_((X,Y,Z),-17 if i==0 else -14,3,(-16,-9,-6,-3)[i]),{0:G(.85 if i!=1 else .25),4:G(.85),6:E_(1,.3),12:E_(3),11:G(.3),2:E_(.5,.3),'lain':G(.4)},id=61+i)
    return s,dict(mata=(x+5.2,yb+3.3,.4),ke=(-50,256,160),fov=62,miring=7,sky0=(1,)*3,sky1=(1,)*3,skyh=(1.5,)*3,fog=.00045,fogc=(1.5,)*3),{80:[(0,0),(.36,1),(.56,3),(.83,4)],81:[(0,0),(.45,1)],40:[(0,2)],41:[(0,3),(.6,4)],42:[(0,0),(.3,2),(.66,3)],61:[(0,0),(.66,1)],62:[(0,0)],63:[(0,0)],64:[(0,0)],-1:[(0,4)]},.9
def p11():
    s=Adegan();s.quad((-30,0,-30),(30,0,-30),(30,0,30),(-30,0,30),id=50,alb=(.3,)*3,tipe=2)
    L=(0.15,4.1,-.1);a=np.linspace(0,2*np.pi,33);s.jala(np.stack([np.stack([L[0]+.05*np.cos(a),0*a+L[1]+.32,L[2]+.05*np.sin(a)],-1),np.stack([L[0]+.34*np.cos(a),0*a+L[1]+.04,L[2]+.34*np.sin(a)],-1)]),None,id=51,**G(.15));lempeng(s,(L[0],L[1]+.03,L[2]),.3,(0,-1,0),id=52,**E_(6))
    s.kapsul((L[0],L[1]+.3,L[2]),(L[0],12,L[2]),.02,id=51,**G(.1));s.kapsul((L[0]+.3,L[1]+.05,L[2]-.1),(L[0]+.33,L[1]-1.3,L[2]-.1),.008,id=51,**G(.2))
    # Marsekal duduk, kepala Raka di pangkuan
    M=M_((.1,0,.75),180);orang(s,1.78,M=M,tebal=1.15,pinggul=(0,.16,0),dada=(0,.58,.1),kepala=(0,.76,.32),tkn=(-.12,.42,.5),skn=(-1,-.2,0),tkr=(.3,.34,.52),skr=(1,-.2,0),kkn=(-.45,.08,.55),kkr=(.5,.08,.5),lkn=(-1,.5,.4),lkr=(1,.5,.4),baju=G(.2),kulit=G(.6),rambut=G(.62),id=20)
    R=M_((.1,.0,.32),180+24);s.elips((.0,.34,.0),(.08,.1,.11),M=R,id=21,**G(.6));s.elips((0,.35,-.07),(.13,.1,.12),M=R,id=27,**G(.05))
    s.kapsul((0,.26,.2),(0,.17,.6),.15,.14,M=R,id=22,**G(.25));s.kapsul((-.15,.2,.25),(.15,.2,.25),.08,M=R,id=22,**G(.25))
    for g in(-1,1): s.kapsul((g*.24,.17,.28),(g*.3,.07,.62),.05,.04,M=R,id=22,**G(.25));s.kapsul((g*.3,.07,.62),(g*.27,.06,.88),.04,.035,M=R,id=21,**G(.6));s.kapsul((g*.09,.12,.72),(g*.13,.1,1.6),.08,.05,M=R,id=22,**G(.25))
    a=np.linspace(0,1,14);X,Z=np.meshgrid(np.linspace(-.34,.34,16),np.linspace(.42,1.42,18));s.jala(pindah(np.stack([X,.3*np.exp(-(X/.27)**4)+.02+.012*np.sin(Z*16+X*9),Z],-1),R),None,id=23,**G(.42))
    s.kapsul((-.12,.3,.14),(.12,.3,.16),.06,M=R,id=24,**G(.2));s.kapsul((.1,.29,.17),(.38,.16,.3),.05,.03,M=R,id=24,**G(.2))
    # Bayu berlutut di kiri bawah gambar
    B=M_((1.02,0,-.35),-96);H=(0,.93,.28);orang(s,1.72,M=B,pinggul=(0,.3,-.18),dada=(0,.72,.06),kepala=H,tkn=(-.15,.36,.24),tkr=(.15,.36,.24),skn=(-1,0,0),skr=(1,0,0),kkn=(-.12,.06,-.4),kkr=(.12,.06,-.4),lkn=(0,0,1),lkr=(0,0,1),baju=G(.24),kulit=G(.6),id=25);topi(s,H,B,id=25,a=.13)
    # Hana bersujud
    B=M_((1.75,0,1.15),-120);orang(s,1.6,M=B,tebal=.85,pinggul=(0,.34,-.35),dada=(0,.24,.12),kepala=(0,.12,.36),tkn=(-.25,.05,.44),tkr=(.25,.05,.44),skn=(-1,.3,0),skr=(1,.3,0),kkn=(-.1,.06,-.45),kkr=(.1,.06,-.45),lkn=(0,-.2,1),lkr=(0,-.2,1),baju=G(.26),kulit=G(.6),rambut=G(.04),id=26)
    # Cole di dinding kanan, sepatu di depannya
    s.kotak((-3.0,0,-6),(-2.8,7,5),id=53,**G(.12));B=M_((-2.55,0,-.35),84);orang(s,1.85,M=B,tebal=1.15,pinggul=(0,.14,0),dada=(0,.58,-.04),kepala=(0,.8,.12),tkn=(-.2,.5,.62),skn=(-1,0,0),tkr=(.2,.5,.62),skr=(1,0,0),kkn=(-.17,.08,.62),kkr=(.17,.08,.66),lkn=(0,1,.2),lkr=(0,1,.2),tangan_k=dict(kn=((0,-1,.2),(0,0,-1),.05),kr=((0,-1,.2),(0,0,-1),.05)),baju=G(.24),kulit=G(.6),rambut=G(.6),id=28)
    s.kapsul((-1.25,.045,-.42),(-1.15,.045,-.36),.045,.035,id=29,**G(.25));s.elips((-1.27,.09,-.43),(.045,.06,.045),id=29,**G(.25))
    # Sekar di layar dinding
    s.kotak((-3.2,0,2.95),(2.6,7,3.15),id=53,**G(.12));s.quad((-1.65,1.15,2.93),(-.75,1.15,2.93),(-.75,1.75,2.93),(-1.65,1.75,2.93),id=54,**E_(1.3));B=M_((-1.15,0,2.3),0);H=(0,1.5,.08);orang(s,1.66,M=B,pinggul=(0,.9,0),dada=(0,1.24,.03),kepala=H,tkn=(-.16,1.38,.5),skn=(-1,-.6,0),tkr=(.02,1.46,.24),skr=(1,-.2,0),baju=G(.26),kulit=G(.6),rambut=G(.05),id=30);s.kapsul((0,1.64,-.06),(0,1.4,-.26),.07,.03,M=B,id=30,**G(.05))
    # kapsul damar terbuka, empat kelopak, hampir padam; helm
    u=np.linspace(-1,1,13);v=np.linspace(0,1,13)
    for i in range(4):
        C=M_((.55,0,-3.15),45+90*i);V,U=np.meshgrid(u,v);s.jala(pindah(np.stack([.62*V*np.sin(np.pi*np.clip(U,.06,.97))**.75,.1+.75*U**2.2-.12*np.cos(V*1.5),.35+1.45*U],-1),C),None,id=55,alb=(.2,)*3,emi=(.03,)*3)
    s.elips((-.75,.16,-1.55),(.17,.17,.17),id=56,**G(.6))
    for p,q in(((3.3,0,-3.5),(4.8,1.6,-1.8)),((3.6,0,2.0),(5,2.4,3.6)),((-2.6,0,-5.4),(-1.2,1.1,-4.1))): s.kotak(p,q,id=53,**G(.2))
    return s,dict(mata=(.55,6.2,-3.3),ke=(-.2,.1,.1),fov=52,miring=6,sky0=(0,)*3,sky1=(0,)*3,skyh=(0,)*3,pantul=3,spot=((.15,4.05,-.1),(0,-1,0),46,34,.0022)),{50:[(0,0),(.3,1),(.5,3),(.74,4)],53:[(0,0),(.3,1)],51:[(0,0)],52:[(0,4)],54:[(0,2),(.6,4)],55:[(0,2),(.66,3)],56:[(0,1),(.4,3),(.7,4)],**{i:[(0,0),(.5,1),(.68,3),(.84,4)] for i in(20,22,23,25,26,28,29,30)},21:[(0,1),(.6,3),(.78,4)],24:[(0,1),(.5,3)],27:[(0,0),(.55,1)]},1.5
def p12():
    s=Adegan();T=M_((0,0,0),0,0,-7);s.model('teratai',T,{2:E_(1.1,.3),0:G(.3),3:G(.2),12:E_(.35,.3),'lain':G(.3)},id=10,buang=lambda P,i,m:np.isin(i,(112,113)))
    def dasar(X,Z): return -3.4+1.1*np.sin(X*.09+1)*np.cos(Z*.07)+.4*np.sin(X*.31)+.02*np.abs(X)
    medan(s,np.linspace(-120,120,90),np.linspace(-90,150,90),dasar,id=80,**G(.35));yD=4.45
    def tidur(x,z,yaw,t=1.65,pose=0,yy=0):
        M=T@M_((x,yD+yy,z),yaw);k=t/1.7;o=dict(baju=G(.5),kulit=G(.6),id=20)
        if pose=='kakek': orang(s,t,M=M,pinggul=(0,.42,0),dada=(0,.82,.06),kepala=(0,1.08,.12),tkn=(-.13,1.08,.15),tkr=(.13,1.08,.15),skn=(-1,.1,.3),skr=(1,.1,.3),kkn=(-.12,.06,.42),kkr=(.12,.06,.42),lkn=(0,1,.4),lkr=(0,1,.4),tangan_k=dict(kn=((.1,1,.1),(1,0,0),.05),kr=((-.1,1,.1),(-1,0,0),.05)),**o);s.kapsul((-.25,.18,0),(.25,.18,0),.2,M=M,id=11,**G(.3))
        elif pose=='ayam': orang(s,t,M=M,tkn=(.12,1.12,.3),tkr=(-.12,1.02,.3),skn=(-1,-.5,.2),skr=(1,-.5,.2),**o);s.elips((0,1.14,.26),(.17,.13,.13),M=M,id=20,**G(.9))
        elif pose=='duduk': orang(s,t,M=M,pinggul=(0,.15,0),dada=(0,.55,.05),kepala=(0,.8,.12),kkn=(-.1,.08,.6),kkr=(.1,.08,.6),lkn=(0,1,0),lkr=(0,1,0),**o)
        else: orang(s,t,M=M,tkn=pose[0] if pose else None,tkr=pose[1] if pose else None,rok=(.42*k,.24,G(.5)) if (int(x*7+z*3)%2) else None,**o)
        h=1.25 if pose=='kakek' else .75 if pose=='duduk' else t
        s.elips((0,(.72*h if pose!='duduk' else .5),.17*k),(.05,.05,.03),M=M,id=41,**E_(14))
    tidur(1.2,-20.6,172,1.62,'kakek');tidur(-1.0,-18.6,190,1.68);s.elips((0,1.64,.0),(.1,.07,.11),M=T@M_((-1.0,yD,-18.6),190),id=11,**G(.05))
    tidur(-2.5,-19.2,175,1.35,(None,(.3,.62,.05)));tidur(-3.05,-19.2,178,1.32,((-.26,.62,.05),None));tidur(-1.75,-18.0,186,1.7,'ayam')
    r=R_(6)
    for i in range(34):
        x=r.uniform(-4.2,4.2);z=r.uniform(-17.2,-14.4)
        if i>15: x=r.choice([-1,1])*r.uniform(4.75,5.15);z=r.uniform(-13,16)
        tidur(x,z,180+r.uniform(-50,50),r.uniform(1.1,1.75),'duduk' if r.random()<.4 else 0)
    # kapal selam 7 m -> buatan sendiri, 3,2 m, lampu menyorot ke geladak
    cam=dict(mata=(7.6,11.2,-36),ke=(.9,7.4,-14),fov=45,miring=-7);b=pindah(np.array([[-2.75,yD+.9,-19.0]]),T)[0]
    sub=dunia(cam,.2,.13,13.5);dd=b-sub;yaw=math.degrees(math.atan2(-dd[0],-dd[2]));pit=math.degrees(math.atan2(dd[1],math.hypot(dd[0],dd[2])))
    S=M_(tuple(sub),yaw,0)@M_((0,0,0),0,pit*.55,0,.5);s.model('selam',S,{5:None,1:G(.6),0:G(.7),'lain':G(.35)},id=60,buang=lambda P,i,m:np.isin(i,[47,48]))
    a=pindah(np.array([[0,-1.3,-4.3]]),S)[0];d=b-a;L=np.linalg.norm(d);d/=L;s.elips(a,(.16,.16,.16),id=61,**E_(30))
    x=n_(np.cross(d,[0,1,0]));y=np.cross(x,d);u=np.linspace(0,2*np.pi,49);rr=2.9;s.cone=(a+d*.6,d,1900,9.5,.0022);lempeng(s,a+d*.35,.13,d,id=61,**E_(12.))
    return s,dict(**cam,sky0=(.01,)*3,sky1=(.05,)*3,skyh=(.05,)*3,fog=.012,fogc=(.07,)*3,spot=s.cone),{10:[(0,0),(.36,2),(.58,3),(.8,4)],11:[(0,0),(.4,1),(.6,3)],20:[(0,0),(.3,3),(.6,4)],41:[(0,4)],60:[(0,0),(.3,3),(.7,4)],61:[(0,4)],62:[(0,0)],80:[(0,0),(.34,2)],-1:[(0,0),(.26,2),(.5,3),(.7,4)]},1.6
def p13():
    s=Adegan()
    def salju(X,Z):
        y=.03*np.sin(X*.7)*np.sin(Z*.5)+np.where(Z>60,(Z-60)*.05,0);
        for cx,cz,a,b,g in((1.25,1.55,.78,.66,.1),(-.95,1.25,.92,.92,0)):
            t=np.arctan2(Z-cz,X-cx);rr=np.hypot((X-cx)/a,(Z-cz)/b);q=1+(.1*np.sin(t*2+.6)+.07*np.sin(t*3) if g else 0);e=(rr-q)*a;buka=1 if g else np.clip((np.abs(np.angle(np.exp(1j*(t+1.95))))-.13)/.06,0,1);y=y+buka*(-.085*np.exp(-(e/.06)**2)+.04*np.exp(-((abs(e)-.12)/.045)**2))
        return y
    medan(s,np.linspace(-4,4,420),np.linspace(-2.6,4.5,380),salju,id=80,**G(.85));medan(s,np.linspace(-260,260,140),np.linspace(4.45,300,140),salju,id=80,**G(.85))
    medan(s,np.linspace(-60,60,60),np.linspace(-14,-2.6,10),salju,id=80,**G(.85))
    for x0,x1 in((-4,-260),(4,260)): medan(s,np.sort(np.linspace(x0,x1,60)),np.linspace(-3,4.6,8),salju,id=80,**G(.85))
    # Penjaga di kanan (-x), membungkuk ke kiri dan ke arah kita
    P=M_((-2.1,0,1.85),136);cz=np.array([-.95+.92*math.cos(-1.95),.0,1.25+.92*math.sin(-1.95)]);w=np.linalg.inv(P)@np.append(cz+[0,.05,0],1);w=w[:3];C=np.array([0,1.42,1.05]);ar=n_(w-C);tg=w-ar*.33
    penjaga(s,P,3.55,pinggul=(0,1.66,-.2),dada=tuple(C),kepala=(-.06,1.0,1.5),tkr=tuple(tg),skr=(1,.6,-.2),tkn=(-.62,.95,.75),skn=(-1,0,-.5),kkn=(-.34,.12,-.25),kkr=(.3,.12,.3),lkn=(-.3,0,1),lkr=(.3,0,1),tangan_k=dict(kr=(tuple(ar),(0,-.3,-1),.02),kn=((0,-1,.2),(1,0,0),.14)))
    # Bayu di kiri, di belakang lingkarannya
    B=M_((1.75,.0,2.75),-142+360);H=(0,1.5,.22);orang(s,1.72,M=B,pinggul=(0,.92,-.03),dada=(0,1.28,.1),kepala=H,tkn=(-.34,.82,.28),tkr=(.34,.84,.26),skn=(-.6,0,-1),skr=(.6,0,-1),kkn=(-.13,.1,.06),kkr=(.13,.1,-.1),tangan_k=dict(kn=((-.1,-.7,.7),(.3,.5,1),.18),kr=((.1,-.7,.7),(-.3,.5,1),.18)),baju=G(.24),kulit=G(.6),id=20);topi(s,H,B,a=.13);s.kotak((-.15,1.44,.17),(-.11,1.51,.24),M=B,id=23,**G(.7))
    r=R_(9)
    for i in range(46):
        x=-15+i*.66+r.uniform(-.2,.2);z=17+r.uniform(-.8,1.6);t=r.uniform(1.5,1.82);M=M_((x,0,z),180+r.uniform(-15,15));k=t/1.7;orang(s,t,M=M,tebal=r.uniform(1.2,1.5),rok=(.5*k,.27,G(.1)),baju=G(.1),kulit=G(.4),rambut=G(.08),id=24);s.elips((0,1.72*k,0),(.13*k,.1*k,.13*k),M=M,id=24,nu=10,nv=6,**G(.12))
    M=M_((3.9,0,12.2),172);orang(s,1.85,M=M,tebal=1.2,tkn=(-.62,1.05,.1),tkr=(.62,1.05,.1),baju=G(.14),kulit=G(.5),id=24);s.elips((0,1.84,0),(.125,.13,.13),M=M,id=25,**G(.6))
    M=M_((2.0,0,15),180);s.kotak((.1,.75,.15),(.5,1.0,.45),M=M,id=25,**G(.6))
    for x,z,h in((-12,26,9),(-17,24,11),(12,27,10),(17,25,8),(7,34,11)):
        s.kapsul((x,0,z),(x+.3,h*.6,z),.2,.1,id=26,**G(.1))
        for j in range(9): a=r.uniform(0,6.28);y=h*(.35+.06*j);s.kapsul((x+.2,y,z),(x+.2+math.cos(a)*h*.28,y+h*.2,z+math.sin(a)*.8),.06,.015,id=26,nu=6,**G(.1))
    s.kotak((-9.5,2.5,15),(-5.8,2.62,17),id=26,**G(.3))
    for x in(-9.4,-5.9): s.kotak((x-.05,0,16.8),(x+.05,2.5,16.9),id=26,**G(.1))
    for j,(z,H_,f,g) in enumerate(((330,95,.02,.45),(700,300,.009,.55),(1300,640,.005,.7))):
        x=np.linspace(-2.2*z,2.2*z,180);y=H_*(.5+.28*np.sin(x*f+j*2.1)+.2*abs(np.sin(x*f*2.3+j))+.08*np.sin(x*f*6));s.jala(np.stack([np.stack([x,0*x-30,0*x+z],-1),np.stack([x,y,0*x+z],-1)]),None,id=81+j,**G(g))
    return s,dict(mata=(1.5,4.9,-4.9),ke=(-.35,.8,2.9),fov=44,miring=-8,sky0=(.7,)*3,sky1=(.6,)*3,skyh=(1.3,)*3,sun=(-.85,.36,-.3),sunc=(3.2,)*3,sunr=.015),{80:[(0,1),(.62,3),(.72,4)],81:[(0,1)],82:[(0,1),(.7,3)],83:[(0,3)],-1:[(0,3),(.74,4)],40:[(0,2),(.52,2),(.66,3),(.82,4)],41:[(0,3),(.6,4)],20:[(0,0),(.42,1),(.62,3),(.78,4)],23:[(0,4)],22:[(0,4)],24:[(0,0),(.5,1),(.68,3)],25:[(0,3)],26:[(0,0),(.55,1)]},.62
def p14():
    s=Adegan();T=M_((-20.3,3.4,31),-33,0,12,1);s.model('teratai',T,{2:G(.04),12:G(.4),'lain':lambda:0} if 0 else (lambda m:G(.04) if m==2 else G(.26)),id=10,buang=lambda P,i,m:np.isin(m,[11,12]))
    s.quad((-700,0,-60),(700,0,-60),(700,0,900),(-700,0,900),id=80,alb=(.8,)*3,tipe=3)
    # ibu, 1,52 m; puncak kepalanya setinggi dagu Bayu (1,74 m). ibu di kanan (-x) menghadap +x
    I=M_((-.52,0,.12),78);k=1.52/1.7;orang(s,1.52,M=I,tebal=.92,pinggul=(0,.83,0),dada=(0,1.2,.03),kepala=(0,1.41,.1),tkn=(-.02,1.02,.44),skn=(-1,-.25,.35),tkr=(.02,1.02,.47),skr=(1,-.25,.35),tangan_k=dict(kn=((1,0,.05),(0,0,-1),-.1),kr=((-1,0,.05),(0,0,-1),-.1)),baju=G(.72),kulit=G(.6),rok=(.13,.2,G(.18)),rambut=G(.05),id=20)
    s.kapsul((0,1.42,-.02),(0,1.02,-.13),.085,.05,M=I,id=21,**G(.05))
    for y,rr in((1.02,.165),(1.13,.18)):
        a=np.linspace(0,2*np.pi,25);P=np.stack([rr*np.cos(a),0*a+y+.03*np.sin(a),.02+rr*.85*np.sin(a)],-1)
        for m,n in zip(P[:-1],P[1:]): s.kapsul(m,n,.045,M=I,nu=8,nv=3,id=22,**G(.85))
    B=M_((.56,0,.0),-82);H=(0,1.58,.07);orang(s,1.74,M=B,pinggul=(0,.94,0),dada=(0,1.34,0),kepala=H,tkn=(.07,1.24,.2),skn=(-1,-.5,0),tkr=(.3,.84,.1),skr=(.5,0,-1),tangan_k=dict(kn=((1,.1,.1),(0,0,-1),.05),kr=((0,-1,.1),(-1,0,0),0)),baju=G(.24),kulit=G(.6),rambut=G(.06),id=23);s.elips((.31,.66,.13),(.11,.14,.13),M=B,id=24,**G(.16));s.kapsul((.3,.6,.05),(.3,.42,.03),.04,M=B,id=24,**G(.16))
    for x,z,t,y in((3.6,13,1.7,150),(2.5,12.7,1.3,160),(2.05,12.7,1.3,200),(1.2,13.4,1.62,120),(4.6,13.6,1.58,210)): orang(s,t,M=M_((x,0,z),y),baju=G(.2),kulit=G(.5),rambut=G(.06),rok=(.3*t/1.7,.24,G(.15)) if t<1.65 else None,id=25)
    r=R_(3)
    for i in range(260):
        x=r.uniform(14,90);z=24+x*.55+r.uniform(0,60);R_h=r.uniform(3,7);y=r.uniform(1,10+x*.28);s.elips((x,y,z),(R_h,R_h*.7,R_h),id=70,nu=9,nv=6,**G(.14))
    for i in range(7): s.elips((r.uniform(-300,300),r.uniform(60,210),700),(r.uniform(60,140),r.uniform(6,14),10),id=71,**E_(1.6,.5))
    return s,dict(mata=(.5,.28,-5.6),ke=(-.35,2.35,1.5),fov=58,miring=5,sky0=(.8,)*3,sky1=(.75,)*3,skyh=(1.7,)*3,sun=(.72,.3,.62),sunc=(3.4,)*3,sunr=.02),{80:[(0,1),(.5,3),(.68,4)],-1:[(0,4)],71:[(0,4)],10:[(0,0),(.4,1),(.66,3)],20:[(0,0),(.36,1),(.56,3),(.68,4)],22:[(0,3),(.6,4)],21:[(0,0)],23:[(0,0),(.4,1),(.6,3),(.76,4)],24:[(0,0),(.55,3)],25:[(0,0)],26:[(0,0)],70:[(0,2)]},.62
def p15():
    s=Adegan();cp=np.array([0,1.6,-2.1]);cc=np.array([0,1.05,-4.6])
    RP=M_((0,0,0),-7,0,52);RC=M_((0,0,0),9,0,-50);P=M_(tuple(np.array([1.17,0,0])-RP[:3,:3]@cp),-7,0,52);C=M_(tuple(np.array([-.84,.12,.1])-RC[:3,:3]@cc),9,0,-50)
    KP=lambda Q,i,m:(i==6)|(i==1)&(Q[:,1]>.75)&(Q[:,2]>-3.5)&(Q[:,2]<-1)&(abs(Q[:,0])<.95)
    s.model('pipit',P,{0:G(.75),6:G(.28),5:dict(alb=(.96,)*3,tipe=1),3:G(.3),7:G(.1),'lain':G(.6)},id=10,buang=KP)
    s.model('cole',C,{0:G(.24),1:G(.45),3:G(.3),8:G(.1),4:G(.8),'lain':G(.3)},id=11,buang=lambda Q,i,m:(Q[:,1]>.5)&(Q[:,2]>-6.3)&(Q[:,2]<-2.9)&(abs(Q[:,0])<.66));s.model('cole-orbit',C,{1:G(.35),4:G(.35),'lain':G(.3)},id=12);s.model('kaca-cole',C,{'lain':dict(alb=(.96,)*3,tipe=1)},id=13)
    sentuh=np.array([.0,.0,-.15]);ke=lambda M,p:tuple((np.linalg.inv(M)@np.append(p,1))[:3]);arah=lambda M,d:tuple(M[:3,:3].T@np.array(d,float))
    for z0,rr,y0,h0 in((-3.37,.97,.9,1.38),):
        a=np.linspace(0,np.pi,24);q=pindah(np.stack([rr*np.cos(a),y0+h0*np.sin(a),0*a+z0],-1),P)
        for v,w in zip(q[:-1],q[1:]): s.kapsul(v,w,.05,nu=8,nv=3,id=14,**G(.3))
    b=P@M_((0,.95,-1.75),180);o=dict(pinggul=(0,.45,0),dada=(0,.88,.03),kkn=(-.1,.3,.8),kkr=(.1,.3,.8))
    orang(s,1.72,M=b,kepala=(.03,1.17,.1),tkr=ke(b,sentuh+[.2,0,0]),skr=(1,-.8,0),tkn=(-.2,.6,.5),tangan_k=dict(kr=(arah(b,(-1,0,0)),arah(b,(0,0,-1)),.0)),baju=G(.3),kulit=G(.7),rambut=G(.05),id=20,**o)
    c=C@M_((0,.05,-4.45),180);orang(s,1.85,M=c,tebal=1.2,kepala=(-.03,1.2,.1),tkn=ke(c,sentuh-[.16,0,0]),skn=(-1,-.8,0),tkr=(.25,.6,.5),tangan_k=dict(kn=(arah(c,(0,.9,-.3)),arah(c,(1,0,0)),.3)),baju=G(.3),kulit=G(.7),rambut=G(.5),id=21,**o)
    s.elips((-.03,1.3,.09),(.125,.11,.135),M=c,id=22,**G(.6))
    # bumi: bola besar jauh di bawah; empat rusuk cahaya ke satu titik
    Rb=6371.;s.elips((0,-Rb-430,500),(Rb,Rb,Rb),id=80,nu=400,nv=400,**G(.16));r=R_(4)
    puncak=np.array([-60,520,900.])
    for x0 in(-1150,-480,560,1250):
        a=np.array([x0,-620,1500.]);m=np.array([x0*1.05,250,1250.]);u=np.linspace(0,1,40)[:,None];q=(1-u)**2*a+2*u*(1-u)*m+u*u*puncak
        for v,w in zip(q[:-1],q[1:]): s.kapsul(v,w,7,nu=6,nv=2,id=70,**E_(3))
    s.elips(puncak,(26,26,26),id=71,**E_(10))
    for i in range(90):
        d=n_(r.normal(size=3)*[1,1,.3]+[0,.4,1]);s.elips(d*6000,(9,)*3,id=72,nu=6,nv=4,**E_(6))
    return s,dict(mata=(.0,1.25,-3.7),ke=(.04,.5,0),fov=58,miring=5,sky0=(.01,)*3,sky1=(.01,)*3,skyh=(.01,)*3,sun=(.8,.35,-.55),sunc=(5,)*3,sunr=.004),{10:[(0,0),(.34,1),(.5,3),(.68,4)],11:[(0,0),(.3,2),(.62,3)],12:[(0,0),(.4,1),(.62,3)],14:[(0,0),(.5,3)],13:[(0,0),(.5,4)],20:[(0,0),(.35,1),(.55,3),(.75,4)],21:[(0,0),(.35,1),(.55,3),(.75,4)],22:[(0,3)],80:[(0,0),(.3,2),(.62,4)],70:[(0,3)],71:[(0,4)],72:[(0,4)],-1:[(0,0)]},.8
