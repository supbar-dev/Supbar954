import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  worker: { format: 'es' },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Supbar954',
        short_name: 'Supbar954',
        display: 'standalone',
        orientation: 'any',
        background_color: '#1b1d22',
        theme_color: '#1b1d22',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      // the Giac engine is a ~14 MB wasm file: precache it so the app works offline
      workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2,wasm}'], maximumFileSizeToCacheInBytes: 30_000_000 },
    }),
  ],
});
