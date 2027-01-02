"""Warna tinta untuk gambar 8 dari hasil cermin_asli.py: python3 cermin_tinta.py NAMA KELUARAN"""
import sys;from cermin_asli import *
nm,ke=sys.argv[1:3]
PANEL=os.environ.get('PANEL_BAYU','');KEP=(215,1060,.46,8)
for a in sys.argv[3:]: k,v=a.split('=',1);KAM[k]=eval(v)
z=np.load(D+nm+'.npy');y=np.load(D+nm+'-kaca.npy');H,W=z.shape[:2];ids=z[...,3].astype(int);kc=y[...,3].astype(int);r=np.random.default_rng(3);sk=W/1024
PL,UN,TS,OR,KR=[np.array(c,float) for c in TINTA];MR=np.array([176,52,44.]);AB=np.array([190,104,38.])
def bising(h,w,sg,n=0): q=nd.gaussian_filter(np.random.default_rng(n).normal(0,1,(h,w)),sg);return q/q.std()
bt=.55*bising(H,W,.8*sk,1)+.5*bising(H,W,(1.1*sk,3*sk),2)
# ---- arah pandang setiap titik
e=np.array(KAM['mata']);fw=n_(np.array(KAM['ke'])-e);rt=n_(np.cross(fw,[0,1,0]));up=np.cross(rt,fw);a=math.radians(KAM['miring']);rt,up=rt*math.cos(a)+up*math.sin(a),up*math.cos(a)-rt*math.sin(a);f=.5/math.tan(math.radians(KAM['fov'])/2)
X,Y=np.meshgrid((np.arange(W)+.5)/W-.5,(.5-(np.arange(H)+.5)/H)*H/W);d=n_(X[...,None]*rt+Y[...,None]*up+f*fw)
az=np.degrees(np.arctan2(d[...,0],-d[...,2]));el=np.degrees(np.arcsin(d[...,1]))
def langit(az,el,air=False):
    """langit berlapis rata: krem di cakrawala, jingga, lalu ungu; awan bertingkat; matahari rendah"""
    v=abs(el);o=np.zeros(az.shape+(3,));t=v+bt*1.3
    o[:]=KR;o[t>17]=OR;o[t>46]=UN
    def awan(n,sx,sy,b): # awan mendatar, makin tipis di dekat cakrawala
        g=bising(700,1500,(sy,sx),n)+.5*bising(700,1500,(sy*.4,sx*.3),n+1);yy=np.clip(np.log1p(v/4)*230,0,699);xx=np.clip((az+90)*7.5,0,1499);return nd.map_coordinates(g,[yy,xx],order=1)+bt*.12>b
    k=awan(11,70,11,.75);o[k&(t<=17)]=OR;o[k&(t>17)&(t<=46)]=KR;o[k&(t>46)]=OR
    k=awan(21,90,9,1.25);o[k&(v>9)]=UN
    sm=np.hypot((az-AZ)*np.cos(np.radians(el)),v-EL);o[sm+bt*.1<3.1]=OR;o[sm<2.1]=KR
    x=(az+90)*6;g=np.interp(x.ravel(),np.arange(1100),1.0+.75*np.abs(nd.gaussian_filter(r0.normal(0,1,1100),9)*8)).reshape(x.shape);o[v<g]=UN;o[v<.10]=KR if air else UN
    return o
AZ,EL=-97,3.2;r0=np.random.default_rng(6)
L=langit(az,el);r0=np.random.default_rng(6);A=langit(az,el,True);w=ids==70;o=np.where((w|(el<0))[...,None],A,L)
g=w&(bt+.3*np.sin(Y*W*.9)>1.55);o[g]=OR
# ---- benda
ab=nd.median_filter(abu(z,1.15),3);t=np.maximum(ab+.05*bt,0) # tidak boleh di bawah nol, supaya bagian gelap tidak bolong
def isi(m,R):
    for b,c in R: o[m&(t>=b)]=c
P=e+d*np.where(z[...,4]>1e6,0,z[...,4])[...,None] # letak setiap titik di dunia, untuk cat pesawatnya
tot=bising(600,900,26,51);loreng=nd.map_coordinates(tot,[np.clip(P[...,1]*60+300,0,599),np.clip(-P[...,2]*60+60,0,899)],order=1)+.12*bt
isi((ids>=300)&(ids<400),[(0,PL),(.33,UN),(.8,OR)]);isi((ids>=300)&(ids<400)&(loreng>.25),[(0,UN*.55+PL*.45),(.4,UN),(.85,OR)])
q=(ids==300);isi(q&(P[...,2]<-8.95),[(0,AB),(.3,OR)]);isi(q&(P[...,2]<-9.35),[(0,UN),(.22,OR),(.34,KR)])
for c in(-7.0,-8.3,-4.6,-3.4): w_=q&(abs(P[...,2]-c)<.012);o[w_]=np.where((o[w_]==PL).all(-1)[:,None],UN,PL)
w_=q&(abs(P[...,1]+.25)<.009)&(P[...,2]>-8.9);o[w_]=np.where((o[w_]==PL).all(-1)[:,None],UN,PL)
for i in(33,40,41,42,43,45,46,48,72,79,80,81,82,84,85,87,1): isi(ids==300+i,[(0,AB),(.3,OR),(.75,KR)])
isi(ids==301,[(0,PL),(.38,UN),(.74,OR)]);TM=TS*.42+KR*.58
isi((ids>=500)&(ids<520),[(0,TS),(.3,TS*.7+KR*.3),(.5,TM),(.72,KR)])
q=(ids==500);al=np.arctan2(P[...,1]-H_,P[...,0]);o[q&(abs(((al*7)%1)-.5)<.03)&(nd.gaussian_filter(bt,2)>-.15)]=TS;o[q&(abs(((al*3.5+.3)%1)-.5)<.012)]=OR
isi(np.isin(ids,(511,518,506,507,508,509,513,514,515,516)),[(0,OR),(.5,KR)])
for q in(200,210): 
    isi((ids>=q)&(ids<q+10),[(0,PL),(.4,UN)]);isi(ids==q+4,[(0,KR)]);isi(ids==q+6,[(0,UN),(.35,OR)]);isi(ids==q+5,[(0,PL),(.25,UN),(.6,OR)])
isi(np.isin(ids,(240,241)),[(0,UN),(.4,OR),(.62,KR)])
isi(np.isin(ids,(230,231)),[(0,UN*.72+PL*.28),(.2,UN),(.5,UN*.62+KR*.38)]);isi(ids==232,[(0,PL),(.16,UN*.8+PL*.2)]);isi(ids==233,[(0,AB),(.3,OR)]);isi(ids==236,[(0,AB),(.18,OR),(.42,KR)])
isi(np.isin(ids,(220,222)),[(0,PL)]);isi(np.isin(ids,(221,223)),[(0,OR),(.5,KR)])
t0=t;t=nd.gaussian_filter(ab,2.5*sk);isi(np.isin(ids,(250,251,252)),[(0,TS),(.13,TS*.72+KR*.28),(.38,TS*.42+KR*.58)]);t=t0;isi(ids==258,[(0,TS),(.2,TS*.6+KR*.4)]);isi(ids==257,[(0,TS*.35+KR*.65),(.25,KR)]);isi(ids==253,[(0,OR),(.93,KR)]);isi(ids==254,[(0,KR)]);isi(ids==255,[(0,MR)])
for q in(205,215): isi(ids==q,[(0,PL),(.12,AB*.62+PL*.38),(.42,AB)])
# sisik baju Raka, menurut lembar desainnya
q=np.isin(ids,(250,251,252));v_=P[...,1]*15;b_=np.floor(v_);fx=(P[...,2]*11+P[...,0]*6+.5*(b_%2))%1;ln=np.abs((v_-b_)-2.2*(fx-.5)**2-.12)<.05;o[q&ln&(ids!=252)]=TS*.85+PL*.15;o[q&ln&(ids!=252)&(bising(H,W,9*sk,77)>.9)]=OR
# tepi cahaya krem di sisi kanan dan atas setiap tubuh
for L_ in((230,231),(250,251)):
    for k_ in L_:
        m=ids==k_;n_g=max(1,round(3.2*sk));g_=m&~np.roll(np.roll(m,-n_g,1),round(1.2*sk),0);g_&=~np.isin(np.roll(np.roll(ids,-n_g,1),round(1.2*sk),0),L_);o[g_]=KR
isi(np.isin(ids,(234,254)),[(0,KR)])
isi(ids==254,[(0,KR)])
kk=np.isin(ids,[*range(200,220)]);dk=nd.uniform_filter(kk.astype(float),round(25*sk))>.45;o[dk&(((ids>=300)&(ids<600)))]=PL;ld=(ids<0)|(ids==70);ld&=nd.uniform_filter(ld.astype(float),round(41*sk))<.4;o[ld&(dk|(nd.uniform_filter(kk.astype(float),round(41*sk))>.4))]=PL
# ---- garis tepi gelap tipis di antara bagian, dan garis cahaya krem di tepi luar
p=np.where(ids<0,-1,ids);p=np.where((p==70),-1,p)
def tepi(q,n): m=np.zeros((H,W),bool);[m.__ior__(np.roll(q,(j,i),(0,1))!=q) for i in range(-n,n+1) for j in range(-n,n+1) if i*i+j*j<=n*n];return m
Z=np.where(z[...,4]>1e6,1e6,z[...,4]);n=max(1,round(1.1*sk));lp=tepi(p,n)|(nd.maximum_filter(np.abs(nd.laplace(np.log(Z+1))),n)>.03)
orang_=np.isin(ids,range(200,260));o[lp&(p!=-1)&(orang_|(tepi(p//100,n)))]=PL
vs=nd.binary_fill_holes(np.isin(ids,(253,254)));o[vs&(ids!=253)&(ids!=254)]=OR
tg_=ids==257;lg_=nd.binary_dilation(tg_,iterations=round(7*sk))&~nd.binary_dilation(tg_,iterations=round(1.5*sk))&(ids!=250)&(ids!=251)
# ---- kepala Bayu dari panel cutscene 4.3 yang sudah disetujui; digambar sebelum kacanya
badan_=ids.copy()
if os.path.exists(PANEL):
    from PIL import ImageDraw
    q=np.asarray(Image.open(PANEL).convert('RGB')).astype(float);J_=json.load(open(D+nm+'.json'));px,py=J_['leher'][0]*W/J_['W'],J_['leher'][1]*W/J_['W'];pm=f*W/J_['leher'][2];ks=.305*pm/255/sk;pt=8;h_,w_=q.shape[:2];T=Image.new('L',(w_,h_));ImageDraw.Draw(T).polygon([(80,262),(78,190),(95,140),(130,108),(175,98),(230,104),(266,126),(274,146),(287,138),(298,150),(309,165),(312,183),(324,193),(330,206),(343,216),(343,236),(330,254),(318,270),(322,283),(214,283),(228,264),(205,283),(120,283),(100,262)],fill=255)
    lum=q@[.3,.59,.11];lg=(lum>150)&(q[...,1]>.62*q[...,0]);lb,n=nd.label(lg|(np.asarray(T)==0));m=(np.asarray(T)>0)&(lb!=lb[2,2]);m=nd.binary_opening(m,iterations=1)
    # ke warna tinta
    INK=np.array([PL,UN,OR,KR,AB,MR]);hs=np.array([[30,20,45],[95,50,85],[225,130,70],[250,215,150],[165,85,50],[150,50,40]],float);k=np.argmin(((q[:,:,None]-hs)**2).sum(-1),-1);k[k==5]=4;c=INK[k]
    a_=math.radians(pt);yy,xx=np.mgrid[0:H,0:W].astype(float);u=(xx-px)/(ks*sk);v=(yy-py)/(ks*sk);ux=u*math.cos(a_)+v*math.sin(a_)+262;vy=-u*math.sin(a_)+v*math.cos(a_)+256
    M_k=nd.map_coordinates(nd.gaussian_filter(m.astype(float),.6),[vy,ux],order=1)>.5
    for i in range(3): W_=nd.map_coordinates(nd.gaussian_filter(c[...,i],.5),[vy,ux],order=1);o[...,i]=np.where(M_k,W_,o[...,i])
    badan_[M_k]=239
# ---- kaca kubah: madu untuk Cermin, lebih bening untuk jet Bayu; orang di dalamnya tetap terbaca
gR=(kc==261);gB=(kc==260);S=np.arange(H*W).reshape(H,W)
def kilap(m,n,b): q=bising(H,W,(6*sk,34*sk),n);return m&(q+bt*.15>b)
dl=~np.isin(ids,(240,241))
luar=(badan_==70)|(badan_<0);orang_=np.isin(badan_,range(220,260));MD=OR*.82+KR*.18;MG=OR*.7+AB*.3
def pita(m,lebar_,geser_,c,mm): # satu pantulan panjang mengikuti tepi kubah
    dd=nd.distance_transform_edt(m);q=m&(dd+bt*1.6>geser_*sk)&(dd+bt*1.6<(geser_+lebar_)*sk)&mm;o[q]=c
q=gR&luar;o[q]=MD
o[gR&(ids>=500)&dl]=o[gR&(ids>=500)&dl]*.45+OR*.55
q=gR&~luar&~orang_&dl&(ids<500);o[q]=o[q]*.8+AB*.2
q=gB&luar;o[q]=MD*.9+KR*.1
q=gB&~luar&~orang_&dl&(ids>=300);o[q]=o[q]*.6+AB*.4
for m,x0,x1 in((gR,.0,.47),(gB,.30,.62)): pita(m,15,20,KR,luar&(X>x0-.5)&(X<x1-.5));pita(m,5,42,KR,luar&(X>x0+.05-.5)&(X<x1-.12-.5))
for m in(gR,gB):
    tepi_=m&~nd.binary_erosion(m,iterations=round(4*sk),border_value=1);o[tepi_&dl&(luar|(ids>=300))]=KR
    gr_=nd.binary_dilation(m,iterations=round(3*sk))&~m&(ids!=240)&(ids!=241);o[gr_]=PL
o[lg_&gR]=KR*.55+OR*.45
im=Image.fromarray(o.clip(0,255).astype('uint8'));im.save(ke);np.save(D+nm+'-peta.npy',o)
