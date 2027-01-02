from tinta_balkon import *
FIN={'A':(dict(roll=86,pitch=6,yaw=-20,pos=(0.2,35.3,0),hp=92,z0=10,w=11),dict(mata=(-8.5,25.4,-17.8),ke=(-3.7,36.1,-2),fov=57,miring=5)),
'B':(dict(roll=46,pitch=5,pos=(0,34.2,0)),dict(mata=(-3.6,36.3,-14.6),ke=(-4.0,34.4,0),fov=74,miring=8)),
'C':(dict(roll=32,pitch=4,yaw=0,pos=(0,34.2,0),hb=2,hp=40,z0=7,w=10),dict(mata=(3.5,70,-23),ke=(-1.7,32.5,-2.5),fov=35,miring=-11))}
if __name__=='__main__':
    for n in sys.argv[2:]:
        a,k=FIN[n];s=adegan(**a);W=int(sys.argv[1]);S=int(np.clip(50*(1024/W)**0,8,26)) if W>600 else 20
        z=s.gambar('balkon-'+n,W,W*3//2,S,**k,**SKY,pantul=4);np.save('balkon-'+n,z);print(n,s.titik(s.tI),s.titik(s.tG),flush=True)
