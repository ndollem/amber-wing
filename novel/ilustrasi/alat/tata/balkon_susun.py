"""Gambar 3: susun halaman dari panel cutscene 2.1 (ibu, pagar, damar, pot), jet asli (balkon_asli.py), dan gedung serta ombak dari gambar CX yang lama.
python3 balkon_susun.py NAMA_RENDER KELUARAN   (PANEL = folder berisi mendekat.png, puncak.png, v4.png)"""
import sys,json;from panel_tinta import *;from tambal import tambal
nm,ke=sys.argv[1:3];PN=os.environ.get('PANEL','/tmp/pn2/');W,H=1024,1536;uk=(W,H);TAPAK=[(1278,386),(1270,340),(1262,290),(1255,245),(1258,228),(1272,222),(1290,232),(1299,250),(1301,262),(1318,240),(1335,212),(1333,180),(1342,140),(1356,108),(1372,97),(1390,98),(1402,108),(1404,122),(1417,113),(1436,112),(1448,122),(1450,140),(1442,165),(1455,156),(1470,157),(1478,167),(1476,185),(1462,212),(1452,240),(1440,262),(1452,282),(1470,266),(1488,262),(1501,270),(1504,284),(1492,304),(1470,330),(1452,352),(1440,378)];md=ambil_panel(PN+'mendekat.png');pc=ambil_panel(PN+'puncak.png')
# ---- 1. latar: gedung dan ombak
T_=D+'p03-latar.npy'
if os.path.exists(T_):A=np.load(T_)
else:
    V=ambil_panel(PN+'v4.png');lub=topeng(uk,[[(0,245),(215,440),(350,520),(492,615),(520,634),(590,735),(650,850),(1024,770),(1024,1536),(0,1536)]]);gd=topeng(uk,[[(0,112),(630,112),(590,700),(0,900)]]);d=lub&gd&(np.mgrid[:H,:W][0]<900);ed=nd.distance_transform_edt(lub)-nd.distance_transform_edt(~lub)+34*nd.gaussian_filter(np.random.default_rng(8).normal(0,1,(H,W)),(9,5))/.045*.9;xx_=np.mgrid[:H,:W][1];lub=np.where(xx_>600,(ed>6)|topeng(uk,[[(600,740),(648,760),(700,830),(860,800),(860,1000),(600,1000)]]),lub);lb,n=nd.label(~lub);lub=lb!=1+np.argmax(nd.sum(~lub,lb,range(1,n+1)));lub|=topeng(uk,[[(880,792),(950,792),(950,830),(880,830)]]);A=tambal(V,d,gd&~lub&(np.mgrid[:H,:W][0]>120));yy,xx=np.mgrid[:H,:W].astype(float);u=xx*.5+yy*.87;v=xx*.87-yy*.5;g=bising(1400,1400,(26,7),5)+.5*bising(1400,1400,(9,2.5),6);g=nd.map_coordinates(g,[np.clip(u*.7,0,1399),np.clip(v*.7+500,0,1399)],order=1)+.35*bising(H,W,.8,7);w=np.where((g>1.75)[...,None],C(248,216,160),np.where((g>-.35)[...,None],C(226,140,48),C(186,104,42)));A[lub&~d]=w[lub&~d];np.save(T_,A)
# ---- 2. jet
z=np.load(D+nm+'.npy');y=np.load(D+nm+'-kaca.npy');S=z.shape[1]//W;J=json.load(open(D+nm+'.json'));R=np.load(D+nm+'-mat.npy',allow_pickle=True).item()
k=z[...,3].astype(int);Q,P=R['Q'],R['P'];d=np.minimum(z[...,4],900);t=nd.median_filter(abu(z,1.),3);ada=k>=200;x,yy,zz=Q[...,0],Q[...,1],Q[...,2]
bd=(k>=300);b=k-300;camo=bising(H*S,W*S,1,4)*0;nn=np.random.default_rng(12);G3=nd.gaussian_filter(nn.normal(0,1,(60,80,160)),2.6);G3/=G3.std();camo=nd.map_coordinates(G3,[np.clip(yy*9+20,0,59),np.clip(x*9+40,0,79),np.clip(zz*7+75,0,159)],order=1)
RONA.update(lilac=[(0,C(40,25,40)),(.28,C(72,48,74)),(.55,C(112,80,104)),(.8,C(164,126,136)),(1,C(246,204,148))],kulit=[(0,C(60,34,40)),(.3,C(128,68,48)),(.6,C(214,130,70)),(1,C(250,216,160))],kuning=[(0,C(150,96,30)),(.3,C(226,168,44)),(.6,C(250,208,76)),(1,C(254,230,130))])
uj=np.isin(b,(7,14));nz=np.isin(b,(3,10));cat={'ungu':bd&~uj&~nz&(camo<=.25),'lilac':bd&~uj&~nz&(camo>.25),'kuning':uj,'gelap':nz|((k>=200)&(k<206)&(k!=204)),'lilac2':None}
cat.pop('lilac2');cat['mas']=np.isin(k,(206,240,241));cat['krem']=(k==204);cat['ungu']|=(k==233);cat['lilac']|=np.isin(k,(230,231,232));cat['anggur']=np.isin(k,(220,));cat['kulit']=np.isin(k,(257,258));cat['krem']|=(k==252)|(k==221);cat['gelap']|=(k==205)
NP=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0));NP/=np.linalg.norm(NP,axis=-1,keepdims=True)+1e-9;ar=P-np.array(R['mata']);NP*=-np.sign((NP*ar).sum(-1,keepdims=True));bw_=np.nan_to_num(np.clip(-NP[...,1]*.75+NP[...,0]*-.0+.12,0,1));bw_=halus_dalam(bw_,ada,d,3*S)
pil=np.isin(k,(230,231,232,233,257,258,220));PR=np.where(np.isin(k,(257,)),.75,np.where(k==220,.5,np.where(pil,.30,np.where(bd,.04,0.))));o=lukis(k,t,Q,ada,d,cat,(.1,-1.),S,(.06,.80),2.0,.03,5,.30,PR);o2=lukis(k,t,Q,ada,d,cat,(.1,-1.),S,(.06,.80),1.,.03,5,9.,PR);o[pil]=o2[pil];q=np.isin(k,(200,201,202,203,205))&(o.sum(-1)>230);o[q]=C(62,46,52) # kokpit tetap gelap, supaya kedua tangan yang paling terang
gb=bising(H*S,W*S,(1.6*S,5*S),14)+.5*bising(H*S,W*S,.8*S,15);ba=bd&~uj&(bw_*1.9+gb*.20>.62);bb=bd&~uj&(bw_*1.9+gb*.20>1.02);o[ba]=o[ba]*.35+C(204,118,54)*.65;o[bb]=C(240,172,86)
m=np.isin(b,(2,9))&(zz<-3.35)&(abs(R['N'][...,2])>.5);bl=bilah(Q,-.72,.72,7);o[m&(bl<.55)]=C(38,24,36);o[m&(bl>=.55)]=C(176,106,62)
px=d/R['f'];g=np.any([abs(zz-v)<.6*px/S*1. for v in(-8.6,-7.2,-1.2,1.4)],0)&(b==0);o[g]=o[g]*.6
L=A.copy();A=satukan(o,ada,A,S,11,4.)
# ekor dan sayap tertelan damar: makin ke belakang makin tenggelam
f2=lambda q:q.reshape(H,S,W,S).mean((1,3));zb=f2(np.where(bd,zz,-99));G_=bising(H,W,(5,16),21)
jm=f2(bd.astype(float))>.5;Y_,X_=np.mgrid[:H,:W]+.5;tt=Y_-(1240-.5*(X_-560))-16*nd.gaussian_filter(np.random.default_rng(4).normal(0,1,(H,W)),(14,26))/.0148
ds=nd.binary_fill_holes(jm&(tt>0));lb,n=nd.label(ds);ds=lb==1+np.argmax(nd.sum(ds,lb,range(1,n+1)));rim=ds&(nd.distance_transform_edt(ds|~jm)<5)
A=np.where(ds[...,None],A*.40+np.where((bising(H,W,(5,16),33)>.9)[...,None],C(248,190,100),C(224,138,48))*.60,A);A[rim]=C(252,222,160)
# ---- 3. kepala Gilang dari panel
kx,ky=J['kepala'][0]/S,J['kepala'][1]/S;ax,ay=J['atas'][0]/S-kx,J['atas'][1]/S-ky;pt=float(os.environ.get('PT','.18'))*math.degrees(math.atan2(ax,-ay));sk=.40*W*R['f1']/J['kepala'][2]/205*float(os.environ.get('KG','1.06'))
src=pc.copy();mh=topeng((1536,1024),[[(957,765),(972,750),(1000,728),(1030,714),(1060,711),(1085,716),(1101,735),(1098,770),(1092,800),(1083,840),(1078,880),(1066,884),(1052,880),(1037,882),(1020,890),(1004,897),(985,904),(972,909),(964,910),(960,903),(958,880),(955,868),(957,855),(952,845),(953,841),(962,838),(972,830),(974,826),(968,822),(960,806),(956,800),(958,792),(955,785)]])
tambahan=topeng((1536,1024),[[(1060,711),(1095,716),(1122,735),(1138,765),(1140,805),(1130,845),(1112,872),(1090,884),(1066,884),(1080,800)]])&~topeng((1536,1024),[[(900,700),(1100,716),(1095,760),(1078,884),(900,900)]])
yq,xq=np.mgrid[:1024,:1536];src[tambahan]=(178,130,150);src[tambahan&(((xq-1062)/78.)**2+((yq-795)/90.)**2>.86)]=(255,222,110)
g=topeng((1536,1024),[[(1000,828),(1024,828),(1026,888),(1004,888)]])&((src[...,2]>110)|(src.sum(-1)<330));src[g]=(250,150,72) # air mata dihilangkan, senyumnya tetap
mh|=topeng((1536,1024),[[(985,904),(1004,897),(1020,890),(1037,882),(1066,884),(1068,900),(1062,930),(1040,948),(1012,938),(1000,920)]]) # leher dan kerah ikut, supaya kepala menyatu dengan badan
g=topeng((1536,1024),[[(984,813),(1000,812),(1014,818),(1000,832),(986,833)]])&(np.hypot(xq-993,(yq-822)*.85)<6.5);src[g]=(52,28,40) # bola mata ditegaskan supaya tetap terbaca saat kecil
mu_=mh|tambahan;tt_=nd.binary_closing(np.pad(mu_,20),iterations=14)[20:-20,20:-20]&~mu_&(xq>1060);src[tt_]=(178,130,150);tambahan|=tt_ # lekuk di belakang helm ditutup
# cahaya damar dari bawah: rahang, dagu, dan ujung hidung
wj=mh&(src[...,0]>225)&(src[...,1]<190);tr_=wj&~np.roll(np.roll(wj,-9,0),5,1);tr_&=nd.distance_transform_edt(mh)<13;src[tr_]=(255,250,190)
# kepala tegak searah badannya, sedikit membungkuk ke ibunya; mukanya dari panel, tidak dicerminkan
pt=float(os.environ.get('PUTAR','14'));hh,mk=tempel_panel(src,mh|tambahan,skala(sk,1040,800,kx,ky,pt),uk,.7);tp=nd.binary_dilation(mk,iterations=1)&~mk
A=np.where(tp[...,None],PL,A);A=np.where(mk[...,None],hh,A)
rk=ambil_panel(PN+'reaksi.png');mt_=topeng((1536,1024),[TAPAK]);rk[mt_&(rk[...,2]>95)&(rk.sum(-1)>430)&(nd.distance_transform_edt(mt_)>7)]=(250,150,72);tx,ty=J['telapak'][0]/S+20,J['telapak'][1]/S-4;st=float(os.environ.get('TS','.30'))
# lengan bawah: dari siku ke telapak, dengan manset
tpr=math.radians(float(os.environ.get('TP','-16')));pg=np.array([tx+st*(-20*math.cos(tpr)-95*math.sin(tpr)),ty+st*(-20*math.sin(tpr)+95*math.cos(tpr))]);sq=np.array(J['siku'][:2])/S;Y_,X_=np.mgrid[:H,:W]+.5
def ruas(a,b,ra,rb):q=b-a;v=np.clip(((X_-a[0])*q[0]+(Y_-a[1])*q[1])/(q@q),0,1);return np.hypot(X_-a[0]-v*q[0],Y_-a[1]-v*q[1])-(ra+(rb-ra)*v)
kc=nd.binary_fill_holes(nd.binary_closing(np.pad(f2((y[...,3]==260).astype(float))>.5,9,mode='edge'),iterations=2))[9:-9,9:-9];kc=nd.gaussian_filter(kc.astype(float),7,mode='nearest')>.5;B0=A.copy();sq=pg+np.array([18,58]);bh_=np.array(J['bahu'][:2])/S
for a_,b_,ra,rb in((bh_,sq,30,28),(sq,pg,28,21)):
    q=ruas(a_,b_,ra,rb);A[q<1.6]=PL;A[q<0]=C(112,82,108);A[(q<-3)&(q>-8)&(X_<(a_[0]+b_[0])/2)]=C(178,132,124)
mn=ruas(pg,pg+(sq-pg)*.2,24,24);A[mn<1.6]=PL;A[mn<0]=C(150,112,120)
A=np.where((kc&(nd.distance_transform_edt(kc)>2))[...,None],A,B0) # siku hilang di balik bibir kokpit
ht,mt_=tempel_panel(rk,mt_,skala(st,1375,270,tx,ty,float(os.environ.get('TP','-16'))),uk,.8);tg=nd.binary_dilation(mt_,iterations=1)&~mt_;A=np.where(tg[...,None],PL,A);A=np.where(mt_[...,None],np.where((ht.sum(-1)>330)[...,None],ht*.6+C(252,214,150)*.4,ht),A)
# ---- 4. kaca kanopi: bening, satu pantulan, tepi terang
dd=nd.distance_transform_edt(np.pad(kc,9,mode='edge'))[9:-9,9:-9];XX,YY=np.meshgrid(np.arange(W),np.arange(H));A=np.where((kc)[...,None],A*.9+C(236,160,70)*.1,A);A=np.where((kc&(dd<3.2))[...,None],C(252,226,174),A)
pa=kc&(dd>9)&(dd<13+1.2*bising(H,W,9,3))&(YY<ky)&(XX>kx-30);A=np.where(pa[...,None],C(252,226,174)*.85+A*.15,A)
# ---- 5. lantai, damar, pot, dan pecahan dari panel, pada skala yang sama dengan ibunya
s_=1.55;X0,Y0=14,1508;M=skala(s_,480,980,X0,Y0);hal=lambda x,y:((x-480)*s_+X0,(y-980)*s_+Y0)
dm=topeng((1536,1024),[[(508,905),(512,903),(520,893),(540,915),(570,905),(600,918),(640,912),(655,905),(668,893),(680,905),(700,893),(716,890),(730,905),(748,892),(760,880),(770,893),(795,872),(805,885),(820,868),(835,875),(850,850),(862,838),(872,845),(880,856),(890,845),(905,822),(915,818),(930,800),(942,790),(952,768),(965,762),(975,775),(985,790),(1000,783),(1015,800),(1040,805),(1060,800),(1090,812),(1120,806),(1145,800),(1160,785),(1180,762),(1195,770),(1210,752),(1228,735),(1240,712),(1252,702),(1262,722),(1275,745),(1290,722),(1305,728),(1320,745),(1508,720),(1508,1000),(533,1000)]])
yq,xq=np.mgrid[:1024,:1536];dg=dm&((md[...,0]-md[...,2])<60)&(((yq<872)&(xq>800))|((yq<820)&(xq>600)));dg=nd.binary_dilation(nd.binary_opening(dg,iterations=1),iterations=2)&(yq<874);dm&=~dg;lb,n=nd.label(dm);dm=lb==1+np.argmax(nd.sum(dm,lb,range(1,n+1)))
fl,mf=tempel_panel(md,dm,M,uk,.7)
# damar di depan ekor: lanjutan ombak dari kanan
A=np.where(mf[...,None],fl,A);kl=topeng(uk,[[hal(470,925),hal(512,932),hal(533,1001),hal(470,1001)]])&~mf;gl=bising(H,W,(3,9),44);A=np.where(kl[...,None],np.where((gl>.8)[...,None],C(160,122,124),np.where((gl<-1.1)[...,None],C(98,70,92),C(134,100,112))),A);bw=~mf&(YY>hal(0,1001)[1]);r=np.minimum(2*(int(hal(0,999)[1]))-YY,H-1).clip(0);A=np.where(bw[...,None],A[r,XX],A)
# pagar di belakang ibu
def garis(a,b_,w,c1,c2=None):
    q=Image.new('L',(W*2,H*2));ImageDraw.Draw(q).line([(a[0]*2,a[1]*2),(b_[0]*2,b_[1]*2)],fill=255,width=int(w*2));m=np.asarray(q.resize(uk,1))>127;A[m]=c1
    if c2 is not None:A[m&~np.roll(m,(1,-2),(0,1))]=c2
for i in range(0,14):
    xa=488+i*29;garis(hal(xa+9,806+i*3.3),hal(xa,922+i*3.),5,C(44,28,40),C(206,128,56))
garis(hal(470,803),hal(880,851),11,C(50,32,46),C(247,214,160));garis(hal(470,925),hal(880,968),9,C(44,28,40))
# ---- 6. ibu
IBU=[(527,700),(517,692),(517,680),(522,674),(530,672),(529,658),(536,648),(548,640),(565,637),(577,640),(585,650),(590,660),(597,668),(598,690),(592,695),(603,694),(622,692),(630,703),(637,713),(646,718),(645,723),(634,722),(624,727),(620,735),(618,745),(611,755),(620,762),(621,772),(640,769),(655,773),(665,785),(672,790),(690,789),(702,779),(730,776),(742,781),(752,795),(762,808),(760,830),(750,845),(735,855),(725,868),(705,872),(700,880),(685,883),(672,878),(665,890),(650,898),(648,905),(645,930),(643,942),(650,952),(663,960),(672,964),(675,972),(679,975),(678,985),(605,985),(605,970),(613,966),(613,958),(622,946),(625,925),(626,905),(615,906),(605,918),(592,924),(575,920),(565,912),(560,914),(553,925),(546,935),(545,948),(553,955),(559,962),(559,970),(520,969),(518,960),(522,952),(528,942),(540,925),(541,912),(530,905),(523,888),(523,878),(535,864),(553,848),(550,830),(548,800),(552,785),(558,772),(549,774),(549,768),(556,760),(548,756),(547,746),(535,755),(526,765),(520,790),(517,808),(524,818),(527,832),(520,830),(518,822),(511,846),(505,843),(498,842),(497,835),(490,839),(487,833),(493,824),(500,818),(507,808),(507,790),(509,775),(515,760),(530,746),(532,738),(523,746),(521,740),(530,730),(545,718),(552,711),(572,711),(570,703),(570,697),(560,700),(545,702)]
LEN=[(646,733),(672,732),(697,722),(699,700),(704,688),(712,682),(716,684),(708,695),(716,688),(722,684),(721,691),(727,690),(722,694),(716,699),(730,701),(728,705),(717,706),(714,718),(712,725),(700,731),(672,746),(645,754),(637,748),(638,738)]
def lapis(src,m,T,tepi=1.6):
    global A
    o_,m_=tempel_panel(src,m,T,uk,.6);e=nd.binary_dilation(m_,iterations=max(1,round(tepi)))&~m_;A=np.where(e[...,None],PL,A);A=np.where(m_[...,None],o_,A);return m_
# lengan kanan diluruskan ke atas, ke telapak anaknya
DX,DY=[float(v) for v in os.environ.get('LENGAN','-14,-26').split(',')]
garis(hal(622,730),hal(643+DX,744+DY),19*s_+4,PL);garis(hal(622,730),hal(643+DX,744+DY),19*s_,C(226,140,70),C(247,214,160))
T2=skala(s_,645,744,*hal(645+DX,744+DY));mt=md.copy();q=topeng((1536,1024),[[(690,675),(735,675),(735,735),(690,735)]])&(md[...,0]>215)&(md[...,1]<185)&(md[...,1]>110);mt[q]=(255,232,110);lapis(mt,topeng((1536,1024),[LEN]),T2);src=md.copy()
# handuk dapur di bahu kiri
hd=topeng((1536,1024),[[(549,713),(560,706),(573,709),(583,712),(579,735),(574,765),(556,772),(549,752),(552,730)]]);src[hd]=(250,236,214);src[topeng((1536,1024),[[(566,709),(571,710),(566,768),(560,769)]])]=(192,82,92);src[hd&~nd.binary_erosion(hd,iterations=1)]=(112,84,128)
mi=lapis(src,topeng((1536,1024),[IBU]),M)
# ---- butir kertas yang sama di semua lapisan
gr=bising(H,W,.62,31);br=bising(H,W,(1.2,2.2),32);A=A+(gr*4)[...,None]*(.5+.5*(A@[.3,.59,.11])[...,None]/255);Image.fromarray(A.clip(0,255).astype('uint8')).save(ke);print('telapak',[round(v/S) for v in J['telapak'][:2]],'ujung tangan ibu',[round(v) for v in hal(716+DX,684+DY)],'putar kepala',round(pt))
