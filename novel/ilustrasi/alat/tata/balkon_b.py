from akhir_balkon import *
FB=(dict(roll=52,pitch=5,yaw=4,pos=(-.3,34.3,-.8),zibu=-1.1,pj=3.0,terang=True),dict(mata=(-4.5,36.6,-17.4),ke=(-4.0,34.3,0),fov=57,miring=8))
a,k=FB;s=adegan(**a);W=int(sys.argv[1]);z=s.gambar('b2',W,W*3//2,int(sys.argv[2]),**k,**SKY,pantul=4);np.save('balkon-B2',z)
retro(z,1.5,peta=PETA).save('b2r.png');Image.fromarray((abu(z,1.5)*255).astype(np.uint8)).save('b2a.png')
