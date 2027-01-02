#!/usr/bin/env python3
"""Langkah kedua sesudah luruskan_balkon.py: ujung belakang jet di gambar balkon dibuat segaris dengan badannya, tanpa CX.
Rumah mesin kiri disambung dengan potongan lurus dari bagian di depannya, knalpotnya diputar ke arah badan, sirip dan ekor datar
dipasang ulang di pangkal yang baru, lalu bekasnya diisi damar dari gambar yang sama. Di bawah y 382 tidak ada yang berubah.
  python3 ekor_balkon.py plat/sebelum/plat-03-balkon-lurus-1.png plat/sebelum/plat-03-balkon-masker.png hasil.png"""
import numpy as np, sys
from PIL import Image, ImageDraw
from scipy.interpolate import RBFInterpolator
from scipy import ndimage as nd
A=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float);H,W=A.shape[:2];S=4
Y,X=np.mgrid[0:H,0:W].astype(float)
def poli(p):
    m=Image.new('L',(W*S,H*S));ImageDraw.Draw(m).polygon([(x*S+S/2,y*S+S/2) for x,y in p],fill=255);return np.asarray(m.resize((W,H),Image.BOX))/255.
def lapis(poly,src,dst,hal=0.):
    src,dst=np.array(src,float),np.array(dst,float)
    if len(src)==4 and hal<0:  # homografi
        M=[];v=[]
        for (x,y),(u,w) in zip(dst,src): M+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-w*x,-w*y]];v+=[u,w]
        h=np.linalg.solve(np.array(M),np.array(v));n=h[6]*X+h[7]*Y+1;sx,sy=(h[0]*X+h[1]*Y+h[2])/n,(h[3]*X+h[4]*Y+h[5])/n
    else:
        r=RBFInterpolator(dst,src,kernel='thin_plate_spline',smoothing=hal)
        y0,y1,x0,x1=[int(v) for v in(dst[:,1].min()-60,dst[:,1].max()+60,dst[:,0].min()-60,dst[:,0].max()+60)]
        sx=np.full((H,W),-99.);sy=sx.copy();a=(slice(max(y0,0),y1),slice(x0,x1));o=r(np.c_[X[a].ravel(),Y[a].ravel()]);sx[a]=o[:,0].reshape(X[a].shape);sy[a]=o[:,1].reshape(X[a].shape)
    m=np.clip(nd.map_coordinates(poli(poly),[sy,sx],order=1,cval=0),0,1)
    return np.stack([nd.map_coordinates(A[...,c],[sy,sx],order=3,mode='nearest') for c in range(3)],-1).clip(0,255),m
L={}
# ekor datar kiri
def putar(p,a,b,sud,k=1): 
    c,s=np.cos(sud),np.sin(sud);return [(b[0]+k*((x-a[0])*c-(y-a[1])*s),b[1]+k*((x-a[0])*s+(y-a[1])*c)) for x,y in p]
TD=[(331,226),(337,221),(356,209),(362,209),(500,253),(498,262),(492,273),(430,298),(408,306),(402,303)]
t4=[(331,226),(360,209),(500,254),(408,306)]
L['datar']=lapis(TD,t4,[(317,215),(336,182),(464,256),(414,318)],-1)
# bahu luar rumah mesin
bd=[(411,324),(430,300),(447,277),(461,255),(468,262),(462,330),(446,362),(441,372)]
L['bahu']=(lapis([(0,0),(W,0),(W,H),(0,H)],[(352,548),(392,462),(432,470),(412,556)],[(405,330),(458,250),(490,262),(446,375)],-1)[0]*.93,poli(bd))
m=Image.new('L',(W*S,H*S));ImageDraw.Draw(m).line([(x*S,y*S) for x,y in bd[:4]],fill=255,width=int(2.2*S),joint='curve')
m=np.asarray(m.resize((W,H),Image.BOX))/255.;kasar=nd.gaussian_filter(np.random.default_rng(4).random((H,W)),.9);L['tepi']=(np.ones((H,W,3))*(250,215,145),m*np.clip((kasar-.40)*12,0,1))
# sirip kiri
L['sirip']=lapis([(493,287),(489,285),(492,272),(500,256),(540,140),(569,57),(572,53),(600,40.5),(603.5,43),(600,82),(588,240),(540,262),(505,285)],[(493,285),(588,234),(603,42),(570,56)],[(462,322),(506,243),(511,38),(488,76)],-1)
# rumah mesin kiri: potongan lurus di depannya dipakai lagi, menyempit ke belakang
RK=[(385,478),(397,456),(407,433),(417,410),(428,394),(441,379),(450,372),(470,366),(497,366),(523,382),(514,408),(506,425),(495,446),(487,463),(478,483),(460,474),(438,465),(415,462),(400,486)]
L['rumah']=lapis(RK,[(397,456),(417,410),(441,379),(478,483),(495,446),(514,408),(522,385),(438,464),(457,419),(482,375)],
 [(454,350),(470,313),(483,284),(521,378),(530,345),(536,318),(537,303),(486,358),(500,321),(509,290)],2)
NZ=[(563,245),(587,235),(600,232),(606,233),(614,238),(620,246),(624,258),(625,272),(612,280),(596,285),(590,287),(589,275),(583,262),(574,251)]
a,b=(565,244),(592,289);P,R=(484,283),(535,305)
va,vb=np.array(b)-a,np.array(R)-P;k=np.hypot(*vb)/np.hypot(*va);sud=np.arctan2(vb[1],vb[0])-np.arctan2(va[1],va[0])
n4=[(563,245),(602,231),(625,272),(590,288)];L['knalpot']=lapis(NZ,n4,putar(n4,a,P,sud,k),-1)
# kelompok kanan: sedikit ke kiri
SK=[(592,341),(645,265),(765,95),(770,89),(791,81),(795,85),(773,125),(719,233),(709,243),(699,256),(690,270),(660,290),(625,320)]
L['sirip2']=(A.copy(),poli(SK))
KN=[(592,341),(660,262),(700,262),(712,274),(717,285),(868,314),(868,318),(849,347),(682,366),(676,381),(640,383),(600,380),(590,352)]
g=[(592,341),(645,265),(590,352),(600,380),(640,383),(676,381),(660,395),(620,330),(560,360),(570,330),(600,290)]
mv=[(703,266,-22,2),(740,200,-22,0),(660,290,-8,0),(714,279,-27,2),(717,286,-27,1),(868,316,-27,-8),(849,347,-25,-6),(760,358,-20,-1),(682,366,-4,0),(683,335,-9,0),(790,300,-27,-3),(690,290,-19,1),(672,320,-8,0)]
L['kanan']=lapis(KN,g+[m[:2] for m in mv],g+[(m[0]+m[2],m[1]+m[3]) for m in mv],1)
m=Image.new('L',(W*S,H*S));ImageDraw.Draw(m).line([(x*S,y*S) for x,y in ((441,378),(455,349),(471,313),(484,284),(497,263),(506,252))],fill=255,width=5*S,joint='curve')
L['garis']=(np.ones((H,W,3))*(54,32,46),np.asarray(m.resize((W,H),Image.BOX))/255.)
urut=['kanan','sirip2','datar','bahu','tepi','sirip','garis','knalpot','rumah']
# yang dihapus: sirip, ekor, rumah mesin lama di atas pita damar, sampai tepi sayap
HAP=[(372,284),(326,229),(330,222),(355,205),(364,205),(497,250),(536,140),(566,54),(600,37),(608,42),(604,84),(593,228),(608,229),(618,236),(626,246),(630,262),(629,272),(610,281),(590,285),(570,284),(552,283),(538,290),(530,304),(527,320),(524,345),(480,340),(456,345),(443,372),(404,316)]
HKN=[(719,233),(708,255),(718,270),(722,282),(872,311),(872,320),(850,351),(745,362),(684,369),(678,368),(676,350),(690,290),(700,235)]
Z=np.asarray(Image.open(sys.argv[2]))/255.;JJ=Z[...,0];K=Z[...,1];JJ=np.maximum(JJ,np.maximum(poli(HAP),poli(HKN)))
am=1-np.prod([1-L[n][1] for n in urut],0);lub=(np.maximum(poli(HAP),poli(HKN))>0)&(am<.98)
r=np.random.default_rng(11);hasil=A.copy();Y,X=np.mgrid[0:H,0:W].astype(float);
# 1. langit dan puncak damar: diteruskan dari sebelahnya, mengikuti garis puncak
CX=[500,580,640,660,680,700,720,740,760,780,805,830,850,880];CY=[62,70,68,68,73,77,80,90,100,110,130,142,146,143]
c=lambda x:np.interp(x,CX,CY)
def dari(m,sh):
    xs=X+sh;s_=np.interp(X,[783,808],[1,1.9]) if sh<0 else 1;ys=(Y-c(X))*np.where(Y>c(X),s_,1)+c(xs);ys=np.abs(ys);ys=np.where((X>786)&(Y<c(X)+1),4+Y%56,ys);return np.stack([nd.map_coordinates(A[...,i],[ys,xs],order=1,mode='nearest') for i in range(3)],-1)
atas=lub&(Y<c(X)+34)&(X>430)
for sel,sh in((X<700,58),(X>=700,-80)):
    m=atas&sel;hasil[m]=dari(m,sh)[m]
kiri=lub&(X<0)&(Y<330);hasil[kiri]=np.stack([nd.shift(A[...,i],(-13,27),order=0) for i in range(3)],-1)[kiri]
atas|=kiri;sisa=lub&~atas
# 2. damar: potongan kecil yang disambung di jalur paling samar
luar=(JJ<.02)&(K<.02);luar=nd.binary_erosion(luar,iterations=5)
amber=luar&(Y>c(X)+38)&(Y<740)&(X<960-.33*(Y-400).clip(0))&(X>420)&~((X>880)&(Y<260))
amber&=~nd.binary_dilation(np.asarray(poli([(600,772),(655,545),(950,478),(975,550),(700,765)]))>.1,iterations=5)
S2=luar&(Y<480)&(Y>130)&(X>215)&(X<560);S2&=(Y>150);S2|=luar&(X<255)&(Y>430)&(Y<1180)&(X<250)
sumber=amber|S2
Bk,O=36,13
pos=np.argwhere(nd.minimum_filter(sumber.astype(np.uint8),size=Bk,origin=-(Bk//2))[:H-Bk,:W-Bk]>0);pos=pos[((pos%2)==0).all(1)];pos=pos[np.random.default_rng(1).permutation(len(pos))[:9000]];print('potongan',len(pos))
kenal=luar&((Y>c(X)+36)|(X<300))
def halus(a,m,s): w=nd.gaussian_filter(m.astype(float),s)+1e-9;return np.stack([nd.gaussian_filter(a[...,i]*m,s)/w for i in range(3)],-1)
G=halus(A,kenal,20);R=np.stack([nd.gaussian_filter(A[...,i],5) for i in range(3)],-1)
amb=lambda a:np.stack([a[y:y+Bk,x:x+Bk] for y,x in pos]).astype(np.float32);PA,PR=amb(A),amb(R)
isi=(~lub&luar)|atas;pakai=np.zeros(len(pos))
def jalur(e):
    q=e.copy()
    for i in range(1,len(q)): q[i]+=nd.minimum_filter1d(q[i-1],3,mode='nearest')
    j=[int(q[-1].argmin())]
    for i in range(len(q)-2,-1,-1): a=max(0,j[-1]-1);j.append(a+int(q[i,a:j[-1]+2].argmin()))
    return np.array(j[::-1])
ys,xs=np.where(sisa);L_=Bk-O
for y in range(ys.min()-O,ys.max()+1,L_):
    for x in range(xs.min()-O,xs.max()+1,L_):
        x=min(x,W-Bk-1);l=sisa[y:y+Bk,x:x+Bk]
        if not l.any(): continue
        m=isi[y:y+Bk,x:x+Bk];w=m.astype(np.float32)[None,...,None]
        d=((PA-hasil[None,y:y+Bk,x:x+Bk])**2*w).sum((1,2,3))/max(1,m.sum()) if m.any() else 0
        t=((PR-G[None,y:y+Bk,x:x+Bk])**2*l[None,...,None]).sum((1,2,3))/l.sum()
        k_=d+.6*t+pakai;k=int(r.choice(np.flatnonzero(k_<=k_.min()*1.03)));pakai[(abs(pos-pos[k])<22).all(1)]+=300
        q=PA[k];e=((q-hasil[y:y+Bk,x:x+Bk])**2).sum(-1);t_=np.ones((Bk,Bk),bool)
        if m[:O].mean()>.5: t_&=np.arange(Bk)[:,None]>=jalur(e[:O].T)[None]
        if m[:,:O].mean()>.5: t_&=np.arange(Bk)[None]>=jalur(e[:,:O])[:,None]
        t_|=~m;t_&=(l|(isi&sisa)[y:y+Bk,x:x+Bk]);hasil[y:y+Bk,x:x+Bk][t_]=q[t_];isi[y:y+Bk,x:x+Bk]|=l
h=hasil.astype(np.float32).astype(float);lub=np.maximum(poli(HAP),poli(HKN))>0;C=np.where(lub[...,None],h,A)
# sambungan puncak damar di bekas sirip
nz=nd.gaussian_filter(np.random.default_rng(7).random((H,W)),1.1);nz=(nz-.5)/nz.std()
geser=lambda a,dx,dy:np.roll(a,(dy,dx),(0,1))
bt=79+(X-551)*.48+nz*3.2;m=(X>=549)&(X<581+nz*3)&(Y>bt)&(Y<108);C=np.where(m[...,None],geser(A,31,2),C)
m=(X<549)&(X>528)&(Y>=85)&(Y<106)&((X-540)/5+nz>0);C=np.where(m[...,None],geser(C,0,-24),C)
for x0,x1 in((572,594),(628,650)):
    m=(X>=x0)&(X<x1)&(Y>=97)&(Y<107);C=np.where(m[...,None],geser(C,0,-22),C)
for n in urut: B,m=L[n];C=C*(1-m[...,None])+B*m[...,None]
m=poli([(446,372),(453,357),(461,364),(458,372),(449,377)])[...,None];C=C*(1-m)+geser(C,-9,-7)*m
Image.fromarray(np.clip(C.round(),0,255).astype(np.uint8)).save(sys.argv[3])
