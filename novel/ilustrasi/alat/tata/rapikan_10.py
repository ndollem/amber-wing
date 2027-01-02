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
def urat(Q): # urat amber di sayap Amber Wing: garis tipis antar sel acak, sebagian saja
    r=np.random.default_rng(5);c=np.stack([r.uniform(1.5,9,20),r.uniform(-4,8,20)],1);p=np.stack([abs(Q[...,0]),Q[...,2]],-1);q=p+.25*np.stack([np.sin(p[...,1]*3),np.sin(p[...,0]*4)],-1)
    D_=np.linalg.norm(q[...,None,:]-c,axis=-1);i=D_.argmin(-1);d=np.sort(D_,-1);return (d[...,1]-d[...,0]<.085)&(i%3>0)&(abs(Q[...,0])>1.7)
px=lambda M:-M[2,3]/F/W # satu piksel dalam meter di jarak jet itu
def garisan(Q,zs,M,ax=1.5):return np.any([abs(Q[...,2]-z)<.55*px(M) for z in zs],0)
def cat_aw(k,Q,M):
    x,y,z=abs(Q[...,0]),Q[...,1],Q[...,2];b=(k==0)|(k==4);tepi_=(x>1.6)&(z<-5.0+(x-1.3)*1.52)&b;u=(b&((z<-7.4)|(x>7.6)))|(k==6)|tepi_;T=(k==11);E=(k==12)|(k==1)&(z<-8);return {'putih':b&~u|(k==1)&(z>=-8),'ungu':u,'toska':T,'mas':E|(k==2),'kaca':k==5,'gelap':np.isin(k,(3,7,8,9))}
def cat_co(k,Q,M):
    z=Q[...,2];lb=(k==8)&(z<1.5)&(z>.5);return {'biru':(k==0)&(z>=-6.9),'putih':((k==0)&(z<-6.9))|(k==4)|(k==6),'mas':(k==1)|(k==2),'kaca':k==5,'gelap':np.isin(k,(3,7,8,9))}
def cat_ha(k,Q,M):return {'putih':np.isin(k,(0,1,4)),'ungu':k==6,'kaca':k==5,'mas':k==2,'gelap':np.isin(k,(3,7,8,9))}
def cat_za(k,Q,M):return {'pasir':np.isin(k,(0,4)),'mas':np.isin(k,(1,2)),'ungu':k==6,'kaca':k==5,'gelap':np.isin(k,(3,7,8,9))}
kaca=lambda y,w,h,z0,z1:lambda s,M:s.elips((0,y,(z0+z1)/2),(w,h,(z1-z0)/2),M,nu=40,nv=24,alb=(.5,.5,.5),id=105)
# potongan 90 sampai 102 Amber Wing adalah roda dan rumahnya, tidak ada di lembar terbangnya; 19 dan 45 Cole adalah kerucut di tengah mulut mesin
ROL=float(os.environ.get('AW','40'))
DAFTAR=[('zainab',letak(697,741,270),cat_za,kaca(.98,.56,.78,-6.7,-3.2),None),('hana',letak(622,730,132),cat_ha,kaca(.58,.48,.66,-8.1,-4.5),None),('cole',letak(512,712,72,4),cat_co,kaca(1.05,.72,.92,-6.5,-2.7),lambda P,i,m:(i==19)|(i==45)),('amber-wing',letak(300,672,36,ROL),cat_aw,None,lambda P,i,m:(i>=90)&(i<=102))]
for nm,M,cat,tb,bg in DAFTAR:
    z,k,Q,t,d,s=potret('p10',nm,M,cam,W*S,H*S,40,bg,tb,dict(sun=eval(os.environ.get('SUN','(.3,.66,-.56)')),sunc=(2.1,)*3,sunr=.05,sky0=(.10,)*3,skyh=(.22,)*3,sky1=(.34,)*3));ada=(k>=0)&(k<13);dekat=nm in('amber-wing','cole')
    o=lukis(k,t,Q,ada,d,cat(k,Q,M),(.45,-.9),S,eval(os.environ.get('TR','(.16,.84)')),1.9 if dekat else .7,.022,3,.35)
    if nm=='amber-wing':
        x=abs(Q[...,0]);r=urat(Q)&np.isin(k,(0,4))&(x<7.4)&(Q[...,2]>-5.0+(x-1.3)*1.52+.25);o[r]=o[r]*.2+C(226,132,48)*.8;g=garisan(Q,(-6.2,-1.4,1.8),M)&(x<1.25)&np.isin(k,(0,4))&ada;o[g]=o[g]*.6
    if nm in('amber-wing','cole'): # satu kilau panjang di kaca
        z0,z1,yk=(-7.,-3.4,.92) if nm=='amber-wing' else (-6.,-3.4,1.55);r=(k==5)&(Q[...,2]>z0)&(Q[...,2]<z1)&(abs(Q[...,1]-yk-.0*Q[...,2])<.09)&(Q[...,0]*1.>0);o[r]=C(253,226,170)
    if nm=='cole':
        m=(k==8)&(Q[...,2]<1.6)&(Q[...,1]>.5);b=bilah(Q,.72,2.4,4);o[m&(b<.5)]=C(40,25,36);o[m&(b>=.5)]=C(150,116,98);g=garisan(Q,(-3.4,-.6,2.6),M)&(k==0)&(abs(Q[...,0])<1.3);o[g]=o[g]*.6
    jauh=min(1,max(0,(-M[2,3]-36)/300));o=campur(o,C(238,176,104),jauh*.85);A=satukan(o,ada,A,S);print(nm,int(ada.sum()/S/S))
Image.fromarray(A.clip(0,255).astype('uint8')).save(ke)
