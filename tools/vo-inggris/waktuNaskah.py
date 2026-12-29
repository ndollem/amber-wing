"""Waktu tiap baris, tiap bagian, dan bunyi alat penerjemah untuk misi dari siapNaskah.py: python3 waktuNaskah.py fase-3/3.1 ...
Menulis <misi>/vo/waktu-baris.json dan <misi>/en/vo/waktu-baris.json, sesudah tools/vo.py --rata. 'alat': bunyi mulai di 'mulai', ucapannya di 'ucapan'."""
import difflib,json,os,re,subprocess,sys
from selaras import selaras,selaras_id,bersih
M=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'manga')+'/'
SEBELUM=.45  # detik dari awal bunyi alat (0,3 detik) sampai ucapan
def ujung(mp3,lama):
    """potongan suara terakhir sesudah jeda, untuk ucapan satu kata yang luput dari penyelaras"""
    e=subprocess.run(['ffmpeg','-hide_banner','-i',mp3,'-af','silencedetect=n=-36dB:d=0.3','-f','null','-'],capture_output=True,text=True).stderr
    return max(float(x) for x in re.findall(r'silence_end: ([\d.]+)',e) if float(x)<lama-.15),lama
def geser(Y,K,teks,mp3,awal):
    """baris yang didahului tag jeda tetapi menempel pada baris sebelumnya: mulai di akhir hening terdekat sesudahnya"""
    e=subprocess.run(['ffmpeg','-hide_banner','-i',mp3,'-af','silencedetect=n=-36dB:d=0.3','-f','null','-'],capture_output=True,text=True).stderr;z=[float(x)+awal for x in re.findall(r'silence_end: ([\d.]+)',e)]
    for i in range(1,len(Y)):
        k=teks.find(K[i])
        if k>0 and teks[:k].rstrip().endswith('pause>') and Y[i]['mulai']-Y[i-1]['selesai']<.05 and min([abs(x-Y[i]['mulai']) for x in z]or[0])>.3:
            c=[x for x in z if Y[i]['mulai']<x<min(Y[i]['mulai']+2,Y[i]['selesai']-.3)]
            if c: Y[i]['mulai']=round(c[0],2)
def waktu(misi,en):
    d=M+misi+('/en' if en else '');P=json.load(open(d+'/vo-paragraf.json'))['potongan'];W=json.load(open(d+'/vo/waktu.json'));A=json.load(open(M+misi.split('/')[0]+'/arahan-vo.json'))['adegan'][misi.split('/')[1]];res={};catat=[]
    for cs,L in W.items():
        Q=[o for o in P if o['cutscene']==cs];X=res[cs]={'panel':[],'baris':[],'alat':[]}
        for w,o,a in zip(L,Q,A[cs]):
            r=(selaras if en else selaras_id)(f'{d}/vo/potongan/{o["berkas"]}.mp3',o['teks']);K=[x['en' if en else 'id'] for x in o['baris']];kata=[bersih(re.sub(r'<.*?>','',x)) for x in K];S=[y for x in kata for y in x];t=[None]*len(S)
            for i,j,n in difflib.SequenceMatcher(None,S,[x[0] for x in r],False).get_matching_blocks():
                for k in range(n): t[i+k]=r[j+k][1:3]
            i=0;Y=[];X['panel'].append({'kode':w['panel'][0],'mulai':w['mulai'],'selesai':w['selesai']})
            for b,k in zip(o['baris'],kata):
                z=[x for x in t[i:i+len(k)] if x];i+=len(k)
                if not z and b is o['baris'][-1]: z=[ujung(f'{d}/vo/potongan/{o["berkas"]}.mp3',w['selesai']-w['mulai'])]
                assert z,(o['berkas'],b)
                Y.append({'panel':w['panel'],'mulai':round(w['mulai']+z[0][0],2),'selesai':round(min(w['mulai']+z[-1][1],w['selesai']),2),'id':b['id'],'en':b['en']})
            geser(Y,K,o['teks'],f'{d}/vo/potongan/{o["berkas"]}.mp3',w['mulai'])
            kutipan=[k for k,b in enumerate(K) if b.lstrip().startswith('"')]
            for q in a.get('alat',[]):
                
                if 'kata' in q:  # ucapan di tengah baris, misalnya jawaban absen: kata ke-n di bagian itu
                    j=[i for i,x in enumerate(S) if x==q['kata']['en' if en else 'id']][q['ke']-1];u=round(w['mulai']+t[j][0],2);sela=u-w['mulai']-(t[j-1][1] if j and t[j-1] else 0)
                else: k=kutipan[q['kutipan']];u=Y[k]['mulai'];sela=u-(Y[k-1]['selesai'] if k else w['mulai'])
                X['alat'].append({'bahasa':q['bahasa'],'mulai':round(max(0,u-SEBELUM),2),'ucapan':u})
                if sela<SEBELUM+.1: catat.append(f'{misi} {"en" if en else "id"} {o["berkas"]}: sela sebelum ucapan {q["bahasa"]} hanya {sela:.2f} detik')
            X['baris']+=Y
        assert all(p['selesai']<=q['mulai']+.06 for p,q in zip(X['baris'],X['baris'][1:])),(misi,cs)
    json.dump(res,open(d+'/vo/waktu-baris.json','w'),ensure_ascii=False,indent=1);print(misi,'en' if en else 'id',{c:(len(x['baris']),len(x['alat'])) for c,x in res.items()},*catat,sep='\n  ')
if __name__=='__main__':
    for m in sys.argv[1:]: waktu(m,False);waktu(m,True)
