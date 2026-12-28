"""Teks Inggris tiap bagian VO, dari pasangan id/en di manga/daftar-cutscene.json. Jeda dan tag mengikuti versi Indonesia.
Jalankan langsung untuk memeriksa pasangannya. Berkas daftar lain: DAFTAR=<berkas.json>"""
import json,os,re
M=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'manga')+'/'
C=json.load(open(os.environ.get('DAFTAR',M+'daftar-cutscene.json')))['cutscene'];suara=json.load(open(M+'vo-suara.json'))
norm=lambda s:re.sub(r'[^\w]','',re.sub(r'<.*?>','',s)).lower()
def susun():
    out=[];masalah=[]
    for nama,c in C.items():
        for a in c['audio']:
            f=a['berkas'];d=f.split('/vo/')[0].replace('manga/','');cs=f.split('/')[-1][:-4];P=[o for o in json.load(open(f'{M}{d}/vo-paragraf.json'))['potongan'] if o['cutscene']==cs]
            out.append((nama,d,cs,P))
    hasil=[]
    for nama,c in C.items():
        B=[]
        for p in c['panel']:
            for s in p['subtitle']:
                if B and B[-1]['id']==s['id'] and B[-1]['en']==s['en']: B[-1]['kode'].append(p['kode']); continue
                B.append(dict(id=s['id'],en=s['en'],kode=[p['kode']],mulai=s['mulai']))
        i=0
        for n2,d,cs,P in out:
            if n2!=nama: continue
            for o in P:
                T=o['teks'];pos=0;sisa=T;teks='';baris=[]
                while norm(sisa):
                    if i>=len(B): masalah.append((nama,o['berkas'],'subtitle habis',sisa));break
                    b=B[i];t=norm(b['id']);k=0;awal='';
                    # tag di depan baris
                    m=re.match(r'^((?:\s|<[^>]+>|"(?=\s*<))*)',sisa);awal=''.join(re.findall(r'<[^>]+>',m[1]));sisa=sisa[m.end():]
                    # habiskan huruf baris ini
                    j=0;h='';dalam=[]
                    while len(h)<len(t) and j<len(sisa):
                        if sisa[j]=='<': e=sisa.index('>',j)+1;dalam.append((len(h)/len(t),sisa[j:e]));j=e;continue
                        h+=norm(sisa[j]);j+=1
                    if h!=t: masalah.append((nama,o['berkas'],'beda',b['id'],sisa[:60]));break
                    while j<len(sisa) and not re.match(r'[\w<\s]',sisa[j]) and not(sisa[j]=='"' and j+1<len(sisa) and sisa[j+1].isalnum()): j+=1
                    sisa=sisa[j:]
                    if dalam: masalah.append((nama,o['berkas'],'TAG DI DALAM',b['id'],b['en'],dalam))
                    tag=' '.join(re.findall(r'<[^>]+>',awal));teks+=(' '+tag if tag else '')+' '+b['en'];baris.append(dict(b));i+=1
                ekor=re.findall(r'<[^>]+>',sisa)
                teks+=''.join(' '+t for t in ekor if 'pause' not in t);hasil.append(dict(nama=nama,d=d,cs=cs,o=o,teks=teks.strip(),baris=baris,ekor=ekor))
        if i!=len(B): masalah.append((nama,'sisa subtitle',len(B)-i))
    return hasil,masalah
if __name__=='__main__':
    H,X=susun()
    for x in X: print('!!',x)
    print(len(H))
    for h in H:
        a=re.findall(r'<[^>]+>',h['o']['teks']);b=re.findall(r'<[^>]+>',h['teks'])
        print(h['nama'],h['o']['berkas'],'OK' if a==b else f'TAG {a} {b}','|',h['teks'])
