"""Gambar 11 tanpa CX: baju Raka menurut lembar desainnya (sisik toska, garis cahaya di dada, sarung tangan), helmnya toska dengan visor retak.
python3 rapikan_11.py ASAL KELUARAN"""
import sys,numpy as np;from PIL import Image,ImageDraw,ImageFilter;from scipy import ndimage as nd
asal,ke=sys.argv[1:3];A=Image.open(asal).convert('RGB');S=3
def poli(titik,uk):m=Image.new('L',uk,0);ImageDraw.Draw(m).polygon(titik,fill=255);return np.asarray(m)>0
def petak(k):return np.asarray(A.crop(k).resize(((k[2]-k[0])*S,(k[3]-k[1])*S),3)).astype(float)
def balik(a,k,m):
    """hanya tempat yang benar-benar diubah yang ditimpa; sisanya piksel asli"""
    w,h=k[2]-k[0],k[3]-k[1];q=Image.fromarray(a.clip(0,255).astype('uint8')).resize((w,h),Image.LANCZOS);t=Image.fromarray((nd.binary_dilation(m,iterations=2)*255).astype('uint8')).resize((w,h),Image.BOX);A.paste(q,k[:2],t)
def peta(L,R):x=[r[0] for r in R];return np.stack([np.interp(L,x,[r[1][i] for r in R]) for i in range(3)],-1)
TOSKA=[(22,(38,24,36)),(44,(34,52,52)),(75,(62,90,88)),(110,(100,128,120)),(170,(178,190,156)),(230,(247,214,160))]
TS=np.array([30,56,53.]);OR=np.array([240,160,62.]);KR=np.array([252,222,160.]);r=np.random.default_rng(4)
# ---- badan
K=(410,580,760,1100);a=petak(K);H,W=a.shape[:2];L=a@[.3,.59,.11];uk=(W,H);butir=nd.gaussian_filter(r.normal(0,1,(H,W)),1.6);butir/=butir.std()
badan=poli([(60,350),(170,308),(215,318),(285,345),(345,290),(400,290),(480,320),(560,470),(780,705),(775,745),(700,725),(600,620),(540,490),(440,465),(330,485),(180,620),(215,690),(228,800),(165,870),(135,830),(90,690),(55,620),(38,430)],uk)|poli([(520,1095),(640,1095),(715,1210),(615,1290),(515,1200)],uk)|poli([(700,1085),(800,1060),(868,1160),(855,1190),(770,1235),(700,1130)],uk)
kulit=(a[...,0]-a[...,2]>55)&(L>105);merah=(a[...,0]-a[...,1]>75)
selimut=poli([(180,625),(330,485),(440,462),(530,485),(640,620),(700,760),(560,760),(200,720)],uk)
L3=nd.gaussian_filter(L,1);baju=badan&~selimut&(a[...,0]-a[...,1]<42)&(a[...,0]-a[...,2]<30)&(L>30)&(L<150);baju=nd.binary_opening(nd.binary_closing(baju,iterations=3),iterations=1)&badan&~selimut&~merah&(a[...,0]-a[...,2]<48)
tgn_ayah=nd.binary_dilation(poli([(365,310),(400,245),(430,205),(520,215),(480,290),(450,370),(395,350)],uk),iterations=2);baju&=~tgn_ayah
o=a.copy();o[baju]=peta(L*1.06+butir*3,TOSKA)[baju]
# sarung tangan: isi setiap tangan sampai garis tepinya, jadi warna toska yang lebih terang dari baju
sarung=np.zeros((H,W),bool)
for p in ([(160,830),(215,808),(245,850),(296,915),(290,995),(215,985),(160,870)],[(724,725),(772,712),(800,765),(829,812),(822,880),(765,838),(724,765)]):
    m=poli(p,uk)&(a[...,0]>112)&(a[...,0]-a[...,2]>30);lb,n=nd.label(nd.binary_opening(m,iterations=1));bs=nd.sum(m,lb,range(1,n+1));m=np.isin(lb,1+np.nonzero(bs>300)[0]);sarung|=m
sarung=nd.binary_dilation(sarung,iterations=2)&(a[...,0]>75)
o[sarung]=peta(L*.5+butir*3,TOSKA)[sarung]
# sisik: lengkung kecil berderet mengikuti arah badan; garis cahaya jingga di sebagian
def sisik(pus,arah,lebar,panjang,m,nb,nk):
    g=Image.new('L',uk,0);t=Image.new('L',uk,0);dg,dt=ImageDraw.Draw(g),ImageDraw.Draw(t);d=np.array(arah,float);d/=np.hypot(*d);n=np.array([-d[1],d[0]])
    for b in range(nb):
        for k in range(-nk,nk+1):
            c=np.array(pus)+d*panjang*(b+.5)/nb+n*lebar*(k+.5*(b%2))/nk;u=np.linspace(-1,1,15);h=panjang/nb*.75;w=lebar/nk*.5
            q=[tuple(c+n*w*x+d*h*(1-x*x)**.5) for x in u];dg.line(q,fill=255,width=4)
            if r.random()<.22:dt.line(q[2:13],fill=255,width=3)
    o[(np.asarray(g)>0)&m]=o[(np.asarray(g)>0)&m]*.35+TS*.65;o[(np.asarray(t)>0)&m]=OR
dalam=nd.binary_erosion(nd.binary_closing(baju,iterations=5),iterations=5)&baju
dada=poli([(160,330),(480,330),(560,480),(330,490),(200,640),(150,520)],uk)
sisik((300,320),(.28,1),230,330,dalam&dada,6,4);ki=dalam&~dada&(np.arange(W)[None]<260);sisik((100,360),(.2,1),90,460,ki,10,2)
ka=dalam&~dada&(np.arange(W)[None]>=430)&(np.arange(H)[:,None]<800);sisik((480,360),(.62,1),90,460,ka,10,2);sisik((590,1060),(.3,1),90,240,dalam&(np.arange(H)[:,None]>1000)&(np.arange(W)[None]<700),5,2);sisik((770,1050),(.3,1),90,220,dalam&(np.arange(H)[:,None]>1000)&(np.arange(W)[None]>=700),5,2)
# garis cahaya di tengah dada, dari bawah simpul kain sampai selimut
g=Image.new('L',uk,0);ImageDraw.Draw(g).line([(300,345),(318,400),(338,450),(352,492)],fill=255,width=20);h_=nd.gaussian_filter(np.asarray(g).astype(float)/255,9)[...,None];m=(nd.binary_closing(baju,iterations=4)&~merah);o[m]=(o*(1-.75*h_)+OR*.75*h_)[m]
g=Image.new('L',uk,0);ImageDraw.Draw(g).line([(300,345),(318,400),(338,450),(352,492)],fill=255,width=8);gr=(np.asarray(g)>0)&~merah&~selimut&(L<190);o[gr]=KR
# mulut: garis datar, bukan lengkung
mu=poli([(218,172),(262,168),(266,196),(218,200)],uk);o[mu]=np.median(a[mu&(L>150)],0);g=Image.new('L',uk,0);ImageDraw.Draw(g).line([(224,188),(242,183),(257,181)],fill=255,width=4);o[np.asarray(g)>0]=(70,40,46)
balik(o,K,baju|sarung|gr|mu|(np.asarray(g)>0)|(h_[...,0]>.03)&m)
# ---- helm: kulit toska, visor madu yang retak dari pelipis ke dagu
K=(690,1200,820,1320);a=petak(K);H,W=a.shape[:2];L=a@[.3,.59,.11];uk=(W,H);yy,xx=np.mgrid[:H,:W];o=a.copy()
bola=((xx-195)/137)**2+((yy-193)/130)**2<1;visor=((xx-188)/106)**2+((yy-168)/88)**2<1
m=bola&~visor&(L>26);butir=nd.gaussian_filter(r.normal(0,1,(H,W)),1.6);butir/=butir.std();o[m]=peta(L*.8+16+butir*3,TOSKA)[m]
g=Image.new('L',uk,0);ImageDraw.Draw(g).line([(118,108),(150,132),(160,160),(196,176),(206,205),(238,222),(252,240)],fill=255,width=5);ImageDraw.Draw(g).line([(160,160),(138,182),(132,204)],fill=255,width=3);ImageDraw.Draw(g).line([(196,176),(226,162),(246,166)],fill=255,width=3)
q=(np.asarray(g)>0)&visor;o[np.roll(q,3,0)&visor]=KR;o[q]=(38,24,36);balik(o,K,m|nd.binary_dilation(q,iterations=3)&visor)
A.save(ke)
