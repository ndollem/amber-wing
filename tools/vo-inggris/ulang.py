"""Ulang rekaman yang cacat dan simpan yang lebih baik menurut periksa.py: python3 ulang.py <misi>[/en]:<berkas>[:Nama,Nama] ...
Nama = kata yang diberi ejaan bantu dari V, hanya di teks yang dikirim. Rekaman yang kalah tetap ada di wav/ (.lama atau .buang)."""
import json,os,re,subprocess,sys
from periksa import satu,M
from concurrent.futures import ThreadPoolExecutor as T
V={'bir':'beer','Leyla':'Leila','keroncong':'kuhronchong','Uyuni':'Ooyoonee','Mirror':'Mirror','amber':'èmber','Sekar':'Suhkar','Karam':'Kaarahm','Wulan':'Woolaan','Zainab':'Zynahb','Hana':'Hahnah','Mateo':'Mahtayo','Bayu':'Bah-yoo','Solheim':'Solhime','Cole':'Kol','Meridian':'Meridian','Raka':'Rahkah','damar':'dahmar'}
def nilai(r,o):
    b=[x for x in r['beda'] if not re.search(r"^(nggak|'d|.*'d|i'm|damar)=>|^amber=>(ember|amber)$",x)];s=max(0,(75-r["kpm"])/8)+1.5*len(r["nama"])+len(b)+max(0,(r['nada']-118)/15)+max(0,(-22.5-r['lufs'])/2)+max(0,r['lufs']+13.5)
    if o.get('mesin') or 'machine voice' in o['gaya']: s+=(r['n90']-r['n10'])/15+abs(r['kpm']-125)/25
    return round(s,2)
def f(a):
    d,L=a;out=[]
    for bag,nm in L:
        p=f'{M}{d}/vo-paragraf.json';J=json.load(open(p));i=[k for k,o in enumerate(J['potongan']) if o['berkas']==bag][0];o=J['potongan'][i];a0=satu((d,o));s0=nilai(a0,o)
        if nm: o['lafal']={**o.get('lafal',{}),**{n:V[n] for n in nm.split(',')}};json.dump(J,open(p,'w'),ensure_ascii=False,indent=1)
        v='en' if d.endswith('/en') else 'b';g=subprocess.run(['python3','tools/vo-gemini.py',d,str(i+1),'--versi='+v,'--ulang'],cwd=os.path.dirname(M[:-1]),capture_output=True,text=True)
        if g.returncode: out.append(f'{d} {bag} GAGAL {g.stdout[-150:]}');continue
        w=f'{M}{d}/vo/{v}/wav/{bag}';a1=satu((d,o));s1=nilai(a1,o);ok=s1<s0
        if not ok: os.replace(w+'.wav',w+'.buang.wav');os.replace(w+'.lama.wav',w+'.wav')
        g=lambda r:f"{r['detik']}s {r['kpm']}kpm {r['nada']}({r['n10']}-{r['n90']}) {r['lufs']} {r['beda']} {r['nama']}"
        out.append(f"{d} {bag} {'BARU' if ok else 'lama'} {s0}->{s1} || {g(a0)} || {g(a1)}")
    return out
D={}
for a in sys.argv[1:]: x=a.split(':');D.setdefault(x[0],[]).append((x[1],x[2] if len(x)>2 else ''))
with T(6) as t:
    for r in t.map(f,D.items()): print(*r,sep='\n',flush=True)
