/* global localStorage, performance, requestAnimationFrame, Worker */
import { chromium, webkit } from '@playwright/test';
import { preview } from 'vite';
import { catalogV2 } from '../src/data/catalog-v2.ts';

const site = await preview({
  configFile: false,
  base: '/pawzzle/',
  preview: { host: '127.0.0.1', port: 4389, strictPort: true },
});

function distribution(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  return {
    n: sorted.length,
    median: sorted[Math.floor(sorted.length / 2)],
    p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
    max: sorted.at(-1),
  };
}

async function visibleFrame(locator) {
  await locator.waitFor();
  await locator.evaluate(async (element) => {
    await Promise.all(
      [...element.querySelectorAll('img'), ...(element.matches('img') ? [element] : [])].map(
        (image) => image.decode(),
      ),
    );
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      const runs = [];
      for (let i = 0; i < 7; i++) {
        const context = await browser.newContext({
          serviceWorkers: 'block',
          viewport: { width: 390, height: 844 },
        });
        try {
          await context.addInitScript(
            (ids) => {
              Worker.prototype.postMessage = () => {};
              localStorage.setItem(
                'pawzzle.savegame',
                JSON.stringify({
                  schemaVersion: 4,
                  catalogVersion: 2,
                  completedLevelIds: ids,
                  availableHints: 10,
                  session: null,
                }),
              );
            },
            catalogV2.map(({ id }) => id),
          );
          const page = await context.newPage();
          const scene = page.locator('.ambient-scene');
          const start = performance.now();
          await page.goto('http://127.0.0.1:4389/pawzzle/', { waitUntil: 'commit' });
          await visibleFrame(scene);
          const initial = performance.now() - start;
          async function measure(action, locator) {
            const start = performance.now();
            await action();
            await visibleFrame(locator);
            return performance.now() - start;
          }
          async function click(name) {
            await page.getByRole('button', { name, exact: true }).click();
          }
          const collection = await measure(
            () => click('La mia collezione'),
            page.locator('.ambient-cards'),
          );
          const firstPreview = await measure(
            () => click('Anteprima · Orizzonte orbitale'),
            page.locator('.ambient-art'),
          );
          const select = await measure(
            () => click('Usa questo sfondo'),
            page.getByRole('button', { name: 'Sfondo in uso' }),
          );
          await click('Indietro');
          const showSelection = await measure(() => click('Torna alla Home'), scene);
          const matches = await scene.getAttribute('src');
          if (!matches?.includes('orizzonte-orbitale')) throw new Error('Selezione non applicata');
          runs.push({ initial, collection, firstPreview, select, showSelection });
        } finally {
          await context.close();
        }
      }
      console.log(
        JSON.stringify({
          engine: engine.name(),
          version: browser.version(),
          ...Object.fromEntries(
            Object.keys(runs[0]).map((key) => [key, distribution(runs.map((run) => run[key]))]),
          ),
        }),
      );
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((resolve) => site.httpServer.close(resolve));
}
