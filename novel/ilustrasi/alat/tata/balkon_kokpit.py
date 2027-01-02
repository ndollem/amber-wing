import sys
from balkon_dekat import *
from tinta_balkon import PETA,SKY
PETA={**PETA};LAMPU=dict(sun=(.35,.8,-.5),sunc=(.55,)*3,sunr=.3)
def lok(z,s):
    e,fw,rt,up,f,cx,cy,_,_=s.cam;H,W=z.shape[:2];y,x=np.mgrid[0:H,0:W]+.5
    d=((x/W-cx)[...,None]*rt+((cy-y/H)*H/W)[...,None]*up+f*fw);d/=np.linalg.norm(d,axis=-1,keepdims=True)
    P=e+d*np.minimum(z[...,4:5],500);return P,(P-s.J[:3,3])@np.linalg.inv(s.J[:3,:3]).T
def garis(Q,tb):
    """garis panel 0..1 di kulit jet: badan per cincin dan per sudut, sayap per rusuk dan tiang"""
    X,Y,Z=Q[...,0],Q[...,1],Q[...,2];ax=abs(X);badan=(ax<1.02)|(Z<-3.7);mesin=(ax>=1.02)&(ax<2.15)&~badan;sayap=~badan&~mesin
    def g(v,per,t=1.,o=0.): q=abs((v-o+per/2)%per-per/2);return q<tb*t
    th=np.arctan2(Y-.1,X);r=np.hypot(X,Y-.1)+.05
    a=badan&(g(Z,1.15)|g(Z,.77,.6,.2)&(np.sin(th*2+1)>-.3)|g(Z,.38,.45)&(abs(np.sin(th*3))<.5)|g(th*r,.55*np.pi/2.,.8)&(np.sin(Z*2.7)>-.55))
    b=mesin&(g(Z,.9,1.1)|g(Z,.9,1.,.16)|g(ax,.42,.8)&(np.sin(Z*3.5+ax)>-.2)|(Z>5.3)&g(Z,.14,.8))
    c=sayap&(g(ax,.85)|g(Z+.38*ax,.62,.8)&(np.sin(ax*4.1)>-.6)|g(Z+.12*ax,2.1,1.5,.6))
    lub=(g(Z,.115,1.)&(g(ax,.85,1.,.1)&sayap|g(ax,.42,1.,.08)&mesin))|(g(th*r,.115,1.)&badan&g(Z,1.15,1.,.09))
    # tutup palka di hidung dan punggung, kisi udara, tutup senjata
    pal=np.zeros_like(a)
    for t0,t1,z0,z1 in((.35,.95,-8.1,-7.1),(2.1,2.75,-7.9,-6.9),(.15,.75,-6.3,-5.2),(.2,.6,-4.9,-3.9),(1.2,1.95,-1.6,-.5),(1.1,2.05,.2,1.5),(1.25,1.9,2.2,3.4),(2.45,2.95,-5.8,-4.7),(1.15,1.5,-7.9,-7.2)):
        d=np.maximum(abs(th-(t0+t1)/2)*r-(t1-t0)/2*r,abs(Z-(z0+z1)/2)-(z1-z0)/2);pal|=badan&(abs(d)<tb*1.1)
        lub|=badan&(abs(d+.07)<tb*.8)&(g(th*r,.1,1.2)|g(Z,.1,1.2))&(abs(d+.07)<.02)
    for z0,z1,x0,x1 in((-2.9,-2.1,1.15,1.85),(-.9,.1,1.2,1.8),(3.2,4.2,1.0,1.6)):
        k=mesin&(Y>.3)&(Z>z0)&(Z<z1)&(ax>x0)&(ax<x1);pal|=k&g(Z,.13,1.6)
    k=badan&(Z>-.4)&(Z<3)&(abs(X)<.28);pal|=k&g(Z,.24,1.3)
    return a|b|c|pal,lub
def cetak(z,s,ex=1.5,butir=.09):
    from scipy import ndimage as nd
    z=z.copy();lb,n=nd.label(z[...,3]==-1);uk=np.bincount(lb.ravel());kc=(lb>0)&(uk[lb]<z.shape[0]*z.shape[1]*.003);ix=nd.distance_transform_edt(kc,return_indices=True)[1];z=z[ix[0],ix[1]]
    H,W=z.shape[:2];P,Q=lok(z,s);a=abu(z,ex);ids=z[...,3].astype(int);from scipy import ndimage as nd
    tb=np.clip(z[...,4]/(s.cam[4]*W)*1.15,.006,.05);L,K=garis(Q,tb);jet=ids==10
    e=np.asarray(s.cam[0]);dr=e-P;dr/=np.linalg.norm(dr,axis=-1,keepdims=True);m=np.full(ids.shape,-9.)
    for q in np.linspace(0,1.6,17): p_=P+dr*q;m=np.maximum(m,s.muka(p_[...,0],p_[...,2])-p_[...,1])
    tel=(m>.01)&np.isin(ids,(1,2,3,4,5,10,11,12));tel=nd.median_filter(tel,3);tel&=~(jet&(abs(Q[...,0])<.95)&(Q[...,2]>-7.)&(Q[...,2]<-1.)&(Q[...,1]>.12))
    z2=z.copy();z2[...,3]=np.where(tel&jet,110,np.where(tel&np.isin(ids,(1,2,3)),101,np.where(tel&(ids==4),104,np.where(tel&(ids==5),105,ids))))
    p={**PETA,10:[(0,0),(.30,1),(.56,3),(.74,4)],105:[(0,1)],110:[(0,1),(.16,3),(.7,4)],101:[(0,1),(.52,3)],104:[(0,3),(.93,4)],30:[(0,3),(.79,4)],1:[(0,0),(.40,1)],4:[(0,1)],20:[(0,0),(.25,4)],25:[(0,4)],5:[(0,0)],24:[(0,0)],26:[(0,0)],27:[(0,1)],14:[(0,4)],21:[(0,1)],13:[(0,4)],11:[(0,0)]}
    z2[...,:3]=nd.median_filter(z2[...,:3],size=(3,3,1));im=np.asarray(retro(z2,ex,peta=p,butir=butir)).copy();T=TINTA.astype(np.uint8);idx=np.argmin(((im[...,None,:].astype(int)-TINTA[None,None])**2).sum(-1),-1)
    mulut=jet&(abs(Q[...,0])>1.)&(abs(Q[...,2]+3.6)<np.maximum(.05,tb*2));mulut=nd.binary_opening(mulut,iterations=max(1,W//400));idx[mulut]=0;my=(Q[...,1]+.02)%.21;idx[mulut&(my<.085)]=1;idx[mulut&(my<np.maximum(.02,tb*.8))]=3;L=L&~mulut;K=K&~mulut
    bibir=nd.binary_dilation(mulut,iterations=max(1,W//300))&~mulut&jet&~tel;idx[bibir]=4
    sy=jet&tel&(abs(Q[...,0])>3.2)&(Q[...,1]<1.5);idx[sy]=3;m3=mulut&tel;idx[m3]=np.where(idx[m3]==0,1,np.where(idx[m3]==1,3,4))
    uj=jet&(Q[...,1]>3.3)&(Q[...,2]>5.3)&(abs(Q[...,0])>2);idx[uj]=np.where(idx[uj]==0,3,4)
    sy=jet&tel&(abs(Q[...,0])>2.1)&(Q[...,1]<1.5);K=K&~sy;jd=nd.binary_opening(nd.median_filter(jet&tel,5),iterations=2);gr=jd&~nd.binary_erosion(jd,iterations=max(1,W//360))&nd.binary_dilation(~(jet|np.isin(ids,(11,13,14,21,25,27,20,26,4,5,6))),iterations=3);idx[gr]=1
    turun=np.array([1,0,0,1,3]);d=jet&L;idx[d]=turun[idx[d]];k=jet&K;idx[k]=np.array([1,3,3,1,3])[idx[k]]
    tepi=(nd.binary_dilation(tel,iterations=max(1,W//300))&~tel&np.isin(ids,(1,2,3,4,5,10,11)));idx[tepi]=4
    # garis luar kaca kokpit
    from scipy.spatial import ConvexHull
    from PIL import ImageDraw
    q=np.array([s.titik(p_)[:2] for p_ in s.kaca]);h=q[ConvexHull(q).vertices]
    u=np.arange(len(h));v=np.linspace(0,len(h),400,endpoint=False);hh=np.stack([nd.gaussian_filter1d(np.interp(v,np.append(u,len(h)),np.append(h[:,c],h[0,c])),5,mode='wrap') for c in(0,1)],-1)
    mk=Image.new('L',(W,H));ImageDraw.Draw(mk).polygon([tuple(x) for x in hh],fill=1);dlm=np.asarray(mk)>0
    idx[dlm&~np.isin(ids,(13,20,21,25,26,27))]=0;T=np.vstack([T,[[250,206,74]]]).astype(np.uint8);idx[uj&(idx==4)]=5 if butir else 4
    tg=np.array(s.titik(s.tI)[:2]);yy,xx_=np.mgrid[0:H,0:W];dk=np.hypot(xx_-tg[0],yy-tg[1])<W*.11;idx[dk&(ids==30)&~dlm]=3
    o=Image.fromarray(T[idx]).resize((W*2,H*2),0);d=ImageDraw.Draw(o);d.line([tuple(x*2) for x in np.vstack([hh,hh[:2]])],fill=tuple(int(c) for c in TINTA[4]),width=max(2,W//190));return o.resize((W,H),Image.LANCZOS)
def abu_tata(z,s,ex=1.5):
    r=np.asarray(cetak(z,s,ex,butir=0).convert('L'),float)/255;from scipy import ndimage as nd
    a=nd.median_filter(abu(z,ex),3);return Image.fromarray(((np.clip(.66*(r-.1)/.8+.34*a,0,1)*.94+.03)*255).astype(np.uint8))
def ambil(a,k,W,S,nama='b3'):
    s=adegan(**a);z=s.gambar(nama,W,W*3//2,S,**{**SKY,**LAMPU,**k},pantul=4);return s,z
a=dict(roll=40,yaw=14,pitch=-8,tgt=(-7.3,34.95,-5.0))
K={'1':(a,dict(mata=(-7.7,41.0,-11.6),ke=(-5.75,34.0,-2.3),fov=42.8,miring=15,cy=.598))}
def halus():
    """memecah segitiga badan di sekitar kokpit supaya bukaannya rapi: alap.bin -> alap-h.bin"""
    z=np.fromfile(D+'alap.bin',np.float32).reshape(-1,20).astype(float);P=z[:,:9].reshape(-1,3,3);lo=P.min(1);hi=P.max(1)
    k=(z[:,18]==0)&(hi[:,1]>.35)&(hi[:,2]>-6.8)&(lo[:,2]<-2)&(lo[:,0]<.8)&(hi[:,0]>-.8);T=z[k]
    for _ in range(4):
        P=T[:,:9].reshape(-1,3,3);N=T[:,9:18].reshape(-1,3,3);o=[];e=((0,1),(1,2),(2,0));m=[(P[:,a]+P[:,b])/2 for a,b in e];n=[(N[:,a]+N[:,b])/2 for a,b in e]
        for a,b in(((P[:,0],m[0],m[2]),(N[:,0],n[0],n[2])),((m[0],P[:,1],m[1]),(n[0],N[:,1],n[1])),((m[2],m[1],P[:,2]),(n[2],n[1],N[:,2])),((m[0],m[1],m[2]),(n[0],n[1],n[2]))): o.append(np.hstack([*a,*b,T[:,18:]]))
        T=np.concatenate(o)
    np.vstack([z[~k],T]).astype(np.float32).tofile(D+'alap-h.bin')
if __name__=='__main__':
    if not os.path.exists(D+'alap-h.bin'): halus()
    W=int(sys.argv[1]);S=int(sys.argv[2]);N=sys.argv[3:];o=Image.new('RGB',(W*len(N),W*3))
    for i,n in enumerate(N):
        s,z=ambil(*K[n],W,S);np.save('b3-'+n,z);cetak(z,s).save(f'b3-{n}.png');abu_tata(z,s).save(f'b3-{n}-abu.png');o.paste(cetak(z,s),(i*W,0));o.paste(Image.fromarray((abu(z,1.5)*255).astype(np.uint8)).convert('RGB'),(i*W,W*3//2))
    o.save('u.png') if W<1000 else None
