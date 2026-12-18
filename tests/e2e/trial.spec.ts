import { confirmMedals } from './next-level';
import { useLegacyCatalogFixture } from './legacy-catalog-fixture';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { firstPuzzle } from '../../src/data/first-puzzle';

useLegacyCatalogFixture();

async function openGame(page: Page) {
  await page.clock.install();
  await page.goto('./');
  await page.getByRole('button', { name: /Continua/ }).click();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const cells = page.getByRole('group', { name: 'Tabellone 6 per 6' }).getByRole('button');
  await expect(cells).toHaveCount(36);
  return cells;
}

async function doubleTap(cell: Locator) {
  await cell.tap();
  await cell.tap();
}

test('livello e banner mantengono il tabellone fermo a 320 pixel', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const cells = await openGame(page);
  const board = page.getByRole('group', { name: 'Tabellone 6 per 6' });
  const normal = page.locator('.game-mode').filter({ hasText: /^MODALITÀ NORMALE×[1-5]$/ });
  const trial = page.locator('.game-mode').filter({ hasText: /^MODALITÀ PROVA×[1-5]$/ });
  const level = page.getByText(`Livello ${firstPuzzle.level}`, { exact: true });
  const background = page.locator('html');
  await expect(level).toBeVisible();
  await expect(background).toHaveCSS('background-color', 'rgb(238, 229, 220)');
  const documentBounds = (locator: Locator) =>
    locator.evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x: x + scrollX, y: y + scrollY, width, height };
    });
  const boardBounds = await documentBounds(board);
  const bannerBounds = await documentBounds(normal);
  await page.getByRole('button', { name: 'Prova' }).click();
  await expect(trial).toBeVisible();
  await expect(level).toBeVisible();
  await expect(background).toHaveCSS('background-color', 'rgb(241, 231, 250)');
  await expect(trial).toHaveCSS('background-color', 'rgb(100, 61, 143)');
  expect(await documentBounds(trial)).toEqual(bannerBounds);
  expect(await documentBounds(board)).toEqual(boardBounds);
  await doubleTap(cells.nth(1));
  await expect(cells.nth(1)).toHaveAccessibleName(/impronta \(ipotesi\)$/);
  await page.getByRole('button', { name: 'Annulla' }).click();
  await expect(normal).toBeVisible();
  await expect(background).toHaveCSS('background-color', 'rgb(238, 229, 220)');
  expect(await documentBounds(normal)).toEqual(bannerBounds);
  expect(await documentBounds(board)).toEqual(boardBounds);
});

test('ipotesi isolate, undo di tap e doppio, croci rosse protette e annullamento', async ({
  page,
}) => {
  const cells = await openGame(page);
  await doubleTap(cells.nth(0));
  await doubleTap(cells.nth(1));
  await page.getByRole('button', { name: 'Prova' }).click();
  await expect(page.getByText('MODALITÀ PROVA', { exact: true })).toBeVisible();
  const undo = page.getByRole('button', { name: 'Undo' });
  await expect(undo).toBeDisabled();
  await cells.nth(1).tap();
  await expect(cells.nth(1)).toHaveAccessibleName(/croce di errore$/);
  await expect(cells.nth(1)).not.toHaveAttribute('data-hypothesis');
  await expect(undo).toBeDisabled();

  await cells.nth(0).tap();
  await expect(cells.nth(0)).toHaveAccessibleName(/vuota \(ipotesi\)$/);
  await expect(cells.nth(0)).toHaveAttribute('data-hypothesis', 'true');
  await cells.nth(0).tap();
  await expect(cells.nth(0)).toHaveAccessibleName(/impronta$/);
  await expect(undo).toBeDisabled();

  await cells.nth(0).tap();
  await cells.nth(2).tap();
  await expect(cells.nth(2)).toHaveAccessibleName(/croce \(ipotesi\)$/);
  await cells.nth(2).tap();
  await expect(cells.nth(2)).toHaveAccessibleName(/impronta \(ipotesi\)$/);
  await expect(page.getByRole('img', { name: 'Vite residue: 2 su 3' })).toBeVisible();
  await undo.click();
  await expect(cells.nth(2)).toHaveAccessibleName(/vuota$/);
  await expect(cells.nth(0)).toHaveAccessibleName(/vuota \(ipotesi\)$/);
  await undo.click();
  await expect(cells.nth(0)).toHaveAccessibleName(/impronta$/);
  await expect(undo).toBeDisabled();

  await doubleTap(cells.nth(2));
  await page.getByRole('button', { name: 'Annulla' }).click();
  await expect(cells.nth(2)).toHaveAccessibleName(/vuota$/);
  await expect(cells.nth(0)).toHaveAccessibleName(/impronta$/);
  await expect(cells.nth(1)).toHaveAccessibleName(/croce di errore$/);
  await expect(page.getByRole('img', { name: 'Vite residue: 2 su 3' })).toBeVisible();
  await page.getByRole('button', { name: 'Prova' }).click();
  await expect(undo).toBeDisabled();
});

test('undo multiplo offline dopo reload, incluso un trascinamento interrotto', async ({
  page,
  context,
}) => {
  const cells = await openGame(page);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Prova' }).click();
  await doubleTap(cells.nth(6));
  const a = (await cells.nth(0).boundingBox())!;
  const b = (await cells.nth(1).boundingBox())!;
  const c = (await cells.nth(2).boundingBox())!;
  const y = a.y + a.height / 2;
  await page.mouse.move(a.x + a.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, y);
  await expect(cells.nth(1)).toHaveAccessibleName(/croce \(ipotesi\)$/);
  await page.mouse.move(c.x + c.width / 2, y);
  await expect(cells.nth(2)).toHaveAccessibleName(/croce \(ipotesi\)$/);
  await page.mouse.move(c.x + c.width / 2, a.y - 5);
  await page.mouse.up();

  await page.reload();
  await page.getByRole('button', { name: /Continua/ }).click();
  const banner = page.locator('.game-mode').filter({ hasText: /^MODALITÀ PROVA×[1-5]$/ });
  await expect(banner).toBeVisible();
  await expect(banner).toHaveCSS('background-color', 'rgb(100, 61, 143)');
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(241, 231, 250)');
  await expect(cells.nth(6)).toHaveAccessibleName(/impronta \(ipotesi\)$/);
  const undo = page.getByRole('button', { name: 'Undo' });
  await undo.click();
  for (const index of [0, 1, 2]) await expect(cells.nth(index)).toHaveAccessibleName(/vuota$/);
  await expect(cells.nth(6)).toHaveAccessibleName(/impronta \(ipotesi\)$/);
  await undo.click();
  await expect(cells.nth(6)).toHaveAccessibleName(/vuota$/);
  await expect(undo).toBeDisabled();
  await expect(page.getByRole('img', { name: 'Vite residue: 3 su 3' })).toBeVisible();
});

test('la conferma completa il puzzle senza anticipare la vittoria', async ({ page }) => {
  const cells = await openGame(page);
  const start = page.getByRole('button', { name: 'Prova' });
  await start.click();
  for (const index of firstPuzzle.solution) await doubleTap(cells.nth(index));
  await expect(page.getByText('0 / 6 regioni completate')).toBeVisible();
  await expect(page.getByText('Ben fatto!')).toHaveCount(0);
  await page.getByRole('button', { name: 'Conferma' }).click();
  await expect(page.getByText('Ben fatto!')).toBeVisible();
  await page.locator('.score-dialog').tap();
  await confirmMedals(page);
  await expect(page.getByText('Livello 1', { exact: true })).toBeVisible();
  await expect(page.getByText('Livello completato', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('group', { name: /Tabellone/ }).locator('button:disabled'),
  ).toHaveCount(36);
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await expect(page.getByRole('button', { name: /Continua Livello 2/ })).toBeVisible();
});

test('la conferma converte gli errori e applica la sconfitta in un solo passaggio', async ({
  page,
}) => {
  const cells = await openGame(page);
  const start = page.getByRole('button', { name: 'Prova' });
  const confirm = page.getByRole('button', { name: 'Conferma' });
  await start.click();
  await doubleTap(cells.nth(1));
  await confirm.click();
  await expect(cells.nth(1)).toHaveAccessibleName(/croce di errore$/);
  await expect(page.getByRole('img', { name: 'Vite residue: 2 su 3' })).toBeVisible();
  await start.click();
  for (const index of [2, 3, 4]) await doubleTap(cells.nth(index));
  await expect(page.getByText('Vite esaurite')).toHaveCount(0);
  await expect(page.getByRole('img', { name: 'Vite residue: 2 su 3' })).toBeVisible();
  const grid = page.getByRole('group', { name: 'Tabellone 6 per 6' });
  const placement = await grid.boundingBox();
  await confirm.click();
  await expect(page.getByText('Vite esaurite')).toBeVisible();
  await expect(page.getByText(`Livello ${firstPuzzle.level}`, { exact: true })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!));
  expect(saved.session.game).toMatchObject({ status: 'lost', lives: 0, errors: 4 });
  for (const index of [1, 2, 3, 4]) expect(saved.session.game.board[index]).toBe('error-cross');
  expect(saved.session.trial).toBeNull();
  expect(await grid.boundingBox()).toEqual(placement);
  await expect(grid.locator('button:disabled')).toHaveCount(36);
  await expect(
    page.locator('.game-mode').getByRole('img', { name: 'Vite residue: 0 su 3' }),
  ).toBeVisible();
  await expect(
    page.locator('header').getByRole('button', { name: 'Home', exact: true }),
  ).toBeVisible();
});
