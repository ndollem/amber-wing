#!/usr/bin/env python3
"""Meluruskan badan dan ekor jet di gambar balkon (permintaan Agus, 2 Januari), tanpa CX.
Badan digeser dengan titik kendali sampai kedua sisinya lurus, ekor dan siripnya dipindah utuh, sayap kiri ikut pangkalnya,
lalu bekasnya diisi damar dan langit dari gambar yang sama. Kokpit, kedua orang, balkon, dan rumah tidak berubah. Sekitar tiga menit.
  python3 luruskan_balkon.py plat/sebelum/plat-03-balkon-rapi.png hasil.png"""
import numpy as np, sys
from PIL import Image, ImageDraw
from scipy.interpolate import RBFInterpolator
from scipy import ndimage as nd
A=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float);H,W=A.shape[:2]
S=4
def poli(p):
    m=Image.new('L',(W*S,H*S));ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in p],fill=255);return np.asarray(m.resize((W,H),Image.BOX))/255.
JET=[(116,1012),(117,992),(126,955),(139,900),(153,860),(171,808),(189,763),(211,717),(234,677),(262,632),(266,622),(300,575),(386,322),(400,310),(433,284),(365,203),(362,198),(366,193),(388,180),(396,180),(539,222),(556,166),(577.5,100),(595.5,60),(608.5,23),(638,8),(643,12),(638,60),(626,198),(641,197),(658,203),(671,218),(677,240),(690,232),(715,196),(746,160),(781.5,113),(815.5,68),(840,58),(842,63),(819,104),(795,160),(770,200),(753,236),(749,249),(757,254),(762,267),(780,268),(912,296),(913,301),(893,329),(905,318),(900,330),(860,352),(815,373),(770,380),(735,377),(700,388),(672,410),(655,430),(643,447),(664,476),(658,556),(634,700),(622,770),(617,830),(613,940),(610,1000),(400,1040),(262,1040),(116,1040)]
# batas kanan bawah: di bawah y 560 letaknya hampir tetap
WING=[(273,630),(264,614),(205.5,431),(177,449),(172,442),(193,394),(160.5,291),(91.5,103),(96,96),(158,61),(163,62),(200,104),(300,217),(341,265),(386,320),(416,351),(434,369),(416,384),(380,442),(340,505),(300,575)]
J=poli(JET);K=poli(WING)
Q=[]
def garis(p,n,f=lambda t:(0,0)):
    p=np.array(p,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    for t in np.linspace(0,1,n): u=t*s[-1];Q.append((np.interp(u,s,p[:,0]),np.interp(u,s,p[:,1]),*f(t)))
ky=.82
def ty(y): d=max(0,430-y);return y+(1-ky)*(d-25*(1-np.exp(-d/25)))
def titik(f,*L):
    for x,y in L: y2=ty(y);Q.append((x,y,f(x,y,y2)-x,y2-y))
garis([(262,1060),(150,1060),(116,1012)],6);garis([(116,1012),(262,632)],1)
for x,y,d in ((126,955,15),(139,900,26),(155,858,31),(172,806,38),(190,762,40),(213,714,39),(236,674,35),(262,630,29),(300,566,20),(343,500,12),(388,432,2)): Q.append((x,y,d,0))
for q in ((200,1060,0,0),(275,900,6,0),(348,950,2,0),(345,1000,0,0),(250,1000,0,0),(366,875,9,0),(385,815,11,0),(250,820,30,0),(290,740,32,0),(300,840,18,0)): Q.append(q)
for q in ((612,1060,0,0),(613,1000,1,0),(613,940,5,0),(617,830,10,0),(624,760,11,0),(632,700,9,0),(645,620,5,0),(655,555,2,0),(535,1000,0,0),(540,900,2,0),(540,850,6,0),(525,770,10,0),(480,732,11,0),(440,750,11,0),(402,790,11,0),(455,890,0,0),(420,930,0,0),(500,930,0,0),(450,1000,0,0),(560,800,10,0),(570,700,11,0)): Q.append(q)
L=lambda a,b:(lambda y:a[0]+(b[0]-a[0])*(a[1]-y)/(a[1]-b[1]))
al=L((390,800),(614,274));st=L((322,700),(518,278));ka=L((655,555),(702,290))
AB=.55
for q in ((400,760,11,0),(412,700,15,0),(424,640,18,0),(440,590,18,0),(462,510,15,1),(480,445,12,3)): Q.append(q)
for q in ((500,402,4,7),(540,352,-13,12),(585,325,-30,15),(600,400,-21,8),(640,390,-26,9),(560,400,-12,8),(600,430,-10,4),(652,425,-11,4),(660,340,-42,17),(620,350,-37,14),(690,345,-43,17),(690,300,-45,20),(640,370,-33,12)): Q.append(q)
for q in ((322,700,28,0),(355,640,24,0),(380,595,18,0),(400,538,14,0),(430,455,10,2)): Q.append(q)
titik(lambda x,y,y2:st(y2)+2,(450,402),(490,332),(530,285),(566,255))
garis([(655,555),(664,478),(645,448)],6)
garis([(712,362),(727,315)],3,lambda t:(-40-4*t,15+3*t))
V1,V2,V3,V4=(-38,32),(-46,22),(-32,28),(-44,18)
garis([(532,250),(590,65),(640,10),(626,198)],12,lambda t:V1)
garis([(640,317),(690,235),(814,67),(841,60),(795,160),(752,240)],14,lambda t:V2)
garis([(437,282),(364,199),(392,180),(538,222)],9,lambda t:(-30-8*t,26+6*t))
garis([(762,267),(912,297),(892,329),(725,346)],10,lambda t:V4)
garis([(640,198),(658,203),(671,218),(676,238)],5,lambda t:(-40-10*t,33))
garis([(690,388),(740,374),(800,374),(900,325)],6,lambda t:(-26-18*min(1,t*3),8+10*min(1,t*3)))
Q.append((390,318,-4,8))
Q=np.array(Q);_,i=np.unique(Q[:,:2].round(),axis=0,return_index=True);Q=Q[i]
for q in ((400,940),(420,905),(437,892),(455,886),(478,896),(492,915),(504,940),(512,965),(514,1000),(385,980),(370,1010),(450,930),(450,970),(430,1000),(480,1000)): Q=np.vstack([Q,[*q,0,0],[*q,.01,0]]) if 0 else np.vstack([Q,[*q,0,0]])
_,i=np.unique(Q[:,:2].round(),axis=0,return_index=True);Q=Q[i]
r=RBFInterpolator(Q[:,:2]+Q[:,2:],-Q[:,2:],kernel='thin_plate_spline',smoothing=12.)
g=8;yy,xx=np.mgrid[0:H+g:g,0:W+g:g];D=r(np.c_[xx.ravel(),yy.ravel()].astype(float)).reshape(*xx.shape,2)
Y,X=np.mgrid[0:H,0:W].astype(float);dx,dy=[nd.map_coordinates(D[...,c],[Y/g,X/g],order=3,mode='nearest') for c in(0,1)]
pindah=lambda a,o=3:nd.map_coordinates(a,[Y+dy,X+dx],order=o,mode='nearest')
KW=lambda x,y:.053*((x-95)*38+(y-100)*65)/75.3
# sayap kiri: pangkalnya ikut badan, ujungnya tetap
bx=X.copy()
for _ in range(6): bx=X-KW(bx,Y)
AK=np.stack([nd.map_coordinates(A[...,c],[Y,bx],order=3,mode='nearest') for c in range(3)],-1).clip(0,255);K2=np.clip(nd.map_coordinates(K,[Y,bx],order=1),0,1)
B=np.clip(np.stack([pindah(A[...,c]) for c in range(3)],-1),0,255);J2=np.clip(pindah(J,1),0,1)
JJ=J.copy()
det=(1+np.gradient(dx,axis=1))*(1+np.gradient(dy,axis=0))-np.gradient(dx,axis=0)*np.gradient(dy,axis=1);q=J2>.5;print('skala luas di jet',np.percentile(1/det[q].clip(.05),[1,50,99]),'lipatan',(det[q]<.05).sum())
lubang=(nd.binary_dilation(np.maximum(JJ,K)>.02,iterations=5)|(nd.binary_dilation(JJ>.02,iterations=7)&(Y<300)&(X>340)))&(J2<.98)&(K2<.98)&((Y<470)|(X<330))&(Y<1012)
kk=np.asarray(poli([(300,1500),(298,1250),(330,1100),(370,1010),(400,938),(432,892),(455,884),(482,896),(508,950),(516,1020),(512,1150),(450,1400),(350,1500)]))>.5;print('geser di kaca kokpit',np.hypot(dx,dy)[kk&(Y<1030)].max().round(2))
_=dict(B=B.astype(np.float32),J2=J2,K=K,K2=K2,AK=AK.astype(np.float32),lubang=lubang,JJ=JJ)
K,K2_=K,K2;B=B.astype(np.float32);AK=AK.astype(np.float32);lub=lubang
r=np.random.default_rng(11);hasil=A.copy();Y,X=np.mgrid[0:H,0:W].astype(float);lub&=~((X<300)&(Y<118))
# 1. langit dan puncak damar: diteruskan dari sebelahnya, mengikuti garis puncak
CX=[500,580,640,660,680,700,720,740,760,780,805,830,850,880];CY=[62,70,68,68,73,77,80,90,100,110,130,142,146,143]
c=lambda x:np.interp(x,CX,CY)
def dari(m,sh):
    xs=X+sh;s_=np.interp(X,[783,808],[1,1.9]) if sh<0 else 1;ys=(Y-c(X))*np.where(Y>c(X),s_,1)+c(xs);ys=np.abs(ys);ys=np.where((X>786)&(Y<c(X)+1),4+Y%56,ys);return np.stack([nd.map_coordinates(A[...,i],[ys,xs],order=1,mode='nearest') for i in range(3)],-1)
atas=lub&(Y<c(X)+34)&(X>430)
for sel,sh in((X<700,58),(X>=700,-80)):
    m=atas&sel;hasil[m]=dari(m,sh)[m]
kiri=lub&(X<235)&(Y<330);hasil[kiri]=np.stack([nd.shift(A[...,i],(-13,27),order=0) for i in range(3)],-1)[kiri]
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
# tepi lubang dilembutkan satu piksel
e=nd.gaussian_filter(lub.astype(float),.7)[...,None];C=np.where(lub[...,None],hasil,A)
a=J2[...,None];C=C*(1-a)+B*a;a=K2[...,None];C=C*(1-a)+AK*a
bw=np.clip((Y-1012)/10,0,1)[...,None];C=C*(1-bw)+A*bw
# kaca kokpit dikembalikan persis ke aslinya
m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon([(300,1500),(298,1250),(330,1100),(372,1012),(404,938),(434,895),(455,889),(480,899),(504,945),(512,1020),(510,1150),(450,1400),(350,1500)],fill=255)
C=np.where((np.asarray(m)>0)[...,None],A,np.clip(C.round(),0,255));Image.fromarray(C.astype(np.uint8)).save(sys.argv[2])
