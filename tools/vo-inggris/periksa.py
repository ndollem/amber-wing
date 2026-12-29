"""Periksa rekaman: kelengkapan kata (transkripsi Gemini), nama, tempo, volume, nada. python3 periksa.py fase-4/4.1 fase-4/4.1/en ...
Butuh GEMINI_API_KEY, ffmpeg, numpy, pocketsphinx."""
import base64,difflib,json,os,re,subprocess,sys,time,urllib.request
import numpy as np
from concurrent.futures import ThreadPoolExecutor as T
from selaras import *
K=os.environ.get('GEMINI_API_KEY','');M=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'manga')+'/'
def ukur(f,teks):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','s16le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout,np.int16).astype(float)
    n=640;h=160;fr=np.lib.stride_tricks.sliding_window_view(x,n)[::h];e=np.sqrt((fr**2).mean(1));bic=e>max(60,.03*np.percentile(e,95))
    # celah < 0.2 dtk dihitung sebagai bicara
    i=np.flatnonzero(bic);a,b=i[0],i[-1];sep=0;g=0
    for v in bic[a:b+1]:
        if v: sep+=g if g>=20 else 0; g=0
        else: g+=1
    tot=(b-a+1)*h/16000;jeda=sep*h/16000;f0=[]
    for y in fr[e>.15*np.percentile(e,95)]:
        y=y-y.mean();r=np.fft.irfft(np.abs(np.fft.rfft(y,2048))**2)[:n];w=np.hanning(n);
        r=r/r[0]/(1-np.arange(n)/n+1e-9); L=slice(16000//350,16000//60);k=L.start+r[L].argmax()
        m=r[L].max()
        if m>.6:
            for q in range(L.start+1,k):
                if r[q]>.88*m and r[q]>=r[q-1] and r[q]>=r[q+1]: k=q;break
            f0.append(16000/k)
    kata=re.sub(r'<.*?>','',teks);suku=len(re.findall(r'[aiueo]',kata.lower()))-len(re.findall(r'(ai|au|oi)\b',kata.lower()))
    p=np.percentile(f0,[10,50,90]);return dict(detik=round(tot,1),jeda=round(jeda,1),suku_per_detik=round(suku/(tot-jeda),2),kata_per_menit=round(len(kata.split())/tot*60),nada=round(p[1]),nada10=round(p[0]),nada90=round(p[2]))
def tanya(f,q):
    b={'contents':[{'parts':[{'text':q},{'inlineData':{'mimeType':'audio/wav','data':base64.b64encode(open(f,'rb').read()).decode()}}]}],'generationConfig':{'temperature':0}}
    try: return json.load(urllib.request.urlopen(urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',json.dumps(b).encode(),{'Content-Type':'application/json','x-goog-api-key':K}),timeout=55))['candidates'][0]['content']['parts'][0]['text']
    except Exception as e: return 'GAGAL '+type(e).__name__+str(getattr(e,'code',''))
kata_=lambda s:re.sub(r"[^\w\s']",' ',re.sub(r'<.*?>','',s)).lower().split()

ANGKA={'dua':'2','tiga':'3','empat':'4','lima':'5','three':'3','five':'5','four':'4'}
def satu(a):
    d,o=a;en=d.endswith('/en');f=f'{M}{d}/vo/{"en" if en else "b"}/wav/{o["berkas"]}.wav'
    nm=', '.join(sorted({w for w in re.findall(r"[A-Z][a-z]+",o['teks'])}))
    for _ in range(3):
        tr=tanya(f,f'Transcribe this {"English" if en else "Indonesian"} audio verbatim, every spoken word including any tag or instruction words. Output only the transcript. Names that may occur: {nm}.')
        if not tr.startswith('GAGAL'): break
        time.sleep(3)
    N=lambda t:[ANGKA.get(w.strip("'"),w.strip("'")) for w in kata_(t.replace('-',' ')) if w.strip("'")]
    x,y=N(o['teks']),N(tr);D=[f"{' '.join(x[i:j]) or '-'}=>{' '.join(y[k:l]) or '-'}" for t,i,j,k,l in difflib.SequenceMatcher(None,x,y,False).get_opcodes() if t!='equal' and ''.join(x[i:j])!=''.join(y[k:l])]
    u=ukur(f,o['teks']);l=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
    r=(selaras if en else selaras_id)(f,o['teks']);n=[f"{z[0]}[{z[3][0]}]" for z in r if z[3] and not z[3][1]]
    return dict(d=d,b=o['berkas'],detik=float(u['detik']),kpm=int(u['kata_per_menit']),nada=int(u['nada']),n10=int(u['nada10']),n90=int(u['nada90']),lufs=l,beda=D,nama=n)
def jalan(L):
    with T(6) as t:
        for r in t.map(satu,L): print(r['d'].split('/',1)[1],f"{r['b']:12} {r['detik']:5.1f}s {r['kpm']:3} kpm {r['lufs']:6} LUFS {r['nada']}({r['n10']}-{r['n90']}) | {' ; '.join(r['beda'])} | {' '.join(r['nama'])}",flush=True)
if __name__=='__main__':
    jalan([(d,o) for d in sys.argv[1:] for o in json.load(open(f'{M}{d}/vo-paragraf.json'))['potongan']])
