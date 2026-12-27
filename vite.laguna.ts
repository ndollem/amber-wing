import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// Halaman usulan laguna 2.3, terpisah dari game: npm run laguna -> dist-laguna/laguna.html
export default defineConfig({ base: './', publicDir: false, plugins: [viteSingleFile()], build: { outDir: 'dist-laguna', rollupOptions: { input: 'laguna.html' } } })
