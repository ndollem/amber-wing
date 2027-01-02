# lembar acuan jet: kulit tertutup, mulut udara berbilah, hanya dua sirip berujung kuning
from balkon_kokpit import *
from ruang import *
def satu(mata,ke,fov,W,H,roll=0,miring=0):
    s=Adegan();J=M_((0,0,0),0,0,roll);s.model('alap-h',J,{0:G(.5),1:G(.85),2:None,3:G(.3),4:G(.6),'lain':G(.5)},id=10);s.model('alap-h',J,{2:G(.22),'lain':None},id=15);s.J=J
    z=s.gambar('ac',W,H,24,mata=mata,ke=ke,fov=fov,miring=miring,sky0=(.9,)*3,sky1=(.9,)*3,skyh=(.9,)*3,sun=(-.4,.8,-.5),sunc=(.9,)*3,sunr=.2,pantul=2)
    from scipy import ndimage as nd
    P,Q=lok(z,s);jet=(z[...,3]==10)|(z[...,3]==15);a=abu(z,.8);tb=np.clip(z[...,4]/(s.cam[4]*W)*1.1,.006,.05);L,K=garis(Q,tb);L&=~((Q[...,1]>1.1)&(abs(Q[...,0])>.9))&(z[...,3]!=15)
    im=np.full((H,W),243.);im[jet]=(70+150*np.clip(a,0,1))[jet]
    m=jet&(abs(Q[...,0])>1.)&(abs(Q[...,2]+3.6)<np.maximum(.05,tb*2));m=nd.binary_opening(m,iterations=1);im[jet&L]-=55
    im[m]=38;my=(Q[...,1]+.02)%.21;im[m&(my<.085)]=150
    o=np.stack([im]*3,-1)
    kc=z[...,3]==15;o[kc]=(np.array([118,108,96])*(.6+.9*np.clip(a[kc],0,1))[:,None])
    uj=jet&(Q[...,1]>3.3)&(Q[...,2]>4.5)&(abs(Q[...,0])>1.6);o[uj]=np.array([242,194,48])*(.75+.35*np.clip(a[uj],0,1))[:,None]
    g=(nd.binary_dilation(jet,iterations=2)&~jet)|(m^nd.binary_dilation(m,iterations=2))&jet;o[g]=30
    d=np.where(jet,z[...,4],99);e=(nd.grey_dilation(d,3)-d)>.35;o[e&jet]=40
    return Image.fromarray(np.clip(o,0,255).astype(np.uint8))
o=Image.new('RGB',(1800,1500),(243,)*3)
o.paste(satu((-14,11,-19),(0,.9,-.6),51,1800,800),(0,0))
o.paste(satu((0,60,0.01),(0,0,0),25,900,700,miring=0),(0,800))
o.paste(satu((0,1.5,-60),(0,1.5,0),15,900,700),(900,800))
o.save(AKAR+'manga/novel/tata-letak/alap-gilang.png')
