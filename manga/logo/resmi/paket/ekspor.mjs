import {writeFileSync as save, mkdirSync, copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {dirname} from 'node:path'
const exec=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit'})
process.chdir(import.meta.dirname)
const navy='#050D2E', gold='#FFBC09', orange='#FF790B', cream='#FFF1CB'
// Kontur pada bidang 2172 × 724. Setiap pasangan koordinat menyatakan satu titik.
const amber=[
[424,328,680,118,774,118,746,328,666,328,674,283,565,283,511,328],
[614,236,700,164,691,236],
[760,328,862,118,936,118,972,216,1110,118,1194,118,1093,328,1013,328,1072,215,944,311,893,215,837,328],
[1118,328,1228,118,1414,118,1445,147,1415,199,1368,219,1401,239,1364,306,1327,328],
[1280,164,1366,164,1347,201,1261,201],[1241,240,1331,240,1311,278,1221,278],
[1376,328,1482,118,1709,118,1685,162,1542,162,1522,200,1650,200,1626,243,1500,243,1481,278,1632,278,1606,328],
[1632,328,1740,118,1932,118,1964,151,1927,222,1850,253,1903,328,1812,328,1764,254,1746,254,1706,328],
[1792,164,1885,164,1861,210,1769,210]]
const wing=[
[865,578,986,354,1062,354,994,488,1146,354,1182,354,1161,473,1274,354,1350,354,1165,578,1078,578,1104,460,965,578],
[1245,578,1374,354,1442,354,1322,578],
[1350,578,1470,354,1540,354,1577,470,1640,354,1708,354,1588,578,1519,578,1485,450,1418,578],
[1640,550,1732,379,1767,354,1965,354,1938,405,1797,405,1730,528,1828,528,1850,486,1782,486,1808,438,1938,438,1863,578,1665,578]]
const jet=[[277,606,484,379,551,354,962,354,911,441,741,485,879,479,841,543,645,543,363,606,329,606,660,478,670,527,838,369,714,409,600,409,640,446,307,606]]
const trail=[[497,606,653,561,837,551,792,606]]
const bits=[[190,504,16],[235,490,30],[269,539,26],[219,568,15],[306,466,28],[270,424,105],[342,395,87]].map(([x,y,w])=>[x,y,x+w,y,x+w,y+Math.min(w,10+(w<40?20:0)),x,y+Math.min(w,10+(w<40?20:0))])
function steps(a){
 let d='M'+a[0]+' '+a[1]
 for(let i=0;i<a.length;i+=2){
 const x=a[i],y=a[i+1],u=a[(i+2)%a.length],v=a[(i+3)%a.length],n=Math.max(1,Math.round(Math.min(Math.abs(u-x),Math.abs(v-y))/5))
 for(let j=1;j<=n;j++) d+='H'+Math.round(x+(u-x)*j/n)+'V'+Math.round(y+(v-y)*j/n)
 }
 return d+'Z'
}
const path=(a,c,y=0)=>`<path transform="translate(0 ${y})" fill="${c}" fill-rule="evenodd" d="${a.map(steps).join('')}"/>`
const grad=(id,a,b,c)=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".69" stop-color="${a}"/><stop offset=".69" stop-color="${b}"/><stop offset=".89" stop-color="${b}"/><stop offset=".89" stop-color="${c}"/></linearGradient>`
const defs='<defs>'+grad('a',cream,'#FFE4A1','#FFD374')+grad('b',orange,'#FF6505','#ED4804')+grad('c','#FFCA0A',gold,'#FFA400')+'</defs>'
function mark(c,small=false){return path(jet,c||'url(#c)')+path(trail,c||orange)+(small?'':path(bits,c||gold))}
function logo(c){return mark(c)+path(amber,c||'url(#a)')+(c?'':path(wing,'#870F18',24))+path(wing,c||'url(#b)')}
const group=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const rect=(w,h,c)=>`<rect width="${w}" height="${h}" fill="${c}"/>`
function icon(c,s=.99,small=false){return group(512-(small?618:590)*s,512-480*s,s,mark(c,small))}
function out(file,w,h,body,sizes=[],title='Amber Wing'){
 mkdirSync(dirname(file),{recursive:true})
 save(file+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>${title}</title>${defs}${body}</svg>`)
 for(const size of sizes)exec('inkscape',[file+'.svg','-w',String(size),'-o',file+(sizes.length>1?'-'+size:'')+'.png'])
}
for(const [name,c] of Object.entries({warna:'',putih:'#FFFFFF',hitam:'#000000',navy,gold})){
 out('logo/'+name,2172,724,logo(c),c?[4344]:[768,1536,4344,6516])
 out('lambang/'+name,1024,1024,icon(c,1.15),[2048],'Lambang Amber Wing')
}
out('ikon/aplikasi',1024,1024,rect(1024,1024,navy)+icon('',1.08),[180,192,512,1024])
out('ikon/maskable',1024,1024,rect(1024,1024,navy)+icon('',.93),[192,512])
out('ikon/android-foreground',1024,1024,icon('',.74),[432])
out('ikon/android-monochrome',1024,1024,icon('#FFFFFF',.74),[432])
out('ikon/favicon',1024,1024,rect(1024,1024,navy)+icon('',1.36,true),[16,32,48,64])
exec('convert',[...[16,32,48,64].map(n=>'ikon/favicon-'+n+'.png'),'ikon/favicon.ico'])
for(const [name,w,h] of [['google-play',1024,500],['sosial',1200,630],['sampul',1500,500],['splash',1920,1080],['splash-4k',3840,2160],['avatar',1080,1080],['story',1080,1920]]){
 const square=name==='avatar', tall=name==='story', wide=w/h>=3
 const bg=rect(w,h,navy)
 const scene=square?'':`<image xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="../senja.png" x="${tall?-4140:0}" width="${tall?5760:w}" height="${h}" preserveAspectRatio="xMaxYMid slice"/>`
 const art=square?group(28,28,1,icon('',1.05)):tall?group(0,122,w/2172,logo()):group(w*.015,h*.207,w*(wide?.66:.56)/2172,logo())
 out('media/'+name,w,h,bg+scene+art,[w])
}
exec('inkscape',['logo/hitam.svg','-o','logo/hitam.pdf'])
copyFileSync('lambang/warna.png','../logo-final-lambang.png')
for(const n of [180,192,512,1024]){
 const file='ikon/aplikasi-'+n+'.png'
 exec('convert',[file,'-alpha','off','PNG24:'+file])
}
