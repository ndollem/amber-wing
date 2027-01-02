"""Gambar 3, cara baru: Alap asli dari game dengan kokpit lengkap dan Gilang yang duduk, dilihat dari pojok lantai balkon.
Hanya jetnya; ibu, pagar, dan damar datang dari panel cutscene dan gambar lama (balkon_susun.py)."""
import sys;from cermin_asli import *
KA=[(-6.4,.05,.86),(-6.05,.25,1.1),(-5.5,.46,1.45),(-4.4,.53,1.74),(-3.2,.43,1.48),(-2.5,.25,1.22),(-2.0,.08,1.06)]
zG=-4.25;NG=.46;TEL=(-4.9,8)
PAR=dict(roll=35,yaw=78,pitch=-11,kubah=(-8.13,35.05,-4.27),mata=(-10.7,34.7,-3.7),ke=(-7,35.2,-4.5),fov=67,miring=5,cx=.352,cy=.605)
def adegan(P):
    s=Adegan();R0=M_((0,0,0),P['yaw'],P['pitch'],P['roll']);pos=tuple(np.array(P['kubah'])-R0[:3,:3]@np.array([0,1.3,-4.4]));J=M_(pos,P['yaw'],P['pitch'],P['roll']);s.J=J
    dA,bA=-5.5,-3.62;lA,yA=rel_kulit('alap',KA,(-6.35,-2.05))
    lub=lambda Q,i,m:(i==1)|(i==0)&(Q[:,1]>.3)&(Q[:,2]>dA+.02)&(Q[:,2]<bA)&(abs(Q[:,0])<lA(Q[:,2])-.02)
    for i in range(16):
        if i!=1: s.model('alap-h',J,lambda m:G(.55),id=300+i,buang=lambda Q,j,m,i=i:lub(Q,j,m)|(j!=i))
    rangka_kaca(s,KA,lA,yA,J,(-5.45,-3.45),(-6.3,-2.1),240,r=.02)
    kokpit(s,J,zG,.44,atap('alap',.44,dA,bA),-.3,dA,bA,id=200,naik=NG,tudung_=.07)
    g,nn=normal_kubah(KA,lA,yA,TEL[0],40-1-TEL[1]);nn=n_(nn);tg=np.array([0,1.,0])*.75+np.array([0,0,-.75]);tg=n_(tg-(tg@nn)*nn);tl=g-nn*.02-tg*.1
    P1=(0,.2+NG,zG-.02);C1=(-.05,.67+NG,zG-.08);L1=(-.06,.81+NG,zG-.1)
    kl,bh=pilot(s,J,P1,C1,26,L1,G(.45),G(.4),230,1.78,.215,siku_i=(-.7,-1,.3),siku_k=(.8,-1,0),ti=tl,tk=(.03,.3+NG,zG-.46),kerah=G(.6),sabuk_=220)
    S,e,w=bh[-2];s.siku_=e;s.bahu_=S;print('pergelangan meleset',np.linalg.norm(w-tl).round(3));tangan(s,w,tg,nn,1.12,kiri=True,jari=.3,M=J,id=257,**G(.8));S,e,w=bh[2];tangan(s,w,n_([-.2,-.3,-1]),(-1,0,0),1.05,kiri=False,jari=.02,M=J,id=258,**G(.7))
    s.kepala0=np.array([-.07,.98+NG,zG-.1]);s.leher0=np.array(L1);s.elips(s.kepala0,(.135,.16,.15),M=J,id=252,nu=40,nv=26,**G(.7));s.telapak=pindah(g,J)
    s.kaca_=pindah(kubah(KA,lA,yA,(-6.33,-2.06)),J);return s
if __name__=='__main__':
    W=int(sys.argv[1]);sp=int(sys.argv[2]);nm=sys.argv[3]
    for a in sys.argv[4:]: k,v=a.split('=',1);PAR[k]=eval(v)
    KM={k:PAR[k] for k in('mata','ke','fov','miring','cx','cy')};CH=dict(sky0=(.12,)*3,sky1=(.30,)*3,skyh=(.25,)*3,sun=PAR.get('sun',(.75,.28,.1)),sunc=(2.1,)*3,sunr=.06,pantul=3)
    s=adegan(PAR);z=s.gambar(nm,W,W*3//2,sp,**KM,**CH);np.save(D+nm+'.npy',z);s.jala(s.kaca_,None,id=260,**G(.5));y=s.gambar(nm+'k',W,W*3//2,4,**KM,**CH);np.save(D+nm+'-kaca.npy',y)
    e,fw,rt,up,f,cx,cy,_,_=s.cam;H=W*3//2;yy,xx=np.mgrid[0:H,0:W]+.5;d=((xx/W-cx)[...,None]*rt+((cy-yy/H)*H/W)[...,None]*up+f*fw);d/=np.linalg.norm(d,axis=-1,keepdims=True);P_=e+d*np.minimum(z[...,4:5],200);iR=np.linalg.inv(s.J[:3,:3]).T;Q=((P_-s.J[:3,3])@iR).astype('f4');N=np.cross(np.gradient(Q,axis=1),np.gradient(Q,axis=0));N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
    np.save(D+nm+'-mat.npy',dict(Q=Q,P=P_.astype('f4'),N=N.astype('f4'),f=f*W,f1=f,mata=PAR['mata']))
    K={n:list(map(float,s.titik(p))) for n,p in(('kepala',pindah(s.kepala0,s.J)),('atas',pindah(s.kepala0+[0,.2,0],s.J)),('depan',pindah(s.kepala0+[0,0,-.2],s.J)),('leher',pindah(s.leher0,s.J)),('telapak',s.telapak),('siku',pindah(s.siku_,s.J)),('bahu',pindah(s.bahu_,s.J)))};json.dump(dict(W=W,**K),open(D+nm+'.json','w'));print({k:[round(q,2) for q in v] for k,v in K.items()})
    Image.fromarray((np.clip(z[...,:3]*.9,0,1)**(1/2.2)*255).astype('uint8')).save(D+nm+'-abu.png')
