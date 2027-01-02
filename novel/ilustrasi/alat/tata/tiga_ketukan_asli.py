"""Gambar 15, cara baru: Pipit (kubah ganda) dan jet Cole asli dari game, condong saling bersandar; kokpit lengkap, kedua pilot duduk tegak lurus badan jetnya.
python3 tiga_ketukan_asli.py LEBAR SAMPEL NAMA k=v..."""
import sys;from cermin_asli import *
KP=[(-4.25,.36,1.3),(-3.84,.71,1.77),(-3.42,.9,2.18),(-3.01,1.02,2.5),(-2.6,1.06,2.64),(-2.19,1.09,2.72),(-1.78,1.1,2.76),(-1.36,1.08,2.69),(-.95,.96,2.4)]
SK=.85;KP=[tuple(SK*v for v in q) for q in KP] # lembar desain pipit.png: kursinya lebih besar terhadap kubah daripada di model, jadi badannya 0,85 kali
def kecilkan():
    if os.path.exists(D+'pipit-85.bin'):return
    z=np.fromfile(D+'pipit-h.bin',np.float32).reshape(-1,20);z[:,:9]*=SK;z.tofile(D+'pipit-85.bin')
KC=[(-6.5,.18,1.11),(-6.02,.49,1.53),(-5.55,.63,1.77),(-5.07,.71,1.97),(-4.6,.71,1.96),(-4.12,.66,1.89),(-3.65,.59,1.8),(-3.18,.4,1.56),(-2.75,.24,1.35)]
PAR=dict(rP=33,rC=-32,yP=1,yC=1,pP=0,pC=0,dz=0,mata=(0,1.5,-5.5),ke=(0,-.1,0),fov=29.5,miring=4,cx=.50,cy=.635,sun=(.8,.45,-.5))
def letak(R,c,t):M=np.eye(4);M[:3,:3]=R[:3,:3];M[:3,3]=np.array(t,float)-R[:3,:3]@np.array(c);return M
def adegan(P_):
    kecilkan();s=Adegan();RP=M_((0,0,0),P_['yP'],P_['pP'],P_['rP']);RC=M_((0,0,0),P_['yC'],P_['pC'],P_['rC'])
    # kubah bersentuhan di titik nol
    def sisi(n,i,R,arah,z0,z1):
        z=np.fromfile(D+n+'.bin',np.float32).reshape(-1,20).astype(float);z=z[z[:,18]==i];p=z[:,:9].reshape(-1,3);p=p[(p[:,2]>z0)&(p[:,2]<z1)];return p[np.argmax((p@R[:3,:3].T)@np.array(arah,float))]
    tp=sisi('pipit-85',3,RP,(-1,0,0),-2.1,-1.6);tc=sisi('kaca-cole',0,RC,(1,0,0),-5.0,-4.4);P=letak(RP,tp,(.012,0,0));C=letak(RC,tc,(-.012,0,P_['dz']));s.P,s.C=P,C
    w=lambda m:G(.05 if m in(8,9) else .55);lp=.70;lc=.5
    s.model('pipit-85',P,w,id=300,buang=lambda Q,i,m:(i!=0))
    for i in(1,2,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22): s.model('pipit-85',P,w,id=300+i,buang=lambda Q,j,m,i=i:(j!=i)|(j==1)&(Q[:,1]>.5)&(((Q[:,2]>-3.15)&(Q[:,2]<-.95))|((Q[:,2]>-.56)&(Q[:,2]<.98)))&(abs(Q[:,0])<lp-.02))
    za=np.fromfile(D+'cole-h.bin',np.float32).reshape(-1,20)
    for i in np.unique(za[:,18]).astype(int):
        if i in(10,11,12,19,45):continue
        s.model('cole-h',C,w,id=400+i,buang=lambda Q,j,m,i=i:(j!=i)|(j==0)&(Q[:,1]>.4)&(Q[:,2]>-5.95)&(Q[:,2]<-3.3)&(abs(Q[:,0])<lc-.02))
    if P_.get('dorong'):
      for i in(0,1,2,3,7,8,9,10,5,6,12,13): s.model('cole-orbit',C,w,id=460+i,buang=lambda Q,j,m,i=i:j!=i)
    # rangka kubah ganda Pipit: busur depan, busur tengah, dan busur kursi belakang, ditambah rel
    KB_=[tuple(SK*v for v in q) for q in((-.8,.96,2.36),(-.52,1.02,2.6),(-.25,1.08,2.81),(.03,1.08,2.82),(.3,1.06,2.78),(.58,1.04,2.71),(.85,.98,2.58),(1.12,.89,2.42),(1.4,.73,2.16))]
    for st,qs,zu in((KP,(-2.87,-.83),(-3.5,-.85)),(KB_,(-.66,1.1),(-.65,1.15))):
        ff=lambda q,st=st:np.interp(q,[k[0] for k in st],[k[1] for k in st]);yf=lambda q,ff=ff:atap('pipit-85',float(ff(q)),q-.02,q+.02,1)(q)
        for q in qs:rantai(s,lengkung(st,ff,yf,q),.034,M=P,id=241,**G(.4))
        for g in(-1,1):rantai(s,np.array([[g*ff(v),float(yf(v))+.01,v] for v in np.linspace(*zu,24)]),.04,M=P,id=241,**G(.4))
    a1=atap('pipit-85',lp,-3.15,-.95,1);ac=atap('cole',lc,-5.95,-3.3,0)
    zp=-1.9;kokpit(s,P,zp,lp,a1,.3,-3.15,-.95,id=200,naik=.32,tudung_=.1);zc=-4.55;kokpit(s,C,zc,lc,ac,.0,-5.95,-3.3,id=210,naik=.38,tudung_=.1)
    s.kotak((-lp,.3,-.56),(lp,.35,.98),M=P,id=200,**G(.05))
    for g in(-1,1):s.kotak((min(g*lp,g*(lp-.04)),.3,-.56),(max(g*lp,g*(lp-.04)),1.2,.98),M=P,id=200,**G(.06))
    ys=.85;s.kapsul((0,ys,.45),(0,ys+.95,.55),.2,M=P,id=205,**G(.15))  # kursi belakang yang kosong
    # kubah Cole: dua rangka dan rel
    f=lambda q:np.interp(q,[k[0] for k in KC],[k[1] for k in KC]);lw=lambda q:f(q);yk=lambda q:atap('cole',float(f(q)),q-.02,q+.02)(q)
    for q in(-5.75,-3.55):rantai(s,lengkung(KC,lw,yk,q),.02,M=C,id=240,**G(.4))
    for g in(-1,1):rantai(s,np.array([[g*lw(v),float(yk(v))+.01,v] for v in np.linspace(-6.3,-2.9,24)]),.026,M=C,id=240,**G(.4))
    # Bayu: kepalan KIRI (-x) di kaca; Cole: telapak KANAN (+x) di kaca
    iP,iC=np.linalg.inv(P),np.linalg.inv(C);o=np.array([0,0,0,1.]);s.ujung=np.zeros(3)
    tP=(iP@(o+[.03,.03,-.12,0]))[:3];tC=(iC@(o+[-.03,.03,-.12,0]))[:3]
    hP=.3+.34+.32+.16;P1=(0,hP,zp-.02);C1=(-.13,hP+.46,zp-.07);L1=(-.19,hP+.6,zp-.08);wP=tP-n_(tP-np.array([-.5,hP+.4,zp-.2]))*.11
    kl,bh=pilot(s,P,P1,C1,14,L1,G(.45),G(.4),230,1.74,.215,siku_i=(-.3,-1,-.3),siku_k=(.8,-1,0),ti=wP,tk=(.12,hP+.1,zp-.45),kerah=G(.6),sabuk_=220);S,e,w=bh[-2];print('Bayu kiri',np.linalg.norm(w-wP).round(3));tangan(s,w,n_(w-e),(0,0,-1),1.1,kiri=True,jari=.95,M=P,id=236,**G(.75))
    s.kP=np.array([-.23,hP+.78,zp-.08]);s.elips(s.kP,(.125,.155,.145),M=P,id=237,nu=40,nv=26,**G(.75))
    hC=.0+.34+.38+.16;nC=n_(iC[:3,:3]@np.array([1.,0,0]));gC=n_(np.array([0,1.,0])-np.array([0,1.,0])@nC*nC);wC=tC-nC*.03-gC*.09
    k2,b2=pilot(s,C,(0,hC,zc-.02),(.05,hC+.46,zc-.07),-10,(.07,hC+.6,zc-.08),G(.45),G(.4),250,1.82,.235,siku_i=(-.8,-1,0),siku_k=(.4,-1,-.3),ti=(-.12,hC+.1,zc-.45),tk=wC,kerah=G(.6),sabuk_=225);S,e,w=b2[2];print('Cole kanan',np.linalg.norm(w-wC).round(3));tangan(s,w,gC,nC,1.12,kiri=False,jari=.1,M=C,id=256,**G(.75))
    s.kC=np.array([.09,hC+.79,zc-.08]);s.elips(s.kC,(.13,.16,.15),M=C,id=257,nu=40,nv=26,**G(.75));s.bP,s.bC=bh,b2;return s
if __name__=='__main__':
    W=int(sys.argv[1]);sp=int(sys.argv[2]);nm=sys.argv[3]
    for a in sys.argv[4:]: k,v=a.split('=',1);PAR[k]=eval(v)
    KM={k:PAR[k] for k in('mata','ke','fov','miring','cx','cy')};CH=dict(sky0=(.10,)*3,sky1=(.22,)*3,skyh=(.16,)*3,sun=PAR['sun'],sunc=(2.3,)*3,sunr=.03,pantul=3)
    s=adegan(PAR);s.T=[t for t in s.T if os.environ.get('BADAN') or int(t[0,-1]) not in(231,233,234,235,236,237,251,253,254,255,256,257,*range(220,230))];z=s.gambar(nm,W,W*3//2,sp,**KM,**CH);np.save(D+nm+'.npy',z);T0=s.T
    def kaca(n,i,M,id):
        g=np.fromfile(D+n+'.bin',np.float32).reshape(-1,20).astype(float);g=g[g[:,18]==i];s.tri(pindah(g[:,:9].reshape(-1,3),M),None,id=id,**G(.5))
    yy=[]
    for n,i,M,id in(('pipit-85',3,s.P,260),('pipit-85',4,s.P,261),('kaca-cole',0,s.C,262)):
        s.T=list(T0);kaca(n,i,M,id);yy.append((s.gambar(nm+'k',W//2,W*3//4,1,**KM,**CH)[...,3]==id) if W>500 or 1 else 0)
    np.save(D+nm+'-kaca.npy',np.array(yy));s.T=T0;s.gambar(nm+'t',60,90,1,**KM,**CH)
    s.cam=s.cam[:7]+(W,W*3//2);e,fw,rt,up,f,cx,cy,_,_=s.cam;H=W*3//2;y_,x_=np.mgrid[0:H,0:W]+.5;d=((x_/W-cx)[...,None]*rt+((cy-y_/H)*H/W)[...,None]*up+f*fw);d/=np.linalg.norm(d,axis=-1,keepdims=True);Pw=(e+d*np.minimum(z[...,4:5],200)).astype('f4')
    np.save(D+nm+'-mat.npy',dict(P=Pw,MP=s.P,MC=s.C,f=f*W,f1=f,mata=PAR['mata']))
    T=dict(ujung=s.ujung,kP=pindah(s.kP,s.P),kPa=pindah(s.kP+[0,.2,0],s.P),kC=pindah(s.kC,s.C),kCa=pindah(s.kC+[0,.2,0],s.C))
    for n,b,M in(('P',s.bP,s.P),('C',s.bC,s.C)):
        for g in(-2,2):
            for q,r in zip('bsw',b[g]):T[f'{n}{g}{q}']=pindah(r,M)
    K={n:list(map(float,s.titik(p))) for n,p in T.items()};json.dump(dict(W=W,**K),open(D+nm+'.json','w'));print({k:[round(q/W*1024) for q in v[:2]] for k,v in K.items() if k in('ujung','kP','kC')})
    a=np.repeat((np.clip(z[...,:1]*.9,0,1)**(1/2.2)*255),3,-1);i=z[...,3];q=np.isin(i,(230,231,232,233));a[q]=a[q]*.6+np.array([50,30,100]);q=(i>=250)&(i<254);a[q]=a[q]*.6+np.array([20,70,90]);q=np.isin(i,(236,237,256,257));a[q]=a[q]*.5+np.array([125,80,40]);q=np.isin(i,(220,225));a[q]=(170,50,50);q=i>=400;a[q]=a[q]*.8+np.array([0,20,50]);q=(i>=300)&(i<400);a[q]=a[q]*.9+np.array([30,20,0])
    from PIL import Image as _I
    for g in yy:g=np.kron(g,np.ones((2,2)))>0;a[g&~nd.binary_erosion(g,iterations=max(1,W//400))]=(255,235,180)
    Image.fromarray(a.clip(0,255).astype('uint8')).save(D+nm+'-abu.png')
