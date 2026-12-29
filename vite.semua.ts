import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// Halaman semua desain Fase 1 sampai 6: npm run semua -> dist-semua/index.html dan dist-semua/gambar/
export default defineConfig({ base: './', publicDir: false, plugins: [viteSingleFile()], build: { outDir: 'dist-semua', emptyOutDir: false, rollupOptions: { input: 'semua.html' } } })
