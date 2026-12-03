import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      injectRegister: null,
      registerType: 'prompt',
      workbox: { clientsClaim: true },
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Pawzzle',
        short_name: 'Pawzzle',
        lang: 'it',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#f5f2ea',
        background_color: '#f5f2ea',
        icons: [
          { src: 'icons/paw-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/paw-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  test: { include: ['tests/unit/**/*.test.{ts,js}'] },
});
