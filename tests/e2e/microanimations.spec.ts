import { advanceWithMedals } from './next-level';
import { beforeReward } from '../fixtures/streak';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { catalogV2 } from '../../src/data/catalog-v2';
import { newSession } from '../../src/application/progression';
import { profileKey } from '../../src/infrastructure/profile-storage';

const cells = (page: Page) => page.locator('.board .cell');
const command = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const open = (page: Page) => command(page, /Continua Livello/).click();

async function doubleTap(cell: Locator) {
  await cell.tap();
  await cell.tap();
}

async function persisted(page: Page) {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey);
}

const viewports = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 1280, height: 900 },
];

for (const viewport of viewports) {
  test(`effetti certificati e geometria a ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.clock.install();
    await page.goto('./');
    await open(page);
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    const board = page.locator('.board');
    const before = await board.boundingBox();
    const correct = catalogV2[0].solution[0];
    const cell = cells(page).nth(correct);
    await cell.tap();
    await expect(cell.locator('img')).toHaveCSS('animation-name', 'none');
    expect((await persisted(page)).session.game.board[correct]).toBe('cross');
    await cell.tap();
    await expect(cell).toHaveAttribute('data-motion', 'stamp');
    await expect(cell.locator('img')).toHaveCSS('animation-name', 'stamp');
    await expect(page.locator('.region-medals [data-motion=medal]')).toHaveCount(1);
    expect((await persisted(page)).session.game.board[correct]).toBe('paw');
    expect(await board.boundingBox()).toEqual(before);

    const other = [0, 1, 2].filter((index) => !catalogV2[0].solution.includes(index));
    await doubleTap(cells(page).nth(other[0]));
    await expect(cells(page).nth(other[0])).toHaveAttribute('data-motion', 'error');
    expect(
      await cells(page)
        .nth(other[0])
        .evaluate((element) => getComputedStyle(element, '::after').animationName),
    ).toBe('error-pulse');
    await expect(page.locator('.game-lives [data-motion=heart]')).toHaveCount(1);
    expect((await persisted(page)).session.game.lives).toBe(2);

    const removable = cells(page).nth(other[1]);
    await removable.tap();
    await expect(removable).toHaveAccessibleName(/croce$/);
    await page.clock.runFor(251);
    await removable.tap();
    await expect(removable).toHaveAccessibleName(/vuota$/);
    await expect(removable.locator('img')).toHaveCount(0);

    const a = (await cells(page).nth(7).boundingBox())!;
    const b = (await cells(page).nth(9).boundingBox())!;
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.up();
    await expect(cells(page).nth(7)).toHaveAccessibleName(/croce$/);
    await expect(cells(page).nth(7).locator('img')).toHaveCSS('animation-name', 'none');
  });
}

test('preferenza persistente, stato immediato e ripristino offline', async ({ page, context }) => {
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await command(page, 'Impostazioni').click();
  const preference = page.getByRole('switch', { name: 'Microanimazioni' });
  await expect(preference).toBeChecked();
  await preference.uncheck();
  await context.setOffline(true);
  await page.reload();
  await command(page, 'Impostazioni').click();
  await expect(preference).not.toBeChecked();
  await command(page, 'Torna alla Home').click();
  await open(page);
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const cell = cells(page).nth(catalogV2[0].solution[0]);
  await doubleTap(cell);
  await expect(cell).toHaveAccessibleName(/impronta$/);
  await expect(cell.locator('img')).toHaveCSS('animation-name', 'none');
  await page.reload();
  await open(page);
  await expect(cell).toHaveAccessibleName(/impronta$/);
  await expect(page.locator('[data-motion]')).toHaveCount(0);
});

test('movimento ridotto e ipotesi neutre, due errori al momento della conferma', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('./');
  await open(page);
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const puzzle = catalogV2[0];
  const wrong = puzzle.regions
    .map((_, index) => index)
    .filter((index) => !puzzle.solution.includes(index));
  const correctUnderReducedMotion = cells(page).nth(puzzle.solution[1]);
  await doubleTap(correctUnderReducedMotion);
  await expect(correctUnderReducedMotion).toHaveAccessibleName(/impronta$/);
  await expect(correctUnderReducedMotion.locator('img')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.region-medals [data-motion=medal]')).toHaveCSS(
    'animation-name',
    'none',
  );

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await command(page, 'Prova').click();
  const hypothesis = [puzzle.solution[0], wrong[1], wrong[2]];
  for (const index of hypothesis) await doubleTap(cells(page).nth(index));
  await expect(page.locator('[data-motion]')).toHaveCount(0);
  await expect(page.locator('.region-medals [data-state=complete]')).toHaveCount(1);
  await command(page, 'Undo').click();
  await expect(page.locator('[data-motion]')).toHaveCount(0);
  await doubleTap(cells(page).nth(wrong[2]));
  await command(page, 'Conferma').click();
  await expect(page.locator('.cell[data-motion=error]')).toHaveCount(2);
  await expect(page.locator('.game-lives [data-motion=heart]')).toHaveCount(2);
  await expect(page.locator('.region-medals [data-state=complete][data-motion=medal]')).toHaveCount(
    1,
  );
  expect((await persisted(page)).session.game.lives).toBe(1);
});

for (const level of [1, 10]) {
  test(`vittoria immediata e nessuna ripetizione al livello ${level}`, async ({ page }) => {
    const puzzle = catalogV2[level - 1];
    const session = newSession(puzzle);
    for (const index of puzzle.solution.slice(0, -1)) session.game.board[index] = 'paw';
    await page.addInitScript(
      ({ key, profile }) => {
        if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(profile));
      },
      {
        key: profileKey,
        profile: {
          schemaVersion: 4,
          catalogVersion: 2,
          availableHints: 3,
          ...(level === 10 ? beforeReward() : {}),
          completedLevelIds: catalogV2.slice(0, level - 1).map(({ id }) => id),
          session,
        },
      },
    );
    await page.clock.install();
    await page.goto('./');
    await open(page);
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    await page.addStyleTag({
      content: '[data-motion] { animation-play-state: paused !important }',
    });
    const board = page.locator('.board');
    const bounds = await board.boundingBox();
    await expect(page.locator('[data-motion]')).toHaveCount(0);
    await doubleTap(cells(page).nth(puzzle.solution.at(-1)!));
    await expect(page.locator('.game-mode')).toHaveCSS('animation-name', 'victory-enter');
    const crosses = board.locator('.cell[aria-label$=": croce"]');
    await expect(crosses).toHaveCount(puzzle.size ** 2 - puzzle.size);
    await expect(crosses.locator('img')).toHaveCount(puzzle.size ** 2 - puzzle.size);
    await expect(crosses.first().locator('img')).toHaveCSS('animation-name', 'none');
    const finalBoard = (await persisted(page)).session.game.board;
    expect(finalBoard).not.toContain('empty');
    await expect(page.locator('.game-result-slot .flow-stats')).toBeVisible();
    expect((await persisted(page)).completedLevelIds).toHaveLength(level);
    expect(await board.boundingBox()).toEqual(bounds);
    if (level === 1) {
      await advanceWithMedals(command(page, 'Prossimo livello'));
      await expect(page.getByText('Livello 2', { exact: true })).toBeVisible();
    } else {
      await page.locator('.score-dialog').click();
      await expect(page.locator('.ambient-reward')).toHaveCSS('animation-name', 'reward-enter');
      await expect(page.locator('.ambient-scene')).toHaveAttribute('src', /il-rifugio/);
      const observe = command(page, 'Osserva');
      const commandBounds = await observe.boundingBox();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(page.locator('.ambient-reward')).toHaveCSS('animation-name', 'none');
      expect(await observe.boundingBox()).toEqual(commandBounds);
      await page.reload();
      expect((await persisted(page)).session.game.board).toEqual(finalBoard);
      await expect(page.locator('[data-motion]')).toHaveCount(0);
      await expect(page.getByText('Complimenti! Hai sbloccato un nuovo sfondo.')).toHaveCount(0);
    }
  });
}

test('rivelazione con sigillo dorato, medaglione stabile e ripristino senza effetti', async ({
  page,
  context,
}) => {
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await open(page);
  await command(page, /Aiuto \d+/).click();
  await command(page, /Rivela impronta/).click();
  await command(page, 'Utilizza aiuto').click();
  const revealed = page.getByRole('button', { name: /impronta rivelata$/ });
  await expect(revealed).toHaveAttribute('data-motion', 'stamp');
  await expect(revealed.locator('img')).toHaveCSS('animation-name', 'stamp');
  const medal = page.locator('.region-medals [data-state=complete][data-motion=medal]');
  const originalMedal = await medal.elementHandle();
  const empty = page.getByRole('button', { name: /: vuota$/ }).first();
  await empty.tap();
  expect(await medal.evaluate((element, original) => element === original, originalMedal)).toBe(
    true,
  );
  await context.setOffline(true);
  await page.reload();
  await open(page);
  await expect(revealed).toBeVisible();
  await expect(page.locator('.region-medals [data-state=complete]')).toHaveCount(1);
  await expect(page.locator('[data-motion]')).toHaveCount(0);
});
