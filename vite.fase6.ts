import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// Halaman desain Fase 6, terpisah dari game: npm run fase6 -> dist-fase6/fase6.html
export default defineConfig({ base: './', publicDir: false, plugins: [viteSingleFile()], build: { outDir: 'dist-fase6', rollupOptions: { input: 'fase6.html' } } })
