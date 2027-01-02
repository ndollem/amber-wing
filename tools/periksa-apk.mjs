// Periksa APK jadi, bukan sumbernya: node tools/periksa-apk.mjs <apk>. Perlu ANDROID_HOME
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
const apk = process.argv[2], dir = `${process.env.ANDROID_HOME}/build-tools`, v = readdirSync(dir).filter(x => /^[\d.]+$/.test(x)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1), alat = (n, ...a) => execFileSync(`${dir}/${v}/${n}`, a, { encoding: 'utf8', maxBuffer: 1 << 26 })
const b = alat('aapt2', 'dump', 'badging', apk), m = alat('aapt2', 'dump', 'xmltree', apk, '--file', 'AndroidManifest.xml'), isi = execFileSync('unzip', ['-Z1', apk], { encoding: 'utf8' }).trim().split('\n'), salah = []
const harus = (apa, ya) => { console.log(`${ya ? 'OK   ' : 'SALAH'} ${apa}`); if (!ya) salah.push(apa) }
console.log(b.split('\n').filter(l => /^(package|minSdk|sdkVersion|targetSdk|uses-permission|application:|launchable)/.test(l)).join('\n')); console.log(`ukuran ${(statSync(apk).size / 1e6).toFixed(1)} MB, sha256 ${createHash('sha256').update(readFileSync(apk)).digest('hex')}`)
harus('nama paket io.github.ndollem.amberwing', b.includes("package: name='io.github.ndollem.amberwing'")); harus('nama Amber Wing', b.includes("application-label:'Amber Wing'"))
harus('izin hanya internet dan getar', [...b.matchAll(/uses-permission[^:]*: name='([^']+)'/g)].map(x => x[1].split('.').at(-1)).sort().join() === 'INTERNET,VIBRATE')
harus('mendatar, dua arah (sensorLandscape)', /screenOrientation\([^)]*\)=6/.test(m)); harus('kategori game', /appCategory\([^)]*\)=0/.test(m))
for (const f of ['index.html', 'manga/gerak/pemutar.js', 'audio/rising-hero.mp3']) harus(`ada assets/game/${f}`, isi.includes(`assets/game/${f}`))
harus('ikon senja dan lambang pembuka', ['ikon_latar', 'ikon_depan', 'pembuka_lambang'].every(n => isi.some(f => f.startsWith('res/') && f.includes(n)))); harus('layar pembuka game', execFileSync('unzip', ['-p', apk, 'assets/game/index.html'], { encoding: 'utf8', maxBuffer: 1 << 26 }).includes('class="pb-pipit"'))
harus('tombol Buka kokpit dan cutscene Persimpangan ada di kode gamenya', (h => h.includes('Buka kokpit') && h.includes('6.3-persimpangan'))(execFileSync('unzip', ['-p', apk, 'assets/game/index.html'], { encoding: 'utf8', maxBuffer: 1 << 26 })))
harus('tidak membawa cutscene', !isi.some(f => /assets\/.*\.webp$/.test(f)))
const html = execFileSync('unzip', ['-p', apk, 'assets/game/index.html'], { encoding: 'utf8', maxBuffer: 1 << 26 }); harus('alamat cutscene terpasang', html.includes(JSON.parse(readFileSync(new URL('../docs/bahan/halaman.json', import.meta.url))).situs.url.replace(/\/+$/, '')))
const t = alat('apksigner', 'verify', '--verbose', '--print-certs', apk); console.log(t.split('\n').filter(l => /Verified using v[23] |DN:|SHA-256 digest: /.test(l)).slice(0, 4).join('\n')); harus('ditandatangani kunci uji yang tetap', t.includes('CN=Amber Wing uji'))
process.exit(salah.length ? 1 : 0)
