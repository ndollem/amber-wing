"""Tata letak buku Amber Wing 14 x 20 cm: bab markdown -> Typst -> PDF isi buku (lebihan potong 3 mm, kotak potong terpasang).
python3 buku.py FOLDER_KERJA KELUARAN.pdf [--ringan]     butuh: pip install typst; pypdf, pillow
Kata-kata di bab tidak diubah. Yang diubah hanya tanda cetak: tanda kutip lengkung, elipsis, dan titik potong kata."""
import sys,os,re,json,glob,shutil,typst
from pypdf import PdfReader,PdfWriter
from pypdf.generic import RectangleObject as Kotak
S=os.path.dirname(os.path.abspath(__file__));N=os.path.dirname(S);AK=os.path.dirname(N)
kerja,keluar=sys.argv[1:3];ringan='--ringan' in sys.argv;os.makedirs(kerja,exist_ok=True)
A=json.load(open(S+'/gambar.json'));SETEL=json.load(open(S+'/setel.json')) if os.path.exists(S+'/setel.json') else {}
SHY='\u00ad'
# ---------------- tanda cetak
def kutip(t):
    o=[];tb={'"':('\u201c','\u201d'),"'":('\u2018','\u2019')}
    for i,c in enumerate(t):
        if c in tb:
            j=i-1
            while j>=0 and t[j]=='*':j-=1
            sb=t[j] if j>=0 else ' ';buka=sb in ' \n(\u2014[' or (sb in '"\'' and o and o[j] in '\u201c\u2018');o.append(tb[c][0 if buka else 1])
        else:o.append(c)
    return re.sub(r'\.\.\.','\u2026',''.join(o)).replace('\u2018em ','\u2019em ').replace('\u2018ya\u2019yana','\u2019ya\u2019yana') # dua kata yang diawali apostrof, bukan kutipan
V='aiueoAIUEO\u00e1\u00f3\u0131';GAB=('ng','ny','sy','kh')
DASAR=('perang','perempuan','perintah','perisai','perut','perahu','periksa','perak','peron','perih','teriak','terang','teras','terima','teri','terus','terak','beras','beri','berapa','berat','beranda','berani','beranta','beruang','berus') # ber, ter, per di sini bukan awalan
def potong(k):
    """titik potong suku kata bahasa Indonesia; paling sedikit 3 huruf di tiap sisi, akhiran -an dan -i tidak dipisah dari huruf di depannya"""
    if len(k)<7 or not k.isalpha() or k[0].isupper():return k
    n=len(k);u=[];i=0
    while i<n:
        if k[i:i+2].lower() in GAB and i+2<n:u.append(k[i:i+2]);i+=2
        else:u.append(k[i]);i+=1
    h=[c[0] in V for c in u];tt=set()
    for a in range(1,len(u)):
        if h[a]:continue
        # konsonan terakhir di depan vokal memulai suku kata
        if a+1<len(u) and h[a+1]:
            b=a
            if u[a] in 'rl' and a>=2 and not h[a-1] and u[a-1] in('b','d','g','k','p','t','f') and not h[a-2]:b=a-1
            if any(h[:b]):tt.add(sum(map(len,u[:b])))
    if k.endswith('an') and not k.endswith('kan') or k.endswith('i'):tt={q for q in tt if n-q>3}
    for aw in('ber','ter','per'):
        if k.startswith(aw) and len(k)>4 and k[3] in V and not k.startswith(DASAR):tt-={2,4};tt.add(3)
    return ''.join((SHY if i in tt and i>=3 and n-i>=3 else '')+c for i,c in enumerate(k))
def kata(t):return re.sub(r'[A-Za-z\u00c0-\u024f]+',lambda m:potong(m[0]),t)
q=lambda t:'#"'+t.replace('\\','\\\\').replace('"','\\"')+'"'
def baris(t):
    t=kutip(t);o='';mi=False
    for b in re.split(r'(\*+)',t):
        if b=='*':mi=not mi;continue
        if not b:continue
        o+=('#emph['+q(kata(b))+']') if mi else q(kata(b))
    assert not mi,t[:80];return o
# ---------------- bahan gambar
def plat(no):
    """gambar halaman penuh; yang belum final diberi halaman penanda"""
    g=A['plat'][str(no)];src=os.path.join(AK,g['berkas']) if g.get('berkas') else None
    if not src or not os.path.exists(src):return None
    to=f'{kerja}/plat-{no:02d}.'+('jpg' if ringan else 'png')
    if not os.path.exists(to):
        from PIL import Image
        if ringan:Image.open(src).convert('RGB').resize((650,975),1).save(to,quality=82)
        elif g.get('cetak'):shutil.copy(src,to)
        else:os.system(f'python3 {N}/ilustrasi/alat/cetak_plat.py "{src}" "{to}"')
    return os.path.basename(to)
def lembar(nm):
    for s in('kiri','kanan'):shutil.copy(f'{N}/teknis/hasil/{nm}-{s}.pdf',f'{kerja}/{nm}-{s}.pdf')
def siapkan():
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as e:list(e.map(plat,[int(n) for n in A['plat']]))
siapkan()
# ---------------- isi
T=[open(S+'/gaya.typ').read()]
for h in('logo-hitam.svg','lambang-hitam.svg'):shutil.copy(f'{S}/aset/{h}',kerja)
BAG={1:('Bagian Satu','Amber'),7:('Bagian Dua','Langit Jatuh'),11:('Bagian Tiga','Sayap Gabungan'),18:('Bagian Empat','Damar'),25:('Bagian Lima','Langit Biru'),30:('Bagian Enam','Siap?')}
T.append('#depan()')
berkas=sorted(glob.glob(N+'/bab/*.md'));dipakai=set()
for f in berkas:
    no=int(os.path.basename(f)[:2]);L=open(f).read().split('<!-- navigasi -->')[0].strip().split('\n\n');J=L[0].lstrip('# ').strip();L=L[1:]
    if no in BAG:T.append(f'#bagian({json.dumps(BAG[no][0])},{json.dumps(BAG[no][1])})')
    if no==0:judul=L[0].lstrip('# ').strip();L=L[1:];T.append(f'#bab("Prolog",{json.dumps(judul)},0)')
    else:
        judul=J.split('. ',1)[1]
        if no==37:T.append('#dua-akhir()')
        T.append(f'#bab("{no}",{json.dumps(judul,ensure_ascii=False)},{no},kanan:{"true" if no in(1,7,11,18,25,30,37,38) else "false"})')
    T.append(f'#isi(setel:{SETEL.get(str(no),0)})[ // bab {no}')
    pl=[(int(n),g['sesudah']) for n,g in A['plat'].items() if g['bab']==no];awal=True;lewati=False
    for p in L:
        p=p.strip()
        if not p:continue
        if p=='&nbsp;':T[-1]='#hening()';lewati=True;continue # jeda panjang di bab 37: tidur empat abad
        if p=='***' and lewati:lewati=False;continue
        if p=='***':T.append('#jeda()');awal=True;continue
        m=re.match(r'!\[(.*?)\]\(.*/(.*?)\.png\)$',p)
        if m:lembar(m[2]);T.append(f'#teknis({json.dumps(m[2])})' if p==L[-1].strip() else f'//ALIR {m[2]}');continue
        assert p[0] not in '#![|>',p[:60]
        p=' '.join(p.split('\n'));T.append(('#awal[' if awal else '#p[')+baris(p)+']');awal=False
        for n,a in pl:
            if p.startswith(a):
                assert n not in dipakai,n;dipakai.add(n);b=plat(n);T.append(f'#plat({n},{json.dumps(b) if b else "none"})')
    T.append(']')
assert dipakai=={int(n) for n in A['plat']},set(map(int,A['plat']))-dipakai
T.append('#belakang()')
F=[N+'/teknis/huruf'];B='\n'.join(T);tulis=lambda b:open(kerja+'/buku.typ','w').write(b);tanya=lambda l:[x['value'] for x in json.loads(typst.query(kerja+'/buku.typ',f'<{l}>',font_paths=F))]
def alir(b,k):
    """lembar di tengah bab ditambatkan k paragraf sesudah tempatnya, supaya jatuh di halaman kiri"""
    a,c=re.split(r'//ALIR \S+\n',b,maxsplit=1);f=re.search(r'//ALIR (\S+)',b)[1];q_=c.split('\n');q_.insert(k,f'#teknis-alir("{f}")');return a+'\n'.join(q_)
for k in range(0,40):
    tulis(alir(B,k))
    if tanya('alir')[0]%2==0:break
B=alir(B,k);tulis(B)
sela=[v[0] for v in tanya('akhir-teks') if v[1]%2==0]
for f in sela:B=B.replace(f'#teknis("{f}")',f'#teknis("{f}", sela: true)')
tulis(B);print('tambatan lembar tengah bab:',k,'| sela berlambang sebelum:',sela)
pdf,ingat=typst.compile_with_warnings(kerja+'/buku.typ',font_paths=F,output=None)
for i in ingat:print('peringatan:',str(i)[:200])
open(kerja+'/mentah.pdf','wb').write(pdf)
w=PdfWriter(clone_from=kerja+'/mentah.pdf');mm=72/25.4
while len(w.pages)%4:w.add_blank_page(146*mm,206*mm)
for h in w.pages:h.mediabox=h.cropbox=h.bleedbox=Kotak([0,0,146*mm,206*mm]);h.trimbox=Kotak([3*mm,3*mm,143*mm,203*mm])
w.add_metadata({'/Title':'Amber Wing'});w.write(keluar);print(len(w.pages),'halaman,',round(os.path.getsize(keluar)/1e6,1),'MB')
