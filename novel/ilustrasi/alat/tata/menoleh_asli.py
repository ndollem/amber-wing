"""Gambar 5, cara baru: Alap Bayu asli dari game, kamera di belakang bahu kiri Bayu (seperti panel pertama 2.1 halaman-berangkat).
Hidung jet ke kiri halaman, panel instrumen di depan pilot; Bayu memutar badan ke kanan dan menoleh ke belakang."""
import sys;from balkon_asli import *
zG=-4.2;NG=.42
PAR=dict(mata=(-1.15,1.95,-5.35),az=134,turun=12,fov=62,miring=9.5,cx=.42,cy=.53,dada=-38,sun=(.34,.28,.94))
def adegan(P):
    s=Adegan();J=M_((0,0,0),0,0,0);s.J=J;dA,bA=-5.5,-3.62;lA,yA=rel_kulit('alap',KA,(-6.35,-2.05))
    lub=lambda Q,i,m:(i==1)|(i==0)&(Q[:,1]>.3)&(Q[:,2]>dA+.02)&(Q[:,2]<bA)&(abs(Q[:,0])<lA(Q[:,2])-.02)
    for i in range(16):
        if i!=1: s.model('alap-h',J,lambda m:G(.55),id=300+i,buang=lambda Q,j,m,i=i:lub(Q,j,m)|(j!=i))
    rangka_kaca(s,KA,lA,yA,J,(-5.45,-3.45),(-6.3,-2.1),240,r=.02)
    kokpit(s,J,zG,.44,atap('alap',.44,dA,bA),-.3,dA,bA,id=200,naik=NG,tudung_=.07)
    for g in(-1,1):s.kapsul((g*.25,.50,zG-.44),(g*.25,.52,zG+.12),.065,M=J,id=205,**G(.14));s.kapsul((g*.24,.60,zG+.14),(g*.23,1.16,zG+.2),.055,M=J,id=205,**G(.14)) # tepi bantalan alas dan sandaran kursi
    s.kotak((-.25,.42,zG-.48),(.25,.53,zG+.12),M=J,id=205,**G(.14));s.kotak((-.24,.54,zG+.09),(.24,1.18,zG+.22),M=J,id=205,**G(.14))
    P1=(0,.2+NG,zG-.02);C1=(.02,.67+NG,zG-.06);L1=(.03,.81+NG,zG-.07)
    tl=np.array([-.02,.46+NG,zG-.47]);tk=np.array([.40,.74,zG-.05])
    kl,bh=pilot(s,J,P1,C1,P['dada'],L1,G(.45),G(.4),230,1.74,.235,siku_i=(-1,-.5,.2),siku_k=(.5,-1,0),ti=tl,tk=tk,kerah=G(.6),sabuk_=220)
    S,e,w=bh[-2];print('kiri',np.linalg.norm(w-tl).round(3));tangan(s,w,n_([.1,.2,-1]),(-1,.2,0),1.05,kiri=True,jari=.9,M=J,id=257,**G(.7))
    S,e,w=bh[2];print('kanan',np.linalg.norm(w-tk).round(3));tangan(s,w,n_([1,.2,0]),(0,-1,0),1.05,kiri=False,jari=.5,M=J,id=258,**G(.7))
    s.bahu={k:bh[k] for k in bh};s.kepala0=np.array([.05,.985+NG,zG-.06]);s.leher0=np.array(L1);s.elips(s.kepala0,(.13,.16,.14),M=J,id=252,nu=40,nv=26,**G(.7));s.T=[t for t in s.T if os.environ.get('BADAN') or int(t[0,-1]) not in(231,233,220,221,252,257,258)] # lengan, jaket, dan kepala dilukis kemudian; badan dan paha tinggal sebagai dasar
    for t in s.T: # tuas digeser ke depan, tepat di dalam genggaman tangan kiri
        q=t[:,:9].reshape(-1,3,3).mean((0,1))
        if int(t[0,-1])==201 and abs(q[0])<.08 and zG-.62<q[2]<zG-.4:t[:,[2,5,8]]-=.15;t[:,[1,4,7]]+=.10;t[:,[0,3,6]]-=.02
    s.kaca_=pindah(kubah(KA,lA,yA,(-6.33,-3.44)),J);return s
if __name__=='__main__':
    W=int(sys.argv[1]);sp=int(sys.argv[2]);nm=sys.argv[3]
    for a in sys.argv[4:]: k,v=a.split('=',1);PAR[k]=eval(v)
    a,t=map(math.radians,(PAR['az'],PAR['turun']));m=np.array(PAR['mata']);ke=m+np.array([math.sin(a)*math.cos(t),-math.sin(t),-math.cos(a)*math.cos(t)])
    KM=dict(mata=tuple(m),ke=tuple(ke),fov=PAR['fov'],miring=PAR['miring'],cx=PAR['cx'],cy=PAR['cy']);CH=dict(sky0=(.12,)*3,sky1=(.30,)*3,skyh=(.25,)*3,sun=PAR.get('sun',(.75,.28,.5)),sunc=(2.1,)*3,sunr=.06,pantul=3)
    s=adegan(PAR);z=s.gambar(nm,W,W*3//2,sp,**KM,**CH);np.save(D+nm+'.npy',z);s.jala(s.kaca_,None,id=260,**G(.5));y=s.gambar(nm+'k',W,W*3//2,4,**KM,**CH);np.save(D+nm+'-kaca.npy',y[...,3].astype('int16'))
    e,fw,rt,up,f,cx,cy,_,_=s.cam;H=W*3//2;yy,xx=np.mgrid[0:H,0:W]+.5;d=((xx/W-cx)[...,None]*rt+((cy-yy/H)*H/W)[...,None]*up+f*fw);d/=np.linalg.norm(d,axis=-1,keepdims=True);Q=(e+d*np.minimum(z[...,4:5],200)).astype('f4');N=np.cross(np.gradient(Q,axis=1),np.gradient(Q,axis=0));N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
    np.save(D+nm+'-mat.npy',dict(Q=Q,P=Q,N=N.astype('f4'),f=f*W,f1=f,mata=PAR['mata']))
    T=dict(kepala=s.kepala0,atas=s.kepala0+[0,.2,0],leher=s.leher0,pinggul=np.array([0,.3+NG,zG]),bahu_ki=s.bahu[-2][0],siku_ki=s.bahu[-2][1],perg_ki=s.bahu[-2][2],bahu_ka=s.bahu[2][0],siku_ka=s.bahu[2][1],perg_ka=s.bahu[2][2])
    for n,(az,el) in dict(raka=PAR.get('raka',(160,2)),ufuk=PAR.get('ufuk',(115,0))).items():b,c=math.radians(az),math.radians(el);T[n]=m+900*np.array([math.sin(b)*math.cos(c),math.sin(c),-math.cos(b)*math.cos(c)])
    K={n:list(map(float,s.titik(p))) for n,p in T.items()};json.dump(dict(W=W,**K),open(D+nm+'.json','w'));print({k:[round(q/W*1024) for q in v[:2]] for k,v in K.items()})
    Image.fromarray((np.clip(z[...,:3]*.9,0,1)**(1/2.2)*255).astype('uint8')).save(D+nm+'-abu.png')
