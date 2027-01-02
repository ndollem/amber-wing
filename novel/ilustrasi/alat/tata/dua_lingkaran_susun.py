"""Gambar 13: salju, warga, dan Bayu dari gambar CX lama; Penjaga berlutut dari panel cutscene 2.3-tengah halaman-desa-gabungan, lehernya utuh.
python3 dua_lingkaran_susun.py KELUARAN   (PANEL = folder berisi desa.png dan v1.png (plat-13-dua-lingkaran-versi-1.png))"""
import sys;from panel_tinta import *
ke=sys.argv[1];PN=os.environ.get('PANEL','/tmp/pn13/');W,H=1024,1536;uk=(W,H);V=ambil_panel(PN+'v1.png');ds=ambil_panel(PN+'desa.png');Y_,X_=np.mgrid[:H,:W]+.5;E=lambda n,v:float(os.environ.get(n,v))
lv=lambda L:[(60+x/1.6,660+y/1.6) for x,y in L]      # koordinat lihat gambar lama
pv=lambda L:[(240+x/4,690+y/4) for x,y in L]          # koordinat lihat panel
# ---- 1. salju bersih menggantikan Penjaga lama, bayangannya, dan lingkaran besarnya
pt=V[760:890,335:560];pt=np.where((np.abs(pt-np.median(pt,(0,1))).sum(-1)>30)[...,None],np.median(pt,(0,1)),pt);b=np.concatenate([pt,pt[::-1]],0);b=np.concatenate([b,b[:,::-1]],1);S=np.tile(b,(H//b.shape[0]+1,W//b.shape[1]+1,1))[:H,:W]
hps=topeng(uk,[lv([(207,574),(260,562),(330,546),(420,530),(880,440),(860,100),(960,-20),(1080,-120),(1150,-290),(1300,-290),(1560,-200),(1560,930),(1290,930),(1000,960),(700,960),(590,905),(572,880),(600,790),(592,745),(560,705),(500,684),(440,678),(330,690),(262,706),(216,696),(252,672),(254,655),(236,640),(214,602)]),
    lv([(119,578),(146,562),(158,600),(156,660),(150,668),(106,668),(108,620)]),lv([(0,600),(52,592),(60,620),(62,645),(0,668)]),[(0,1030),(60,1030),(60,1078),(0,1082)]])
L_=V@[.3,.59,.11];flk=(L_>238)&hps&(nd.uniform_filter((L_>238).astype(float),7)>.55)&(X_>300)&(Y_<1000)&~topeng(uk,[lv([(880,60),(1420,-300),(1420,500),(880,500)])])
hps&=~nd.binary_dilation(flk,iterations=2);w=nd.gaussian_filter(hps.astype(float),.8)[...,None];A=V*(1-w)+S*w
# ---- 2. warga dan salju tetap; hanya Bayu dan lingkarannya diperkecil sedikit, supaya Penjaga yang berlutut muat utuh dan lebih besar
k=E('KC','.9');Y0,Y1,X1=690,1262,440;pad=lambda a,lo,hi,t:np.clip(np.minimum(a-lo,hi-a)/t,0,1);B=A.copy();w=pad(Y_,Y0,Y1,10)*np.clip((X1-X_)/10,0,1);A=B*(1-w[...,None])+S*w[...,None]
YB=E('YB','1216');vy=Y1+(Y_-YB)/k;ux=X_/k;w=pad(vy,Y0,Y1,10)*np.clip((X1-ux)/10,0,1);q=np.stack([nd.map_coordinates(B[...,i],[vy-.5,ux-.5],order=1,mode='nearest') for i in range(3)],-1);A=A*(1-w[...,None])+q*w[...,None]
# ---- 3. lingkaran besar: paruh kiri yang lama dicerminkan, jadi bulat sempurna
cx,cy=lv([(945,752)])[0];rx,ry=333/1.6,157/1.6;CX,CY=E('CX','650'),E('CY','1085');sc=k*E('SL','1.0')
def ambil(I,ux,vy):return np.stack([nd.map_coordinates(I[...,i],[vy-.5,ux-.5],order=1,mode='nearest') for i in range(3)],-1)
ux=(X_-CX)/sc;vy=(Y_-CY)/sc;el=np.hypot(ux/(rx+14),vy/np.where(vy<0,ry+6,ry+14));dl=np.hypot(ux/(rx-22),vy/(ry-18));c_=ambil(V,cx-np.abs(ux),cy+vy);we=np.clip((1-el)*26,0,1)*np.clip((dl-1)*26+1,0,1)
TX,TY=E('TX','548'),0;t_=-np.sqrt(max(0,1-((TX-CX)/(rx*sc))**2));TY=CY+t_*ry*sc
celah=np.hypot(X_-TX-26,(Y_-TY+6)*1.3);we*=np.clip((celah-22)/8,0,1);A=A*(1-we[...,None])+c_*we[...,None]
# ---- 4. Penjaga berlutut
import panel_tinta as pt_
pt_.WARNA[:]=[((14,30,62),(36,26,40)),((34,76,104),(40,58,68)),((52,104,126),(50,76,84)),((78,134,146),(74,104,106)),((120,172,166),(112,138,126)),((176,214,190),(196,196,156)),((236,248,226),(253,234,190)),((210,220,150),(240,210,140)),((255,246,150),(255,240,176)),((246,176,50),(238,156,60)),((150,140,90),(120,116,92))];tambah_warna()
s=E('SP','.43')*4;rot=E('ROT','-5');tip=(190,1150)
Yp,Xp=np.mgrid[:ds.shape[0],:ds.shape[1]];vx,vyy=(Xp-240)*4,(Yp-690)*4;peach=np.array([255,200,130.]);beda=np.abs(ds-peach).sum(-1)>70
kira=(vx>140)&(vx<1190)&(vyy>130)&~topeng((1536,1024),[pv([(0,495),(538,495),(612,632),(648,645),(648,768),(0,768)])])  # lengan jauh yang terulur dilepas di siku
bawah=topeng((1536,1024),[pv([(446,940),(436,985),(433,1030),(447,1058),(475,1072),(560,1078),(700,1068),(712,1080),(745,1086),(760,1102),(782,1100),(795,1085),(818,1090),(825,1106),(842,1104),(852,1072),(960,1055),(1060,1030),(1100,1028),(1160,1060),(1200,1072),(1236,1073),(1252,1062),(1250,1028),(1200,1000),(1165,975),(1140,920),(1125,905),(1090,902),(1065,925),(1040,950),(1000,962),(862,950),(858,900),(800,820),(690,880),(676,915),(740,935),(690,962),(570,968),(545,985),(620,920),(520,900)])])
mb=(beda&kira&(vyy<948))|(bawah&((vyy>=948)|(vx>880)|beda));lb,n=nd.label(nd.binary_opening(nd.binary_closing(mb,iterations=2)));mb=lb==1+np.argmax(nd.sum(mb,lb,range(1,n+1)));lubang=nd.binary_fill_holes(mb)&~mb;lb,n=nd.label(lubang);mb|=np.isin(lb,[i+1 for i in range(n) if (lb==i+1).sum()<25])
TR=skala(s,*pv([tip])[0],TX,TY,rot)
def hal(x,y):
    a=math.radians(rot);px,py=pv([(x,y)])[0];qx,qy=pv([tip])[0];u,v=(px-qx)*s,(py-qy)*s;return np.array([TX+u*math.cos(a)-v*math.sin(a),TY+u*math.sin(a)+v*math.cos(a)])
badan,mk=tempel_panel(ds,mb,TR,uk,.8)
# lengan jauh: lengan bawah dari panel, diputar di siku ke arah salju; tangan yang menunjuk dari gambar lama
sk_=hal(660,682);TW,TT=lv([(1258,655)])[0],lv([(1187,838)])[0];TW,TT=np.array(TW),np.array(TT);st=k*E('ST','1.0');rt=math.radians(E('RT','22'));c,d=math.cos(rt),math.sin(rt);RT_=np.array([[c,-d],[d,c]])
pg=np.array([TX,TY])-RT_@(TT-TW)*st
la=topeng((1536,1024),[pv([(648,712),(540,712),(440,702),(330,695),(325,652),(420,650),(648,642)])])&beda
a_,b_=[np.array(q,float) for q in pv([(642,680),(345,672)])];u=b_-a_;v=pg-sk_;sv=np.hypot(*v)/np.hypot(*u);e1=u/np.hypot(*u);e2=np.array([-e1[1],e1[0]]);f1=v/np.hypot(*v);f2_=np.array([-f1[1],f1[0]]);I_=np.outer(e1,f1)/sv+np.outer(e2,f2_)/s;cc=a_-I_@sk_
lengan,ml=tempel_panel(ds,la,[[*I_[0],cc[0]],[*I_[1],cc[1]]],uk,.8)
TG=lv([(1236,636),(1280,636),(1286,720),(1280,790),(1244,800),(1224,800),(1214,786),(1206,806),(1197,842),(1182,842),(1190,790),(1208,745),(1222,715),(1236,690)]);mt=nd.gaussian_filter((topeng(uk,[TG])&(V.sum(-1)<620)).astype(float),.5)
iv=RT_.T/st;ux=TT[0]+iv[0,0]*(X_-TX)+iv[0,1]*(Y_-TY);vy=TT[1]+iv[1,0]*(X_-TX)+iv[1,1]*(Y_-TY);wt=np.clip(nd.map_coordinates(nd.binary_closing(mt>.5,iterations=2).astype(float),[vy-.5,ux-.5],order=1)*1.3,0,1);tg=ambil(V,ux,vy)
# bayangan pendek di salju, ke kiri seperti bayangan Bayu
sem=mk|ml|(wt>.5);by,bx=np.nonzero(sem);yg=hal(700,1072)[1]-math.tan(math.radians(-rot))*(bx-hal(700,1072)[0]);hh=np.maximum(0,yg-by);kk,mm=E('KB','.62'),E('MB','.16');bs=np.zeros(W);np.maximum.at(bs,np.clip(bx-kk*hh,0,W-1).astype(int),mm*hh*kk+6);bs=nd.gaussian_filter1d(nd.grey_closing(bs,31),9);gr=hal(700,1072)[1]-math.tan(math.radians(-rot))*(X_-hal(700,1072)[0]);sh=((Y_>gr-3)&(Y_<gr+bs[None,:]*1.15)&(bs[None,:]>3)).astype(float)
sh=nd.gaussian_filter(nd.binary_closing(np.pad(sh>0,20),iterations=9)[20:-20,20:-20].astype(float),(2,3))+.09*bising(H,W,(1.,2.),5);xl=np.nonzero(bs>3)[0].min();bg=(sh>.42)&(el>1.0)&(X_-xl+14*bising(H,W,(1.5,8),8)>26)&~nd.binary_dilation(we>.25,iterations=2);A[bg]=A[bg]*.25+C(108,76,102)*.75
for im,m in((lengan,ml),):A=np.where(m[...,None],im,A)
A=A*(1-wt[...,None])+tg*wt[...,None];A=np.where(mk[...,None],badan,A)
# butir kertas dan cahaya jingga kecil di dada
r=np.random.default_rng(3);b=bising(H,W,.8,9);A=np.where((mk&(b>2.6))[...,None],A*.5+C(252,226,174)*.5,A);sm=(mk|ml);A=A+(nd.gaussian_filter(r.normal(0,1,(H,W)),.6)*9*sm)[...,None]
Image.fromarray(np.clip(A,0,255).astype('uint8')).save(ke);print('ujung jari',TX,round(TY),'siku',sk_.round(),'pergelangan',pg.round(),'lutut',hal(440,1040).round(),'kaki',hal(1250,1050).round(),'kepala',hal(290,265).round())
