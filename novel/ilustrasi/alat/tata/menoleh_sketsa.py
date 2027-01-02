"""Gambar 5: tiga sketsa kecil A, B, C untuk memilih angle saja (jet asli dari menoleh_asli.py, bukan acuan yang harus diikuti CX).
python3 menoleh_sketsa.py A|B|C KELUARAN"""
import sys,json;from panel_tinta import *
V,ke=sys.argv[1:3];W,H=720,1080;uk=(W,H);Y_,X_=np.mgrid[:H,:W]+.5;nm='s'+V;r=np.random.default_rng(7);ng=lambda s,w:bising(H,W,s,w)
z=np.load(D+nm+'.npy');S=z.shape[1]//W;k=z[...,3].astype(int);d=np.minimum(z[...,4],900);t=nd.gaussian_filter(nd.median_filter(abu(z,1.),5),1.2);J=json.load(open(D+nm+'.json'));R=np.load(D+nm+'-mat.npy',allow_pickle=True).item();N=R['N'];T=lambda n:np.array(J[n][:2])/S
G=T('raka');G=G+np.array({'A':(0,0),'B':(0,0),'C':(26,-52)}[V]);roll={'A':12,'B':28,'C':-9}[V];fs={'A':1.25,'B':1.0,'C':1.2}[V] # miring cakrawala dan besar armada
a=math.radians(-roll);hz=T('ufuk');n_=np.array([-math.sin(a),math.cos(a)]);u_=np.array([math.cos(a),math.sin(a)])
el=-((X_-hz[0])*n_[0]+(Y_-hz[1])*n_[1]);g0=(G-hz)@u_;al=(X_-hz[0])*u_[0]+(Y_-hz[1])*u_[1]-g0 # tinggi di atas cakrawala, jarak sepanjang cakrawala dari celah
but=r.normal(0,1,(H,W));but=nd.gaussian_filter(but,.6);but/=but.std()
def tangga(v,ink):
    """nilai 0..1 menjadi beberapa tinta dengan tepi semprot"""
    v=v+but*.055+ng((2,9),3)*.03;o=np.zeros((H,W,3));o[:]=C(*ink[0])
    for i,c in enumerate(ink[1:]):o[v>(i+1)/len(ink)]=C(*c)
    return o
GEL,UNG,LIL,TOS,TOT,AMB,KRM=(38,24,40),(74,46,78),(112,78,112),(26,54,56),(62,104,98),(240,150,50),(253,226,168)
# langit dan cahaya dari celah
ds=np.hypot(al*1.25,(el-60*fs)*.62);cah=np.exp(-ds/(235*fs));aw=ng((16,90),5)*.5+ng((5,34),6)*.35
A=tangga(.10+cah*1.05+aw*.16*(1-.5*cah),[GEL,GEL,UNG,LIL,AMB,KRM,KRM])
# armada: layar-layar raksasa bercahaya toska, tersusun melengkung, tepinya terbakar cahaya
for i,(x0,w,h) in enumerate([(-640,190,560),(620,200,600),(-470,170,500),(455,170,520),(-320,150,455),(300,150,470),(-200,120,400),(185,120,410),(-112,78,330),(105,78,340)]):
    x0,w,h=x0*fs,w*fs,h*fs;sg=-np.sign(x0);e=el/h;u=(al-x0)*sg/w;ec=np.clip(e,0,1);ki=-.62+.10*ec;ka=.5-1.02*ec**2.6;m=(el>-4)&(e<1)&(u>ki)&(u<ka)
    v=np.exp(-(ka-u)/.42)*(.45+.6*np.exp(-abs(x0)/(300*fs)))+.10*(1-e);B=tangga(v*.95,[GEL,TOS,TOS,TOT,KRM]);A[m]=B[m]
    A[m&(abs(ka-u)*w<2.2)]=C(*KRM)
    for j in(.25,.5,.75):A[m&(abs((u-ki)/(ka-ki+1e-6)-j)*(ka-ki)*w<.7)&(but<.3)]=C(120,180,160)
    for q_ in(.3,.55,.72):
        A[m&(np.hypot((u-(ki+ka)/2)*w,el-q_*h)<2.4*fs)]=C(206,246,214)
# laut
lt=el<0;dl=-el;jal=np.exp(-(al/(46*fs+dl*.55))**2)*(1.05-.5*np.clip(dl/700,0,1));om=ng((2.2,16),8)*.5+ng((5,40),9)*.35
LA=tangga(.12+jal*.72+om*.20,[GEL,TOS,TOS,AMB,AMB,KRM]);A[lt]=LA[lt]
# feri kecil dan asap
if V!='C':
    f0={'A':-330,'B':-250}[V];fe=(abs(al-f0)<24)&(el>-10)&(el<1)|(abs(al-f0+4)<13)&(el>=0)&(el<8);A[fe]=C(*GEL);A[np.hypot(al-f0,el-13)<3]=C(*KRM)
# jet Raka, kecil, hitam di depan cahaya
sr={'A':20,'B':17,'C':21}[V];w,h=sr*8,sr*6;SR=5;zz,kd,q,tt,dd,_=potret('sk'+V,'alap-h',M_((0,0,0),*{'A':(-30,8,24),'B':(-24,10,30),'C':(28,8,-22)}[V]),dict(mata=(0,9,60),ke=(0,0,0),fov=17),w*SR,h*SR,10,cahaya=dict(sun=(.3,.5,-.8)))
ad=kd>=0;lb_=nd.label(ad)[0];ad=lb_==np.bincount(lb_[lb_>0]).argmax();jr=np.zeros((h*SR,w*SR,3));jr[:]=C(*GEL);jr[tt>.55]=C(112,70,92);jr[ad&(kd==1)]=C(214,52,40);f=lambda g:g.reshape(h,SR,w,SR,-1).mean((1,3));wr=f(ad.astype(float));cr=f(jr*ad[...,None])/np.maximum(wr,1e-6)
x0,y0=[int(v) for v in G-np.array([w/2,h/2])];sl=(slice(max(y0,0),y0+h),slice(max(x0,0),min(x0+w,W)));pr=(slice(max(-y0,0),h),slice(max(-x0,0),max(-x0,0)+sl[1].stop-sl[1].start));A[sl]=A[sl]*(1-wr[pr])+cr[pr]*wr[pr]
# jet Bayu: bentuk dibangun dari cahaya belakang
b=k-300;ada=k>=200;bd=k>=300;L3=dict(A=(.5,.45,.74),B=(.25,.45,.86),C=(-.62,.35,.70))[V];li=np.clip((N*np.array(L3)).sum(-1),0,1)*(.35+.65*np.clip(t*2.2,0,1))
nb=nd.zoom(but,S,order=1);nb2=nd.zoom(ng((3,12),12),S,order=1);v=li+nb*.05+nb2*.035
def tinta(ink,b_):
    o=np.zeros(k.shape+(3,));o[:]=C(*ink[0])
    for c,q in zip(ink[1:],b_):o[v>q]=C(*c)
    return o
o=tinta([GEL,UNG,LIL,(232,164,112),KRM],(.16,.42,.72,.9));uj=np.isin(b,(7,14));o[uj]=tinta([(150,76,34),(240,150,50),KRM],(.2,.85))[uj]
nz=np.isin(b,(3,10))|np.isin(k,(200,201,202,203));o[nz]=tinta([GEL,(58,40,54),(104,74,80)],(.3,.75))[nz];ks=k==205;o[ks]=tinta([GEL,(84,42,44),(160,84,60)],(.15,.6))[ks];q=np.isin(k,(206,240,241));o[q]=tinta([(96,56,44),(226,150,76),KRM],(.1,.7))[q]
bj=np.isin(k,(230,231,232));o[bj]=tinta([(44,28,46),(84,56,88),(126,88,122),KRM],(.10,.36,.80))[bj];o[k==233]=C(240,172,70);lh_=np.array(J['leher'][:2]);yyk,xxk=np.mgrid[:H*S,:W*S];q=(k==230)&(np.hypot(xxk-lh_[0],yyk-lh_[1])<(30 if V=='A' else 46)*S/(1 if V!='B' else 9));o[q]=C(178,98,62);q&=(xxk-lh_[0])<-.1*40*S;o[q]=C(226,140,80);o[np.isin(k,(257,258))]=tinta([(110,58,42),(236,146,80),KRM],(.15,.8))[np.isin(k,(257,258))];o[np.isin(k,(220,221))]=C(150,52,50);o[k==204]=C(252,206,110);o[k==252]=tinta([(50,28,38),(110,56,58),(226,150,80)],(.15,.7))[k==252]
Q=R['Q'];m=np.isin(b,(2,9))&(Q[...,2]<-3.35)&(abs(N[...,2])>.5);bl=bilah(Q,-.72,.72,7);o[m&(bl<.55)]=C(*GEL);o[m&(bl>=.55)]=C(150,92,66)
a1,a2=[np.array(J[n]) for n in('bahu_ki','siku_ki')];U=(np.stack(np.mgrid[:H*S,:W*S][::-1],-1)+.5-a1[:2])@(a2[:2]-a1[:2])/((a2[:2]-a1[:2])@(a2[:2]-a1[:2]))
if V=='A':o[(k==231)&(U>.35)&(U<.62)&(Q[...,0]<0)]=C(240,172,70)
# tepi terbakar di sisi yang menghadap celah
ar=(G-np.array([W*.5,H*.7]));ar=ar/np.hypot(*ar);sh=lambda g,p:nd.shift(g.astype(float),(-ar[1]*p*S,-ar[0]*p*S),order=0);kel=np.where(bd,1,np.where(bj,2,np.where(k==252,3,np.where(ks,4,0))));tp=ada&(sh(d,2.4)>d+.25)&(kel>0);o[tp]=C(*KRM)
f2=lambda q:q.reshape(H,S,W,S,-1).mean((1,3));wa=f2(ada.astype(float));A=A*(1-wa)+f2(o*ada[...,None])
# kepala dan topi dari lembar desain
def kepala(lb,poli,asal,tuju,s,rot,cermin=False):
    global A;c,e=math.cos(math.radians(rot))/s,math.sin(math.radians(rot))/s;dx,dy=X_-tuju[0],Y_-tuju[1];uu=c*dx+e*dy;vv=-e*dx+c*dy;uu=-uu if cermin else uu;m=topeng((lb.shape[1],lb.shape[0]),[poli])&~nd.binary_opening((np.abs(lb-np.array([254,246,228.])).sum(-1)<40),iterations=2);m=nd.gaussian_filter(m.astype(float),.7)
    w=np.clip((nd.map_coordinates(m,[asal[1]+vv,asal[0]+uu],order=1)-.62)*5,0,1);L=nd.gaussian_filter(nd.median_filter(lb,(3,3,1)),(.5,.5,0));c_=np.stack([nd.map_coordinates(L[...,i],[asal[1]+vv,asal[0]+uu],order=1) for i in range(3)],-1);A=A*(1-w[...,None])+c_*w[...,None];return w
lb=ambil_panel('/tmp/pn2/bayu.png');kp=T('kepala')
if V=='A':
    w=kepala(lb,[(985,275),(965,305),(970,318),(985,312),(990,330),(1000,350),(985,395),(968,425),(976,436),(990,430),(1012,390),(1040,392),(1062,400),(1085,388),(1100,350),(1112,345),(1118,330),(1125,290),(1120,250),(1100,225),(1070,212),(1030,216),(1000,235)] if 0 else [(960,215),(1135,215),(1135,345),(1100,400),(1062,386),(1042,384),(1012,388),(985,440),(960,440)],(1050,300),kp+np.array([4,8]),float(os.environ.get('SK','1.12')),float(os.environ.get('RT','-4')),True)
elif V=='C':w=kepala(lb,[(680,0),(845,0),(845,205),(822,205),(815,160),(780,170),(735,170),(708,160),(705,190),(688,190),(680,120)],(757,90),kp+np.array([0,2]),float(os.environ.get('SK','1.55')),float(os.environ.get('RT','8')))
# kanopi: satu lengkung tipis
A=A+nd.gaussian_filter(r.normal(0,1,(H,W)),.6)[...,None]*3.5;Image.fromarray(np.clip(A,0,255).astype('uint8')).save(ke);print(V,'kepala',kp.round(),'raka',G.round())
