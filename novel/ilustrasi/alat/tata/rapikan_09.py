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
TAN=OR*.5+KR*.5;CK=AB*.75+PL*.25;UT=campur(MR,PL,.45)
def petak(Q):
    ax=abs(Q[...,0]);a=np.floor(Q[...,2]*.62+20);b=np.floor(np.where(ax>1.75,ax*.55,Q[...,1]*.8)+10);h=np.modf(np.sin(a*12.9+b*78.2)*437.5)[0]%1;return h
def sabuk(Q):
    g=abs((np.arctan2(Q[...,1],Q[...,0])*2.55)%1-.5)*2;q=(Q[...,2]-1.5)/2.1;return (abs(Q[...,0])<1.75)&(q>0)&(q<1),g,q
sel=lambda Q:np.ones(Q.shape[:2],bool);ramp=lambda c:[(0,campur(c,PL,.72)),(.26,campur(c,PL,.42)),(.46,c),(.80,campur(c,KR,.45))]
badan=[(sel,ramp(OR)),(lambda Q:petak(Q)<.22,ramp(OR*.72+KR*.28)),(lambda Q:(petak(Q)>.80),ramp(OR*.5+AB*.5)),(lambda Q:sabuk(Q)[0],ramp(UT)),(lambda Q:sabuk(Q)[0]&((sabuk(Q)[2]<.1)|(sabuk(Q)[2]>.9)|(abs(sabuk(Q)[2]-.5)<.07)),ramp(KR)),(lambda Q:sabuk(Q)[0]&(abs(sabuk(Q)[2]-.3-sabuk(Q)[1]*.4)<.1),ramp(OR)),(lambda Q:(abs(Q[...,0])<1.)&(Q[...,2]<-6.1),ramp(OR))]
gel=[(0,PL),(.5,UN)];RS={0:badan,1:ramp(OR),2:[(0,OR)],3:[(0,PL),(.3,UN),(.6,UN*.5+KR*.5)],4:[(0,UN),(.28,UN*.45+KR*.55),(.48,KR)],5:[(0,AB),(.3,TAN),(.62,KR)],6:ramp(UT),7:gel,8:gel,9:gel}
z,k,Q,t,d,s=potret('p09','mateo',M,cam,W*S,H*S,40,lambda P,i,m:(i==3)|(i==4),tambah,dict(sun=(.82,.62,.22),sunc=(1.7,)*3,sky0=(.30,.22,.14),skyh=(.5,)*3,sky1=(.6,)*3))
print('ujung',[tuple(int(v) for v in s.titik(pindah(np.array([p]),M)[0])[:2]) for p in((0,0,-6.9),(0,.6,7.5),(9.3,2.5,0),(-9.3,2.5,0),(0,-2.55,0))])
# bayangan di rumput: gelap berbutir searah batang rumput
b_=(k==90)&(d<60);P_=t/np.median(t[b_&(t>np.percentile(t[b_],60))]);P_=nd.median_filter(P_,7);by=(b_&(P_<.72)).reshape(H,S,W,S).mean((1,3));q_,n=nd.label(by>.4);by=by*np.isin(q_,1+np.nonzero(nd.sum(by,q_,range(1,n+1))>400)[0]);by=nd.gaussian_filter(by,1.2);g=bising(H,W,(1.2,4),9);m=((by+g*.16>.5)&(by>.1))[...,None];A=np.where(m,A*.28+PL*.5+TS*.22,A)
ada=(k>=0)&(k<13);q_,n=nd.label(ada);ada&=np.isin(q_,1+np.nonzero(nd.sum(ada,q_,range(1,n+1))>900)[0]);o=warnai(k,nd.gaussian_filter(t,.8*S),Q,RS,5,.045);o=garis_tepi(o,ada,k,d,1.0*S);o+=bising(H*S,W*S,1,7)[...,None]*5;A=tempel(A,o,ada,S)
# ---- Mateo: orang yang sama, bahu dan badannya 1,32 kali lebih lebar
ys,xs=np.nonzero(org);cx=633;k_=1.32;yy,xx=np.mgrid[:H,:W].astype(float);u=cx+(xx-cx)/k_;halus=nd.gaussian_filter(org.astype(float),.7);a=nd.map_coordinates(halus,[yy,u],order=1)[...,None];a=np.clip((a-.25)/.5,0,1);c=np.stack([nd.map_coordinates(A0[...,i],[yy,u],order=1) for i in range(3)],-1);h=nd.binary_dilation(a[...,0]>.5,iterations=2)[...,None]&(a<.5);A=np.where(h,A*.35+KR*.65,A);A=A*(1-a)+c*a
Image.fromarray(A.clip(0,255).astype('uint8')).save(ke)
