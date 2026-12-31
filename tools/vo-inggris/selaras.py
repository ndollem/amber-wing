"""Selaraskan teks Inggris atau Indonesia (selaras_id) dengan suaranya: waktu tiap kata, dan ucapan nama Indonesia yang terdengar (U: yang benar, yang salah). Butuh: pip install pocketsphinx"""
import re,subprocess,sys,tempfile,unicodedata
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
def kata(t): return re.findall(r"[a-z']+",re.sub(r'<[^>]+>',' ',unicodedata.normalize('NFKD',t).encode('ascii','ignore').decode().lower() if not re.search('’',t) else t.lower().replace('-',' ').replace('’',"'")))
# nama Fase 3
U|={'zainab':(['Z AY N AA B','Z AY N AH B','Z EY N AA B'],['Z EY N AE B','Z AY N AE B','Z AE N AH B']),'bello':(['B EH L OW'],['B IY L OW']),'cole':(['K OW L'],['K OW L EH','CH OW L EH']),
'mateo':(['M AA T EY OW','M AH T EY OW'],['M AE T IY OW','M EY T IY OW']),'hana':(['HH AA N AA','HH AA N AH'],['HH AE N AH','HH EY N AH']),
'kurose':(['K UW R OW S EH','K UW R OW S EY','K UH R OW S EY'],['K ER OW Z','K UH R OW Z','K UW R OW S','K UW R OW Z EY']),'solheim':(['S OW L HH AY M','S UW L HH AY M','S AO L HH AY M'],['S AA L HH IY M','S OW L HH EY M','S AA L HH AH M']),
'hausa':(['HH AW S AA','HH AW S AH'],['HH AO S AH','HH AW Z AH']),'amina':(['AA M IY N AA','AA M IY N AH','AH M IY N AH'],['AE M IH N AH','AH M AY N AH']),'yusuf':(['Y UW S UW F','Y UW S AH F','Y UW S UH F'],['Y UW Z AH F']),
'damar':(['D AA M AA R','D AH M AA R'],['D AE M ER','D EY M AA R','D AA M ER']),'danny':(['D AE N IY','D EH N IY'],['D AA N IY'])}
# Fase 4
U|={'adiwangsa':(['AA D IY W AA NG S AA','AA D IY W AA NG S AH','AH D IY W AA NG S AH'],['AE D IY W AE NG S AH','AA D IH W AE NG S AH']),'leyla':(['L EY L AA','L EY L AH'],['L IY L AH','L AY L AH']),'aksoy':(['AA K S OY'],['AE K S OY']),
'bromo':(['B R OW M OW'],[]),'kano':(['K AA N OW'],['K EY N OW','K AE N OW']),'jarum':(['JH AA R UW M','JH AA R AH M'],['JH AE R AH M']),'rosa':(['R OW S AA','R OW S AH','R OW Z AH'],[]),'quechua':(['K EH CH W AA','K EH CH UW AH','K EH CH W AH'],['K W EH CH UW AH']),
'uyuni':(['UW Y UW N IY'],['Y UW Y UW N IY']),'keroncong':(['K EH R OW N CH AO NG','K AH R OW N CH AO NG','K AH R AA N CH AO NG'],['K ER AH NG K AO NG']),'cappadocia':(['K AE P AH D OW SH AH','K AE P AH D OW K IY AH','K AA P AH D OW S IY AH','K AE P AH D OW S IY AH'],[]),'dr':(['D AA K T ER'],[])}
# Fase 5 dan 6
U|={'soru':(['S AO R UW','S OW R UW'],['S AO R AH']),'sorun':(['S AO R UW N','S OW R UW N'],['S AO R AH N']),'bu':(['B UW'],[]),'bir':(['B IY R','B IH R'],['B ER']),'teratai':(['T EH R AH T AY','T AH R AA T AY','T EH R AA T AY'],[]),
'surabaja':(['S UW R AA B AA JH AA','S UW R AH B AA JH AH'],['S UW R AH B AY AH']),'siti':(['S IY T IY'],['S IH T IY']),'aminah':(['AA M IY N AA','AA M IY N AH','AH M IY N AH'],[]),'shiro':(['SH IY R OW'],['SH AY R OW']),
'kebayas':(['K EH B AA Y AH Z','K AH B AA Y AH Z'],[]),'auroras':(['AO R AO R AH Z','ER AO R AH Z'],[]),'wingtip':(['W IH NG T IH P'],[]),'ys':(['W AY Z'],[]),"directorate's":(['D ER EH K T ER AH T S','D IH R EH K T ER AH T S'],[]),
"solheim's":(['S OW L HH AY M Z','S AO L HH AY M Z'],[]),"pipit's":(['P IY P IY T S','P IY P IH T S'],['P IH P IH T S']),"amina's":(['AA M IY N AH Z','AH M IY N AH Z'],[])}
import os
for w in ('leyla','rosa','adiwangsa'): U[w+"'s"]=tuple([p+' Z' for p in x] for x in U[w])
for w in ('zainab','cole','hana','mateo'): U[w+"'s"]=tuple([p+' Z' for p in x] for x in U[w])
for w in ('bayu','raka','karam','gilang','sekar','wulan','togar'): U[w+"'s"]=tuple([p+' Z' for p in x] for x in U[w])
for w,p in {'gaped':'G EY P T','hummed':'HH AH M D',"graduate's":'G R AE JH UW AH T S','squatted':'S K W AA T IH D','salar':'S AH L AA R','clifftop':'K L IH F T AA P',"core's":'K AO R Z','handprint':'HH AE N D P R IH N T','squinted':'S K W IH N T IH D','granary':'G R EY N ER IY',"granary's":'G R EY N ER IY Z'}.items(): U[w]=([p],[])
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
TAHUN={'1961':('nineteen sixty one','seribu sembilan ratus enam puluh satu'),'2047':('twenty forty seven','dua ribu empat puluh tujuh')}  # angka di naskah dibaca sebagai kata
def angka(t,b):
    for k,v in TAHUN.items(): t=t.replace(k,v[b])
    return t
def bersih(t): return [w for w in (re.sub(r"^'+|'+$",'',w) for w in kata(t)) if w]
def selaras(wav,teks):
    """[(kata, mulai, selesai, ucapan)]"""
    d=Decoder(hmm=MP+'en-us',dict=KAMUS,lm=None,loglevel='FATAL',beam=1e-80,wbeam=1e-60,pbeam=1e-80)
    W=bersih(angka(teks,0));kurang=[w for w in W if w not in U and w not in ADA]
    if kurang: raise KeyError(kurang)
    d.set_align_text(' '.join(W))
    x=subprocess.run(['ffmpeg','-v','error','-i',wav,'-af','apad=pad_dur=0.4','-f','s16le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout
    d.start_utt();d.process_raw(x,full_utt=True);d.end_utt()
    r=[(re.sub(r'\(\d+\)','',s.word),s.start_frame/100,(s.end_frame+1)/100,DAF.get(s.word)) for s in d.seg() if not s.word.startswith(('<','[')) and s.word!='(NULL)']
    return r

ASING={'zainab':['Z AY N AA B','Z AY N AA P','Z AA IY N AA B'],'bello':['B EH L OW'],'cole':['K OW L','K OW L EH'],'mateo':['M AA T EH OW','M AA T EY OW'],'solheim':['S OW L HH AY M','S OW L HH EY M'],'hud':['HH AA D','HH AH D','HH UW D','HH AA UW D EH'],
'grand':['G R EH N D','G R AE N D','G R AA N D'],'canyon':['K EH N Y OW N','K AE N Y AH N','K AA N Y OW N'],'fjord':['F Y OW R D','F Y AO R D'],'danny':['D EH N IY','D AE N IY','D AA N IY'],'copy':['K OW P IY','K AA P IY'],'amber':['AE M B ER','AA M B EH R','EH M B ER'],'wing':['W IH NG','W IY NG'],'leyla':['L EY L AA','L EH IY L AA'],'aksoy':['AA K S OY'],'quechua':['K EH CH UW AA','K W EH CH UW AA'],'dr':['D AA K T EH R','D OW K T EH R'],'uyuni':['UW Y UW N IY'],'salar':['S AA L AA R'],'shiro':['SH IY R OW'],'harmattan':['HH AA R M AA T AA N'],'longhorn':['L AO NG HH AO R N','L OW NG HH OW R N'],'condor':['K OW N D OW R'],'soru':['S OW R UW'],'sorun':['S OW R UW N'],'victoria':['F IY K T OW R IY AA'],'visor':['F IY S OW R','V AY Z ER'],'aurora':['AW R OW R AA']}
SALAH_ID={'cole':['K OW L EH']}
def bunyi_id(w):
    """ucapan kata Indonesia dengan fonem model Inggris. e pepet dan e taling dicoba dua-duanya"""
    if w in ASING: return ASING[w]
    out=[];i=0
    D={'ng':'NG','ny':'N Y','sy':'SH','kh':'K','ai':'AY','au':'AW','oi':'OY'};H=dict(a='AA',i='IY',u='UW',o='OW',b='B',c='CH',d='D',f='F',g='G',h='HH',j='JH',k='K',l='L',m='M',n='N',p='P',q='K',r='R',s='S',t='T',v='F',w='W',x='K S',y='Y',z='Z')
    while i<len(w):
        t=w[i:i+2]
        if t in D and not(t in('ai','au','oi') and i+2<len(w)): out.append(D[t]);i+=2;continue
        if w[i] in H or w[i]=='e': out.append('E' if w[i]=='e' else H[w[i]])
        i+=1
    n=out.count('E')
    import itertools
    V=[]
    for c in itertools.product(('AH','EH'),repeat=min(n,3)):
        it=iter(c);V.append(' '.join(next(it,'AH') if x=='E' else x for x in out))
    return list(dict.fromkeys(V))
def selaras_id(wav,teks):
    """seperti selaras, untuk bahasa Indonesia"""
    W=[w for w in (re.sub(r"[^a-z]",'',w) for w in kata(angka(teks,1))) if w];f=tempfile.mktemp('.dict');peta={}
    with open(f,'w') as g:
        for w in sorted(set(W)):
            for i,p in enumerate(bunyi_id(w)): n=w if i==0 else f'{w}({i+1})';g.write(f'{n} {p}\n');peta[n]=(p,p not in SALAH_ID.get(w,[]))
    d=Decoder(hmm=MP+'en-us',dict=f,lm=None,loglevel='FATAL',beam=1e-80,wbeam=1e-60,pbeam=1e-80);d.set_align_text(' '.join(W))
    x=subprocess.run(['ffmpeg','-v','error','-i',wav,'-af','apad=pad_dur=0.4','-f','s16le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout
    d.start_utt();d.process_raw(x,full_utt=True);d.end_utt();os.unlink(f)
    return [(re.sub(r'\(\d+\)','',s.word),s.start_frame/100,(s.end_frame+1)/100,peta[s.word]) for s in d.seg() if s.word in peta]
