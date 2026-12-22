import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// Satu file HTML: gampang dibuka di HP sekarang, dan dibungkus Capacitor nanti.
export default defineConfig({ base: './', plugins: [viteSingleFile()] })
