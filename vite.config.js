import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'pocki',
        short_name: 'pocki',
        description: 'Track the money you didn’t spend',
        theme_color: '#F2EDE3',
        background_color: '#F2EDE3',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
          {
            src: 'icon-maskable.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        /*
         * The cutout stack (onnxruntime-web plus its ~24 MB WASM build) is
         * deliberately kept out of the precache: install would stall on it,
         * and a user who never takes a photo never needs it. It is cached on
         * first use instead, after which stickers work offline.
         */
        globPatterns: ['**/*.{js,css,html,svg,woff,woff2}'],
        globIgnores: ['**/ort*', '**/*.wasm'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              /\/assets\/ort/.test(url.pathname) || url.pathname.endsWith('.wasm'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'pocki-cutout-runtime',
              expiration: { maxEntries: 16, maxAgeSeconds: 60 * 60 * 24 * 90 },
              cacheableResponse: { statuses: [0, 200] },
              rangeRequests: true,
            },
          },
          {
            // Model weights, served from the background-removal CDN.
            urlPattern: ({ url }) => url.hostname.endsWith('staticimgly.com'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'pocki-cutout-model',
              expiration: { maxEntries: 32, maxAgeSeconds: 60 * 60 * 24 * 90 },
              cacheableResponse: { statuses: [0, 200] },
              rangeRequests: true,
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
  },
});
