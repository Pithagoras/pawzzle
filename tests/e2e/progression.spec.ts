import { useLegacyCatalogFixture } from './legacy-catalog-fixture';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { catalog } from '../../src/data/catalog';
import { newSession } from '../../src/application/progression';
import type { Profile } from '../../src/application/progression';
import { profileKey } from '../../src/infrastructure/profile-storage';

useLegacyCatalogFixture();

async function open(page: Page) {
  await page.clock.install();
  await page.goto('./');
  await page.clock.pauseAt(new Date(Date.now() + 1000));
}

function board(page: Page) {
  return page.getByRole('group', { name: /Tabellone/ }).getByRole('button');
}

async function pair(cell: Locator) {
  await cell.tap();
  await cell.tap();
}

async function saved(page: Page): Promise<Profile> {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey);
}

test('riprende Prova dalla Home offline, avanza una sola volta e riprova dopo la sconfitta', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await expect(page.getByText('0 puzzle completati')).toBeVisible();
  const next = page.getByRole('button', { name: /Continua/ });
  await next.click();
  const cells = board(page);
  await page.getByRole('button', { name: 'Prova' }).click();
  await pair(cells.nth(1));
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await next.click();
  await expect(cells.nth(1)).toHaveAccessibleName(/impronta \(ipotesi\)/);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(cells.nth(1)).toHaveAccessibleName(/vuota$/);
  for (const index of catalog[0].solution) await pair(cells.nth(index));
  await page.getByRole('button', { name: 'Conferma' }).click();
  await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
  expect((await saved(page)).completedLevelIds).toEqual(['LEVEL_001']);
  await page.getByRole('button', { name: 'Prossimo livello' }).click();
  await expect(page.getByText('Livello 2', { exact: true })).toBeVisible();
  const wrong = Array.from({ length: 36 }, (_, i) => i)
    .filter((i) => !catalog[1].solution.includes(i))
    .slice(0, 3);
  for (let attempt = 0; attempt < 2; attempt++) {
    for (const index of wrong) await pair(cells.nth(index));
    await expect(page.getByRole('heading', { name: 'Vite esaurite' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ricomincia' })).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Torna alla Home' })).toBeInViewport();
    if (attempt === 0) await page.getByRole('button', { name: 'Ricomincia' }).click();
  }
  await page.reload();
  await expect(page.getByText('1 puzzle completato')).toBeVisible();
  await expect(next).toHaveAccessibleName('Continua Livello 2');
  await next.click();
  await expect(page.getByRole('img', { name: 'Vite residue: 3 su 3' })).toBeVisible();
  expect((await saved(page)).completedLevelIds).toEqual(['LEVEL_001']);
  expect((await saved(page)).session?.game.errors).toBe(0);
});

test('il timer sospende Home e background, conserva il tempo al reload e si ferma all’esito', async ({
  page,
}) => {
  await open(page);
  const next = page.getByRole('button', { name: /Continua/ });
  await page.clock.runFor(10000);
  await next.click();
  await page.clock.runFor(5200);
  const first = (await saved(page)).session!.elapsedMs;
  expect(first).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Prova' }).click();
  await page.clock.runFor(800);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pagehide'));
  });
  expect((await saved(page)).session!.elapsedMs).toBe(6000);
  await page.clock.runFor(20000);
  expect((await saved(page)).session!.elapsedMs).toBe(6000);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pageshow'));
  });
  await page.clock.runFor(1000);
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  expect((await saved(page)).session!.elapsedMs).toBe(7000);
  await page.clock.runFor(12000);
  await page.reload();
  await next.click();
  expect((await saved(page)).session!.elapsedMs).toBe(7000);
  await page.clock.runFor(2000);
  for (const index of catalog[0].solution) await pair(board(page).nth(index));
  await page.getByRole('button', { name: 'Conferma' }).click();
  await expect(page.getByText('0:09', { exact: true })).toBeVisible();
  await page.clock.runFor(20000);
  expect((await saved(page)).session!.elapsedMs).toBe(9000);
});

test('su mobile conclude il catalogo statico e rende disponibile il livello 11 al reload', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const last = catalog.at(-1)!;
  await page.addInitScript(() => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => (sessionStorage.getItem('resume-after-win') ? 'visible' : 'hidden'),
    });
    const fill = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (buffer) => {
      if (buffer instanceof Uint32Array && buffer.length === 1) {
        buffer[0] = 20261204;
        return buffer;
      }
      return fill(buffer);
    };
  });
  await page.addInitScript(
    ({ key, completedLevelIds, session }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ schemaVersion: 1, completedLevelIds, session }));
      }
    },
    {
      key: profileKey,
      completedLevelIds: catalog.slice(0, -1).map(({ id }) => id),
      session: newSession(last),
    },
  );
  await open(page);
  await expect(page.getByRole('button', { name: 'Continua Livello 10' })).toBeVisible();
  await page.getByRole('button', { name: /Continua/ }).click();
  await expect(board(page)).toHaveCount(100);
  const home = page.getByRole('button', { name: 'Home', exact: true });
  await home.scrollIntoViewIfNeeded();
  await expect(home).toBeInViewport();
  const grid = page.getByRole('group', { name: /Tabellone/ });
  await grid.scrollIntoViewIfNeeded();
  const bounds = await grid.boundingBox();
  for (const index of last.solution) await pair(board(page).nth(index));
  await expect(page.getByText('Livello 10', { exact: true })).toBeVisible();
  await expect(page.getByText('Livello completato', { exact: true })).toBeVisible();
  expect(await grid.boundingBox()).toEqual(bounds);
  await expect(grid.locator('button:disabled')).toHaveCount(100);
  const cards = page.locator('.flow-stats > div');
  await expect(cards).toHaveCount(3);
  const firstCard = (await cards.nth(0).boundingBox())!;
  const secondCard = (await cards.nth(1).boundingBox())!;
  expect(firstCard).toMatchObject({
    y: secondCard.y,
    height: secondCard.height,
  });
  expect(Math.abs(firstCard.width - secondCard.width)).toBeLessThan(0.1);
  expect(firstCard.y + firstCard.height).toBeLessThanOrEqual(bounds!.y);
  await expect(page.locator('.victory-details .flow-stats')).toHaveCount(0);
  await expect(page.getByText('Preparazione del prossimo puzzle')).toBeVisible();
  await page.evaluate(() => {
    sessionStorage.setItem('resume-after-win', '1');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.runFor(1);
  await expect(page.getByRole('button', { name: 'Prossimo livello' })).toBeVisible({
    timeout: 15000,
  });
  expect(await grid.boundingBox()).toEqual(bounds);
  await expect(page.getByRole('button', { name: 'Torna alla Home' })).toBeVisible();
  await page.getByRole('button', { name: 'Torna alla Home' }).click();
  await page.reload();
  await expect(page.getByText('10 puzzle completati')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continua Livello 11' })).toBeVisible();
  expect((await saved(page)).completedLevelIds).toEqual(catalog.map(({ id }) => id));
});

for (const [size, width, height] of [
  [6, 320, 568],
  [7, 375, 667],
  [8, 390, 844],
  [9, 414, 896],
  [10, 390, 844],
]) {
  test(`vittoria compatta su griglia ${size}×${size} a ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const puzzle = catalog.find((entry) => entry.size === size)!;
    const session = newSession(puzzle);
    for (const index of puzzle.solution.slice(0, -1)) session.game.board[index] = 'paw';
    await page.addInitScript(
      ({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)),
      {
        key: profileKey,
        profile: {
          schemaVersion: 1,
          completedLevelIds: catalog.slice(0, puzzle.level - 1).map(({ id }) => id),
          session,
        },
      },
    );
    await open(page);
    await page.getByRole('button', { name: /Continua/ }).click();
    const grid = page.getByRole('group', { name: /Tabellone/ });
    const instructions = (await page.locator('.game-board-context').boundingBox())!;
    const before = await grid.boundingBox();
    const screen = page.locator('main.game');
    const normal = (await screen.boundingBox())!.height;
    await pair(board(page).nth(puzzle.solution.at(-1)!));
    await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
    expect(await grid.boundingBox()).toEqual(before);
    const stats = (await page.locator('.flow-stats').boundingBox())!;
    expect(stats.y).toBeGreaterThanOrEqual(instructions.y);
    expect(stats.y + stats.height).toBeLessThanOrEqual(instructions.y + instructions.height);
    expect((await screen.boundingBox())!.height).toBeLessThanOrEqual(normal);
    await expect(grid.locator('button:disabled')).toHaveCount(size ** 2);
    const home = page.getByRole('button', { name: 'Torna alla Home' });
    expect((await home.boundingBox())!.y).toBeGreaterThanOrEqual(before!.y + before!.height);
    if (puzzle.level < catalog.length) {
      await expect(page.getByRole('button', { name: 'Prossimo livello' })).toBeVisible();
    }
  });
}

test('una partita migrata mostra il tempo complessivo come non disponibile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const first = catalog[0];
  const { game } = newSession(first);
  for (const index of first.solution.slice(0, -1)) game.board[index] = 'paw';
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: `pawzzle.core.${first.id}.v3`,
    raw: JSON.stringify({ schemaVersion: 3, ...game, trial: null }),
  });
  await open(page);
  await page.getByRole('button', { name: /Continua/ }).click();
  const grid = page.getByRole('group', { name: /Tabellone/ });
  const bounds = await grid.boundingBox();
  await page.clock.runFor(3000);
  await pair(board(page).nth(first.solution.at(-1)!));
  await expect(page.getByText('Non disponibile', { exact: true })).toBeVisible();
  expect(await grid.boundingBox()).toEqual(bounds);
  expect((await saved(page)).session).toMatchObject({ elapsedMs: 3000, hasUnknownPriorTime: true });
});
