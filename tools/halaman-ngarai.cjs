// Halaman yang langsung membuka mode ngarai, untuk diterbitkan sebagai artifact: node tools/halaman-ngarai.cjs <outDir>
// Jalankan `npm run build` dulu. Hasilnya tanpa kerangka html/head/body karena kerangkanya ditambahkan saat terbit; audio/ diterbitkan di sampingnya.
const fs = require('fs'), path = require('path'), out = process.argv[2]
const about = 'A low-resolution pixel-art 3D canyon flight prototype. Drag to steer a fighter jet through a winding river canyon with red trees under an amber sky, hold the brake for sharp bends, hold for afterburner, tap to bank sideways through the narrowest gap, follow the gates, and race for a best lap with three levels of wall assist. A time-trial arcade jet racing game.'
let s = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8')
s = s.replace(/<!doctype html>|<\/?(html|head|body)\b[^>]*>|<meta charset[^>]*>/gi, '')
  .replace(/<title>[^<]*<\/title>/, () => '<title>Ngarai Amber Wing</title>\n<meta name="mode-awal" content="ngarai">')
  .replace(/(<meta name="claude:search" content=")[^"]*/, (_, a) => a + about)
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'ngarai.html'), s.trim() + '\n')
