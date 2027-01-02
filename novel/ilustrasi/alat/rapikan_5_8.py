"""Rapikan gambar 5 dan 8 tanpa CX (permintaan 2 Januari 2027). Hanya area ini yang berubah:
gambar 5: ujung sirip jet Bayu jingga, tali topi yang melayang dihapus. gambar 8: cangkang helm Raka hijau laut.
python3 rapikan_5_8.py ASLI5 ASLI8 KELUAR5 KELUAR8"""
import sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
S5,S8,K5,K8=sys.argv[1:5]
baca=lambda p:np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
simpan=lambda a,p:Image.fromarray(np.clip(a,0,255).round().astype(np.uint8)).save(p)
lum=lambda a:a@np.array([.3,.59,.11],np.float32)
acak=np.random.default_rng(5)
def topeng(h,w,gambar,s=4):
    im=Image.new('L',(w*s,h*s),0);gambar(ImageDraw.Draw(im),s);return np.asarray(im.resize((w,h),Image.BOX)).astype(np.float32)/255
def butir(h,w,sigma):
    g=nd.gaussian_filter(acak.normal(0,1,(h,w)).astype(np.float32),sigma);return g/g.std()
tahap=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---------- gambar 5
a=baca(S5);h,w=a.shape[:2];o=a.copy()
SIRIP=[[(449,304.5),(436,305.5),(423,315),(384,390),(441,368),(453,308)],[(787,394.5),(772,395),(764,402),(729,453),(757,483),(793,408),(792,398)]]
m=topeng(h,w,lambda d,s:[d.polygon([(x*s,y*s) for x,y in p],fill=255) for p in SIRIP])
r,g,b=a[...,0],a[...,1],a[...,2]
kuning=nd.gaussian_filter((tahap(.50,.60,g/(r+1))*tahap(40,85,r-b)*tahap(120,160,r)),.5)   # hanya cat kuningnya; garis tepi gelap tetap
k=(m*np.clip(kuning*1.25,0,1))[...,None];L=lum(a)[...,None]/190
jingga=np.array([240,112,34],np.float32)*np.clip(L,0,1.05)+np.array([255,196,128],np.float32)*np.clip(L-1.05,0,.3)
a=a+(jingga-a)*k
# tali
TALI=[[(183,847),(200,848),(226,846),(226,851),(222,842),(222,834),(232,827),(246,828),(259,833),(262,847),(269,847),(271,854),(262,861),(246,866),(232,868),(216,880),(205,896),(195,894),(196,884),(212,868),(222,861),(204,861),(183,864)]]
t=topeng(h,w,lambda d,s:[d.polygon([(x*s,y*s) for x,y in p],fill=255) for p in TALI])>.02
t=nd.binary_dilation(t,iterations=4)
# topi, rambut, dan kerah jangan ikut terhapus: batas belakang topi
TOPI=[(258,800),(256,818),(258,832),(262,846),(269,859),(276,868),(290,876),(320,900),(330,700),(258,700)]
tp=topeng(h,w,lambda d,s:d.polygon([(x*s,y*s) for x,y in TOPI],fill=255))>.5
t&=~tp;t[:,:179]=False
y0,y1,x0,x1=800,925,165,300;p=a[y0:y1,x0:x1].copy();tt=t[y0:y1,x0:x1]
sumber=(~nd.binary_dilation(tt,iterations=2)&~nd.binary_dilation(tp[y0:y1,x0:x1],iterations=5)&(lum(p)<62)).astype(np.float32)
# warna halus dari kaca gelap di sekelilingnya saja, lalu butir dengan kekasaran yang sama
hal=lambda v,z:nd.gaussian_filter(v,z)
bb=hal(sumber,9)+1e-4;f=np.stack([hal(p[...,i]*sumber,9)/bb for i in range(3)],-1)
hf=(p-nd.gaussian_filter(p,(2,2,0)))[sumber>0];std=1.48*np.median(np.abs(hf-np.median(hf,0)),0);print('butir',std);T=butir(y1-y0,x1-x0,.5)[...,None]*std*.75
bintik=(butir(y1-y0,x1-x0,.6)>3.1)[...,None]*np.array([95,62,30],np.float32);T=T+bintik
# dekat bingkai: pantulan emasnya disambung dari bagian bingkai tepat di atasnya
yy,xx=np.mgrid[y0:y1,x0:x1];sal=o[np.clip(yy-30,0,h-1),np.clip(xx+20,0,w-1)];u=((1-tahap(192,204,xx.astype(np.float32)))*(yy<866))[...,None]
f=f+T;f=f+(sal-f)*u
al=nd.gaussian_filter(tt.astype(np.float32),.7)[...,None]*(~tp[y0:y1,x0:x1])[...,None]
a[y0:y1,x0:x1]=p+(f-p)*al
# sisa simpul tali di tepi topi: jadi warna topi
sk=topeng(h,w,lambda d,s:d.polygon([(x*s,y*s) for x,y in [(262,844),(269,846),(272,853),(268,858),(262,852)]],fill=255));sk=nd.gaussian_filter(sk,.6)[...,None]
a+=(np.array([66,38,44],np.float32)*(1+.08*butir(h,w,.6))[...,None]-a)*sk
simpan(a,K5);d=np.abs(a-o).max(2)>6;print('gambar 5: piksel berubah',int(d.sum()),round(100*d.mean(),2),'%')
# ---------- gambar 8
a=baca(S8);o=a.copy();Y,X=np.mgrid[:h,:w].astype(np.float32);cx=519.
def jarak(gambar,dalam,s=4):
    im=Image.new('L',(w*s,h*s),0);gambar(ImageDraw.Draw(im),s);m=np.asarray(im)>127
    return np.asarray(Image.fromarray(nd.distance_transform_edt(m if dalam else ~m).astype(np.float32)/s).resize((w,h),Image.BOX))
def telur(d,s,cy,rx,ra,rb,n=2.0):
    u=np.linspace(0,2*np.pi,400);c,i=np.cos(u),np.sin(u);e=2/n
    xs=cx+rx*np.sign(c)*np.abs(c)**e;ys=cy+np.where(i>0,rb,ra)*np.sign(i)*np.abs(i)**e;d.polygon([(x*s,y*s) for x,y in zip(xs,ys)],fill=255)
luar=topeng(h,w,lambda d,s:telur(d,s,545,91.5,82,107.5))          # di dalam garis cahaya tepi yang asli
kaca=topeng(h,w,lambda d,s:telur(d,s,556,77,62,70,2.35))           # bukaan kaca; lengkung atasnya di bawah cincin dagu
atas=tahap(477,481,Y+((X-cx)/95)**2*-22+14)                         # leher tidak ikut
suit=o[440:560,668:712].reshape(-1,3);suit=suit[(suit[:,1]>suit[:,0]-4)];print('warna baju',np.median(suit,0))
DASAR=np.array([60,82,79],np.float32);GELAP=np.array([33,42,49],np.float32);TERANG=np.array([112,130,108],np.float32);EMAS=np.array([255,206,112],np.float32);PLUM=np.array([36,22,34],np.float32)
din=jarak(lambda d,s:telur(d,s,545,91.5,82,107.5),True);dk=jarak(lambda d,s:telur(d,s,556,77,62,70,2.35),False)
n1=butir(h,w,.6);n2=butir(h,w,2.2)
sh=.55-.0045*np.abs(X-cx-18)+.006*(600-Y)*.0                        # cahaya dari bawah tengah, dari matahari
v=.25+.75*tahap(560,648,Y)-.35*tahap(20,90,np.abs(X-cx))+.085*n1+.02*n2
gelap=tahap(.34,.24,v)[...,None];ter=(tahap(.80,.98,v)*.7)[...,None]
c=np.broadcast_to(DASAR,a.shape).copy();c+=(GELAP-c)*gelap*.85;c+=(TERANG-c)*ter
c*=(1+.07*n1+.03*n2)[...,None]
# sambungan pelat di puncak helm, seperti di lembar desain
garis=np.exp(-((X-cx)/1.1)**2)*tahap(628,634,Y);c+=(GELAP-c)*(garis*.7)[...,None]
# cahaya tepi dan bibir kaca
c+=(EMAS-c)*(np.clip(1-(din-1)/3.2,0,1)*(.45+.55*tahap(540,640,Y)))[...,None]
c+=(PLUM-c)*(np.clip(1-np.abs(dk-2.2)/2.3,0,1)*.95)[...,None]
c+=(np.array([196,160,92],np.float32)-c)*(np.clip(1-np.abs(dk-5.2)/1.1,0,1)*(.35+.4*tahap(560,630,Y)))[...,None]
cincin=topeng(h,w,lambda d,s:d.polygon([(x*s,y*s) for x,y in [(428,504),(440,488),(470,473),(518,465),(566,473),(598,488),(609,504),(606,514),(590,500),(560,491),(518,489),(478,492),(450,503),(432,522)]],fill=255))
k=(luar*(1-kaca)*(1-cincin)*(Y>488))[...,None]
a=a+(c-a)*k
# kaca: lengkung kecil gelap di tepi supaya tampak masuk ke cangkang
dalam=nd.distance_transform_edt(kaca>.5);a+=(PLUM-a)*(kaca*np.clip(1-dalam/5,0,1)*.35)[...,None]
# cincin dagu: abu-abu jadi hijau laut, tepi emasnya tetap emas
Lo=lum(o);hj=np.array([66,92,87],np.float32)*(Lo/88)[...,None]
emas=tahap(118,165,Lo)[...,None];hj+=(o*np.array([.93,1,.9],np.float32)-hj)*emas*.75
kc=(cincin*tahap(38,58,Lo)*(np.abs(X-cx)<92))[...,None];a+=(hj-a)*kc*.92
simpan(a,K8);d=np.abs(a-o).max(2)>6;ys,xs=np.where(d);print('gambar 8: berubah',int(d.sum()),xs.min(),xs.max(),ys.min(),ys.max())
