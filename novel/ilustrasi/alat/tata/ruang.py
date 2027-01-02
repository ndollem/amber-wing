import numpy as np, struct, subprocess, math, os
from PIL import Image
AKAR=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../..'))+'/'
D=os.environ.get('TATA_KERJA','/tmp/tata/')
def n_(a): a=np.asarray(a,float); return a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
class Adegan:
    def __init__(s): s.T=[]
    def tri(s,P,N=None,alb=(.5,.5,.5),emi=(0,0,0),tipe=0,id=0):
        P=np.asarray(P,float).reshape(-1,3,3)
        if N is None: N=np.repeat(n_(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]))[:,None],3,1)
        N=np.asarray(N,float).reshape(-1,3,3); n=len(P)
        b=lambda c:np.broadcast_to(np.asarray(c,float),(n,3))
        s.T.append(np.concatenate([P.reshape(n,9),N.reshape(n,9),b(alb),b(emi),np.full((n,1),tipe),np.full((n,1),id)],1)); return s
    def quad(s,a,b,c,d,**k): return s.tri([[a,b,c],[a,c,d]],**k)
    def kotak(s,lo,hi,M=None,**k):
        x0,y0,z0=lo;x1,y1,z1=hi;p=np.array([[x,y,z] for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],float)
        if M is not None:p=pindah(p,M)
        for a,b,c,d in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)): s.quad(p[a],p[b],p[c],p[d],**k)
        return s
    def kapsul(s,a,b,r0,r1=None,M=None,nu=14,nv=5,**k):
        r1=r0 if r1 is None else r1;a=np.asarray(a,float);b=np.asarray(b,float)
        if M is not None:a,b=pindah(np.array([a,b]),M)
        ax=n_(b-a) if np.linalg.norm(b-a)>1e-6 else np.array([0,1.,0]);x=n_(np.cross(ax,[0,1,0] if abs(ax[1])<.9 else [1,0,0]));y=np.cross(ax,x)
        R=[];N=[]
        for c,r,t in [(a,r0,t) for t in np.linspace(-np.pi/2,0,nv)]+[(b,r1,t) for t in np.linspace(0,np.pi/2,nv)]:
            u=np.linspace(0,2*np.pi,nu,endpoint=False);d=np.cos(t)*(np.cos(u)[:,None]*x+np.sin(u)[:,None]*y)+np.sin(t)*ax;R.append(c+r*d);N.append(d)
        return s.jala(np.array(R),np.array(N),True,**k)
    def jala(s,R,N=None,tutup=False,emiV=None,**k):
        if N is None:
            du=np.gradient(R,axis=1);dv=np.gradient(R,axis=0);N=n_(np.cross(du,dv))
        if tutup:R=np.concatenate([R,R[:,:1]],1);N=np.concatenate([N,N[:,:1]],1)
        a,b,c,d=R[:-1,:-1],R[:-1,1:],R[1:,1:],R[1:,:-1];A,B,C,E=N[:-1,:-1],N[:-1,1:],N[1:,1:],N[1:,:-1]
        P=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]);Q=np.concatenate([np.stack([A,B,C],2).reshape(-1,3,3),np.stack([A,C,E],2).reshape(-1,3,3)])
        if emiV is not None: k['emi']=emiV(P.mean(1))
        return s.tri(P,Q,**k)
    def elips(s,c,r,M=None,nu=20,nv=12,**k):
        u=np.linspace(0,2*np.pi,nu,endpoint=False)[None];v=np.linspace(-np.pi/2,np.pi/2,nv)[:,None];d=np.stack([np.cos(v)*np.cos(u),np.sin(v)+0*u,np.cos(v)*np.sin(u)],-1);R=np.asarray(c)+d*np.asarray(r);N=n_(d/np.asarray(r))
        if M is not None:R=pindah(R,M);N=pindah(N,M,True)
        return s.jala(R,N,True,**k)
    def model(s,nama,M,bahan,id=10,buang=None):
        z=np.fromfile(D+nama+'.bin',np.float32).reshape(-1,20).astype(float);P=z[:,:9].reshape(-1,3,3);N=z[:,9:18].reshape(-1,3,3)
        if buang is not None:
            k=~buang(P.mean(1),z[:,18],z[:,19]);z,P,N=z[k],P[k],N[k]
        for m in np.unique(z[:,19]):
            k=z[:,19]==m;b=bahan(int(m)) if callable(bahan) else bahan.get(int(m),bahan['lain'])
            if b is None: continue
            s.tri(pindah(P[k],M),pindah(N[k],M,True),id=id,**b)
        return s
    def gambar(s,nama,W,H,spp,mata,ke,f=None,fov=None,miring=0,cx=.5,cy=.5,sky0=(.02,)*3,sky1=(.02,)*3,skyh=(.05,)*3,sun=(0,1,0),sunc=(0,0,0),sunr=.02,fog=0,fogc=(0,0,0),spot=None,pantul=5):
        T=np.concatenate(s.T).astype(np.float32);e=np.asarray(mata,float);fw=n_(np.asarray(ke,float)-e);rt=n_(np.cross(fw,[0,1,0]));up=np.cross(rt,fw);a=math.radians(miring);rt,up=rt*math.cos(a)+up*math.sin(a),up*math.cos(a)-rt*math.sin(a)
        if f is None: f=.5/math.tan(math.radians(fov)/2)
        s.cam=(e,fw,rt,up,f,cx,cy,W,H)
        with open(D+nama+'.scn','wb') as q:
            q.write(struct.pack('i',len(T)));q.write(struct.pack('44f',*e,*fw,*rt,*up,f,cx,cy,*sky0,*sky1,*skyh,*n_(sun),*sunc,sunr,fog,*fogc,*((*spot[0],*n_(spot[1]),spot[2],math.cos(math.radians(spot[3])),spot[4]) if spot else (0,)*9)));q.write(T.tobytes())
        subprocess.run([D+'trace',D+nama+'.scn',D+nama+'.f32',str(W),str(H),str(spp),str(pantul)],check=True);os.remove(D+nama+'.scn')
        return np.fromfile(D+nama+'.f32',np.float32).reshape(H,W,5)
    def titik(s,p):
        e,fw,rt,up,f,cx,cy,W,H=s.cam;d=np.asarray(p,float)-e;z=d@fw;return (cx+d@rt/z*f)*W,(cy*H-d@up/z*f*W),z
def pindah(P,M,arah=False):
    P=np.asarray(P,float);R=P@M[:3,:3].T
    return n_(R) if arah else R+M[:3,3]
def M_(pos=(0,0,0),yaw=0,pitch=0,roll=0,skala=1):
    y,p,r=map(math.radians,(yaw,pitch,roll))
    Y=np.array([[math.cos(y),0,math.sin(y)],[0,1,0],[-math.sin(y),0,math.cos(y)]]);X=np.array([[1,0,0],[0,math.cos(p),-math.sin(p)],[0,math.sin(p),math.cos(p)]]);Z=np.array([[math.cos(r),-math.sin(r),0],[math.sin(r),math.cos(r),0],[0,0,1]])
    M=np.eye(4);M[:3,:3]=Y@X@Z*skala;M[:3,3]=pos;return M
def dua(a,c,l1,l2,tekuk):
    a,c,t=map(lambda q:np.asarray(q,float),(a,c,tekuk));d=np.linalg.norm(c-a);d=min(d,(l1+l2)*.999);u=n_(c-a);c=a+u*d;x=(l1*l1-l2*l2+d*d)/(2*d);h=math.sqrt(max(0,l1*l1-x*x));w=n_(t-(t@u)*u);return a+u*x+w*h,c
def tangan(s,w,arah,muka,k=1,kiri=False,jari=.25,M=None,**o):
    """telapak: w pergelangan, arah jari, muka telapak menghadap. Jempol tangan kiri ada di kiri kalau telapaknya menghadap kita dan jarinya ke atas."""
    a=n_(arah);m=n_(np.asarray(muka,float)-(np.asarray(muka,float)@a)*a);x=np.cross(a,m)*(-1 if kiri else 1);w=np.asarray(w,float);r=.011*k
    for i,(q,l) in enumerate(zip((-.033,-.011,.011,.032),(.072,.08,.074,.058))):
        p=w+a*.095*k-x*q*k if False else w+a*.095*k+x*(-q)*k;s.kapsul(w+a*.02*k+x*(-q*.7)*k,p,.0135*k,.0125*k,M=M,**o);d=n_(a+x*(-q)*jari*14);s.kapsul(p,p+d*l*k,r,r*.85,M=M,**o)
    s.kapsul(w+a*.02*k+x*.025*k,w+a*.055*k+x*.058*k,.014*k,.012*k,M=M,**o);s.kapsul(w+a*.055*k+x*.058*k,w+a*.098*k+x*.078*k,.012*k,.01*k,M=M,**o)
def orang(s,tinggi=1.7,M=None,pinggul=None,dada=None,kepala=None,tkn=None,tkr=None,kkn=None,kkr=None,skn=(0,-1,.3),skr=(0,-1,.3),lkn=(0,0,1),lkr=(0,0,1),baju=None,kulit=None,celana=None,rambut=None,rok=None,tebal=1,helm=None,id=20,tangan_k=None,idt=None,idl=None):
    """orang menghadap +z lokal, tangan kanan di -x. semua titik dalam meter, lokal"""
    k=tinggi/1.7;baju=baju or dict(alb=(.35,)*3);kulit=kulit or dict(alb=(.6,)*3);celana=celana or baju
    P=np.array(pinggul or (0,.93*k,0),float);C=np.array(dada or P+[0,.42*k,0],float);H=np.array(kepala or C+[0,.27*k,.02*k],float);o=dict(M=M,id=id)
    u=n_(C-P);sx=np.array([1,0,0.]);
    s.kapsul(P,P+(C-P)*.5,.135*k*tebal,.13*k*tebal,**o,**baju);s.kapsul(P+(C-P)*.45,C-u*.03*k,.14*k*tebal,.155*k*tebal,**o,**baju);s.kapsul(C-sx*.13*k,C+sx*.13*k,.085*k*tebal,**o,**baju)
    s.kapsul(C,H-u*.05*k,.052*k,**o,**kulit)
    if helm:s.elips(H+[0,.02*k,0],(.145*k,.16*k,.165*k),M=M,id=idt or id,**helm)
    else:
        s.elips(H,(.078*k,.115*k,.1*k),M=M,id=id,**kulit)
        if rambut:s.elips(H+np.array([0,.025,-.02])*k,(.09*k,.115*k,.105*k),M=M,id=id,**rambut)
    for sg,t,sk,nm in((-1,tkn,skn,'kn'),(1,tkr,skr,'kr')):
        S=C+np.array([sg*.19*k*(.5+.5*tebal),-.01*k,0])
        if t is None:t=S+np.array([sg*.06,-.52,.05])*k
        e,w=dua(S,t,.28*k,.25*k,sk);ol=dict(M=M,id=idl or id);s.kapsul(S,e,.052*k*tebal,.044*k,**ol,**baju);s.kapsul(e,w,.043*k,.032*k,**ol,**baju)
        g=(tangan_k or {}).get(nm);ar=g[0] if g else n_(w-e);mk=g[1] if g else (0,0,1);tangan(s,w,ar,mk,k*1.05,kiri=sg>0,jari=g[2] if g and len(g)>2 else .12,M=M,id=idt or id,**kulit)
    if rok:
        y=np.linspace(P[1]+.1*k,rok[0],8);R=[];
        for i,q in enumerate(y):
            r=np.interp(i,[0,2,7],[.15,.2,rok[1]])*k*tebal;a=np.linspace(0,2*np.pi,24,endpoint=False);R.append(np.stack([P[0]+r*np.cos(a),0*a+q,P[2]+.85*r*np.sin(a)],-1))
        R=np.array(R);R=pindah(R,M) if M is not None else R;s.jala(R,None,True,id=id,**rok[2])
    for sg,t,lk in((-1,kkn,lkn),(1,kkr,lkr)):
        S=P+np.array([sg*.09*k,-.02*k,0])
        if t is None:t=(P[0]+sg*.1*k,.08*k,P[2])
        e,w=dua(S,t,.43*k,.42*k,lk);s.kapsul(S,e,.085*k*tebal,.06*k,**o,**celana);s.kapsul(e,w,.058*k,.042*k,**o,**(kulit if rok else celana));s.kapsul(w+np.array([0,-.03,-.03])*k,w+np.array([0,-.045,.15])*k,.042*k,.034*k,**o,**(kulit if rok else celana))
# ---------- hasil gambar
def abu(z,ex=1.,gamma=2.2):
    L=z[...,:3]@[.3,.59,.11]*ex;L=L*(1+L/9)/(1+L);return np.clip(L,0,1)**(1/gamma)
TINTA=np.array([[38,24,36],[83,56,80],[33,58,54],[222,140,48],[247,214,160]],float)
def retro(z,ex=1.,ramp=None,peta=None,butir=.09,benih=3):
    """lima tinta rata: peta[id] = daftar (batas terang, tinta 0..4)"""
    from scipy import ndimage as nd
    H,W=z.shape[:2];a=abu(z,ex);a=nd.median_filter(a,3);r=np.random.default_rng(benih);k=max(1,W/1024)
    g=nd.gaussian_filter(r.normal(0,1,(H,W)),.8*k);g/=g.std();h=nd.gaussian_filter(r.normal(0,1,(H,W)),(1.2*k,3.5*k));h/=h.std();a=a+butir*(.6*g+.5*h)*.6
    o=np.zeros((H,W),int);ids=z[...,3].astype(int);ramp=ramp or [(0,0),(.27,1),(.5,3),(.8,4)]
    for i in np.unique(ids):
        m=ids==i;R=(peta or {}).get(int(i),ramp);t=np.zeros(m.sum(),int)
        for b,c in R: t[a[m]>=b]=c
        o[m]=t
    return Image.fromarray(TINTA[o].astype(np.uint8))
