"""Selaraskan teks Inggris dengan suaranya: waktu tiap kata, dan ucapan nama Indonesia yang terdengar (U: yang benar, yang salah). Butuh: pip install pocketsphinx"""
import re,subprocess,sys,tempfile
from pocketsphinx import Decoder,get_model_path
MP=get_model_path()+'/en-us/'
# kata: (ucapan yang dituju atau dapat diterima, ucapan yang salah)
U={'bayu':(['B AA Y UW'],['B AY UW','B EY UW','B AE Y UW']),'raka':(['R AA K AA','R AA K AH'],['R AE K AH','R EY K AH']),
'karam':(['K AA R AA M','K AH R AA M'],['K EH R AH M','K AE R AH M','K ER AE M','K AH R AE M','K AA R AH M']),
'gilang':(['G IY L AA NG','G IH L AA NG'],['G IH L AE NG','JH IH L AE NG','JH IY L AA NG','G AY L AE NG','G IY L AE NG']),
'sekar':(['S AH K AA R'],['S EH K ER','S IY K AA R','S EY K AA R','S IY K ER','S EH K AA R']),
'wulan':(['W UW L AA N','W UH L AA N'],['W UW L AH N','W UH L AH N','W UW L AE N']),
'togar':(['T OW G AA R'],['T OW G ER','T AA G ER']),'laras':(['L AA R AA S','L AA R AH S'],['L AE R AH S','L EH R AH S']),
'elang':(['AH L AA NG','EH L AA NG'],['IY L AE NG','EH L AE NG','IY L AA NG','EY L AE NG']),'lang':(['L AA NG'],['L AE NG','L EY NG']),
'wirasakti':(['W IY R AA S AA K T IY','W IY R AH S AA K T IY','W IH R AH S AA K T IY'],['W IH R AH S AE K T IY','W AY R AH S AE K T IY','W IY R AH S AE K T IY']),
'nusantara':(['N UW S AA N T AA R AA','N UW S AA N T AA R AH'],['N UW S AE N T EH R AH','N UW S AH N T AA R AH','N UW S AE N T AA R AH']),
'pipit':(['P IY P IY T','P IY P IH T'],['P IH P IH T','P IH P AH T']),'raja':(['R AA JH AA','R AA JH AH'],['R AE JH AH']),
'ampat':(['AA M P AA T'],['AE M P AE T','AE M P AH T','AA M P AE T']),'baju':(['B AA JH UW'],['B AE JH UW','B EY JH UW']),
'sajap':(['S AA JH AA P'],['S AA Y AA P','S AE JH AE P','S EY JH AH P','S AA JH AH P']),'sayap':(['S AA Y AA P'],['S AA JH AA P','S EY AE P','S AY AE P','S AY AH P'])}
def kata(t): return re.findall(r"[a-z']+",re.sub(r'<[^>]+>',' ',t.lower().replace('-',' ').replace('’',"'")))
import os
for w in ('bayu','raka','karam','gilang','sekar','wulan','togar'): U[w+"'s"]=tuple([p+' Z' for p in x] for x in U[w])
for w,p in {'gaped':'G EY P T','hummed':'HH AH M D',"graduate's":'G R AE JH UW AH T S','squatted':'S K W AA T IH D'}.items(): U[w]=([p],[])
KAMUS=os.path.join(tempfile.mkdtemp(),'kamus.dict');DAF={};ADA=set()
for l in open(MP+'cmudict-en-us.dict'):
    ADA.add(l.split(' ',1)[0].split('(')[0])
def _tulis():
    with open(KAMUS,'w') as f:
        for l in open(MP+'cmudict-en-us.dict'):
            if l.split(' ',1)[0].split('(')[0] not in U: f.write(l)
        for w,(b,s) in sorted(U.items()):
            for i,p in enumerate(b+s): n=w if i==0 else f'{w}({i+1})';f.write(f'{n} {p}\n');DAF[n]=(p,i<len(b))
_tulis()
def bersih(t): return [w for w in (re.sub(r"^'+|'+$",'',w) for w in kata(t)) if w]
def selaras(wav,teks):
    """[(kata, mulai, selesai, ucapan)]"""
    d=Decoder(hmm=MP+'en-us',dict=KAMUS,lm=None,loglevel='FATAL',beam=1e-80,wbeam=1e-60,pbeam=1e-80)
    W=bersih(teks);kurang=[w for w in W if w not in U and w not in ADA]
    if kurang: raise KeyError(kurang)
    d.set_align_text(' '.join(W))
    x=subprocess.run(['ffmpeg','-v','error','-i',wav,'-af','apad=pad_dur=0.4','-f','s16le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout
    d.start_utt();d.process_raw(x,full_utt=True);d.end_utt()
    r=[(re.sub(r'\(\d+\)','',s.word),s.start_frame/100,(s.end_frame+1)/100,DAF.get(s.word)) for s in d.seg() if not s.word.startswith(('<','[')) and s.word!='(NULL)']
    return r
