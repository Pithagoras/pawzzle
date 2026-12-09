import { chromium } from 'playwright';
import { preview } from 'vite';
import { performance } from 'node:perf_hooks';

const site = await preview({
  base: '/pawzzle/',
  preview: { host: '127.0.0.1', port: 4193, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch();
  const results = [];
  for (const seed of [20261241, 20261242]) {
    for (const waitForReserve of [false, true]) {
      const context = await browser.newContext();
      await context.addInitScript((seed) => {
        const key = 'pawzzle.savegame';
        if (globalThis.localStorage.getItem(key)) return;
        globalThis.localStorage.setItem(
          key,
          JSON.stringify({
            schemaVersion: 4,
            catalogVersion: 2,
            availableHints: 10,
            session: null,
            completedLevelIds: Array.from(
              { length: 10 },
              (_, i) => 'LEVEL_' + String(i + 1).padStart(3, '0'),
            ),
            procedural: {
              curveVersion: 3,
              seed,
              completed: 0,
              active: null,
              reserve: [],
              recent: [],
              search: null,
            },
          }),
        );
      }, seed);
      const page = await context.newPage();
      const start = performance.now();
      await page.goto('http://127.0.0.1:4193/pawzzle/');
      if (waitForReserve) {
        await page.waitForFunction(
          () =>
            JSON.parse(globalThis.localStorage.getItem('pawzzle.savegame')).procedural.reserve
              .length === 5,
        );
      }
      const reserveMs = waitForReserve ? performance.now() - start : null;
      const startAssignment = performance.now();
      await page.getByRole('button', { name: /Continua/ }).click();
      await page.getByRole('group', { name: /Tabellone/ }).waitFor();
      results.push({
        seed,
        waitForReserve,
        reserveMs,
        assignmentMs: performance.now() - startAssignment,
      });
      await context.close();
    }
  }
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser?.close();
  await new Promise((resolve) => site.httpServer.close(resolve));
}
