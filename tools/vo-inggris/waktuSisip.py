"""Waktu baris dua bahasa untuk misi bergambar yang mendapat bagian sisipan (bertanda 'sesudah' di vo-paragraf.json): python3 waktuSisip.py fase-1/1.3
Dijalankan sesudah tools/vo.py --rata. Kalimat dan panel lama diambil dari en/vo/waktu-baris.json, kalimat sisipan dari 'baris'-nya. Aman diulang."""
import difflib,json,re,sys
from selaras import selaras,selaras_id,bersih
from waktuNaskah import M
def waktu(d,f,en,L):
    """waktu tiap kalimat L di satu rekaman"""
    K=[bersih(re.sub(r'<.*?>','',x)) for x in L];S=[y for x in K for y in x];r=(selaras if en else selaras_id)(f'{d}/vo/potongan/{f["berkas"]}.mp3',f['teks']);t=[None]*len(S)
    for i,j,n in difflib.SequenceMatcher(None,S,[x[0] for x in r],False).get_matching_blocks():
        for k in range(n): t[i+k]=r[j+k][1:3]
    i=0;out=[]
    for k in K: z=[x for x in t[i:i+len(k)] if x];i+=len(k);assert z,(f['berkas'],k);out.append((z[0][0],z[-1][1]))
    return out
def main(misi):
    lama=json.load(open(f'{M}{misi}/en/vo/waktu-baris.json'));rata=lambda s:re.sub(r'\W','',re.sub(r'<.*?>','',s))
    for en in (False,True):
        d=M+misi+('/en' if en else '');P=json.load(open(d+'/vo-paragraf.json'))['potongan'];W=json.load(open(d+'/vo/waktu.json'));res={}
        for cs,T in W.items():
            sisip={x['id'] for o in P if o['cutscene']==cs and 'sesudah' in o for x in o['baris']};B=[b for b in lama[cs]['baris'] if b['id'] not in sisip];pan=[];Y=[];X=lama[cs]['panel']
            for o,w in zip([o for o in P if o['cutscene']==cs],T):
                if 'sesudah' in o: Q=[dict(panel=o['panel'],id=x['id'],en=x['en']) for x in o['baris']]
                else:
                    Q=[];n=''
                    while n!=rata(o['teks']): q=B.pop(0);Q.append(q);n+=rata(q['en' if en else 'id']);assert rata(o['teks']).startswith(n),(o['berkas'],q)
                for q,(a,b) in zip(Q,waktu(d,o,en,[q['en' if en else 'id'] for q in Q])):
                    m=round(w['mulai']+a,2);s=round(min(w['mulai']+b,w['selesai']),2);Y.append({'panel':q['panel'],'mulai':m,'selesai':s,'en':q['en'],'id':q['id']})
                    for j,k in enumerate(q['panel']):
                        if pan and pan[-1]['kode']==k: continue
                        if not j: pan.append({'kode':k,'mulai':m});continue
                        # beberapa panel berbagi satu kalimat: letaknya di dalam kalimat sama dengan versi Inggris sebelumnya
                        c=next(x['mulai'] for x in X if x['kode']==k);pan.append({'kode':k,'mulai':round(m+(s-m)*min(.95,(c-q['mulai'])/max(q['selesai']-q['mulai'],.1)),2),'perkiraan':True})
            assert not B and all(a['selesai']<=b['mulai']+.06 for a,b in zip(Y,Y[1:]));res[cs]={'panel':pan,'baris':Y}
        json.dump(res,open(d+'/vo/waktu-baris.json','w'),ensure_ascii=False,indent=1);print(misi,'en' if en else 'id',{c:len(x['baris']) for c,x in res.items()})
if __name__=='__main__':
    for m in sys.argv[1:]: main(m)
