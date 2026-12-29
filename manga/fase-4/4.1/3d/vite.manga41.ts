import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({ base: './', publicDir: false, plugins: [viteSingleFile()], build: { outDir: 'dist-m41', rollupOptions: { input: 'manga41.html' } } })
