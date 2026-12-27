"""Langkah 2: tulis <misi>/en/vo/waktu-baris.json, waktu tiap panel dan tiap baris subtitle di audio Inggris"""
import json,difflib
from susunEn import susun,M,C
from selaras import selaras,bersih
from concurrent.futures import ProcessPoolExecutor as T
H,_=susun()
def satu(i):
    h=H[i];f=f'{M}{h["d"]}/en/vo/potongan/{h["o"]["berkas"]}.mp3';r=selaras(f,h['teks']);W=bersih(h['teks'])
    t=[None]*len(W)
    for a,b,n in difflib.SequenceMatcher(None,W,[x[0] for x in r],False).get_matching_blocks():
        for k in range(n): t[a+k]=r[b+k][1:3]
    return t
if __name__=='__main__':
    with T(6) as p: R=list(p.map(satu,range(len(H))))
    out={};panel_id={(n,x['kode']):x['mulai'] for n,c in C.items() for x in c['panel']};hilang=0
    for h,t in zip(H,R):
        L=json.load(open(f'{M}{h["d"]}/en/vo/waktu.json'))[h['cs']];P=[o for o in json.load(open(f'{M}{h["d"]}/en/vo-paragraf.json'))['potongan'] if o['cutscene']==h['cs']];k=[o['berkas'] for o in P].index(h['o']['berkas']);awal,akhir=L[k]['mulai'],L[k]['selesai']
        k=0;Q=out.setdefault(h['d'],{}).setdefault(h['cs'],[])
        for b in h['baris']:
            n=len(bersih(b['en']));z=[x for x in t[k:k+n] if x];hilang+=n-len(z);k+=n
            assert z,(h['o']['berkas'],b['en'])
            Q.append({'panel':b['kode'],'mulai':round(awal+z[0][0],2),'selesai':round(min(awal+z[-1][1],akhir),2),'en':b['en'],'id':b['id'],'_n':h['nama'],'_m':b['mulai']})
    for d,X in out.items():
        res={}
        for cs,Q in X.items():
            assert all(a['selesai']<=b['mulai']+.05 for a,b in zip(Q,Q[1:])),(d,cs);nm=Q[0]['_n'];pan=[]
            for i,q in enumerate(Q):
                for j,k in enumerate(q['panel']):
                    if pan and pan[-1]['kode']==k: continue
                    if j==0: t=q['mulai'];e={}
                    else:  # beberapa panel berbagi satu baris: posisi dalam baris mengikuti versi Indonesia
                        a=panel_id[nm,q['panel'][0]];u=Q[i+1]['_m'] if i+1<len(Q) and Q[i+1]['_m']>a else C[nm]['lama'];t=q['mulai']+(q['selesai']-q['mulai'])*(panel_id[nm,k]-a)/max(u-a,.1);e={'perkiraan':True}
                    pan.append({'kode':k,'mulai':round(t,2),**e})
            for q in Q: q.pop('_n');q.pop('_m')
            res[cs]={'panel':pan,'baris':Q}
        json.dump(res,open(f'{M}{d}/en/vo/waktu-baris.json','w'),ensure_ascii=False,indent=1)
    print('kata tanpa waktu',hilang,'baris',sum(len(Q) for X in out.values() for Q in X.values()))
