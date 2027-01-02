"""Gambar 5: latar dari gambar CX lama, jet dan kokpit asli dari game, kepala Bayu dari panel cutscene 2.4, jet Raka asli yang kecil.
python3 menoleh_susun.py NAMA_RENDER KELUARAN   (PANEL = folder berisi pinjaman.png (2.4 halaman-pinjaman-gabungan) dan v5.png (plat-05-menoleh.png))"""
import sys,json;from panel_tinta import *;from tambal import tambal
nm,ke=sys.argv[1:3];PN=os.environ.get('PANEL','/tmp/pn2/');W,H=1024,1536;uk=(W,H);pj=ambil_panel(PN+'pinjaman.png');Y_,X_=np.mgrid[:H,:W]+.5
# ---- 1. latar: armada, asap, laut, feri
T_=D+'p05-latar.npy'
if os.path.exists(T_):A=np.load(T_)
else:
    V=ambil_panel(PN+'v5.png');z_=np.load(D+nm+'.npy')[...,3];S_=z_.shape[1]//W;jt=nd.binary_erosion((z_>=200).reshape(H,S_,W,S_).mean((1,3))>.99,iterations=6);A=V.copy()
    def isi(x0,y0,x1,y1,lub,sumber,**o):
        """tambal hanya di satu jendela, supaya cepat"""
        q=(slice(y0,y1),slice(x0,x1));A[q]=tambal(A[q],lub[q]&~jt[q],None if sumber is None else sumber[q],**o)
    feri=topeng(uk,[[(30,580),(125,580),(125,645),(30,645)]])|topeng(uk,[[(125,520),(165,520),(165,605),(125,605)]])
    isi(530,440,720,560,topeng(uk,[[(545,474),(662,474),(662,520),(545,520)]]),None,lapis=3)
    sr=topeng(uk,[[(738,350),(812,350),(826,420),(832,725),(695,725)]]);cer=topeng(uk,[[(545,412),(650,405),(700,470),(712,640),(545,590)]])
    isi(530,340,1000,470,sr&(Y_<432),~cer&(Y_<440)&((X_<738)|(X_>860))&(X_<830),lapis=4);isi(530,400,850,700,sr&(Y_>=432),cer,lapis=3)
    hz=516+.163*X_;bl=topeng(uk,[[(0,790),(70,780),(190,760),(205,620),(245,618),(700,672),(820,688),(850,682),(905,682),(960,690),(1024,700),(1024,1536),(0,1536)]])&(Y_>hz+20);bl|=sr&(Y_>hz-2);laut=(Y_>524+.163*X_)&(Y_<760)&~bl&~feri&(X_<690)
    isi(0,500,1024,1200,bl,laut,lapis=3,putar=4);np.save(T_,A)
# ---- 2. jet Raka, kecil, di depan celah terang
w,h=int(os.environ.get('LR','150')),90;SR=6
RJ=M_((0,0,0),float(os.environ.get('RY','-38')),float(os.environ.get('RP','4')),float(os.environ.get('RR','22')))
z,kd,q,t,d,_=potret('p05r','alap-h',RJ,dict(mata=(0,9,60),ke=(0,0,0),fov=16.5),w*SR,h*SR,24,cahaya=dict(sun=(.3,.5,-.8)))
ad=(kd>=0);jr=np.zeros((h*SR,w*SR,3));jr[:]=C(44,26,40);jr[t>.34]=C(92,62,88);bin_=np.fromfile(D+'alap-h.bin',np.float32).reshape(-1,20)
if 1:
    uj=ad&(kd==1);jr[uj]=C(206,62,44)
RK=(jr,ad)
xr,yr=[int(v) for v in os.environ.get('RX','626,496').split(',')];P0=np.zeros((H*SR,W*SR,3),'f4') if 0 else None
f=lambda g:g.reshape(h,SR,w,SR,-1).mean((1,3));wr=f(ad.astype(float));cr=f(jr*ad[...,None])/np.maximum(wr,1e-6);y0,x0=yr-h//2,xr-w//2;A[y0:y0+h,x0:x0+w]=A[y0:y0+h,x0:x0+w]*(1-wr)+cr*wr
# ---- 3. jet dan kokpit Bayu
z=np.load(D+nm+'.npy');S=z.shape[1]//W;J=json.load(open(D+nm+'.json'));R=np.load(D+nm+'-mat.npy',allow_pickle=True).item();k=z[...,3].astype(int);Q=R['Q'];d=np.minimum(z[...,4],900);t=nd.median_filter(abu(z,1.),3);ada=k>=200;x,yy,zz=Q[...,0],Q[...,1],Q[...,2];bd=k>=300;b=k-300
G3=nd.gaussian_filter(np.random.default_rng(12).normal(0,1,(60,80,160)),2.6);G3/=G3.std();camo=nd.map_coordinates(G3,[np.clip(yy*9+20,0,59),np.clip(x*9+40,0,79),np.clip(zz*7+75,0,159)],order=1)
RONA.update(lilac=[(0,C(40,25,40)),(.28,C(66,44,70)),(.55,C(98,70,94)),(.8,C(140,104,122)),(1,C(226,176,140))],kulit=[(0,C(60,34,40)),(.3,C(128,68,48)),(.6,C(214,130,70)),(1,C(250,216,160))],amber=[(0,C(120,62,30)),(.4,C(206,118,44)),(.8,C(236,154,58)),(1,C(252,214,140))],baju=[(0,C(40,25,40)),(.3,C(64,42,66)),(.6,C(96,66,96)),(.85,C(132,94,118)),(1,C(214,150,112))])
uj=np.isin(b,(7,14));nz=np.isin(b,(3,10));cat={'ungu':bd&~uj&~nz&(camo<=.3),'lilac':bd&~uj&~nz&(camo>.3),'amber':uj,'gelap':nz|np.isin(k,(200,201,202,203,205)),'mas':np.isin(k,(206,240,241)),'baju':np.isin(k,(230,231,232,252)),'kulit':np.isin(k,(257,258)),'anggur':np.isin(k,(220,221))};cat['amber']=cat['amber']|(k==233)
a_,b_=[np.array(J[n]) for n in('bahu_ki','siku_ki')]
u=(np.stack(np.mgrid[:H*S,:W*S][::-1],-1)+.5-a_[:2])@(b_[:2]-a_[:2])/((b_[:2]-a_[:2])@(b_[:2]-a_[:2]));ban=(k==231)&(u>.30)&(u<.52)&(d<d[int(a_[1]),int(a_[0])]+.12);cat['baju']=cat['baju']&~ban;cat['amber']=cat['amber']|ban
pil=np.isin(k,(230,231,232,233,220,252));PR=np.where(pil,.22,np.where(bd,.02,0.));AR=(.25,-1.)
o=lukis(k,t,Q,ada,d,cat,AR,S,(.05,.72),2.0,.03,5,.30,PR);o2=lukis(k,t,Q,ada,d,cat,AR,S,(.05,.72),1.,.03,5,9.,PR);o[pil]=o2[pil]
q=np.isin(k,(200,201,202,203,205))&(o.sum(-1)>330);o[q]=C(78,54,60);o[k==204]=C(236,160,72);hd=k==203;o[hd]=o[hd]*.3+C(92,66,70)*.7;o[hd&~nd.binary_erosion(hd,iterations=3*S)]=C(226,150,84);tu=(k==201)&(abs(x)<.09)&(zz<-4.45)&(yy>-.28);o[tu]=C(70,48,56);o[tu&~np.roll(tu,3*S,1)]=C(214,140,84)
m=np.isin(b,(2,9))&(zz<-3.35)&(abs(R['N'][...,2])>.5);bl=bilah(Q,-.72,.72,7);o[m&(bl<.55)]=C(38,24,36);o[m&(bl>=.55)]=C(150,92,66)
px=d/R['f'];g=np.any([abs(zz-v)<.6*px/S*1.6 for v in(-3.0,-1.2,1.4,3.6)],0)&np.isin(b,(0,2,9));g|=(abs(abs(x)-.34)<.6*px/S*1.6)&(b==0)&(zz>-1.5)&(yy>.3);o[g]=o[g]*.6
A=satukan(o,ada,A,S,11,4.);f2=lambda q:q.reshape(H,S,W,S).mean((1,3))
# ---- 4. Bayu dari panel, tampak belakang: topi, kerah, dan jaketnya satu potongan utuh
tambah_warna(((104,64,110),(98,66,96)),((88,54,98),(84,56,84)),((122,76,118),(112,76,104)))
pv=lambda L:[(200+(x-1030)/4,335+y/4) for x,y in L]
KEP=pv([(1150,212),(1120,232),(1112,270),(1122,310),(1150,325),(1145,370),(1142,410),(1160,420),(1190,415),(1205,440),(1222,480),(1222,500),(1300,520),(1500,500),(1530,505),(1550,505),(1562,490),(1550,440),(1520,390),(1522,345),(1525,320),(1500,305),(1505,240),(1500,215),(1478,200),(1470,150),(1440,110),(1390,75),(1330,65),(1260,70),(1200,95),(1165,130),(1152,170)])
JAK=pv([(1222,500),(1215,560),(1290,600),(1325,650),(1330,760),(1322,920),(1290,1000),(1280,1060),(1280,1205),(1700,1205),(1700,1160),(1690,1000),(1735,800),(1735,700),(1700,620),(1650,565),(1560,525),(1500,500),(1470,440),(1400,422),(1320,430),(1250,455)])
T_J=lambda n:np.array(J[n][:2])/S
kx,ky=T_J('kepala');sk=float(os.environ.get('KG','1'))*.30*R['f1']*W/J['kepala'][2]/94;TR=skala(sk,270,404,kx,ky,float(os.environ.get('PT','2')))
lh,pn,bh,sq,pg=[T_J(n) for n in('leher','pinggul','bahu_ki','siku_ki','perg_ki')]
def rangka(a,b,A_,B_,lebar):
    """a,b (koordinat lihat panel) jatuh di A_,B_ pada halaman; lebarnya dikempiskan karena badannya dilihat serong"""
    a,b=[np.array(q,float) for q in pv([a,b])];u=b-a;v=B_-A_;s_=np.hypot(*v)/np.hypot(*u);e1=u/np.hypot(*u);e2=np.array([-e1[1],e1[0]]);f1=v/np.hypot(*v);f2_=np.array([-f1[1],f1[0]]);I=np.outer(e1,f1)/s_+np.outer(e2,f2_)/(s_*lebar);c=a-I@A_;return [[I[0,0],I[0,1],c[0]],[I[1,0],I[1,1],c[1]]]
def ruas(a,b,ra,rb):q=b-a;v=np.clip(((X_-a[0])*q[0]+(Y_-a[1])*q[1])/(q@q),0,1);return np.hypot(X_-a[0]-v*q[0],Y_-a[1]-v*q[1])-(ra+(rb-ra)*v)
def lengan(a,b,ra,rb):
    q=ruas(a,b,ra,rb);n_g=bising(H,W,(2,1),51);A[q<1.5]=PL;A[q<0]=C(98,66,96);n=np.array([-(b-a)[1],(b-a)[0]]);n=n/np.hypot(*n);n=n*(1 if n[1]>0 else -1);sm=(X_-a[0])*n[0]+(Y_-a[1])*n[1]
    A[(q<0)&(sm>.35*ra+1.5*n_g)]=C(66,42,66);A[(q<-2)&(sm<-.55*ra+1.2*n_g)]=C(140,96,112)
TJ=rangka((1390,455),(1480,1130),lh+np.array([0,6]),pn,float(os.environ.get('LB','.80')))
hh,mk=tempel_panel(np.where((abs(pj[...,0]-pj[...,2])>45)[...,None],pj,nd.median_filter(pj,(5,5,1))),topeng((1536,1024),[JAK]),TJ,uk,1.1);tp=nd.binary_dilation(mk,iterations=1)&~mk;A=np.where(tp[...,None],PL,A);A=np.where(mk[...,None],hh,A)
sbk=topeng(uk,[[(436,1222),(434,1242),(396,1262),(352,1272),(300,1270),(300,1254),(350,1256),(394,1246)]]);A[nd.binary_dilation(sbk,iterations=1)]=PL;A[sbk]=C(140,52,52) # sabuk pinggang
lengan(sq,pg,29,22)
# lipatan di lekuk siku dan dekat manset
for v0,w0,sg in((.10,.05,1),(.24,.035,-1),(.62,.03,1),(.80,.04,-1)):
    e=(pg-sq);v=((X_-sq[0])*e[0]+(Y_-sq[1])*e[1])/(e@e);n_=((X_-sq[0])*-e[1]+(Y_-sq[1])*e[0])/np.hypot(*e);q=ruas(sq,pg,29,22);A[(q<-1)&(abs(v-v0-sg*n_*.0022)<w0*(.5+n_/60).clip(0,1))]=C(58,36,58)
LGN=pv([(1222,500),(1160,545),(1125,590),(1108,650),(1106,720),(1102,760),(1130,790),(1165,830),(1186,850),(1190,1000),(1205,1040),(1262,1040),(1290,1000),(1322,920),(1330,760),(1325,650),(1290,600),(1230,560)])
hh,mk=tempel_panel(np.where((abs(pj[...,0]-pj[...,2])>45)[...,None],pj,nd.median_filter(pj,(5,5,1))),topeng((1536,1024),[LGN]),rangka((1222,660),(1248,1000),bh+np.array([6,-16]),sq+np.array([2,6]),float(os.environ.get('LL','.92'))),uk,1.1);tp=nd.binary_dilation(mk,iterations=1)&~mk;A=np.where(tp[...,None],PL,A);A=np.where(mk[...,None],hh,A)
tambah_warna(((106,62,82),(112,60,58)),((84,46,64),(82,42,48)),((134,82,92),(140,80,68)));hh,mk=tempel_panel(pj,topeng((1536,1024),[KEP]),TR,uk,.9,med=3);tp=nd.binary_dilation(mk,iterations=1)&~mk;A=np.where(tp[...,None],PL,A);A=np.where(mk[...,None],hh,A)
# tangan kiri berbalut kain merah di tuas, dari gambar CX lama (sudah bertinta)
V=ambil_panel(PN+'v5.png');TG=[(280+x/2,1080+(y-700)/2) for x,y in[(114,968),(140,930),(150,908),(205,912),(235,945),(300,938),(350,948),(395,925),(414,985),(350,1020),(342,1042),(302,1042),(326,1112),(310,1122),(292,1082),(276,1088),(276,1120),(250,1165),(228,1212),(220,1192),(238,1112),(252,1078),(232,1066),(212,1084),(135,1086),(114,1030),(110,988)]]
st=float(os.environ.get('TS','.95'));a=math.radians(float(os.environ.get('TP','0')));mt=nd.gaussian_filter(topeng(uk,[TG]).astype(float),.6);ax,ay=480,1217;u=ax+((X_-pg[0]+6)*math.cos(a)+(Y_-pg[1])*math.sin(a))/st-.5;v=ay+(-(X_-pg[0]+6)*math.sin(a)+(Y_-pg[1])*math.cos(a))/st-.5
w_=nd.map_coordinates(mt,[v,u],order=1);c_=np.stack([nd.map_coordinates(V[...,i],[v,u],order=1) for i in range(3)],-1);A=A*(1-w_[...,None])+c_*w_[...,None]
# ---- 5. kaca kanopi
kc=nd.gaussian_filter(nd.binary_fill_holes((np.load(D+nm+'-kaca.npy')==260).reshape(H,S,W,S).mean((1,3))>.5).astype(float),12,mode='nearest')>.5;dd=nd.distance_transform_edt(np.pad(kc,9,mode='edge'))[9:-9,9:-9];A=np.where(kc[...,None],A*.94+C(250,214,150)*.06,A);A=np.where((kc&(dd<3))[...,None],C(252,226,174),A)
g=np.random.default_rng(3).normal(0,1,(H,W));A=A+nd.gaussian_filter(g,.7)[...,None]*3.;Image.fromarray(np.clip(A,0,255).astype('uint8')).save(ke);print('kepala',int(kx),int(ky),'skala',round(sk,2),'bahu',bh.round(),'siku',sq.round())
