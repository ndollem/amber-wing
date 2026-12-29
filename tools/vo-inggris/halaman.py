"""Halaman dengar satu fase, dua bahasa: python3 halaman.py <judul> <folder naskah> <folder keluaran> <cek.json> fase-4 4.1 4.2 ...
cek.json: daftar [kata, pelafalan, misi, cutscene, potongan kalimat, 1 kalau Inggris, catatan]. Daftar berkas untuk diterbitkan: berkas-halaman.json di samping folder keluaran."""
import array,html,json,os,re,shutil,subprocess,sys
JUDUL,NASKAH,KELUAR,CEK,FASE,*MISI=sys.argv[1:]
M=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'manga')+'/'
def pcm(f): return array.array('h',subprocess.run(['ffmpeg','-v','error','-i',f,'-f','s16le','-ac','1','-ar','8000','-'],capture_output=True,check=True).stdout)
def gel(x,n):
    k=len(x)/n; v=[max(map(abs,x[int(i*k):int((i+1)*k)]),default=0) for i in range(n)]; m=max(v); return [round(max(3,a/m*100)) for a in v]
css='''<style>
:root{color-scheme:light dark;--bg:light-dark(#fff6e6,#1c1e39);--ink:light-dark(#1c1e39,#fff6e6);--sub:light-dark(#5a5772,#c3bccb);--sisa:light-dark(#c9bfc4,#565575);--isi:light-dark(#b34700,#ffad42);--laut:light-dark(#2b2450,#12132a)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 Literata,Georgia,serif;overflow-x:clip}
header,main{padding:clamp(24px,4vw,48px) max(5vw,16px)}header>*,main>*{max-width:980px;margin-inline:auto}
header{background:var(--laut);color:#fff6e6;--isi:#ffad42;--sisa:#6d6693;--ink:#fff6e6;--sub:#d3cbdc}
h1{font-size:clamp(32px,5vw,46px);line-height:1.05;margin-block:0 10px}h2{font-size:22px;line-height:1.2;margin:0}
header p{margin-block:0 24px;color:var(--sub)}
.main{display:grid;grid-template-columns:56px minmax(0,1fr);gap:6px 16px;align-items:center}
.main button{width:56px;height:56px;border:0;border-radius:50%;background:var(--isi);cursor:pointer;display:grid;place-items:center}
header .main button{color:#1c1e39}main .main button{color:var(--bg)}
button:focus-visible,.gel:focus-visible{outline:3px solid var(--isi);outline-offset:3px}
svg{width:22px;height:22px;fill:currentColor}
.gel{display:flex;align-items:center;gap:1px;height:72px;cursor:pointer;touch-action:pan-y}header .gel{height:92px}
.gel i{flex:1;background:var(--sisa);border-radius:1px}.gel i.on{background:var(--isi)}
.ket{grid-column:2;font-size:14px;color:var(--sub);display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 16px;font-variant-numeric:tabular-nums}
section{padding-block:28px;border-top:1px solid var(--sisa)}section:first-child{border:0;padding-top:0}
section .teks{margin:0 0 20px;max-width:66ch}.main b{grid-column:2;font-weight:600}.main+.main{margin-top:20px}footer{font-size:14px;color:var(--sub);padding:0 max(5vw,16px) 40px}main{padding-bottom:12px}section.kini h2{color:var(--isi)}
.tag{font-size:13px;color:var(--sub);border:1px solid var(--sisa);border-radius:4px;padding:0 5px;white-space:nowrap}
.kepala{display:flex;flex-wrap:wrap;gap:0 14px;align-items:baseline;margin-bottom:10px}.kepala span{font-size:14px;color:var(--sub)}
'''
aw=r'''const main='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l15 9-15 9z"/></svg>',henti='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const teks=s=>esc(s).replace(/&lt;(.+?)&gt;/g,(_,t)=>'<span class="tag">'+({'short pause':'jeda pendek','long pause':'jeda panjang',breath:'napas'}[t]||t)+'</span>');
const mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const alat=o=>`<div class="main" id="${o.id}">${o.label&&`<b>${o.label}</b>`}<button type="button" id="b-${o.id}" aria-label="Putar ${o.nama}">${main}</button><div class="gel" role="slider" tabindex="0" aria-label="Posisi ${o.nama}" aria-valuemin="0" aria-valuemax="${o.lama}" aria-valuenow="0">${o.gel.map(h=>`<i style="height:${h}%"></i>`).join('')}</div><div class="ket"><span class="st">${o.ket}</span><span class="wk">0:00 / ${mm(o.lama)}</span></div></div>`;
'''
H=KELUAR;shutil.rmtree(H,ignore_errors=True);os.makedirs(H);files=['index.html','penerjemah.mp3'];shutil.copy(M+'efek/penerjemah.mp3',H);import subprocess,re
m_=lambda s:f'{int(round(s)//60)}:{int(round(s)%60):02d}';D=[];N=[];tab=[];TT=[0,0]
for m in MISI:
    md=open(f'{NASKAH}/{m}.md').read();jm=re.match(r'# VO (.+)',md)[1]
    WB=[json.load(open(f'{M}{FASE}/{m}{e}/vo/waktu-baris.json')) for e in ('','/en')];AR=json.load(open(M+FASE+'/arahan-vo.json'))['adegan'][m]
    for cs in WB[0]:
        jc=re.search(rf'^## {cs.capitalize()}.*?: (.+)',md,re.M);jc=jc[1] if jc else md.split('\n')[0].split(' ',2)[-1];k=[];L=[]
        for b,(e,W) in enumerate(zip(('','/en'),WB)):
            f=f'{m}-{cs}-{"en" if e else "id"}.mp3';shutil.copy(f'{M}{FASE}/{m}{e}/vo/{cs}.mp3',H+'/'+f);files.append(f);x=pcm(H+'/'+f);l=len(x)/8000;L.append(l);TT[b]+=l
            em={p['kode']:a['emosi'] for p,a in zip(W[cs]['panel'],AR[cs])};B=[];ak=None
            for q in W[cs]['baris']:
                c=q['panel'][0];B.append([q['mulai'],q['selesai'],q['en' if e else 'id'],em[c] if c!=ak else '']);ak=c
            k.append(dict(id=('c-'+f[:-4]).replace('.','-'),nama=f'{m} {cs}',src=f,lama=round(l,1),gel=gel(x,130),label='',bhs='en' if e else 'id',baris=B,alat=[a['mulai'] for a in W[cs]['alat']]))
        D.append(dict(id=f'm{m}-{cs}'.replace('.','-'),judul=f'{m} {cs}: {jc}' if m!='3.0' else f'3.0 {jc}',ket=f'Indonesia {m_(L[0])}, Inggris {m_(L[1])}',k=k));tab.append((m,cs,round(L[0],1),round(L[1],1)))
def pot(w,b,m,cs,cari,e,r):
    q=[x for x in json.load(open(f'{M}{FASE}/{m}{"/en" if e else ""}/vo/waktu-baris.json'))[cs]['baris'] if cari in x['en' if e else 'id']][0];f=f'cek-{len(N)}.mp3';files.append(f)
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(max(0,q['mulai']-.12)),'-to',str(q['selesai']+.25),'-i',f'{M}{FASE}/{m}{"/en" if e else ""}/vo/{cs}.mp3','-b:a','96k',H+'/'+f],check=True);N.append(dict(w=w,b=b,src=f,en=q['en' if e else 'id'],n=f'{m} {cs}, '+('Inggris' if e else 'Indonesia'),r=r))
for x in json.load(open(CEK)): pot(*x)
json.dump([{'as':f,'path':os.path.abspath(H+'/'+f)} for f in files],open(H+'/../berkas-halaman.json','w'));print(len(files),round(sum(os.path.getsize(H+'/'+f) for f in files[1:])/1e6,1),TT);[print(t) for t in tab]
aw=aw.replace('<b>${o.label}</b>','')
menit=lambda s:f'{int(s//60)} menit {round(s%60)} detik'
open(H+'/index.html','w').write('''<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>'''+JUDUL+'''</title>
<meta name="claude:search" content="Halaman dengar narator Amber Wing, '''+str(len(D))+''' cutscene dalam bahasa Indonesia dan Inggris. Bagian atas berisi kata yang perlu didengar. Di bawahnya pemutar tiap cutscene dengan emosi per bagian dan teks yang bisa diklik per kalimat.">
<meta name="viewport" content="width=device-width"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:wght@400;600&display=swap">
'''+css+'''
header p{max-width:66ch;margin-bottom:20px}h3{font-size:17px;margin:0}html{scroll-padding-top:12px}
nav{display:flex;flex-wrap:wrap;gap:0 18px}nav a{color:var(--isi);min-height:40px;display:flex;align-items:center;font-size:15px}
.nm{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:14px 28px}.nm div{display:grid;grid-template-columns:44px minmax(0,1fr);gap:0 12px;align-items:start}
.nm button{width:44px;height:44px;border:0;border-radius:50%;background:var(--isi);color:#1c1e39;display:grid;place-items:center;cursor:pointer}.nm svg{width:16px;height:16px}.nm p{margin:0;font-size:14px;line-height:1.4;color:var(--sub)}.nm em{font-style:normal;color:var(--isi)}header h2{margin:8px 0 14px}
.bt{margin:14px 0 26px 72px;max-width:66ch}.bt button{all:unset;cursor:pointer;border-radius:3px}.bt button:hover{text-decoration:underline}.bt button.on{background:var(--isi);color:var(--bg)}.bt button:focus-visible{outline:2px solid var(--isi)}
.em{background:var(--isi);color:var(--bg);font-weight:600;font-size:13px;border-radius:4px;padding:1px 6px}.bt{line-height:1.9}.pil{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px}.pil button{font:inherit;min-height:44px;padding:0 18px;border:2px solid var(--isi);border-radius:22px;background:none;color:var(--isi);cursor:pointer}.pil button[aria-pressed=true]{background:var(--isi);color:var(--bg)}.pil label{display:flex;gap:8px;align-items:center;min-height:44px}.pil input{width:20px;height:20px;accent-color:var(--isi)}[hidden]{display:none}.lb{margin:0}@media(max-width:600px){.bt,.lb{margin-left:0}}
</style></head><body><header><h1>'''+JUDUL+'''</h1><p>'''+str(len(D))+''' cutscene. Indonesia '''+menit(TT[0])+''', Inggris '''+menit(TT[1])+'''. Ketuk kalimat mana pun untuk memutar dari situ. Sebut cutscene dan kalimat yang perlu diubah.</p>
<h2>Dengarkan ini dulu</h2><div class="nm" id="nm"></div></header><main><div class="pil"><button type="button" id="l-id" aria-pressed="true">Indonesia</button><button type="button" id="l-en" aria-pressed="false">Inggris</button><label><input type="checkbox" id="bp" checked> Bunyi penerjemah</label></div><nav id="nav"></nav><div id="isi"></div></main>
<footer>Suara Narator Tenang, model gemini-3.8-flash-lite-tts. Label berwarna adalah emosi yang diarahkan untuk kalimat sesudahnya. Bunyi penerjemah hanya ditumpuk di halaman ini; di berkas audionya tidak ada.</footer>
<script>{const D='''+json.dumps(D,ensure_ascii=False).replace('<','\\u003c')+',N='+json.dumps(N,ensure_ascii=False).replace('<','\\u003c')+''';
'''+aw.replace("<span class=\"st\"></span>","<span class=\"st\"></span>").replace('${o.ket}','')+'''
document.getElementById('nm').innerHTML=N.map((n,i)=>`<div><button type="button" id="n-${i}" aria-label="Putar ${n.w}">${main}</button><p><b style="color:var(--ink);font-size:17px">${n.w}</b> ${esc(n.b)}<br>${esc(n.en)}<br>${n.n}${n.r?` <em>${esc(n.r)}</em>`:''}</p></div>`).join('');
document.getElementById('nav').innerHTML=D.map(c=>`<a href="#${c.id}">${c.judul}</a>`).join('');
document.getElementById('isi').innerHTML=D.map(c=>`<section id="${c.id}"><div class="kepala"><h2>${c.judul}</h2><span>${c.ket}</span></div>${c.k.map(o=>`<div data-l="${o.bhs}"${o.bhs=='en'?' hidden':''}>${alat(o)}<p class="bt" id="t-${o.id}">${o.baris.map((b,i)=>`${b[3]?`<span class="em">${esc(b[3])}</span> `:''}<button type="button" data-i="${i}">${esc(b[2])}</button>`).join(' ')}</p></div>`).join('')}</section>`).join('');
const semua=[];const putar=(a,st)=>{semua.forEach(x=>x!==a&&x.pause());a.play().catch(()=>{if(st)st.textContent='Audio tidak bisa diputar. Muat ulang halaman.'})};
const bip=new Audio('penerjemah.mp3');bip.preload='auto';bip.volume=.7;const cek=document.getElementById('bp');
const bahasa=l=>{semua.forEach(a=>a.pause());document.querySelectorAll('[data-l]').forEach(e=>e.hidden=e.dataset.l!==l);['id','en'].forEach(x=>document.getElementById('l-'+x).setAttribute('aria-pressed',x===l))};['id','en'].forEach(x=>document.getElementById('l-'+x).onclick=()=>bahasa(x));
N.forEach((n,i)=>{const a=new Audio(n.src),b=document.getElementById('n-'+i);a.preload='none';semua.push(a);b.onclick=()=>a.paused?putar(a):a.pause();a.onplay=a.onpause=()=>b.innerHTML=a.paused?main:henti;a.onended=()=>{a.currentTime=0}});
D.flatMap(c=>c.k).forEach(o=>{
 const e=document.getElementById(o.id),b=e.querySelector('button'),g=e.querySelector('.gel'),bar=[...g.children],wk=e.querySelector('.wk'),st=e.querySelector('.st'),T=[...document.getElementById('t-'+o.id).querySelectorAll('button')],a=new Audio(o.src);a.preload='none';semua.push(a);
 const pj=()=>isFinite(a.duration)&&a.duration||o.lama,gambar=()=>{const t=a.currentTime,d=pj();bar.forEach((x,i)=>x.classList.toggle('on',t>0&&i/bar.length<t/d));wk.textContent=mm(t)+' / '+mm(d);g.setAttribute('aria-valuenow',t.toFixed(1));T.forEach((x,i)=>x.classList.toggle('on',t>0&&t>=o.baris[i][0]-.05&&t<(o.baris[i+1]?o.baris[i+1][0]-.05:d)))};
 const lompat=t=>{const f=()=>{a.currentTime=Math.max(0,Math.min(t,pj()-.05));gambar()};a.readyState?f():(a.addEventListener('loadedmetadata',f,{once:true}),a.load())};
 b.onclick=()=>a.paused?putar(a,st):a.pause();g.onclick=v=>{const r=g.getBoundingClientRect();lompat((v.clientX-r.left)/r.width*pj())};
 g.onkeydown=v=>{const k={ArrowRight:3,ArrowLeft:-3}[v.key];if(k){v.preventDefault();lompat(a.currentTime+k)}};
 T.forEach((x,i)=>x.onclick=()=>{lompat(Math.max(0,o.baris[i][0]-.05));putar(a,st)});
 a.onplay=a.onpause=()=>{b.innerHTML=a.paused?main:henti;b.setAttribute('aria-label',(a.paused?'Putar ':'Jeda ')+o.nama);gambar()};a.ontimeupdate=a.onloadedmetadata=gambar;let akhir=0;const pantau=()=>{const t=a.currentTime;if(cek.checked&&t>akhir&&t-akhir<.3&&o.alat.some(x=>x>akhir&&x<=t)){bip.currentTime=0;bip.play().catch(()=>{})}akhir=t;if(!a.paused)requestAnimationFrame(pantau)};a.addEventListener('play',()=>{akhir=a.currentTime;requestAnimationFrame(pantau)});a.onended=()=>{a.currentTime=0;gambar()}});
}</script></body></html>''')
