"""Menutup bagian gambar dengan isi di sekitarnya (pencocokan petak), supaya benda lama bisa diganti tanpa menggambar ulang seluruh halaman."""
import numpy as np;from scipy import ndimage as nd
def _petak(I,y,x,R):return I[y[:,None]+R[None,:,0],x[:,None]+R[None,:,1]]
def tambal(I,lubang,sumber=None,p=4,lapis=5,putar=6,benih=1):
    """I: HxWx3, lubang: yang harus diisi, sumber: tempat yang boleh ditiru"""
    r=np.random.default_rng(benih);I=I.astype(float);sumber=~lubang if sumber is None else sumber&~lubang;pir=[(I,lubang,sumber)]
    for _ in range(lapis-1):
        a,h,s=pir[-1];b=(~h)[...,None].astype(float);H,W=a.shape[:2];H-=H%2;W-=W%2;f=lambda q:(q[:H:2,:W:2]+q[1:H:2,:W:2]+q[:H:2,1:W:2]+q[1:H:2,1:W:2]);w=f(b);pir.append((f(a*b)/np.maximum(w,1),w[...,0]<1,f(s.astype(float))>3))
    R=np.stack(np.meshgrid(range(-p,p+1),range(-p,p+1),indexing='ij'),-1).reshape(-1,2);J=None;F=None
    for a,h,s in pir[::-1]:
        H,W=a.shape[:2];yy,xx=np.mgrid[:H,:W];aman=(yy>=p)&(yy<H-p)&(xx>=p)&(xx<W-p);ok=nd.binary_erosion(s&~h,np.ones((2*p+1,)*2))&aman
        if J is None and ok.sum()<40:continue # sumbernya terlalu kecil di tingkat ini, mulai dari yang lebih halus
        if J is None:
            i=nd.distance_transform_edt(h,return_distances=False,return_indices=True);J=a.copy();J[h]=a[i[0],i[1]][h]
        else:
            k=np.minimum(yy//2,J.shape[0]-1),np.minimum(xx//2,J.shape[1]-1);J=np.where(h[...,None],J[k],a)
        T=nd.binary_dilation(h,np.ones((2*p+1,)*2))&aman;ty,tx=np.nonzero(T);n=len(ty);no=-np.ones((H,W),int);no[ty,tx]=np.arange(n);oy,ox=np.nonzero(ok);a_=r.integers(len(oy),size=n);sy,sx=oy[a_],ox[a_]
        if F is not None:
            py,px,gy,gx,sh=F;q=-np.ones(sh,int);q[py,px]=np.arange(len(py));i=q[np.minimum(ty//2,sh[0]-1),np.minimum(tx//2,sh[1]-1)];g=i>=0;cy=np.where(g,gy[i]*2+ty%2,sy);cx=np.where(g,gx[i]*2+tx%2,sx);cy=cy.clip(0,H-1);cx=cx.clip(0,W-1);g&=ok[cy,cx];sy=np.where(g,cy,sy);sx=np.where(g,cx,sx)
        for it in range(putar if H>200 else putar*3):
            P=_petak(J,ty,tx,R);d=((P-_petak(J,sy,sx,R))**2).sum((1,2))
            def coba(cy,cx):
                nonlocal sy,sx,d
                g=(cy>=0)&(cy<H)&(cx>=0)&(cx<W);g[g]=ok[cy[g],cx[g]];i=np.nonzero(g)[0]
                if not len(i):return
                e=((P[i]-_petak(J,cy[i],cx[i],R))**2).sum((1,2));m=e<d[i];i=i[m];sy[i]=cy[i];sx[i]=cx[i];d[i]=e[m]
            for st in(8,4,2,1,1):
                for dy,dx in((st,0),(-st,0),(0,st),(0,-st)):
                    y,x=ty+dy,tx+dx;g=(y>=0)&(y<H)&(x>=0)&(x<W);j=-np.ones(n,int);j[g]=no[y[g],x[g]];k=j>=0;coba(np.where(k,sy[j]-dy,-1),np.where(k,sx[j]-dx,-1))
            w=max(H,W)
            while w>=1:coba(sy+r.integers(-w,w+1,n),sx+r.integers(-w,w+1,n));w//=3
            # suara tiap petak; yang paling mirip paling berat
            bo=np.exp(-d/(2*(np.percentile(d,75)+1e-6)));O=np.zeros((H,W,3));B=np.zeros((H,W));Q=_petak(J,sy,sx,R);akhir=it>=(putar if H>200 else putar*3)-2
            for k,(dy,dx) in enumerate(R):
                if akhir and max(abs(dy),abs(dx))>1:continue
                np.add.at(O,(ty+dy,tx+dx),Q[:,k]*bo[:,None]);np.add.at(B,(ty+dy,tx+dx),bo)
            g=h&(B>0);J[g]=(O/np.maximum(B,1e-12)[...,None])[g]
        F=(ty,tx,sy,sx,(H,W))
    # petak terakhir disalin utuh per piksel supaya butir kertasnya tetap tajam
    g=h[ty,tx];J[ty[g],tx[g]]=J[sy[g],sx[g]] if False else I[sy[g],sx[g]];return J
