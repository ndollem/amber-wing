"""Gambar 10 tanpa CX: keempat jet diganti bentuk aslinya dari game (Amber Wing, Cole, Hana, Zainab), dindingnya ditambal. python3 rapikan_10.py ASAL KELUARAN"""
import sys;from jet_tempel import *;from tambal import tambal;from PIL import ImageDraw
asal,ke=sys.argv[1:3];S=int(sys.argv[3]) if len(sys.argv)>3 else 2;A=np.asarray(Image.open(asal).convert('RGB')).astype(float);H,W=A.shape[:2];T_=D+'p10-dinding.npy'
if os.path.exists(T_):A=np.load(T_)
else:
    m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m)
    for p in([(66,640),(180,668),(244,572),(290,575),(296,625),(340,645),(390,588),(412,592),(385,680),(475,742),(470,755),(310,752),(255,778),(190,765),(190,745),(95,752),(150,700),(66,652)],[(420,682),(478,690),(478,662),(530,675),(552,668),(545,705),(585,715),(530,725),(470,735),(462,712),(420,694)],[(574,728),(605,722),(604,705),(645,705),(640,728),(662,738),(610,746)],[(662,738),(688,728),(716,745),(685,752)]):d.polygon(p,fill=255)
    d.polygon([(85,770),(100,725),(170,670),(210,700),(210,785)],fill=255);h=nd.binary_dilation(np.asarray(m)>0,iterations=9);X=np.arange(W)[None]
    def daerah(p):q=Image.new('L',(W,H),0);ImageDraw.Draw(q).polygon(p,fill=255);return np.asarray(q)>0
    dd=daerah([(0,320),(740,740),(720,788),(0,785)]);A=tambal(A,h&(X>=560),dd&(X>=540)&~h,lapis=3);A=tambal(A,h&(X<560),dd&~(h&(X<560)));np.save(T_,A)
F=.85;VX,VY=755,745;cam=dict(mata=(0,0,0),ke=(0,0,-1),f=F,cx=VX/W,cy=VY/H)
def letak(px,py,d,roll=0,yaw=0):return M_(((px-VX)/W/F*d,(VY-py)/W/F*d,-d),180+yaw,0,roll)
def urat(Q): # urat amber di sayap Amber Wing: tepi sel acak
    r=np.random.default_rng(5);c=np.stack([r.uniform(1.5,9,26),r.uniform(-4,8,26)],1);p=np.stack([abs(Q[...,0]),Q[...,2]],-1);q=p+.25*np.stack([np.sin(p[...,1]*3),np.sin(p[...,0]*4)],-1)
    d=np.sort(np.linalg.norm(q[...,None,:]-c,axis=-1),-1);return (d[...,1]-d[...,0]<.10)&(abs(Q[...,0])>1.7)
ung=[(0,PL),(.30,UN*.9+PL*.1),(.62,LI*.8+UN*.2)];put=[(0,UN),(.30,LI),(.50,KR*.9+OR*.1),(.8,KR)];tos=[(0,PL),(.28,TS),(.55,TS*.6+KR*.4)];mas=[(0,AB*.5+PL*.5),(.3,AB),(.6,OR)];gel=[(0,PL),(.5,UN)]
sel=lambda Q:np.ones(Q.shape[:2],bool)
AW={0:[(sel,put),(lambda Q:(Q[...,2]<-7.2),ung),(lambda Q:(abs(Q[...,0])>7.6),ung),(lambda Q:urat(Q)&(abs(Q[...,1])<1.),[(0,OR)])],1:put,2:[(0,OR)],3:gel,4:put,5:[(0,AB),(.35,OR),(.75,KR)],6:ung,7:gel,8:gel,9:gel,11:tos,12:mas}
biru=[(0,PL),(.25,TS),(.52,TS*.62+KR*.38),(.85,TS*.35+KR*.65)];CO={0:[(sel,biru),(lambda Q:(Q[...,2]<-7),put)],1:mas,2:[(0,OR)],3:gel,4:put,5:AW[5],6:put,7:gel,8:gel,9:gel}
HA={0:put,1:put,2:[(0,OR)],3:gel,4:put,5:AW[5],6:ung,7:gel,8:gel,9:gel};pasir=[(0,UN),(.3,AB*.6+KR*.4),(.5,OR*.45+KR*.55),(.8,KR)];ZA={0:pasir,1:mas,2:[(0,OR)],3:gel,4:put,5:AW[5],6:ung,7:gel,8:gel,9:gel}
kaca=lambda y,w,h,z0,z1:lambda s,M:s.elips((0,y,(z0+z1)/2),(w,h,(z1-z0)/2),M,nu=40,nv=24,alb=(.5,.5,.5),id=105)
ROL,YAW=[float(v) for v in os.environ.get('AW','40,0').split(',')]
DAFTAR=[('zainab',letak(697,741,270),ZA,kaca(.98,.56,.78,-6.7,-3.2),None),('hana',letak(622,730,132),HA,kaca(.58,.48,.66,-8.1,-4.5),None),('cole',letak(512,712,72,4),CO,kaca(1.05,.72,.92,-6.5,-2.7),None),('amber-wing',letak(300,672,36,ROL,YAW),AW,None,lambda P,i,m:(i>=91)&(i<=102))]
for nm,M,R,tb,bg in DAFTAR:
    z,k,Q,t,d,s=potret('p10',nm,M,cam,W*S,H*S,24,bg,tb);ada=(k>=0)&(k<13);o=warnai(k,nd.gaussian_filter(t,S),Q,R,3,.03);jauh=min(1,max(0,(-M[2,3]-41)/300));o=garis_tepi(o,ada,k,d,1.1*S if nm in('amber-wing','cole') else .6*S)
    o=campur(o,KR*.6+OR*.4,jauh*.9);A=tempel(A,o,ada,S);print(nm,ada.sum()/S/S)
Image.fromarray(A.clip(0,255).astype('uint8')).save(ke)
