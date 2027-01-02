"""# pilot bawaan modelnya (potongan 3 dan 4) dibuang, karena Mateo masih berlari di luar
Gambar 9 tanpa CX: jet Mateo diganti bentuk aslinya dari game (gemuk, jingga, kerah putih, sayap di atas), Mateo dibuat tegap. python3 rapikan_09.py ASAL KELUARAN"""
import sys;from jet_tempel import *;from tambal import tambal;from PIL import ImageDraw
asal,ke=sys.argv[1:3];S=2;A0=np.asarray(Image.open(asal).convert('RGB')).astype(float);H,W=A0.shape[:2];X=np.arange(W)[None];Y=np.arange(H)[:,None]
def daerah(*P):
    q=Image.new('L',(W,H),0);[ImageDraw.Draw(q).polygon(p,fill=255) for p in P];return np.asarray(q)>0
jt=daerah([(375,325),(425,325),(480,385),(625,384),(640,360),(688,345),(692,388),(770,392),(812,412),(800,428),(735,442),(740,468),(615,474),(520,466),(380,420),(350,408),(395,400)],[(275,472),(380,452),(700,448),(775,456),(775,470),(560,478),(400,494),(280,486)])
L0=A0@[.3,.59,.11];org=daerah([(596,540),(612,500),(660,498),(675,540),(655,560),(658,610),(640,645),(615,645),(605,600)])&(nd.gaussian_filter(L0,1)<118);org=nd.binary_fill_holes(nd.binary_closing(org,iterations=2));lb,n=nd.label(org);org=lb==1+np.argmax(nd.sum(org,lb,range(1,n+1)))
T_=D+'p09-latar.npy'
if os.path.exists(T_):A=np.load(T_)
else:
    lub=nd.binary_dilation(jt,iterations=6);luar=daerah([(215,215),(700,175),(800,240),(850,330),(880,500),(890,800),(640,800),(600,660),(330,800),(210,760)])&~daerah([(660,255),(790,255),(790,325),(660,325)])
    gunung=Y<392-(X-355)*.16;A=A0.copy() # garis kaki gunung: kiri 392, kanan 320
    A=tambal(A,lub&~gunung,luar&~gunung&~nd.binary_dilation(org,iterations=12)&~daerah([(430,600),(640,600),(640,670),(430,670)]));A=tambal(A,lub&gunung,luar&gunung&~(lub&~gunung),lapis=4)
    A=tambal(A,nd.binary_dilation(org,iterations=5),luar&~gunung&~daerah([(430,620),(640,600),(640,670),(430,670)]),lapis=3);np.save(T_,A)
# ---- jet: kamera setinggi 5,7 m, cakrawala di y=250, 37,8 piksel tiap meter di tempat jetnya
F=.9;VX,VY=450,250;jr=float(os.environ.get('JR','29'));px=float(os.environ.get('PX','520'));yw=float(os.environ.get('YAW','-122'));cam=dict(mata=(0,5.7,0),ke=(0,5.7,-1),f=F,cx=VX/W,cy=VY/H);M=M_(((px-VX)/W/F*jr,2.55,-jr),yw)
def tambah(s,M):
    k=dict(alb=(.62,)*3);a=math.radians(34);R=np.eye(4);R[1:3,1:3]=[[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]];h=np.array([0,1.15,-2.2]);R[:3,3]=h-R[:3,:3]@h
    u=np.linspace(0,np.pi,26)[None];v=np.linspace(.02,np.pi-.02,26)[:,None];K=np.stack([.86*np.sin(v)*np.cos(u),1.1+1.0*np.sin(v)*np.sin(u)**.9,-4.0-1.9*np.cos(v)+0*u],-1);s.jala(pindah(K,M@R),id=105,**k)
    for c,r_,w in(((0,-1.2,-4.5),.30,.11),((1.35,-1.3,.9),.42,.16),((-1.35,-1.3,.9),.42,.16)):
        b=np.array([c[0],-2.55+r_,c[2]]);s.kapsul(c,b,.11,.09,M,id=103,**k);s.kapsul(b-[w,0,0],b+[w,0,0],r_*.999,None,M,nu=26,nv=2,id=109,alb=(.08,)*3)
    s.quad([-60,0,-90],[-60,0,-2],[60,0,-2],[60,0,-90],alb=(.6,)*3,id=190)
def cat(k,Q):
    x,y,z=abs(Q[...,0]),Q[...,1],Q[...,2];sb=(k==0)&(x<1.75)&(z>1.5)&(z<3.6);return {'jingga':((k==0)&~sb)|(k==1)|(k==2),'anggur':sb|(k==6),'krem':k==4,'kaca':k==5,'gelap':np.isin(k,(3,7,8,9))}
z,k,Q,t,d,s=potret('p09','mateo',M,cam,W*S,H*S,60,lambda P,i,m:(i==3)|(i==4),tambah,dict(sun=eval(os.environ.get('SUN','(.75,.62,-.2)')),sunc=(1.9,)*3,sunr=.05,sky0=(.03,)*3,skyh=(.20,)*3,sky1=(.42,)*3))
# bayangan di rumput: gelap berbutir searah batang rumput
b_=(k==90)&(d<60);P_=t/np.median(t[b_&(t>np.percentile(t[b_],60))]);P_=nd.median_filter(P_,7);by=(b_&(P_<.72)).reshape(H,S,W,S).mean((1,3));q_,n=nd.label(by>.4);by=by*np.isin(q_,1+np.nonzero(nd.sum(by,q_,range(1,n+1))>400)[0])*~daerah([(0,200),(206,200),(206,520),(0,520)])
# tepinya pecah mengikuti arah helai rumput (miring ke kanan atas), dan beberapa helai terang tetap menembus bayangan
g=nd.rotate(bising(H*2,W*2,(.7,5),9),24,reshape=False,order=1)[H//2:H//2+H,W//2:W//2+W];g/=g.std();A=campur(A,0,0);l=A@[.3,.59,.11];m=((nd.gaussian_filter(by,2.6)+g*.17>.5)&(by+nd.gaussian_filter(by,4)>.1)&~((g>1.25)&(l>150)))[...,None];A=np.where(m,np.clip(C(46,30,44)+(A-A.mean((0,1)))*.16,0,255),A)
ada=(k>=0)&(k<13);q_,n=nd.label(ada);ada&=np.isin(q_,1+np.nonzero(nd.sum(ada,q_,range(1,n+1))>900)[0]);
hl=lambda v,a,b:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1));ms=(k==1)&(abs(abs(Q[...,0])-3.1)<.9);y_=np.where(ms,(Q[...,1]-.85)*1.6,Q[...,1]);PR=np.where(np.isin(k,(0,1,4,6)),.16*hl(y_,.2,1.3)-.62*(1-hl(y_,-1.15,.25)),0.);PR=np.where(k==4,PR*.3+.12,PR) # sisi bawah badan dan mesin jatuh ke bayangan tinta
latar_=np.repeat(np.repeat(A,S,0),S,1);o=lukis(k,t,Q,ada,d,cat(k,Q),(.5,-.85),S,eval(os.environ.get('TR','(.14,.86)')),2.3,.016,5,.35,PR)
q=(k==5)&nd.binary_erosion(k==5,iterations=round(2.4*S));o[q]=o[q]*.34+latar_[q]*.52+C(52,38,18);r=q&nd.binary_dilation(k!=5,iterations=round(7*S))&~nd.binary_dilation(k!=5,iterations=round(5*S))&(np.arange(H*S)[:,None]<285*S);o[r]=C(250,222,168);e=(k==5)&~q;o[e]=o[e]*.4+C(248,218,164)*.6 # kaca kanopi: tembus, berbingkai terang
m=(k==8)&(Q[...,2]<-2.2)&(Q[...,1]>.2)&(Q[...,1]<1.5);b=bilah(Q,.35,1.4,4);o[m&(b<.5)]=C(40,25,36);o[m&(b>=.5)]=C(120,78,66) # mulut udara berbilah lurus
g=np.any([abs(Q[...,2]-v)<.5*jr/F/W for v in(-5.4,1.0)],0)&(k==0)&(abs(Q[...,0])<1.75);o[g]=o[g]*.62
B_=A.copy();A=satukan(o,ada,A,S)
# rumput di depan roda: helai tak rata dari latar menutup sedikit bagian bawahnya
r=np.random.default_rng(8);rd=((k==9)&ada).reshape(H,S,W,S).mean((1,3))>.4;lb,n=nd.label(rd)
for i in range(1,n+1):
    ys,xs=np.nonzero(lb==i)
    if len(ys)<60:continue
    b=ys.max()
    for x in range(xs.min()-2,xs.max()+3):
        h_=int(r.integers(1,6)) if r.random()<.75 else int(r.integers(5,10));y0=b-h_+1;sl=slice(y0,b+3);A[sl,min(W-1,x+1)]=B_[slice(y0+14,b+17),x]
# ---- Mateo: orang yang sama, bahu dan badannya 1,32 kali lebih lebar
ys,xs=np.nonzero(org);cx=633;k_=1.32;yy,xx=np.mgrid[:H,:W].astype(float);u=cx+(xx-cx)/k_;halus=nd.gaussian_filter(org.astype(float),.7);a=nd.map_coordinates(halus,[yy,u],order=1)[...,None];a=np.clip((a-.25)/.5,0,1);c=np.stack([nd.map_coordinates(A0[...,i],[yy,u],order=1) for i in range(3)],-1);h=nd.binary_dilation(a[...,0]>.5,iterations=2)[...,None]&(a<.5);A=np.where(h,A*.35+KR*.65,A);A=A*(1-a)+c*a
Image.fromarray(A.clip(0,255).astype('uint8')).save(ke)
