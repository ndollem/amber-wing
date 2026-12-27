import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// Halaman usulan pesawat Fase 3, terpisah dari game: npm run fase3 -> dist-fase3/fase3.html
export default defineConfig({ base: './', publicDir: false, plugins: [viteSingleFile()], build: { outDir: 'dist-fase3', rollupOptions: { input: 'fase3.html' } } })
