"""Mengambil bagian panel cutscene, menghaluskan pikselnya, dan mengubahnya ke warna tinta retro."""
from jet_tempel import *
from PIL import ImageDraw
WARNA=[((14,28,58),(38,24,36)),((30,22,44),(38,24,36)),((72,52,96),(83,56,80)),((112,84,128),(118,84,104)),((178,130,150),(168,126,124)),((192,82,92),(160,60,56)),((88,36,62),(88,38,52)),((250,150,72),(226,140,70)),((190,92,54),(172,90,50)),((240,166,36),(222,140,48)),((172,86,20),(160,84,40)),((246,196,62),(232,156,62)),((255,232,110),(244,190,104)),((255,250,190),(250,222,168)),((250,236,214),(250,226,184)),((120,62,44),(104,52,44))]
ASAL_=np.array([w[0] for w in WARNA],float);KE_=np.array([w[1] for w in WARNA],float)
def tambah_warna(*w):
    """pasangan (warna panel, warna tinta) tambahan untuk satu gambar"""
    global ASAL_,KE_;WARNA.extend(w);ASAL_=np.array([q[0] for q in WARNA],float);KE_=np.array([q[1] for q in WARNA],float)
def topeng(ukuran,titik):q=Image.new('L',ukuran,0);[ImageDraw.Draw(q).polygon([tuple(p) for p in t],fill=255) for t in titik];return np.asarray(q)>0
def ambil_panel(berkas):return np.asarray(Image.open(berkas).convert('RGB')).astype(float)
def tempel_panel(src,m,T,ukuran,halus=.75,med=0,gelapkan=None):
    """T = matriks 2x3 dari titik halaman (x,y) ke titik sumber (x,y). Kembalikan (gambar, topeng) seukuran halaman"""
    W,H=ukuran;s=src if not med else nd.median_filter(src,(med,med,1));k=np.argmin(((s[:,:,None]-ASAL_)**2).sum(-1),-1);yy,xx=np.mgrid[:H,:W]+.5;u=T[0][0]*xx+T[0][1]*yy+T[0][2];v=T[1][0]*xx+T[1][1]*yy+T[1][2]
    y0,y1,x0,x1=[int(q) for q in(max(0,v.min()-3),min(src.shape[0],v.max()+4),max(0,u.min()-3),min(src.shape[1],u.max()+4))];k=k[y0:y1,x0:x1];mm=m[y0:y1,x0:x1];i=nd.distance_transform_edt(~mm,return_distances=False,return_indices=True);k=k[i[0],i[1]];c=[v-y0-.5,u-x0-.5]
    B=np.full((H,W),-1.);o=np.zeros((H,W,3))
    for j in range(len(KE_)):
        if not (k==j).any():continue
        q=nd.map_coordinates(nd.gaussian_filter((k==j).astype(float),halus),c,order=1);g=q>B;B[g]=q[g];o[g]=KE_[j]
    return o,nd.map_coordinates(nd.gaussian_filter(mm.astype(float),halus),c,order=1)>.5
def skala(s,x0,y0,X0,Y0,putar=0.,pusat=None):
    """titik sumber (x0,y0) jatuh di halaman (X0,Y0), diperbesar s, diputar searah jarum jam (derajat)"""
    a=math.radians(putar);c,d=math.cos(a)/s,math.sin(a)/s;return [[c,d,x0-c*X0-d*Y0],[-d,c,y0+d*X0-c*Y0]]
