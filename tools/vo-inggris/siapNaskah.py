"""Teks dua bahasa dari docs/naskah/vo (Fase 3 dan seterusnya), sebelum gambarnya ada: python3 siapNaskah.py <folder naskah> fase-3/3.1 ...
Butuh <misi>/vo-paragraf.json (tools/vo-gemini.py --arahan). Menambahkan 'baris' (pasangan id/en per subtitle) ke situ, dan menulis <misi>/en/vo-paragraf.json
dengan jeda, gaya, dan titik pecah yang sama. Jeda Indonesia dipasangkan ke kalimat Inggris menurut panjangnya dan tanda kutipnya."""
import json,os,re,sys
M=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'manga')+'/'
TAG=re.compile(r'((?:\s*<[^>]+>)+)')
def kalimat(t):
    """pecah per kalimat, tanpa memisahkan kutipan pendek dari kata pengantarnya"""
    return [x for x in re.split(r'(?<=[.!?])\s+(?=["\'A-Z])|(?<=[.!?]["])\s+',t.strip()) if x]
def kutip(x): return x.lstrip().startswith('"')
def bagi(A,B,biaya):
    """A: n bagian Indonesia, B: m>=n bagian Inggris; kelompok berurutan dengan biaya terkecil"""
    n,m=len(A),len(B);INF=1e9;D=[[INF]*(m+1) for _ in range(n+1)];P=[[0]*(m+1) for _ in range(n+1)];D[0][0]=0
    for i in range(1,n+1):
        for j in range(i,m+1):
            for k in range(i-1,j):
                c=D[i-1][k]+biaya(A[i-1],B[k:j],k)
                if c<D[i][j]: D[i][j],P[i][j]=c,k
    if D[n][m]>=INF: return None
    out=[];j=m
    for i in range(n,0,-1): out.append((P[i][j],j));j=P[i][j]
    return out[::-1]
def pasang(idt,ent):
    """[(tag di depan, id, en, awal subtitle?)] per potongan jeda"""
    p=TAG.split(idt);C=[];tag=''
    for i,x in enumerate(p):
        if i%2: tag=x.strip()
        elif x.strip(): C.append((tag,x.strip()));tag=''
    ekor=tag
    seg=[s.strip() for s in ent.split('//')];K=[(s,i==0) for g in seg for i,s in enumerate(kalimat(g))]
    LI=sum(len(c[1]) for c in C);LE=sum(len(k[0]) for k in K)
    def biaya(a,B,k):
        e=' '.join(x[0] for x in B);c=((len(a[1])/LI-len(e)/LE)*10)**2
        if kutip(a[1])!=kutip(B[0][0]): c+=3
        if not B[0][1]: c+=1.2
        return c
    G=bagi(C,K,biaya);assert G,(idt,ent)
    out=[]
    for (tag,a),(k,j) in zip(C,G):
        B=K[k:j];L=[]
        for s,awal in B:
            if awal or not L: L.append(s)
            else: L[-1]+=' '+s
        I=kalimat(a)
        if len(L)>1 and len(I)>=len(L):
            la,le=len(a),sum(map(len,L));g=bagi(L,I,lambda x,Y,k:((len(x)/le-sum(map(len,Y))/la)*10)**2+(3 if kutip(x)!=kutip(Y[0]) else 0));I=[' '.join(I[x:y]) for x,y in g]
        elif len(L)>1: L=[' '.join(L)];I=[a]
        else: I=[a]
        out.append((tag,[{'id':x,'en':y} for x,y in zip(I,L)]))
    return out,ekor
def main(folder,misi,cetak=True):
    f=f'{M}{misi}/vo-paragraf.json';J=json.load(open(f));md=open(f'{folder}/{os.path.basename(misi)}.md').read();E=[]
    urut={}
    for o in J['potongan']: urut.setdefault((o['cutscene'],o.get('bagian') or re.search(r'\d+',o['panel'][0])[0]),[]).append(o)
    for (cs,no),P in urut.items():
        blok=re.search(rf'^## {cs.capitalize()}(?: [A-Z])?: .*?(?=^## |\Z)',md,re.M|re.S);blok=blok[0] if blok else md
        b=[x for x in re.split(r'^### ',blok,flags=re.M)[1:] if x.startswith(no+'.')][0]
        idt=' '.join(re.search(r'\*\*Teks\*\*.*?```text\n(.*?)\n```',b,re.S)[1].split());ent=re.search(r'\*\*Inggris\.\*\* (.+)',b)[1].strip()
        X,ekor=pasang(idt,ent);i=0
        for o in P:
            n=len([x for x in TAG.split(o['teks'])[::2] if x.strip()]);Y=X[i:i+n];i+=n;en=dict(o);t=''
            for k,(tag,L) in enumerate(Y): t+=(' '+tag if tag and (k or 'pause' not in tag) else '')+' '+' '.join(x['en'] for x in L)
            en['teks']=t.strip();o['baris']=[x for _,L in Y for x in L];en['baris']=o['baris'];E.append(en)
            rata=lambda s:re.sub(r'\W','',re.sub(r'<.*?>','',s))
            assert rata(' '.join(x['id'] for x in o['baris']))==rata(o['teks']),(o['teks'],o['baris'])
        assert i==len(X)
        assert rata(''.join(e['teks'] for e in E[-len(P):]))==rata(ent.replace('//','')),ent
        if cetak:
            for e in E[-len(P):]: print(misi,e['berkas'],'|',e['teks'])
    json.dump(J,open(f,'w'),ensure_ascii=False,indent=1);os.makedirs(f'{M}{misi}/en',exist_ok=True);json.dump({'potongan':E},open(f'{M}{misi}/en/vo-paragraf.json','w'),ensure_ascii=False,indent=1)
if __name__=='__main__':
    for m in sys.argv[2:]: main(sys.argv[1],m)
