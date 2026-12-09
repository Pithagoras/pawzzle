import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

const url = pathToFileURL(resolve('docs/f57d-blind-trial.html')).href;

async function doubleTap(page: Page, cell: Locator, move: string) {
  await cell.tap();
  await expect(cell, `${move}, primo tap`).toHaveAccessibleName(/croce$/);
  // Keep the tap interval independent of the test runner's scheduling.
  await page.clock.runFor(100);
  await cell.tap();
}

test('il collaudo autonomo funziona offline, consente rinuncia e registra un puzzle risolto', async ({
  page,
  context,
}) => {
  await page.clock.install();
  await context.setOffline(true);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(url);
  await expect(page.getByRole('heading', { name: 'Collaudo Pawzzle' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const form = page.getByRole('form', { name: 'Valutazione del puzzle' });
  const board = page.getByRole('group', { name: /Tabellone/ });
  await board.getByRole('button').first().tap();
  await expect(board.getByRole('button').first()).toHaveAccessibleName(/croce$/);
  const secondCell = (await board.getByRole('button').nth(1).boundingBox())!;
  const thirdCell = (await board.getByRole('button').nth(2).boundingBox())!;
  await page.mouse.move(secondCell.x + secondCell.width / 2, secondCell.y + secondCell.height / 2);
  await page.mouse.down();
  await page.mouse.move(thirdCell.x + thirdCell.width / 2, thirdCell.y + thirdCell.height / 2);
  await page.mouse.up();
  await expect(board.getByRole('button').nth(2)).toHaveAccessibleName(/croce$/);
  await page.getByRole('button', { name: 'Valuta e passa oltre' }).click();
  await expect(board.getByRole('button').first()).toBeDisabled();
  await expect(form.getByRole('combobox')).toHaveCount(4);
  for (const box of await form.getByRole('combobox').all()) await box.selectOption('4');
  await form.getByRole('textbox').fill('Prima valutazione');
  await form.getByRole('button', { name: 'Salva e prosegui' }).click();
  await expect(page.getByRole('heading', { name: /Puzzle 2 di 12/ })).toBeVisible();
  const data = await page
    .locator('#trial-puzzles')
    .evaluate((element) => JSON.parse(element.textContent!));
  const second = data[1];
  expect(Object.keys(second).sort()).toEqual([
    'code',
    'id',
    'level',
    'regions',
    'size',
    'solution',
  ]);
  const wrong = Array.from({ length: second.size ** 2 }, (_, i) => i).find(
    (i) => !second.solution.includes(i),
  )!;
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const wrongCell = board.getByRole('button').nth(wrong);
  await doubleTap(page, wrongCell, `P02, cella errata ${wrong + 1}`);
  await expect(wrongCell).toHaveAccessibleName(/croce di errore/);
  await page.getByRole('button', { name: 'Ricomincia puzzle' }).click();
  await expect(wrongCell).toHaveAccessibleName(/vuota$/);
  for (const [move, i] of second.solution.entries()) {
    const cell = board.getByRole('button').nth(i);
    const description = `P02, mossa ${move + 1}, cella ${i + 1}`;
    await doubleTap(page, cell, description);
    await expect(cell, `${description}, secondo tap`).toHaveAccessibleName(/impronta$/);
  }
  await expect(page.getByText('Puzzle completato', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Valuta il puzzle' }).click();
  for (const box of await form.getByRole('combobox').all()) await box.selectOption('5');
  await form.getByRole('button', { name: 'Salva e prosegui' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Esporta risultati JSON' }).click(),
  ]);
  const exported = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(exported.results).toMatchObject([
    {
      code: 'P01',
      completed: false,
      abandoned: true,
      difficulty: 4,
      observations: 'Prima valutazione',
    },
    { code: 'P02', completed: true, abandoned: false, errors: 1, resets: 1, difficulty: 5 },
  ]);
  expect(exported.results[1].activeMs).toBeGreaterThan(0);
  expect(
    exported.results.every((row: object) => !('category' in row) && !('strategy' in row)),
  ).toBe(true);
});
