"""Gambar 3, rancangan ketiga (pilihan Agus: panel cutscene A, kokpit menghadap balkon).
Kamera rendah di pojok lantai balkon, menengadah. Jet berguling sampai punggung dan kokpitnya menghadap Ibu.
python3 balkon_pojok.py LEBAR SAMPEL [nama berkas]"""
import sys;from kokpit import *
POT=(-8.95,-4.45,-75)           # letak pot yang terguling dan arah mulutnya
UP=.6                         # ukuran pot: 21 cm
NAIK,GESER=4.,0.          # tinggi dinding damar di belakang ekor
LT=33.0;XL=-9.3;ZB=-5.0          # lantai balkon, dinding rumah, tengah balkon
def gedung(s,x0,x1,z0,z1,h,benih,a=.13,terang=.1,muka='xz',id=1):
    """blok gelap dengan jendela 1,5 m; muka x menghadap rumah ibu, muka z menghadap kamera"""
    s.kotak((x0,-5,z0),(x1,h,z1),id=id,**G(a));r=R_(benih)
    for l in range(6,int(h//3)):
        y=l*3
        for p0,p1,ax,q in((z0,z1,'x',x0-.05),(x0,x1,'z',z0-.05),(x0,x1,'z',z1+.05)):
            n=int((p1-p0)//3)
            for j in range(n):
                c=p0+(p1-p0)*(j+.5)/n;on=r.random()<terang;k=dict(id=3 if on else 2,alb=(.05,)*3,emi=(.5,)*3 if on else (0,)*3);P=[(c-.75,y+.9),(c-.75,y+2.35),(c+.75,y+2.35),(c+.75,y+.9)]
                s.quad(*[((q,v,u) if ax=='x' else (u,v,q)) for u,v in P],**k)
def adegan(roll=92,yaw=70,pitch=5,kubah=(-7.3,35.25,-4.45),ibu=(-8.45,-5.25,60),damar=True):
    s=Adegan();R0=M_((0,0,0),yaw,pitch,roll);pos=tuple(np.array(kubah)-R0[:3,:3]@np.array([0,1.74,-4.4]));J=M_(pos,yaw,pitch,roll);s.J=J
    gedung(s,11.5,28,-40,-6,78,5);gedung(s,11.5,30,-1,26,58,9);gedung(s,14,34,32,60,86,11);gedung(s,11,30,-80,-46,60,8);gedung(s,-8.5,7,-95,-60,64,7)
    # balkon: lantai 1,35 m, pagar 1,1 m; ujung kanan pagarnya sudah roboh ke lantai
    b0,b1=ZB-1.6,ZB+1.9;s.kotak((XL-6,LT-.18,b0-2),(XL+1.35,LT,b1+2.5),id=4,**G(.5))
    def pagar(z0,z1,M=None):
        for z in np.arange(z0+.05,z1,.13): s.kapsul((XL+1.3,LT,z),(XL+1.3,LT+1.07,z),.011,M=M,nu=6,nv=2,id=5,**G(.1))
        s.kotak((XL+1.27,LT+1.05,z0),(XL+1.34,LT+1.1,z1),M=M,id=5,**G(.12));s.kotak((XL+1.28,LT+.06,z0),(XL+1.33,LT+.1,z1),M=M,id=5,**G(.12))
    pagar(b0,ZB+.15)
    for x in np.arange(XL+.05,XL+1.3,.13): s.kapsul((x,LT,b0),(x,LT+1.07,b0),.011,nu=6,nv=2,id=5,**G(.1))
    s.kotak((XL,LT+1.05,b0-.03),(XL+1.34,LT+1.1,b0+.03),id=5,**G(.12))
    c=np.array([XL+1.3,LT,0.]);A=np.eye(4);A[:3,3]=c;B=np.eye(4);B[:3,3]=-c;pagar(ZB+.4,ZB+2.3,M=A@M_((-.1,.04,.15),-9,0,84)@B)
    # pot tanah liat yang terguling, tanahnya tumpah
    T=M_((POT[0],LT+.19*UP,POT[1]),POT[2],0,0,UP)@M_((0,0,0),0,0,-82);u=np.linspace(0,2*np.pi,28,endpoint=False)
    mulut=n_(T[:3,1])*UP;samping=np.cross(mulut,[0,1,0])
    def putar(pr,id,**k): s.jala(pindah(np.stack([np.stack([r*np.cos(u),0*u+y,r*np.sin(u)],-1) for r,y in pr]),T),None,True,id=id,**k)
    putar([(0,0),(.11,0),(.17,.28),(.195,.28),(.195,.35),(.165,.35),(.155,.1),(0,.1)],7,**G(.42))
    r=R_(2)
    for i in range(70): a=r.uniform(0,1)**.6;s.elips(tuple(np.array([POT[0],LT+.01,POT[1]])+mulut*.45+mulut*a*r.uniform(-.1,.5)+samping*a*.28*r.uniform(-1,1)),(r.uniform(.012,.032),)*3,id=8,nu=7,nv=5,**G(.06))
    for i in range(9):
        a=r.uniform(-1.3,1.3);p=np.array([POT[0],LT+.17,POT[1]])+mulut*.4;d=n_(mulut+np.array([0,.4+.6*r.random(),0])+samping*a);n=n_(np.cross(d,[0,1,0]));L=r.uniform(.3,.5)
        t=np.linspace(0,1,9)[:,None];q=p+d*t*L+np.array([0,-.35,0])*t*t*L;w=.055*np.sin(np.pi*np.clip(t*.93+.05,0,1));s.jala(np.stack([q-n*w,q,q+n*w]),None,False,id=9,**G(.3))
    s.quad((XL-3.2,LT+.004,-5.9),(XL+.9,LT+.004,-5.9),(XL+.9,LT+.004,-4.9),(XL-3.2,LT+.004,-4.9),id=6,alb=(.8,)*3)
    # cahaya dapur dari pintu kaca di belakang kamera
    s.quad((XL-5,LT,ZB-3),(XL-5,LT+2.5,ZB-3),(XL-5,LT+2.5,ZB+4),(XL-5,LT,ZB+4),id=-1,alb=(0,0,0),emi=(2.6,)*3)
    # Ibu 1,55 m, berjinjit, punggung serong ke kamera: tangan KANAN ke kokpit, tangan KIRI di pagar
    I=M_((ibu[0],LT,ibu[1]),yaw=ibu[2]);iI=np.linalg.inv(I);k=1.55/1.7;J0=.07;li=lambda p:tuple((iI@np.array([*p,1.]))[:3]);ai=lambda p:tuple(iI[:3,:3]@np.array(p,float))
    # Gilang, duduk di kursinya, miring bersama jet
    P=M_((0,0,-4.35),180);iP=np.linalg.inv(J@P);lo=lambda *q:tuple((np.linalg.inv(P)@np.array([*q,1.]))[:3]);lp=lambda p:tuple((iP@np.array([*p,1.]))[:3]);ap=lambda p:tuple(iP[:3,:3]@np.array(p,float))
    bahuI=pindah(np.array([-.19,1.34*k+J0,.1]),I);gk=np.array([-.49,1.16,-4.95]);luar=pindah(gk,J);d=n_(luar-bahuI);s.tG=luar
    sasaran=bahuI+d*.47;s.tI=sasaran+d*.1;s.jarak=np.linalg.norm(luar-s.tI)
    orang(s,1.55,M=I,pinggul=(0,.93*k+J0,0),dada=(-.02,1.33*k+J0,.07),kepala=(-.02,1.58*k+J0,.08),tkn=li(sasaran),skn=ai((0,-1,.3)),tkr=(.34,1.1,.3),skr=(1,-.4,-.3),kkn=(-.08,.1+J0,-.03),kkr=(.08,.1+J0,-.12),tangan_k=dict(kn=(ai(d),ai((0,1,-.6)),.2),kr=((0,-.1,1),(0,-1,0),.05)),baju=G(.55),kulit=G(.7),rok=(.42*k+J0,.27,G(.55)),rambut=G(.05),tebal=1.05,id=20,idt=25,idl=26)
    s.elips((-.02,1.60*k+J0,-.045),(.055,.055,.05),M=I,id=24,**G(.05));s.elips((-.02,1.60*k+J0,.05),(.088,.11,.092),M=I,id=24,**G(.05))
    s.kapsul((.13,1.40*k+J0,.13),(.15,1.44*k+J0,-.03),.045,.045,M=I,id=23,**G(.8));s.kapsul((.15,1.44*k+J0,-.03),(.17,1.02*k+J0,-.17),.05,.06,M=I,id=23,**G(.8))
    # jet Alap ukuran asli; ujung dua sirip tegak kuning
    buka=lambda Q,i,m:(i==1)|(i==0)&(Q[:,1]>.5)&(Q[:,2]>-6.15)&(Q[:,2]<-2.9)&(abs(Q[:,0])<.5);uB=lambda Q:(Q[:,1]>3.35)&(abs(Q[:,0])>1.6)
    s.model('alap-h',J,{0:G(.42),1:G(.6),3:G(.2),4:G(.5),'lain':G(.4)},id=10,buang=lambda Q,i,m:buka(Q,i,m)|uB(Q));s.model('alap-h',J,{'lain':G(.7)},id=15,buang=lambda Q,i,m:~uB(Q))
    R=cincin('alap',1)
    for q in((R[0]+2*R[1])/3,R[2]*.2+R[3]*.8): rel(s,q,.7,M=J,r=.022,id=13,**G(.6))
    s.kaca=pindah(np.concatenate([[(1-t)*a+t*b for a,b in zip(R[i],R[i+1])] for i in range(4) for t in np.linspace(0,1,6)]).reshape(-1,3),J)
    bib=[(0,.84,-6.3),(.3,.8,-6.12),(.47,.84,-5.5),(.52,.9,-4.5),(.47,.98,-3.5),(.3,1.02,-2.95),(0,1.04,-2.75)]
    for g in(-1,1):
        for a,b in zip(bib[:-1],bib[1:]): s.kapsul((g*a[0],*a[1:]),(g*b[0],*b[1:]),.03,M=J,id=13,**G(.5))
        s.kotak((min(g*.5,g*.47),.1,-6.1),(max(g*.5,g*.47),.9,-2.9),M=J,id=11,**G(.1));s.kotak((min(g*.47,g*.3),.5,-5.5),(max(g*.47,g*.3),.72,-3.9),M=J,id=11,**G(.16))
        s.kotak((min(g*1.06,g*1.9),-.54,-3.66),(max(g*1.06,g*1.9),.76,-3.65),M=J,id=17,**G(.02))
        for y in np.arange(-.5,.72,.17): s.kotak((min(g*1.06,g*1.9),y,-3.672),(max(g*1.06,g*1.9),y+.06,-3.66),M=J,id=16,**G(.5))
    s.kotak((-.5,.05,-6.1),(.5,.12,-2.9),M=J,id=11,**G(.06));s.kotak((-.48,.1,-3.9),(.48,1.0,-3.0),M=J,id=11,**G(.08));s.kotak((-.46,.45,-5.72),(.46,.9,-5.62),M=J,id=11,**G(.12))
    u=np.linspace(0,np.pi,20);s.jala(pindah(np.stack([np.stack([.46*np.cos(u),.82+.13*np.sin(u),0*u+z],-1) for z in(-6.1,-5.55)]),J),None,id=14,**G(.13))
    kursi(s,J,z=-4.1,y=.42,gel=.2)
    hk=np.array([.02,1.245,-4.42]);hL=np.array([-.38,1.12,-4.78]);w=n_(gk-hL)
    orang(s,1.78,M=J@P,pinggul=lo(0,.52,-4.3),dada=lo(-.03,.96,-4.3),kepala=lo(*hk),tkr=lo(*hL),skr=(.3,1,-.2),tkn=lo(.24,.6,-4.72),skn=(-.6,-1,0),kkn=lo(.13,.3,-5.3),kkr=lo(-.13,.3,-5.3),lkn=(0,1,0),lkr=(0,1,0),tangan_k=dict(kr=((.45,.3,.85),(.55,.8,-.1),.3)),baju=G(.36),kulit=G(.8),helm=G(.75),id=21,idt=25,idl=27)
    # wajah Gilang menoleh ke kiri, ke ibunya
    Fc=n_(np.linalg.inv(J)[:3,:3]@(bahuI+np.array([0,.3,0])-pindah(hk,J)));s.elips(hk+Fc*.075+[0,-.02,0],(.085,.085,.085),M=J,id=28,**G(.8))
    for a in(1,-1): s.elips((a*1.1,0,8.1),(.62,.62,.05),M=J,id=12,alb=(0,0,0),emi=(1.1,)*3)
    def muka(X,Z):
        """tinggi damar: merendam balkon dari luar sampai separuh pagar, menanjak di belakang jet"""
        S=lambda q:1/(1+np.exp(-np.clip(q,-50,50)))
        y=LT+.5+.16*np.sin(Z*2.3+X*.8)*np.exp(-np.clip(X+7.9,0,99)/3)+.75*S((X+3.6)/1.1)+.28*np.sin(Z*1.1-X*.9)*S((X+5)/1.)
        puncak=S((X-6.6)/.6)*(5.+NAIK*S((Z-GESER)/1.6)+1.6*np.sin(Z*.55+1.1)+.7*np.sin(Z*1.7));y=y+puncak
        y=y+.5*np.maximum(0,np.sin(Z*2.6+.4))**3*np.exp(-np.clip(X+7.9,0,99)/.35) # lidah damar di pagar
        # di celah pagar yang roboh damar sudah melimpah ke lantai balkon, berlidah bulat
        tepi=-8.30-.30*np.sin(Z*4.1+.6)**2-.22*np.sin(Z*1.9)**2;dalam=LT-.06+.24*S((X-tepi)/.05)*S((Z+4.0)/.07)+.25*S((X-tepi-.35)/.1)*S((Z+3.9)/.1)
        y=np.where(X<XL+1.36,dalam,y)
        return y
    s.muka=muka
    if damar:
        X,Z=np.meshgrid(np.concatenate([np.linspace(XL+.3,XL+1.35,60),np.linspace(XL+1.37,-2,70),np.linspace(-1.9,11.4,60)]),np.concatenate([np.linspace(-60,-13,40),np.linspace(-12.6,12,170),np.linspace(12.6,60,40)]));Y=muka(X,Z)
        s.jala(np.stack([X,Y,Z],-1),None,False,emiV=lambda P:np.repeat((.10+.07*np.sin(P[:,0]*2.3+P[:,2]*1.7+2*np.sin(P[:,1]*1.3)))[:,None],3,1),alb=(.86,)*3,tipe=1,id=31)
        emi=lambda P:np.repeat((.42+.38*np.sin(P[:,0]*.9+P[:,1]*.55+2*np.sin(P[:,2]*.3+P[:,0]*.25)))[:,None],3,1)
        s.jala(np.stack([X,Y-3.2,Z],-1),None,False,emiV=emi,alb=(.3,)*3,id=30)
    return s
OMBAK=[(.98,1.30,.30),(.97,1.05,.27),(.97,.82,.22),(.95,.62,.17),(.89,.46,.125),(.79,.385,.085),(.69,.40,.048),(.645,.475,.006)] # halaman: u, v (satuan lebar), setengah tebal
def ombak(s,k,jauh=20.):
    """ombak damar di belakang ekor: naik dari jalan, puncaknya melengkung ke arah jet"""
    from scipy.interpolate import CubicSpline as C
    O=np.array(OMBAK);t=np.linspace(0,1,len(O));c=C(t,O);T=np.linspace(0,1,90);q=c(T);d=c(T,1)[:,:2];d/=np.linalg.norm(d,axis=1,keepdims=True);n=np.stack([-d[:,1],d[:,0]],-1)
    e=np.array(k['mata'],float);a=np.linspace(-1,1,41);R=[]
    for (u,v,w),nn,tt in zip(q,n,T):
        b=[]
        for x in a:
            g=w*(1+.05*np.sin(tt*38)*(x>.5)+.07*np.sin(tt*23+1)*(x<-.5));p=np.array([u,v])+nn*x*g;j=jauh-5.*w/.3*math.sqrt(max(0,1-x*x))-.35*np.sin(x*9+tt*7)
            b.append(dunia(k,.5+p[0]-k['cx'],.5+p[1]/1.5-k['cy'],j))
        R.append(b)
    em=lambda P:np.zeros_like(P);s.jala(np.array(R),None,False,emi=(.0,)*3,alb=(.75,)*3,id=32)
    ww=np.array(R);s.T[-1][:,21:24]=np.repeat((.34+.30*np.sin(s.T[-1][:,0]*.0+np.linspace(0,1,len(s.T[-1]))*0+s.T[-1][:,1]*.9+2.2*np.sin(s.T[-1][:,2]*.55)))[:,None],3,1)
SKY=dict(sky0=(.004,)*3,sky1=(.004,)*3,skyh=(.03,)*3,sun=(-.7,.45,.1),sunc=(.5,)*3,sunr=.3)
CAM=dict(mata=(-10.9,33.7,-4.1),ke=(-7,35.1,-4.5),fov=66,miring=8,cx=.52,cy=.55)
PETA={6:[(0,1),(.3,3)],1:[(0,0),(.36,1)],2:[(0,0)],3:[(0,3)],4:[(0,0),(.36,1),(.60,3)],5:[(0,0)],7:[(0,0),(.30,1),(.60,3)],8:[(0,0)],9:[(0,2)],10:[(0,0),(.36,1),(.60,3),(.78,4)],110:[(0,1),(.20,3),(.62,4)],15:[(0,4)],115:[(0,4)],16:[(0,3)],17:[(0,0)],11:[(0,0)],12:[(0,4)],13:[(0,3),(.3,4)],14:[(0,1),(.5,3)],20:[(0,1),(.36,3),(.50,4)],26:[(0,3),(.42,4)],25:[(0,4)],28:[(0,3),(.35,4)],24:[(0,0)],23:[(0,3)],21:[(0,1),(.45,3)],27:[(0,1),(.3,3)],30:[(0,1),(.40,3),(.80,4)],31:[(0,1),(.40,3),(.80,4)],32:[(0,1),(.44,3),(.84,4)],101:[(0,1),(.5,3)],105:[(0,1)],104:[(0,3)],-1:[(0,0)]}
def isi(z,s):
    """lubang kecil di dalam damar diisi dari damar terdekat"""
    from scipy import ndimage as nd
    H,W=z.shape[:2];lb,_=nd.label(z[...,3]==-1);uk=np.bincount(lb.ravel());k=(z[...,3]==-1)&(uk[lb]<H*W*.02)
    ix=nd.distance_transform_edt(~np.isin(z[...,3],(30,31)),return_indices=True)[1];z=z.copy();z[k]=z[ix[0],ix[1]][k];return z
def cetak(z,s,ex=1.5,butir=.09):
    """lima tinta: garis panel jet, bagian yang terendam damar lebih terang, garis tipis kaca kokpit"""
    from balkon_kokpit import garis,lok;from scipy import ndimage as nd;from scipy.spatial import ConvexHull;from PIL import ImageDraw
    z=z.copy();H,W=z.shape[:2];ids=z[...,3].astype(int);P,Q=lok(z,s);e=np.asarray(s.cam[0]);jet=np.isin(ids,(10,15))
    dr=e-P;jr=np.linalg.norm(dr,axis=-1,keepdims=True);dr/=jr;m=np.full(ids.shape,-9.)
    for q in np.linspace(0,3.2,25):
        p_=P+dr*q;ok=p_[...,0]>XL+.3;m=np.maximum(m,np.where(ok,s.muka(p_[...,0],p_[...,2])-p_[...,1],-9))
    tel=nd.median_filter((m>.01)&np.isin(ids,(1,2,3,4,5,10,15,16,17,12)),3)
    kode={10:110,15:115,1:101,2:101,3:101,5:105,4:104,16:110,17:101};z2=z.copy()
    for a_,b_ in kode.items(): z2[...,3][tel&(ids==a_)]=b_
    z2[...,:3]=nd.median_filter(z2[...,:3],size=(3,3,1));im=np.asarray(retro(z2,ex,peta=PETA,butir=butir)).astype(int);idx=np.argmin(((im[...,None,:]-TINTA)**2).sum(-1),-1)
    L,K=garis(Q,np.clip(z[...,4]/(s.cam[4]*W)*1.15,.005,.05));d=(ids==10)&L;idx[d]=np.where(tel[d],np.array([1,0,0,1,3])[idx[d]],np.array([1,0,0,1,3])[idx[d]]);d=(ids==10)&K;idx[d]=np.array([1,3,3,1,3])[idx[d]]
    tb=np.clip(z[...,4]/(s.cam[4]*W)*3,.006,.03);ub=np.isin(ids,(4,6))&(z[...,4]<5.5)&((((P[...,0]-XL)%.5)<tb)|((P[...,2]%.5)<tb));idx[ub]=np.array([0,0,0,1,3])[idx[ub]]
    d=(ids==25)&(Q[...,1]<.8)&(abs(Q[...,0])<.6)&(Q[...,2]>-6)&(Q[...,2]<-3);idx[d]=1
    # tepi damar di jet, pagar, dan gedung: satu garis terang
    t=max(1,W//300);idx[nd.binary_dilation(tel,iterations=t)&~tel&np.isin(ids,(4,5,10,15,16,17))]=4
    jd=nd.binary_opening(nd.median_filter(jet,5),iterations=2);idx[jd&~nd.binary_erosion(jd,iterations=max(1,W//420))&tel]=1
    uj=np.isin(ids,(15,));idx[uj&~nd.binary_erosion(uj,iterations=max(1,W//300))]=0;idx[nd.binary_dilation(uj,iterations=max(1,W//250))&~uj&np.isin(ids,(30,31,1,2,3))]=0
    # ibu lepas dari jet: tepi gelap tipis
    ib=np.isin(ids,(20,23,24,25,26));g=nd.binary_dilation(ib,iterations=max(1,W//340))&~ib&np.isin(ids,(10,110,13,16,17,30,31,1,5));idx[g]=0
    rb=np.isin(ids,(24,));tr=rb&~nd.binary_erosion(rb,iterations=max(1,W//400));idx[tr&nd.binary_dilation(np.isin(ids,(10,11,13,110)),iterations=max(2,W//200))]=3 # rambut lepas dari kokpit yang gelap
    q=np.array([s.titik(p_)[:2] for p_ in s.kaca]);h=q[ConvexHull(q).vertices];u=np.arange(len(h));v=np.linspace(0,len(h),400,endpoint=False);hh=np.stack([nd.gaussian_filter1d(np.interp(v,np.append(u,len(h)),np.append(h[:,c],h[0,c])),5,mode='wrap') for c in(0,1)],-1)
    o=Image.fromarray(TINTA[idx].astype(np.uint8)).resize((W*2,H*2),0);D_=ImageDraw.Draw(o);N=ib|(ids==5)
    pt=[tuple(x*2) for x in np.vstack([hh,hh[:1]])]
    for a_,b_ in zip(pt[:-1],pt[1:]):
        x,y=int(a_[0]//2),int(a_[1]//2)
        if 0<=x<W and 0<=y<H and not N[y,x]: D_.line([a_,b_],fill=tuple(int(c) for c in TINTA[4]),width=max(2,W//200))
    return o.resize((W,H),Image.LANCZOS)
def kelabu(z,s,ex=1.5):
    from scipy import ndimage as nd
    r=np.asarray(cetak(z,s,ex,butir=0).convert('L'),float)/255;return Image.fromarray(((np.clip(.66*(r-.1)/.8+.34*nd.median_filter(abu(z,ex),3),0,1)*.94+.03)*255).astype(np.uint8))
if __name__=='__main__':
    W,S=int(sys.argv[1]),int(sys.argv[2]);s=adegan();ombak(s,CAM);z=s.gambar('pj',W,W*3//2,S,**{**SKY,**CAM},pantul=3);z=isi(z,s)
    print('jarak tangan ke kaca',round(float(s.jarak),2))
    n=sys.argv[3] if len(sys.argv)>3 else 'pj';np.save('pj.npy',z);cetak(z,s).save(n+'-tinta.png',dpi=(236,236));kelabu(z,s).save(n+'.png',optimize=True)
