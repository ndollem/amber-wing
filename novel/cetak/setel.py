"""cari setelan rapat/longgar tiap bab supaya sebelum lembar teknis tidak ada halaman kanan yang kosong. python3 setel.py FOLDER_KERJA (sesudah buku.py)"""
import sys,re,os,json,typst
import multiprocessing as mp;from concurrent.futures import ProcessPoolExecutor
K=sys.argv[1];S=os.path.dirname(os.path.abspath(__file__));F=[S+'/../teknis/huruf'];T=open(K+'/buku.typ').read()
LB={'pipit':1,'alap':3,'angkut':8,'walet':9,'camar':13,'alap-mk2':14,'rajawali':15,'lumbung':17,'mesin-damar':18,'cermin':20,'rajawali-damar':24,'camar-kutub':25,'teratai':31,'payung':35}
def ukur(a):
    i,s=a;t=re.sub(r'#isi\(setel:.*?\)\[ // bab (\d+)',lambda m:f'#isi(setel:{s.get(int(m[1]),0)})[ // bab {m[1]}',T);f=f'{K}/coba-{i}.typ';open(f,'w').write(t)
    r=json.loads(typst.query(f,'<akhir-teks>',font_paths=F));os.remove(f);return [(LB[v['value'][0]],v['value'][1],round(v['value'][2])) for v in r]
if __name__=='__main__':
    e=ProcessPoolExecutor(3,mp_context=mp.get_context('spawn'),max_tasks_per_child=8)
    s={};h=ukur((0,s));print(h)
    buruk=lambda h:[b for b,p,y in h if p%2==0]
    for b in [x[0] for x in h]:
        if b not in buruk(h):continue
        awal=max([x for x in LB.values() if x<b]+[x-1 for x in(1,7,11,18,25,30) if x<=b],default=-1);R_=range(-5,6)
        ba=list(range(awal+1,b+1));calon=[{**s,c:v} for c in ba for v in R_ if v]+[{**s,c:v,d:w} for x,c in enumerate(ba) for d in ba[x+1:] for v in R_ if v for w in R_ if w]
        calon.sort(key=lambda d:sum(abs(v) for v in d.values()));ok=None
        for a in range(0,min(len(calon),120),4):
            R=list(e.map(ukur,[(i,c) for i,c in enumerate(calon[a:a+4])]))
            for c,r in zip(calon[a:a+4],R):
                if b not in buruk(r) and len([x for x in buruk(r) if x<b])==len([x for x in buruk(h) if x<b]):ok=(c,r);break
            if ok:break
        if ok:s,h=ok
        print(b,'->',{k:v for k,v in s.items() if v} if ok else 'tidak ketemu',buruk(h),flush=True)
        json.dump({str(k):v for k,v in s.items() if v},open(S+'/setel.json','w'))
    json.dump({str(k):v for k,v in s.items() if v},open(S+'/setel.json','w'));print(s,h)
