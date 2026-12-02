import { expect, test } from '@playwright/test';
import { STORAGE_KEY } from '../src/board';

test('tap differito, doppio diretto, cancellazione e tastiera', async ({ page }) => {
  await page.clock.install();
  await page.goto('./');
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const first = page.getByRole('button', { name: /^Riga 1, colonna 1:/ });
  const second = page.getByRole('button', { name: /^Riga 1, colonna 2:/ });
  await expect(page.getByRole('group').getByRole('button')).toHaveCount(16);
  await first.tap();
  await page.clock.runFor(299);
  await expect(first).toHaveAccessibleName(/vuota$/);
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBeNull();
  await first.tap();
  await expect(first).toHaveAccessibleName(/impronta$/);
  await page.clock.runFor(300);
  await expect(first).toHaveAccessibleName(/impronta$/);
  await first.tap();
  await second.tap();
  await expect(first).toHaveAccessibleName(/vuota$/);
  await expect(second).toHaveAccessibleName(/vuota$/);
  await page.clock.runFor(300);
  await expect(second).toHaveAccessibleName(/croce$/);
  await second.press('Enter');
  await page.clock.runFor(300);
  await expect(second).toHaveAccessibleName(/vuota$/);
});

test('drag, pointercancel e multitouch non producono mosse', async ({ page }) => {
  await page.clock.install();
  await page.goto('./');
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const cell = page.getByRole('button', { name: /^Riga 1, colonna 1:/ });
  const box = (await cell.boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + 5);
  await page.mouse.down();
  await page.mouse.move(box.x + 25, box.y + 5);
  await page.mouse.move(box.x + 5, box.y + 5);
  await page.mouse.up();
  await page.clock.runFor(300);
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBeNull();
  await cell.evaluate((button) => {
    button.addEventListener('pointerdown', (event) => {
      button.dispatchEvent(new PointerEvent('pointercancel', {
        bubbles: true,
        pointerId: (event as PointerEvent).pointerId,
      }));
    }, { once: true });
  });
  await cell.tap();
  await page.clock.runFor(300);
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBeNull();
  await cell.evaluate((button) => {
    button.addEventListener('pointerdown', (event) => {
      const pointerId = (event as PointerEvent).pointerId + 100;
      window.dispatchEvent(new PointerEvent('pointerdown', { pointerId, pointerType: 'touch' }));
      window.addEventListener('pointerup', () => {
        window.dispatchEvent(new PointerEvent('pointerup', { pointerId, pointerType: 'touch' }));
      }, { once: true });
    }, { once: true });
  });
  await cell.tap();
  await page.clock.runFor(300);
  await expect(cell).toHaveAccessibleName(/vuota$/);
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBeNull();
});

test('precache sotto il percorso Pages, avvio offline e ripristino delle modifiche', async ({ page, context }) => {
  await page.goto('./');
  const cell = page.getByRole('button', { name: /^Riga 1, colonna 1:/ });
  await cell.tap();
  await expect(cell).toHaveAccessibleName(/croce$/);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys();
    const entries = await Promise.all(keys.map(async (key) => (await caches.open(key)).keys()));
    return entries.flat().map((entry) => new URL(entry.url).pathname);
  });
  expect(cached).toEqual(expect.arrayContaining([
    '/pawzzle/index.html',
    '/pawzzle/manifest.webmanifest',
    '/pawzzle/icons/paw-192.png',
    '/pawzzle/icons/paw-512.png',
    '/pawzzle/icons/apple-touch-icon.png',
  ]));
  await context.setOffline(true);
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto('./');
  const restored = reopened.getByRole('button', { name: /^Riga 1, colonna 1:/ });
  await expect(restored).toHaveAccessibleName(/croce$/);
  await restored.tap();
  await expect(restored).toHaveAccessibleName(/vuota$/);
  await reopened.reload();
  await expect(restored).toHaveAccessibleName(/vuota$/);
  expect(await reopened.evaluate((key) => JSON.parse(localStorage.getItem(key)!)[0], STORAGE_KEY))
    .toBe('empty');
});
