import sys;from ruang import *
G=lambda a,**k:dict(alb=(a,)*3,**k)
LT=33.0  # lantai dua belas: 11 x 3 m
def adegan(roll=30,pitch=6,yaw=0,pos=(0,33.9,0),hb=9.0,hp=47,z0=10,w=7.5,dekat=None,zibu=-1.0,pj=1.4,terang=False):
    s=Adegan();XL,XR=-9.3,11.5
    # dua dinding jalan
    def gedung(x0,x1,z0,z1,h,muka,a,benih,terang=.06,balkon=()):
        s.kotak((x0,-5,z0),(x1,h,z1),id=1,**G(a));r=np.random.default_rng(benih);x=x1 if muka>0 else x0;e=.05*muka
        for l in range(int(h//3)):
            y=l*3;s.kotak((min(x,x+.18*muka),y-.12,z0),(max(x,x+.18*muka),y+.12,z1),id=1,**G(a*1.25))
            nz=int((z1-z0)//3.2)
            for j in range(nz):
                zc=z0+(z1-z0)*(j+.5)/nz
                if (l,True) in [(b[0],abs(zc-b[1])<2.6) for b in balkon]: continue
                on=r.random()<terang;s.quad((x+e,y+.9,zc-.75),(x+e,y+2.35,zc-.75),(x+e,y+2.35,zc+.75),(x+e,y+.9,zc+.75),id=2 if not on else 3,alb=(.05,)*3,emi=(.55,)*3 if on else (0,)*3)
        for zq in (z0,z1): # jendela sisi ujung
            m=-1 if zq==z0 else 1
            for l in range(int(h//3)):
                for j in range(int((x1-x0)//3.2)):
                    xc=x0+(x1-x0)*(j+.5)/int((x1-x0)//3.2);on=r.random()<terang;q=zq+.05*m;s.quad((xc-.75,l*3+.9,q),(xc+.75,l*3+.9,q),(xc+.75,l*3+2.35,q),(xc-.75,l*3+2.35,q),id=2,alb=(.05,)*3,emi=(.55,)*3 if on else (0,)*3)
    ZB=-5.0
    gedung(XL-16,XL,-17,16,66,1,.16,3,.03,[(11,ZB)]);gedung(XR,XR+16,-21,19,81,-1,.13,5,.04)
    gedung(XL-18,XL-1,-52,-22,54,1,.13,7);gedung(XL-15,XL-.5,21,55,90,1,.12,8);gedung(XR+1,XR+17,-60,-26,72,-1,.12,9);gedung(XR+.5,XR+19,24,62,60,-1,.13,10)
    gedung(-7,9,95,110,75,1,.12,11)
    # balkon ibu: 3 m lebar, 1,35 m dalam, pagar 1,1 m
    b0,b1=ZB-1.5,ZB+1.5;s.kotak((XL,LT-.18,b0),(XL+1.35,LT,b1),id=4,**G(.62))
    for z in np.arange(b0+.06,b1,.14): s.kotak((XL+1.29,LT,z-.012),(XL+1.315,LT+1.07,z+.012),id=5,**G(.1))
    for z in (b0+.04,b1-.04):
        for x in np.arange(XL+.1,XL+1.3,.14): s.kotak((x-.012,LT,z-.012),(x+.012,LT+1.07,z+.012),id=5,**G(.1))
        s.kotak((XL,LT+1.05,z-.025),(XL+1.34,LT+1.1,z+.025),id=5,**G(.12))
    s.kotak((XL+1.27,LT+1.05,b0),(XL+1.34,LT+1.1,b1),id=5,**G(.12))
    s.quad((XL+.06,LT,ZB-1.55),(XL+.06,LT+2.5,ZB-1.55),(XL+.06,LT+2.5,ZB+pj),(XL+.06,LT,ZB+pj),id=6,alb=(0,0,0),emi=(7.,)*3)
    for z in (ZB-1.6,ZB+pj-1.35,ZB+pj): s.kotak((XL,LT,z),(XL+.12,LT+2.55,z+.05),id=4,**G(.3))
    # ibu, 1,55 m, jinjit, tangan KANAN di atas, tangan kiri di pagar
    ibu=M_((XL+1.05,LT,ZB+zibu),yaw=90);k=1.55/1.7;J=.07
    orang(s,1.55,M=ibu,pinggul=(0,.93*k+J,.02),dada=(-.02,1.36*k+J,.05),kepala=(-.0,1.63*k+J,.1),tkn=(-.25,1.36*k+J+.46,.3),tkr=(.3,1.1,.36),skn=(-1,.1,0),kkn=(-.08,.1+J,0),kkr=(.08,.1+J,-.03),tangan_k=dict(kn=((-.1,1,.05),(0,0,1),.3),kr=((0,-.2,1),(0,-1,0),.05)),baju=G(.55),kulit=G(.62),rok=(.42*k+J,.27,G(.55)),rambut=G(.05),tebal=1.05,id=20)
    s.elips((0,1.6*k+J,-.05),(.05,.05,.05),M=ibu,id=20,**G(.05));s.kapsul((.13,1.42*k+J,.0),(.17,1.15*k+J,.13),.045,.05,M=ibu,id=20,**G(.8))
    # jet Alap ukuran asli 18,1 x 13 m
    J_=M_(pos,yaw,pitch,roll);KC=lambda P,i,m:(i==0)&(P[:,1]>.5)&(P[:,2]>-6.15)&(P[:,2]<-2.5)&(abs(P[:,0])<.5)
    s.model('alap',J_,{0:G(.42),1:G(.85),2:dict(alb=(.93,)*3,tipe=1),3:G(.2),4:G(.6),'lain':G(.4)},id=10,buang=KC)
    s.kotak((-.46,.2,-6.1),(.46,.34,-2.6),M=J_,id=11,**G(.06));s.kotak((-.2,.3,-3.75),(.2,1.35,-3.6),M=J_,id=11,**G(.07))
    for x in (-.49,.45): s.kotak((x,.2,-6.1),(x+.04,.66,-2.6),M=J_,id=11,**G(.2))
    s.elips((0,.3,-6.0),(.25,.2,.1),M=J_,id=11,alb=(.1,)*3,emi=(1.5,)*3) # pendar panel
    import json
    Rk=[np.array(q) for q in json.load(open(AKAR+'novel/teknis/model/alap.json'))['potongan'][1]['rings']]
    for q in Rk[1:-1]:
        q=q[q[:,1]>.7];c=q.mean(0);a_=np.argsort(np.arctan2(q[:,1]-.7,q[:,0]));q=q[a_]
        for u,v in zip(q[:-1],q[1:]): s.kapsul(u,v,.022,M=J_,nu=6,nv=2,id=13,**G(.8))
    p=J_@M_((0,0,-4.05),180);orang(s,1.78,M=p,pinggul=(0,.52,0),dada=(.03,.96,.05),kepala=(.05,1.26,.1),tkr=(.3,1.34,.3),skr=(.9,-.6,.1),tkn=(-.16,.62,.5),kkn=(-.1,.35,.8),kkr=(.1,.35,.8),tangan_k=dict(kr=((.15,1,.1),(1,0,.25),.3)),baju=G(.35),kulit=G(.75),helm=G(.72),id=21)
    for a in (1,-1): # lampu jet
        for q in ((a*6.45,.33,3.2),(a*2.72,4.1,7.5)): s.elips(q,(.13,.13,.13),M=J_,id=12,alb=(0,0,0),emi=(9,)*3,nu=8,nv=6)
        s.elips((a*1.1,0,8.1),(.62,.62,.05),M=J_,id=12,alb=(0,0,0),emi=(1.1,)*3)
    # damar: satu ombak raksasa
    zz=np.concatenate([np.linspace(-75,-22,40),np.linspace(-21.5,34,150),np.linspace(36,90,30)]);xx=np.linspace(XL,XR,60);X,Z=np.meshgrid(xx,zz)
    t=1/(1+np.exp(-(Z-z0)/w*2.2));y=hb+(hp-hb)*t**1.15-np.clip((Z-z0-14),0,99)*.35
    dl,dr=X-XL,XR-X;y+=(7.5*np.exp(-dl/1.7)*np.exp(-((Z-ZB)/13)**2)+5*np.exp(-dr/2.2))*(1-.5*t)+1.1*np.sin(X*.5+Z*.22)+.7*np.sin(Z*.45-X*.35)
    y+=2.2*np.sin(X*.33+1.2)*t
    if dekat is not None: y=dekat(X,Z,y)
    R=np.stack([X,y,Z],-1)
    def emi(P):
        q=np.clip((P[:,1]-hb)/(hp-hb),0,1.1);n=.5+.5*np.sin(P[:,0]*.9+P[:,1]*.55+2*np.sin(P[:,2]*.3+P[:,0]*.25));q=np.nan_to_num(q);v=(1.05*np.clip(1-q,0,1)**1.5+.07)*(.62+.6*n);return np.repeat(v[:,None],3,1)
    s.jala(R,None,False,emiV=emi,alb=(.3,)*3,id=30);s.J=J_;s.ibu=ibu
    if terang: s.quad(*[tuple(q) for q in pindah(np.array([(-.36,.72,-.4),(.36,.72,-.4),(.33,1.5,-.4),(-.33,1.5,-.4)]),p)],id=13,alb=(0,0,0),emi=(1.5,)*3)
    # perkiraan titik tangan
    s.tI=pindah(np.array([-.3,1.36*k+J+.6,.14]),ibu);s.tG=pindah(np.array([.35,1.3,.4]),p);return s
def simpan(z,n,ex=1.2):
    a=abu(z,ex);Image.fromarray((a*255).astype(np.uint8)).save(D+n+'.png')
