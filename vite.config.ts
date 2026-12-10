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
      workbox: {
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,webp,wav}'],
      },
      includeManifestIcons: false,
      includeAssets: ['fonts/nunito-sans-OFL.txt', 'backgrounds-manifest.json'],
      manifest: {
        name: 'Pawzzle',
        short_name: 'Pawzzle',
        lang: 'it',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#eee5dc',
        background_color: '#eee5dc',
        icons: [
          ...[192, 512].flatMap((size) =>
            (['any', 'maskable'] as const).map((purpose) => ({
              src: `icons/app-icon${purpose === 'maskable' ? '-maskable' : ''}-${size}.png`,
              sizes: `${size}x${size}`,
              type: 'image/png',
              purpose,
            })),
          ),
          { src: 'icons/app-icon-1024.png', sizes: '1024x1024', type: 'image/png', purpose: 'any' },
        ],
      },
    }),
  ],
  test: { include: ['tests/unit/**/*.test.{ts,js}'] },
});
