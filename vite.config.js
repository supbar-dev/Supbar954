import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'));

// mode 'desktop' (npm run desktop) leaves out the service worker: the Windows app already has every file
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  worker: { format: 'es' },
  plugins: mode === 'desktop' ? [] : [
    VitePWA({
      registerType: 'prompt',   // the new version waits for the Update button in the top bar (src/update.js)
      manifest: {
        name: 'Supbar954',
        short_name: 'Supbar954',
        display: 'standalone',
        orientation: 'landscape',
        background_color: '#1b1d22',
        theme_color: '#1b1d22',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      // the Giac engine is a ~14 MB wasm file: precache it so the app works offline
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,wasm}'], maximumFileSizeToCacheInBytes: 30_000_000 },
    }),
  ],
}));
