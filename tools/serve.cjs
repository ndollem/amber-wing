// Server statis kecil untuk dist/, dipakai alat uji (fetch audio tidak jalan lewat file://)
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../dist')
const type = { '.html': 'text/html', '.mp3': 'audio/mpeg' }
module.exports = () => new Promise(ok => { const s = http.createServer((q, r) => {
  const f = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html'))
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': type[path.extname(f)] || 'application/octet-stream' }); r.end(d) })
}).listen(0, () => ok({ url: `http://localhost:${s.address().port}/`, close: () => { s.close(); s.closeAllConnections() } })) })
