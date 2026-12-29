import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// Halaman desain Fase 5, terpisah dari game: npm run fase5 -> dist-fase5/fase5.html
export default defineConfig({ base: './', publicDir: false, plugins: [viteSingleFile()], build: { outDir: 'dist-fase5', rollupOptions: { input: 'fase5.html' } } })
