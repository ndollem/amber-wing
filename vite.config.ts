import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
/** kode game ditaruh di ujung halaman: layar pembuka di awal <body> tampil sementara sisanya masih diunduh atau dibaca */
const kodeDiAkhir = (): Plugin => ({
  name: 'kode-di-akhir', enforce: 'post',
  generateBundle(_, hasil) {
    for (const f of Object.values(hasil)) if (f.type === 'asset' && f.fileName === 'index.html') {
      const s = String(f.source), a = s.indexOf('<script type="module"'), b = s.indexOf('</script>', a) + 9, c = s.lastIndexOf('</body>')
      if (a > 0 && a < s.indexOf('<body') && c > b) f.source = s.slice(0, a) + s.slice(b, c) + s.slice(a, b) + '\n' + s.slice(c)
    }
  },
})
// Satu file HTML: gampang dibuka di HP sekarang, dan dibungkus Capacitor nanti.
export default defineConfig({ base: './', plugins: [viteSingleFile(), kodeDiAkhir()] })
