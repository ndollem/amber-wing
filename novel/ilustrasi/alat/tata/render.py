import sys,time;from tata2 import *
def jalan(n,W,S,H=None):
    f=globals()[n];s,k,p,ex=f();k=dict(k);b=k.pop('pantul',4);k={**GEL,**k};z=s.gambar(n,W,W*3//2,S,**k,pantul=b);np.save(n,z);return z,p,ex
if __name__=='__main__':
    W=int(sys.argv[1]);S=int(sys.argv[2])
    for n in sys.argv[3:]:
        t=time.time()
        try: z,p,ex=jalan(n,W,S);r=retro(z,ex,peta=p);g=Image.fromarray((abu(z,ex)*255).astype(np.uint8)).convert('RGB');o=Image.new('RGB',(2*W,W*3//2));o.paste(r,(0,0));o.paste(g,(W,0));o.save('v-'+n+'.png');print(n,round(time.time()-t),flush=True)
        except Exception as e:
            import traceback;print(n,'GAGAL',traceback.format_exc()[-400:],flush=True)
