"""Gambar halaman penuh -> ukuran cetak: 110 x 165 mm, 300 dpi, tanpa ubahan isi (cara memperbesarnya sama dengan cover).
python3 cetak_plat.py GAMBAR.png KELUARAN.png"""
import sys;S,K=sys.argv[1:3];sys.argv=[sys.argv[0],'','',''];from cover import *
from PIL import Image
w,h=Image.open(S).size;u=(round(110*MM),round(165*MM));assert abs(w/h-u[0]/u[1])<.002
besar(S,(0,0,w,h),u).save(K,dpi=(300,300));print(u,round(w/110*25.4),'dpi asli')
