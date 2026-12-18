import { confirmMedals } from './next-level';
import { confirmRestart } from './confirm-restart';
import { useLegacyCatalogFixture } from './legacy-catalog-fixture';
import { expect, test } from '@playwright/test';
import { firstPuzzle } from '../../src/data/first-puzzle';
import { layouts } from '../fixtures/layouts';
import { expectRegionColors } from './region-colors';

useLegacyCatalogFixture();

test('croci normali, errore permanente, ripristino, sconfitta e reset', async ({ page }) => {
  await page.clock.install();
  await page.goto('./');
  await page.getByRole('button', { name: /Continua/ }).click();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const cells = page.getByRole('group', { name: 'Tabellone 6 per 6' }).getByRole('button');
  const reset = page.getByRole('button', { name: 'Ricomincia' });
  const lives = (remaining: number) =>
    page.getByRole('img', { name: `Vite residue: ${remaining} su 3` });
  async function doubleTap(index: number) {
    await cells.nth(index).tap();
    await cells.nth(index).tap();
  }
  async function drag(from: number, to: number) {
    const a = (await cells.nth(from).boundingBox())!;
    const b = (await cells.nth(to).boundingBox())!;
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.up();
  }
  await expect(cells).toHaveCount(36);
  await expect(cells.nth(1)).toHaveCSS('border-left-width', '0px');
  await expect(cells.nth(2)).toHaveCSS('border-left-width', '0px');
  const regionColor = (index: number) =>
    cells.nth(index).evaluate((cell) => getComputedStyle(cell, '::before').backgroundColor);
  expect(await regionColor(0)).toBe('rgb(238, 154, 84)');
  expect(await regionColor(1)).toBe('rgb(102, 179, 123)');
  await expect(page.getByRole('button', { name: 'Verifica' })).toHaveCount(0);
  await cells.nth(1).tap();
  await expect(cells.nth(1)).toHaveAccessibleName(/croce$/);
  await expect(lives(3)).toBeVisible();
  await page.clock.runFor(251);
  await doubleTap(0);
  await expect(cells.nth(0)).toHaveAccessibleName(/impronta$/);
  await expect(lives(3)).toBeVisible();
  await doubleTap(1);
  await expect(cells.nth(1)).toHaveAccessibleName(/croce di errore$/);
  await expect(cells.nth(1).locator('img')).toHaveAttribute('src', /error-cross|^data:/);
  await expect(lives(2)).toBeVisible();
  await expect(lives(2).locator('[data-spent]')).toHaveCount(1);
  await doubleTap(1);
  await expect(lives(2)).toBeVisible();
  await drag(2, 0);
  await expect(cells.nth(2)).toHaveAccessibleName(/croce$/);
  await expect(cells.nth(1)).toHaveAccessibleName(/croce di errore$/);
  await drag(2, 0);
  await expect(cells.nth(2)).toHaveAccessibleName(/vuota$/);
  await expect(cells.nth(1)).toHaveAccessibleName(/croce di errore$/);
  await drag(1, 3);
  await expect(cells.nth(3)).toHaveAccessibleName(/vuota$/);
  await expect(lives(2)).toBeVisible();

  await confirmRestart(page, false);
  await page.reload();
  await page.getByRole('button', { name: /Continua/ }).click();
  await expect(cells.nth(0)).toHaveAccessibleName(/impronta$/);
  await expect(cells.nth(1)).toHaveAccessibleName(/croce di errore$/);
  await doubleTap(1);
  await expect(lives(2)).toBeVisible();
  await expect(page.getByText('1 / 6 regioni completate')).toBeVisible();
  await doubleTap(2);
  await expect(lives(1)).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(cells.nth(3)).toBeEnabled();
  const geometry = await page.locator('.board').boundingBox();
  await doubleTap(3);
  await expect(page.getByRole('heading', { name: 'Vite esaurite' })).toBeVisible();
  expect(await page.locator('.board').boundingBox()).toEqual(geometry);
  await expect(lives(0)).toBeVisible();
  const stats = await page.locator('.game-result-slot .flow-stats').boundingBox();
  expect(stats!.y + stats!.height).toBeLessThan(geometry!.y);
  await expect(page.getByText('1/6', { exact: true })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!));
  expect(saved.session.game).toMatchObject({ status: 'lost', lives: 0, errors: 3 });
  expect(saved.session.game.board[3]).toBe('error-cross');
  await reset.click();
  await expect(lives(3)).toBeVisible();
  await expect(page.getByRole('button', { name: /: vuota$/ })).toHaveCount(36);
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(cells.nth(4)).toBeEnabled();
  await cells.nth(4).tap();
  await expect(cells.nth(4)).toHaveAccessibleName(/croce$/);
  await expect(lives(3)).toBeVisible();
  await confirmRestart(page);
  await expect(cells.nth(4)).toHaveAccessibleName(/vuota$/);
});

test('migra croci di errore immutabili senza penalità e conserva la copia originale', async ({
  page,
}) => {
  const key = `pawzzle.core.${firstPuzzle.id}`;
  const board = ['paw', 'paw', 'cross', ...Array(33).fill('empty')];
  const raw = JSON.stringify({
    schemaVersion: 1,
    board,
    errors: 4,
    completed: false,
    lastFailedPawSignature: null,
  });
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), { key, raw });
  await page.goto('./');
  await page.getByRole('button', { name: /Continua/ }).click();
  const cells = page.getByRole('group').getByRole('button');
  await expect(page.getByRole('status')).toContainText(
    'Le impronte errate sono diventate croci di errore permanenti.',
  );
  await expect(cells.nth(0)).toHaveAccessibleName(/impronta$/);
  const errorCross = cells.nth(1);
  await expect(errorCross).toHaveAccessibleName(/croce di errore$/);
  await expect(errorCross.locator('img')).toHaveAttribute('src', /error-cross|641B36/);
  await expect(cells.nth(2)).toHaveAccessibleName(/croce$/);
  await expect(page.getByRole('img', { name: 'Vite residue: 3 su 3' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /Continua/ }).click();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(errorCross).toHaveAccessibleName(/croce di errore$/);
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await errorCross.tap();
  await expect(errorCross).toHaveAccessibleName(/croce di errore$/);
  await page.clock.runFor(251);
  await errorCross.tap();
  await errorCross.tap();
  await expect(errorCross).toHaveAccessibleName(/croce di errore$/);
  async function drag(from: number, to: number) {
    const start = (await cells.nth(from).boundingBox())!;
    const end = (await cells.nth(to).boundingBox())!;
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2);
    await page.mouse.up();
  }
  await drag(2, 0);
  await expect(cells.nth(2)).toHaveAccessibleName(/vuota$/);
  await drag(2, 0);
  await expect(cells.nth(2)).toHaveAccessibleName(/croce$/);
  await drag(1, 3);
  await expect(cells.nth(3)).toHaveAccessibleName(/vuota$/);
  await expect(errorCross).toHaveAccessibleName(/croce di errore$/);
  await expect(page.getByRole('img', { name: 'Vite residue: 3 su 3' })).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe(raw);
});

test('mantiene posizione e marcature del tabellone alla vittoria e avanza solo su richiesta', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.clock.install();
  await page.goto('./');
  await page.getByRole('button', { name: /Continua/ }).click();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const grid = page.getByRole('group');
  const cells = grid.getByRole('button');
  await cells.nth(1).tap();
  await cells.nth(1).tap();
  await cells.nth(2).tap();
  await page.getByRole('button', { name: 'Aiuto 10' }).click();
  await page.getByRole('button', { name: /^Rivela impronta/ }).click();
  await page.getByRole('button', { name: 'Utilizza aiuto' }).click();
  for (const index of firstPuzzle.solution.slice(1, -1)) {
    await cells.nth(index).tap();
    await cells.nth(index).tap();
  }
  const last = cells.nth(firstPuzzle.solution.at(-1)!);
  await last.scrollIntoViewIfNeeded();
  const placement = await grid.boundingBox();
  const regionColors = await expectRegionColors(grid, 6);
  const before = await cells.evaluateAll((elements) =>
    elements.map((cell) => cell.getAttribute('aria-label')),
  );
  const boardHandle = await grid.elementHandle();
  await last.tap();
  await last.tap();
  await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
  await page.locator('.score-dialog').click();
  await confirmMedals(page);
  await expect(page.getByText('Livello completato', { exact: true })).toBeVisible();
  expect(await grid.boundingBox()).toEqual(placement);
  expect(await expectRegionColors(grid, 6)).toEqual(regionColors);
  expect(await grid.evaluate((element, old) => element === old, boardHandle)).toBe(true);
  await expect(grid.locator('button:disabled')).toHaveCount(36);
  const after = await cells.evaluateAll((elements) =>
    elements.map((cell) => cell.getAttribute('aria-label')),
  );
  expect(after).toEqual(
    before.map((label, index) =>
      label?.replace(/: vuota$/, index === firstPuzzle.solution.at(-1) ? ': impronta' : ': croce'),
    ),
  );
  await expect(cells.nth(0)).toHaveAccessibleName(/impronta rivelata$/);
  await expect(cells.nth(1)).toHaveAccessibleName(/croce di errore$/);
  await expect(cells.nth(2)).toHaveAccessibleName(/croce$/);
  for (const index of [0, 1, 2, firstPuzzle.solution.at(-1)!]) {
    await expect(cells.nth(index).locator('img')).toBeVisible();
  }
  await expect(page.getByLabel('Contatori')).toHaveCount(0);
  await expect(page.locator('.game-instructions')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ricomincia' })).toHaveCount(0);
  const next = page.getByRole('button', { name: 'Prossimo livello' });
  await next.dispatchEvent('click', { detail: 1 });
  await page.clock.runFor(60000);
  await confirmMedals(page);
  await expect(page.getByRole('heading', { name: 'Livello completato' })).toBeVisible();
  await expect(page.getByRole('group', { name: /Tabellone 6 per 6/ })).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.home-continue')).toHaveAccessibleName('Continua Livello 2');
  await page.getByRole('button', { name: /Continua/ }).click();
  await expect(page.getByText('Livello 2', { exact: true })).toBeVisible();
});

for (const { size } of layouts) {
  test(`fixture ${size}×${size} su viewport mobile`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(`http://127.0.0.1:4174/pawzzle/?fixture=${size}`);

    await page.getByRole('button', { name: /Continua/ }).click();
    const grid = page.getByRole('group', { name: `Tabellone ${size} per ${size}` });
    const cells = grid.getByRole('button');
    await expect(cells).toHaveCount(size ** 2);
    await expect(grid).toHaveCSS('gap', '2px');
    await expect(grid).toHaveCSS('background-color', 'rgb(255, 253, 248)');
    await expect(grid).toHaveCSS('border-top-width', '0px');
    await expect(cells.nth(size)).toHaveCSS('border-top-width', '0px');
    await expect(cells.nth(1)).toHaveCSS('border-left-width', '0px');
    const firstCell = cells.first();
    const initialBounds = await firstCell.boundingBox();
    const initialGrid = await grid.boundingBox();
    async function checkCellAppearance() {
      expect(await firstCell.boundingBox()).toEqual(initialBounds);
      expect(await grid.boundingBox()).toEqual(initialGrid);
      expect(
        await firstCell.evaluate((cell) => {
          const { left, top, right, bottom } = cell.getBoundingClientRect();
          return {
            radius: getComputedStyle(cell, '::before').borderRadius,
            squareHitArea: [left + 0.25, right - 0.25].every((x) =>
              [top + 0.25, bottom - 0.25].every((y) => document.elementFromPoint(x, y) === cell),
            ),
          };
        }),
      ).toEqual({ radius: '6px', squareHitArea: true });
    }
    await checkCellAppearance();
    const normalColors = await expectRegionColors(grid, size);
    await page.getByRole('button', { name: 'Prova' }).click();
    // Actionability may scroll to the commands on this short viewport.
    // Restore the scroll offset before comparing viewport-relative hit areas.
    await page.evaluate(() => window.scrollTo(0, 0));
    await checkCellAppearance();
    expect(await expectRegionColors(grid, size)).toEqual(normalColors);
    await page.getByRole('button', { name: 'Annulla' }).click();
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    await firstCell.tap({ position: { x: 1, y: 1 } });
    await expect(firstCell).toHaveAccessibleName(/croce$/);
    await page.clock.runFor(251);
    await firstCell.tap({ position: { x: 1, y: 1 } });
    await expect(firstCell).toHaveAccessibleName(/vuota$/);
    if (size !== 10) return;
    expect(
      await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        viewportWidth: innerWidth,
        viewportHeight: innerHeight,
      })),
    ).toEqual({ width: 320, viewportWidth: 320, viewportHeight: 568 });
    await expect(grid).toBeInViewport({ ratio: 1 });
    expect((await grid.boundingBox())?.width).toBe(296);
    const last = cells.nth(99);
    await last.tap();
    await expect(last).toHaveAccessibleName(/croce$/);
    await last.tap();
    await expect(last).toHaveAccessibleName(/impronta$/);
    const first = (await cells.nth(0).boundingBox())!;
    const ninth = (await cells.nth(8).boundingBox())!;
    const y = first.y + first.height / 2;
    await page.mouse.move(first.x + first.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(ninth.x + ninth.width / 2, y);
    await page.mouse.up();
    for (let index = 0; index < 9; index++)
      await expect(cells.nth(index)).toHaveAccessibleName(/croce$/);
    await page.mouse.move(first.x + first.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(ninth.x + ninth.width / 2, y);
    await page.mouse.up();
    for (let index = 0; index < 9; index++)
      await expect(cells.nth(index)).toHaveAccessibleName(/vuota$/);
    await expect(last).toHaveAccessibleName(/impronta$/);
  });
}
