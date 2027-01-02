"""Menghapus goresan gelap di dekat leher Penjaga di gambar 10: diganti butir dinding di sebelah kanannya.
python3 rapi_lorong.py MASUK KELUAR"""
import sys;import numpy as np;from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float);y=np.arange(791,825);x=np.interp(y,[793,803,813,822],[904,906,908.7,910]);o=a.copy()
for yy,xx in zip(y,x):
    for c in range(int(xx)-4,int(xx)+6):
        w=np.clip((4.2-abs(c-xx))/1.4,0,1)*np.clip(min(yy-790,825-yy)/2,0,1)
        if w>0: o[yy,c]=(1-w)*a[yy,c]+w*a[yy,c+7]
Image.fromarray(o.round().astype(np.uint8)).save(sys.argv[2])
