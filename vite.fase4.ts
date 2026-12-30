import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// Halaman usulan pesawat Fase 4, terpisah dari game: npm run fase4 -> dist-fase4/fase4.html
export default defineConfig({ base: './', publicDir: false, plugins: [viteSingleFile()], build: { outDir: 'dist-fase4', rollupOptions: { input: 'fase4.html' } } })
