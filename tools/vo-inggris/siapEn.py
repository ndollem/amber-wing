"""Langkah 1: tulis <misi>/en/vo-paragraf.json. Lalu tools/vo-gemini.py <misi>/en --versi=en, dan tools/vo.py <misi>/en --versi=en --rata"""
import json,os
from susunEn import susun,M
H,X=susun();assert not X,X
suara=json.load(open(M+'vo-suara.json'))
suara['versi']['en']={'nama':'Narator Tenang, bahasa Inggris (dipilih)','suara':suara['versi']['b']['suara'],'lafal':'lafal-inggris.json'}
json.dump(suara,open(M+'vo-suara.json','w'),ensure_ascii=False,indent=1)
if not os.path.exists(M+'lafal-inggris.json'): json.dump({'keterangan':'Pelafalan nama dan istilah Indonesia untuk narator bahasa Inggris. a selalu "ah", r digetar ringan. ejaan_bantu hanya dipakai di teks yang dikirim ke TTS; subtitle dan naskah tidak berubah. Nama yang tidak ada di ejaan_bantu sudah benar dengan ejaan aslinya.',
'ejaan_bantu':{'Karam':'Kahrahm','Pipit':'Peepeet'},
'bunyi':{'Bayu':'BAH-yoo','Raka':'RAH-kah','Karam':'KAH-rahm','Gilang':'GEE-lahng, g keras','Sekar':'suh-KAR','Wulan':'WOO-lahn','Togar':'TOH-gar','Laras':'LAH-rahs','Elang':'uh-LAHNG','Lang':'LAHNG','Wirasakti':'wee-rah-SAHK-tee','Nusantara':'noo-sahn-TAH-rah','Pipit':'PEE-peet','Raja Ampat':'RAH-jah AHM-paht','Baju':'BAH-joo','Sajap':'SAH-jahp, dengan bunyi J, karena itu leluconnya','sayap':'SAH-yahp'}},open(M+'lafal-inggris.json','w'),ensure_ascii=False,indent=1)
F={}
for h in H:
    o={k:v for k,v in h['o'].items()};o['teks']=h['teks'];F.setdefault(h['d'],[]).append(o)
for d,P in F.items():
    os.makedirs(M+d+'/en',exist_ok=True);f=M+d+'/en/vo-paragraf.json'
    if os.path.exists(f):
        lama={o['berkas']:o.get('lafal') for o in json.load(open(f))['potongan']}
        for o in P:
            if lama.get(o['berkas']): o['lafal']=lama[o['berkas']]
    json.dump({'potongan':P},open(f,'w'),ensure_ascii=False,indent=1)
print({d:len(P) for d,P in F.items()})
