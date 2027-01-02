import sys;from ruang import *
G=lambda a,**k:dict(alb=(a,)*3,**k)
LT=33.0  # lantai dua belas: 11 x 3 m
def adegan(roll=74,pitch=6,yaw=13,tgt=(-6.8,34.8,-5.0),zibu=-.85,pj=3.0,naik=0.,sela=None,damar=True):
    terang=True;R0=M_((0,0,0),yaw,pitch,roll);pos=tuple(np.array(tgt)-R0[:3,:3]@np.array([0,1.74,-4.5]))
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
    orang(s,1.55,M=ibu,pinggul=(0,.93*k+J,.0),dada=(-.02,1.33*k+J,.14),kepala=(.0,1.57*k+J,.24),tkn=(-.10,1.50,.50),tkr=(.3,1.1,.26),skn=(-1,-.4,0),kkn=(-.08,.1+J,-.05),kkr=(.08,.1+J,-.2),tangan_k=dict(kn=((.0,.45,1),(0,-1,.45),.2),kr=((0,-.2,1),(0,-1,0),.05)),baju=G(.55),kulit=G(.62),rok=(.42*k+J,.27,G(.55)),rambut=G(.05),tebal=1.05,id=20,idt=25,idl=26)
    s.elips((0,1.54*k+J,.09),(.05,.05,.05),M=ibu,id=20,**G(.05));s.kapsul((.13,1.38*k+J,.12),(.17,1.12*k+J,.26),.045,.05,M=ibu,id=20,**G(.8))
    # jet Alap ukuran asli 18,1 x 13 m
    J_=M_(pos,yaw,pitch,roll);KC=lambda P,i,m:(i==0)&(P[:,1]>.5)&(P[:,2]>-6.15)&(P[:,2]<-2.5)&(abs(P[:,0])<.5)
    s.model('alap-h',J_,{0:G(.42),1:G(.85),2:dict(alb=(.93,)*3,tipe=1),3:G(.2),4:G(.6),'lain':G(.4)},id=10,buang=KC)
    s.kotak((-.46,.2,-6.1),(.46,.34,-2.6),M=J_,id=11,**G(.06));s.kotak((-.2,.3,-4.25),(.2,1.35,-4.1),M=J_,id=11,**G(.07))
    for x in (-.49,.45): s.kotak((x,.2,-6.1),(x+.04,.66,-2.6),M=J_,id=11,**G(.2))
    s.elips((0,.3,-6.0),(.25,.2,.1),M=J_,id=11,alb=(.1,)*3,emi=(6,)*3);s.kotak((-.46,.34,-4.0),(.46,.5,-2.7),M=J_,id=11,**G(.12));[s.kapsul((x0,y0,z0),(x1,y1,z1),.045,M=J_,id=14,**G(.5)) for q in (1,-1) for (x0,y0,z0),(x1,y1,z1) in zip([(q*.12,.62,-6.5),(q*.36,.58,-6.1),(q*.5,.56,-5.4),(q*.54,.56,-4.4),(q*.47,.58,-3.3),(q*.25,.66,-2.5)],[(q*.36,.58,-6.1),(q*.5,.56,-5.4),(q*.54,.56,-4.4),(q*.47,.58,-3.3),(q*.25,.66,-2.5),(0,.72,-2.2)])];s.elips((0,1.24,-4.22),(.17,.14,.09),M=J_,id=11,**G(.1)) #
    import json
    Rk=[np.array(q) for q in json.load(open(AKAR+'novel/teknis/model/alap.json'))['potongan'][1]['rings']]
    s.kotak((-.47,.2,-2.95),(.47,.8,-1.7),M=J_,id=11,**G(.07));s.kotak((-.47,.2,-6.45),(.47,.62,-6.05),M=J_,id=11,**G(.07))
    s.kaca=pindah(np.concatenate([[(1-t)*a+t*b for a,b in zip(Rk[i],Rk[i+1])] for i in range(4) for t in np.linspace(0,1,6)]).reshape(-1,3),J_)
    for q in ((Rk[0]+Rk[1])/2,Rk[3]):
        q=q[q[:,1]>.7];c=q.mean(0);a_=np.argsort(np.arctan2(q[:,1]-.7,q[:,0]));q=q[a_]
        for u,v in zip(q[:-1],q[1:]): s.kapsul(u,v,.022,M=J_,nu=6,nv=2,id=13,**G(.8))
    p=J_@M_((0,0,-4.55),180);orang(s,1.78,M=p,pinggul=(0,.48,-.02),dada=(.05,.94,.12),kepala=(.05,1.22,.15),tkr=(.33,1.36,.8),skr=(.9,-.5,.2),tkn=(-.16,.55,.5),kkn=(-.1,.3,.8),kkr=(.1,.3,.8),tangan_k=dict(kr=((.0,1,.35),(0,.35,-1),.25)),baju=G(.35),kulit=G(.75),helm=G(.72),id=21,idt=25,idl=27)
    for a in (1,-1): # lampu jet
        for q in (): s.elips(q,(.13,.13,.13),M=J_,id=12,alb=(0,0,0),emi=(9,)*3,nu=8,nv=6)
        s.elips((a*1.1,0,8.1),(.62,.62,.05),M=J_,id=12,alb=(0,0,0),emi=(1.1,)*3)
    xx=np.concatenate([np.linspace(XL,-3.5,46),np.linspace(-3.2,XR,40)]);zz=np.concatenate([np.linspace(-75,-16,40),np.linspace(-15.6,8,110),np.linspace(8.5,34,60),np.linspace(36,90,20)]);X,Z=np.meshgrid(xx,zz)
    def muka(X,Z):
        t=1/(1+np.exp(-(Z-13)/6*2.2));y=12+36*t**1.15-np.clip(Z-27,0,99)*.35
        y+=1.1*np.sin(X*.5+Z*.22)+.6*np.sin(Z*.45-X*.35)+2.0*np.sin(X*.33+1.2)*t
        y=y+13/(1+np.exp(-(X-5.)/1.3))*1/(1+np.exp((Z-16)/4))
        # lidah damar yang menelan jet dan sisi bawah balkon
        kk=1/(1+np.exp(-(Z+7.3)/.2))/(1+np.exp((Z+2.6)/.25));b=np.exp(-((Z+3.2)/4.2)**4)*np.exp(-np.clip(X+4.2,0,99)/5.5);bz=1/(1+np.exp(-(Z+6.44)/.03))*1/(1+np.exp((Z+3.56)/.03));bx=1/(1+np.exp(-(X+7.72)/.1));dl=bz/(1+np.exp((X+8.08)/.025));y2=33.28-.75*dl+bx*(.75+naik)*(1-.85*kk)+.16*np.sin(X*2.1+Z*1.3)+.2*bx*np.sin(Z*2.1-X*1.1)+bx*.3*np.maximum(0,np.sin(Z*3.1+X*.9))**2+.16*(1-bx)*np.sin(Z*5.2)*(1-dl)-.12*np.clip(X+4.5,0,99)**1.2
        jr=np.maximum(0,np.sin(Z*2.9+X*.7+.6))**2;dp=1/(1+np.exp((Z+7.0)/.18));bl=1/(1+np.exp(-(Z+1.7)/.25));y2=y2+bx*(dp*(-.55+.35*jr)+bl*(.55+.5*jr))
        dn=1/(1+np.exp((Z+6.56)/.03))*(1-bx)*1/(1+np.exp(-(Z+9.5)/.3));y2=y2+dn*(.42+.62*np.maximum(0,np.sin(X*8.6+2.2))**1.5)
        u=1/(1+np.exp(-(Z+.9)/.8));y2=y2+u*(.75+.30*np.clip(Z-.5,0,12))
        lb=1/(1+np.exp(-(Z+10.5)/.8));y2=y+(y2-y)*lb*np.exp(-np.clip(X+1.5,0,99)/6.);return np.maximum(y,y2)
    Y=muka(X,Z);R=np.stack([X,Y,Z],-1)
    if damar: s.jala(R,None,False,emiV=lambda P:np.repeat((.10+.07*np.sin(P[:,0]*2.3+P[:,2]*1.7+2*np.sin(P[:,1]*1.3)))[:,None],3,1),alb=(.86,)*3,tipe=1,id=31)
    Ri=np.stack([X,np.minimum(Y-5.5,Y*.62+8),Z],-1)
    def emi(P):
        q=np.clip((P[:,1]-8)/36,0,1);n=.5+.5*np.sin(P[:,0]*.9+P[:,1]*.55+2*np.sin(P[:,2]*.3+P[:,0]*.25));return np.repeat(((1.25*(1-q)**1.1+.12)*(.6+.55*n))[:,None],3,1)
    s.jala(Ri,None,False,emiV=emi,alb=(.3,)*3,id=30);s.J=J_;s.ibu=ibu;s.muka=muka
    # perkiraan titik tangan
    s.tI=pindah(np.array([-.3,1.36*k+J+.6,.14]),ibu);s.tG=pindah(np.array([.35,1.3,.4]),p);return s
def simpan(z,n,ex=1.2):
    a=abu(z,ex);Image.fromarray((a*255).astype(np.uint8)).save(D+n+'.png')
