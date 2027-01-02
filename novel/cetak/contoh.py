"""lembar contoh: beberapa bentangan buku, sudah dipotong ke ukuran jadi. python3 contoh.py buku.pdf keluaran.png kiri1 kiri2 ..."""
import sys,subprocess,os,tempfile;from PIL import Image,ImageFilter
P,K=sys.argv[1:3];B=[int(v) for v in sys.argv[3:]];d=150;mm=d/25.4;kol=2
def hal(n):
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['pdftoppm','-r',str(d),'-f',str(n),'-l',str(n),'-png',P,t+'/h'],check=True);a=Image.open(t+'/'+os.listdir(t)[0]).convert('RGB');return a.crop((round(3*mm),round(3*mm),round(143*mm),round(203*mm)))
L=[]
for n in B:
    a,b=hal(n),hal(n+1);o=Image.new('RGB',(a.width*2,a.height));o.paste(a,(0,0));o.paste(b,(a.width,0))
    g=Image.linear_gradient('L').rotate(90).resize((40,a.height));x=Image.new('RGB',g.size,(60,50,45))
    o.paste(x,(a.width,0),g.point(lambda v:int((255-v)*.16)));o.paste(x,(a.width-40,0),g.point(lambda v:int(v*.16)));L.append(o)
w,h=L[0].size;m=60;br=-(-len(L)//kol);O=Image.new('RGB',(kol*(w+m)+m,br*(h+m)+m),(214,206,194))
for i,a in enumerate(L):
    x,y=m+(i%kol)*(w+m),m+(i//kol)*(h+m);s=Image.new('L',(w+60,h+60),0);s.paste(90,(30,34,w+30,h+34));O.paste((70,60,55),(x-30,y-30),s.filter(ImageFilter.GaussianBlur(12)));O.paste(a,(x,y))
O.resize((O.width*2//3,O.height*2//3),Image.LANCZOS).save(K);print(O.size)
