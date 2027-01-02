from balkon import *
import sys
PETA={30:[(0,2),(.34,2),(.47,3),(.8,4)],-1:[(0,0)],1:[(0,0),(.25,1),(.62,3)],2:[(0,0),(.6,4)],10:[(0,0),(.36,1),(.58,3),(.8,4)],11:[(0,0)],12:[(0,4)],13:[(0,3),(.3,4)],3:[(0,3),(.7,4)],6:[(0,4)],5:[(0,0)],4:[(0,0),(.4,1),(.6,3)],20:[(0,0),(.42,3),(.66,4)],21:[(0,0),(.3,3),(.55,4)]}
def zoom(k,px,py,m): k=dict(k);f=.5/math.tan(math.radians(k.pop('fov'))/2);k.update(f=f*m,cx=.5-(px-.5)*m,cy=.5-(py-.5)*m);return k
def zoom2(k,x,y,m,s):
    k=dict(k);f=.5/math.tan(math.radians(k.pop("fov"))/2);e,fw,rt,up,_f,cx,cy,W,H=s.cam;
    # bingkai W x 300: tengah di titik (x,y) gambar penuh
    X=(x-.5);Y=(y*H-.5*H)/W;k.update(f=f*m,cx=.5-X*m,cy=(150/W-Y*m)*W/300);return k
KAM={'A':(dict(roll=74,pitch=8,pos=(0.3,34.6,0),hp=64,z0=5,w=9),dict(mata=(1,18.5,-16),ke=(-3.4,35.4,-3),fov=58,miring=-8)),
'B':(dict(roll=46,pitch=5,pos=(0,34.2,0)),dict(mata=(-3.6,36.2,-14.6),ke=(-3.9,34.2,0),fov=74,miring=8)),
'C':(dict(roll=52,pitch=2,hp=52,z0=14,pos=(0,34.4,0)),dict(mata=(1.5,31,-42),ke=(-1.2,35,0),fov=31,miring=3))}
SKY=dict(sky0=(.004,)*3,sky1=(.004,)*3,skyh=(.01,)*3)
if __name__=='__main__':
    W=400;o=Image.new('L',(W*6,600))
    for i,(n,(a,k)) in enumerate(KAM.items()):
        s=adegan(**a);z=s.gambar('q',W,600,10,**k,**SKY,pantul=3);simpan(z,'q',1.5);o.paste(Image.open('q.png'),(2*i*W,0))
        x1,y1,_=s.titik(s.tI);x2,y2,_=s.titik(s.tG);print(n,x1,y1,x2,y2) if 0 else None
        for j,(x,y) in enumerate(((x2/W,y2/600),(x1/W,y1/600+.04))):
            s.cam=(*s.cam[:7],W,600);z=s.gambar('q',W,300,40,**zoom2(k,x,y,5.12/2*1.3,s),**SKY,pantul=3);s.cam=(*s.cam[:7],W,600);simpan(z,'q',1.5);o.paste(Image.open('q.png'),((2*i+1)*W,300*j))
    o.save('u.png')
