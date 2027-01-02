"""satukan sketsa A, B, C menjadi satu lembar. python3 menoleh_lembar.py FOLDER_SKETSA KELUARAN"""
import sys,os;from PIL import Image,ImageDraw,ImageFont
F,K=sys.argv[1:3];h=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../teknis/huruf/tebal.ttf');w,t,m=720,1080,40
o=Image.new('RGB',(3*w+4*m,t+2*m+110),(250,238,210));d=ImageDraw.Draw(o);f=ImageFont.truetype(h,76)
for i,v in enumerate('ABC'):
    x=m+i*(w+m);o.paste(Image.open(f'{F}/sk{v}.png').convert('RGB'),(x,m));c=(x+w/2,t+m+70);d.ellipse((c[0]-52,c[1]-52,c[0]+52,c[1]+52),fill=(44,28,44));d.text(c,v,font=f,fill=(250,214,140),anchor='mm')
o.save(K);print(o.size)
