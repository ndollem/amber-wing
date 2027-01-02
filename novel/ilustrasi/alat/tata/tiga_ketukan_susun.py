"""Gambar 15: jet, kubah, dan kokpit asli dari game (tiga_ketukan_asli.py); Bayu dan Cole, wajah dan tangannya, dari gambar CX lama; bumi dan rusuk payung.
python3 tiga_ketukan_susun.py NAMA_RENDER KELUARAN   (PANEL = folder berisi v1.png (plat-15-tiga-ketukan-versi-1.png))"""
import sys,json;from panel_tinta import *
nm,ke=sys.argv[1:3];PN=os.environ.get('PANEL','/tmp/pn15/');W,H=1024,1536;uk=(W,H);V=ambil_panel(PN+'v1.png');Y_,X_=np.mgrid[:H,:W]+.5;EN=lambda n,v:float(os.environ.get(n,v))
g_=topeng(uk,[[(170+x/5,470+y/5) for x,y in((735,486),(765,462),(800,464),(880,492),(960,532),(1008,566),(995,596),(880,604),(775,575))]]).astype(float);g_=nd.gaussian_filter(g_,.6)[...,None];V=V*(1-g_)+(C(250,160,82)+np.random.default_rng(4).normal(0,1,(H,W,1))*7)*g_
z=np.load(D+nm+'.npy');S=z.shape[1]//W;J=json.load(open(D+nm+'.json'));R=np.load(D+nm+'-mat.npy',allow_pickle=True).item();k=z[...,3].astype(int);P=R['P'].astype(float);d=np.minimum(z[...,4],900);t=nd.median_filter(abu(z,1.),3);ada=k>=200
lok=lambda M:(P-M[:3,3])@np.linalg.inv(M[:3,:3]).T
QP,QC=lok(R['MP']),lok(R['MC'])
# ---- 1. langit hitam, bintang, rusuk payung, bumi
r=np.random.default_rng(5);A=np.full((H,W,3),C(40,26,40));A+=(bising(H,W,(7,60),3)*2.2+bising(H,W,.7,4)*2.)[...,None]
for _ in range(95):
    x,y=r.uniform(0,W),r.uniform(0,H*.62);A[np.hypot(X_-x,Y_-y)<r.choice([.9,1.2,1.8,2.4],p=[.45,.3,.18,.07])]=C(250,224,172)
ap=np.array([float(v) for v in os.environ.get('APEX','452,120').split(',')]);yb=EN('YB','600');bum=Y_-(yb+((X_-470)/1500)**2*520+.07*(X_-470))
def rusuk(x0,y0,cx,cy,w0=7):
    u=np.linspace(0,1,260)[:,None];q=(1-u)**2*np.array([x0,y0])+2*u*(1-u)*np.array([cx,cy])+u*u*ap;dd=np.full((H,W),1e9);ww=np.zeros((H,W))
    for a,v in zip(q[::2],u[::2,0]):
        e=np.hypot(X_-a[0],Y_-a[1]);m=e<dd;dd[m]=e[m];ww[m]=w0*(1-.55*v)
    g=dd/ww+.16*bising(H,W,(1.,1.),9);A[(g<1.5)&(bising(H,W,.8,10)>.3)]=C(160,88,40);A[g<1]=C(226,142,50);A[g<.38]=C(252,212,130)
for a in((-60,640,-50,170),(215,640,190,330),(800,690,800,330),(1120,700,1010,170)):rusuk(*a)
e=np.hypot(X_-ap[0],Y_-ap[1]);A[(e<62)&(bising(H,W,.8,12)*12+e<44)]=C(214,128,46);A[e<15]=C(252,206,112);A[e<8]=C(255,242,200)
lt=bum>0;aw=bising(H,W,(13,80),21)+.45*bising(H,W,(4,24),22)+.12*bising(H,W,1.,23)-2.2*np.exp(-((X_-520)**2+(Y_-940)**2)/170**2);A[lt]=C(44,62,64);aw=aw+.35*np.exp(-np.maximum(bum,0)/60);A[lt&(aw<-1.1)]=C(84,56,84);A[lt&(aw>.95)]=C(246,214,160);A[lt&(bum<5)]=C(253,232,184);A[(bum>-7)&(bum<0)&(bising(H,W,1,24)>.2)]=C(224,146,60)
# ---- 2. jet dan kokpit
def kode(n):b=np.fromfile(D+n+'.bin',np.float32).reshape(-1,20);return {int(i):int(b[b[:,18]==i][0,19]) for i in np.unique(b[:,18])}
KP_,KC_=kode('pipit-h'),kode('cole-h');ko=np.full(k.shape,-1)
for i,c in KP_.items():ko[k==300+i]=c
for i,c in KC_.items():ko[k==400+i]=20+c
bP=(k>=300)&(k<400);bC=(k>=400)
RONA.update(pipit=[(0,C(62,38,56)),(.2,C(104,72,92)),(.4,C(168,124,116)),(.58,C(226,184,138)),(.8,C(246,214,162)),(1,C(252,230,186))],laut=[(0,C(34,28,40)),(.3,C(40,54,60)),(.5,C(50,74,78)),(.74,C(74,102,102)),(.9,C(118,138,120)),(1,C(196,190,148))],tambal=[(0,C(52,34,50)),(.5,C(112,80,100)),(1,C(190,150,140))],baju=[(0,C(40,24,38)),(.7,C(52,33,51)),(1,C(70,44,66))],celana=[(0,C(36,22,34)),(.6,C(50,34,44)),(1,C(84,58,60))],kulitkursi=[(0,C(50,28,38)),(.4,C(96,50,48)),(.8,C(146,76,58)),(1,C(214,140,92))])
cat={'pipit':bP&np.isin(ko,(0,4,7)),'tambal':bP&np.isin(ko,(6,3)),'laut':bC&np.isin(ko,(20,24,26,27,23)),'mas':(bC&np.isin(ko,(21,)))|np.isin(k,(206,216,240,241)),'gelap':(ko==8)|(ko==28)|(ko==29)|(ko==9)|np.isin(k,(200,201,202,203,210,211,212,213))|(ko==22)|(ko==30),'kulitkursi':np.isin(k,(205,215)),'baju':np.isin(k,(230,250)),'celana':np.isin(k,(232,252))}
AR=(-1.,-.45);o=lukis(k,t,np.where(bC[...,None],QC,QP),ada,d,cat,AR,S,(.03,.75),2.4,.05,5,.25,np.where(np.isin(k,(205,215)),.2,0.))
q=np.isin(k,(200,201,202,203,210,211,212,213))&(o.sum(-1)>300);o[q]=C(72,50,58);o[np.isin(k,(204,214))]=C(240,168,76)
# garis pelat, paku keling, karat, gores
px=d/R['f'];lw=2.*px
for b,Q,zs,yq in((bP,QP,np.arange(-5.4,6,.95),(-.35,.55)),(bC,QC,np.arange(-9.2,8,1.25),(-.2,.6))):
    zz,yy=Q[...,2],Q[...,1];g=np.zeros(k.shape,bool)
    for v in zs:g|=abs(zz-v)<lw
    for v in yq:g|=(abs(yy-v)<lw)
    g&=b&np.isin(ko,(0,20));o[g]=o[g]*.5+C(50,30,44)*.3
    if b is bP:
        pk=np.zeros(k.shape,bool)
        for v in zs:pk|=(abs(zz-v-.09)<2.6*px)&(abs(((np.arctan2(yy,Q[...,0])*6.3)%1)-.5)*1.1/6.3<2.6*px*.55)
        pk&=b&(ko==0);o[pk]=C(96,62,74)
SP=np.random.default_rng(8);G3=[nd.gaussian_filter(SP.normal(0,1,(90,90,180)),s_) for s_ in(1.1,(5.,.9,.9))];G3=[g/g.std() for g in G3]
am=lambda g,Q,f:nd.map_coordinates(g,[np.clip(Q[...,1]*f+45,0,89),np.clip(Q[...,0]*f+45,0,89),np.clip(Q[...,2]*f*.9+90,0,179)],order=1)
kr=am(G3[1],QP,14.);tt_=(bP&(ko==0));o[tt_&(kr>2.0)]=C(176,94,48);o[tt_&(kr>2.55)]=C(118,56,44);tm=am(G3[0],QP,4.);o[tt_&(tm>1.6)]=o[tt_&(tm>1.6)]*.45+C(104,72,98)*.55
gs=am(G3[0],QC,9.);o[bC&(ko==20)&(gs>2.25)&(t>.12)]=C(226,206,156)
# mulut udara jet Cole: bilah lurus
for i in(18,44):
    m=k==400+i;bl=bilah(QC,.71,2.39,8);o[m&(bl<.5)]=C(38,24,36);o[m&(bl>=.5)]=C(92,76,80)
for i in(9,15):
    m=k==300+i;bl=bilah(QP,-.52,.6,6);o[m&(bl<.5)]=C(38,24,36);o[m&(bl>=.5)]=C(104,80,82)
for i,w_ in((203,1),(213,1)):
    m=k==i;e=nd.distance_transform_edt(nd.binary_closing(m,iterations=2));at=m&(nd.shift(m.astype(float),(14*w_,0),order=0)<.5);o[at]=C(108,70,70);o[at&(e<4)]=C(226,158,96)
LATAR=A.copy();A=satukan(o,ada,A,S,11,4.);f2=lambda q:q.reshape(H,S,W,S).mean((1,3));dk=d.reshape(H,S,W,S)[:,0,:,0]
# ---- 3. Bayu dan Cole dari gambar CX lama
pB=lambda L:[(x/1.885,420+y/1.885) for x,y in L];pC=lambda L:[(500+(x-990)/1.885,420+y/1.885) for x,y in L]
T_J=lambda n:np.array(J[n][:2])/S
uj_=T_J('ujung');sB,sC=EN('SB','.66'),EN('SC','.64')
def ambil(poli,asal,tuju,s,rot,bersih=True):
    a=math.radians(rot);c,e=math.cos(a)/s,math.sin(a)/s;u=asal[0]+c*(X_-tuju[0])+e*(Y_-tuju[1])-.5;v=asal[1]-e*(X_-tuju[0])+c*(Y_-tuju[1])-.5
    m=topeng(uk,[poli]).astype(float);w=np.clip(nd.map_coordinates(nd.gaussian_filter(m,.5),[v,u],order=1)*1.0,0,1);Vb=nd.gaussian_filter(V,(.5*max(0,1/s-1),)*2+(0,));return np.stack([nd.map_coordinates(Vb[...,i],[v,u],order=1,mode='nearest') for i in range(3)],-1),w
def taruh(hasil,zp,toleransi=.30):
    global A;c,w=hasil;dp=nd.gaussian_filter(((dk>zp-toleransi)).astype(float),.7);w=w*dp;A=A*(1-w[...,None])+c*w[...,None]
def petakan(pt,asal,tuju,s,rot):a=math.radians(rot);x,y=(pt[0]-asal[0])*s,(pt[1]-asal[1])*s;return np.array([tuju[0]+x*math.cos(a)-y*math.sin(a),tuju[1]+x*math.sin(a)+y*math.cos(a)])
def ruas(a,b,ra,rb):q=b-a;v=np.clip(((X_-a[0])*q[0]+(Y_-a[1])*q[1])/(q@q),0,1);return np.hypot(X_-a[0]-v*q[0],Y_-a[1]-v*q[1])-(ra+(rb-ra)*v)
BAYU=pB([(345,290),(365,235),(395,160),(440,120),(510,85),(600,90),(690,90),(775,135),(800,195),(840,290),(838,335),(790,330),(765,395),(782,440),(772,446),(735,412),(700,480),(640,475),(600,500),(640,612),(560,560),(510,655),(500,668),(560,668),(622,672),(600,800),(590,842),(545,880),(480,905),(400,890),(330,842),(250,780),(180,735),(70,685),(95,640),(130,540),(165,450),(215,405),(330,388),(440,400),(400,350)])
LGN=pB([(620,690),(740,602),(735,585),(770,575),(795,500),(830,463),(905,458),(948,500),(945,545),(925,580),(890,588),(850,592),(806,645),(806,742),(780,742),(775,680),(700,760),(600,840),(604,760)])
COLE=pC([(1030,420),(1045,408),(1062,420),(1058,370),(1075,358),(1095,400),(1092,345),(1112,338),(1128,390),(1140,355),(1160,358),(1185,540),(1215,498),(1245,492),(1250,520),(1215,590),(1185,690),(1200,720),(1215,655),(1260,590),(1330,540),(1370,490),(1290,440),(1235,345),(1205,365),(1190,280),(1210,190),(1260,130),(1350,102),(1440,112),(1510,160),(1555,240),(1558,300),(1530,370),(1580,400),(1620,395),(1720,440),(1830,455),(1900,500),(1955,600),(1977,680),(1977,800),(1820,830),(1600,930),(1420,900),(1250,880),(1215,840),(1160,885),(1130,880),(1105,780),(1085,690),(1060,660),(1058,560)])
aB,rB=pB([(610,280)])[0],EN('RB','4');tB=T_J('kP')+np.array([EN('BX','12'),EN('BY','0')]);zB,zC=J['kP'][2],J['kC'][2]
taruh(ambil(BAYU,aB,tB,sB,rB),zB,.42)
pt_B=lambda p:petakan(pB([p])[0],aB,tB,sB,rB)
# lengan kanan Bayu turun ke balik tudung
b1,b2=pt_B((135,640)),pt_B((70,930));g_=ruas(b1,b2,31,27);dq=dk>zB-.42;sm=(X_-b1[0])+(Y_-b1[1])*.25;ng=bising(H,W,(2,1),53)
A[(g_<1.5)&dq]=C(38,24,36);A[(g_<0)&dq]=C(50,32,50);A[(g_<0)&dq&(sm<-6+2*ng)]=C(92,58,88);A[(g_<-1.5)&dq&(sm<-22+1.5*ng)]=C(240,172,92);taruh(ambil(BAYU,aB,tB,sB,rB),zB,.42)
# tali bahu Bayu
def tali(L,peta,gesper):
    global A;dp=(dk>zB-.42);q=[peta(p) for p in L]
    for w_,c in((9.5,C(38,24,36)),(7.2,C(104,50,52))):
        for a,b in zip(q[:-1],q[1:]):A[(ruas(a,b,w_,w_)<0)&dp]=c
    g=peta(gesper);e=np.maximum(abs(X_-g[0]),abs(Y_-g[1])*1.1);A[(e<12)&(e>8)&dp]=C(236,196,142)
tali([(300,395),(300,480),(330,620),(370,760),(400,880)],pt_B,(318,575));tali([(600,560),(590,640),(560,740),(520,880)],pt_B,(588,655))
# lengan kiri Bayu: lengan baju diteruskan, lengan bawah dan kepalan dari gambar lama, buku jari di kaca
fs=pB([(946,520)])[0];tF=uj_+np.array([-5,0]);rF=EN('RF','16');pj=lambda p:petakan(pB([p])[0],fs,tF,sB,rF)
a1,a2=pt_B((520,760)),pj((640,745));g_=ruas(a1,a2,EN('L1','33'),EN('L2','27'));ng=bising(H,W,(2,1),51);dp=dk>zB-.42;n=np.array([-(a2-a1)[1],(a2-a1)[0]]);n=n/np.hypot(*n);sm=(X_-a1[0])*n[0]+(Y_-a1[1])*n[1]
taruh(ambil(LGN,fs,tF,sB,rF),zB,.9)
A[(g_<1.5)&dp]=C(38,24,36);A[(g_<0)&dp]=C(92,58,88);A[(g_<0)&dp&(sm>6+2*ng)]=C(50,32,50);A[(g_<-1.5)&dp&(sm<-21+1.5*ng)]=C(240,172,92)
aC=pC([(1030,500)])[0];tC=uj_+np.array([EN('CX','7'),EN('CY','-6')]);pt_C=lambda p:petakan(pC([p])[0],aC,tC,sC,EN('RC','-3'));dq=dk>zC-.42
c1,c2,c3=pt_C((1130,800)),pt_C((1200,915)),pt_C((1330,760));g1,g2=ruas(c1,c2,21,27),ruas(c2,c3,27,34);g_=np.minimum(g1,g2);ng=bising(H,W,(2,1),52)
A[(g_<1.5)&dq]=C(38,24,36);A[(g_<0)&dq]=C(92,58,88);A[(g_<0)&dq&(X_-c1[0]-(Y_-c1[1])*.35>3+2*ng)]=C(50,32,50)
taruh(ambil(COLE,aC,tC,sC,EN('RC','-3')),zC,.42)
# ---- 4. kaca: tepi krem, pantulan, retak di kubah Cole
KG=np.load(D+nm+'-kaca.npy')
def kaca(g,w,tebal,luar=None,hal=6):
    global A;m=nd.zoom(g.astype(float),(H/g.shape[0],W/g.shape[1]),order=1)>.5;m=nd.gaussian_filter(nd.binary_fill_holes(m).astype(float),hal,mode='nearest')>.5;e=nd.distance_transform_edt(np.pad(m,9,mode='edge'))[9:-9,9:-9];n=bising(H,W,(3,3),w)
    q=m if luar is None else m&~luar;A=np.where((q&(e<tebal+.5*n))[...,None],C(252,228,178),A);return m,e
mB,eB=kaca(KG[0],72,3.2);mR,_=kaca(KG[1],70,2.4,nd.binary_dilation(mB,iterations=3));mC,eC=kaca(KG[2],75,3.2,None,22)
def pita(m,e,pusat,sudut,lebar,jarak,w):
    global A;th=np.degrees(np.arctan2(Y_-pusat[1],X_-pusat[0]));q=abs(((th-sudut+180)%360)-180)/lebar;l=jarak*np.sqrt(np.clip(1-q*q,0,1));b=m&(q<1)&(e>12)&(e<12+l+1.2*bising(H,W,(2,2),w));A=np.where(b[...,None],A*.35+C(252,226,174)*.65,A)
pita(mB,eB,T_J('kP'),EN('PB','-128'),26,15,80);pita(mC,eC,T_J('kC'),EN('PC_','-52'),26,15,81)
def retak(x,y,a,pj_,n,gen=0):
    global A;s_=np.random.default_rng(n);p=np.array([x,y],float)
    for i in range(pj_):
        q=p+9*np.array([math.cos(a),math.sin(a)]);A[(ruas(p,q,1.3-.25*gen,1.2-.25*gen)<0)&mC]=C(253,234,190);p=q;a+=s_.normal(0,.35)
        if gen<2 and s_.random()<.4:retak(p[0],p[1],a+s_.choice([-1,1])*.9,max(2,pj_//2),n*7+i,gen+1)
rx,ry=[float(v) for v in os.environ.get('RTK','948,985').split(',')];retak(rx,ry,2.4,9,3);retak(rx,ry,1.5,7,8);retak(rx,ry,3.3,6,13)
g=np.random.default_rng(3).normal(0,1,(H,W));A=A+nd.gaussian_filter(g,.7)[...,None]*3.;Image.fromarray(np.clip(A,0,255).astype('uint8')).save(ke);print('ujung',uj_.round(),'kP',T_J('kP').round(),'kC',T_J('kC').round(),'f px/m',round(R['f']/S/J['kP'][2]))
