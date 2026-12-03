import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.spec.ts',
  use: { baseURL: 'http://127.0.0.1:4173/pawzzle/' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], hasTouch: true } },
    { name: 'webkit-iphone', use: { ...devices['iPhone 13'] } },
  ],
  webServer: [
    {
      command: 'npm run preview -- --base /pawzzle/ --host 127.0.0.1 --port 4173 --strictPort',
      url: 'http://127.0.0.1:4173/pawzzle/',
    },
    {
      command:
        'npm run preview -- dist-regression --base /pawzzle/ --host 127.0.0.1 --port 4174 --strictPort --outDir site',
      url: 'http://127.0.0.1:4174/pawzzle/',
    },
  ],
});
