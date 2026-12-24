import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// Halaman usulan bentuk pesawat, terpisah dari game: npm run pesawat -> dist-pesawat/pesawat.html
export default defineConfig({ base: './', publicDir: false, plugins: [viteSingleFile()], build: { outDir: 'dist-pesawat', rollupOptions: { input: 'pesawat.html' } } })
