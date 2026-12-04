import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { catalog } from '../../src/data/catalog';
import { newSession } from '../../src/application/progression';
import type { Profile } from '../../src/application/progression';
import { profileKey } from '../../src/infrastructure/profile-storage';

const first = catalog[0];
function cells(page: Page) {
  return page.getByRole('group', { name: /Tabellone/ }).getByRole('button');
}
function help(page: Page) {
  return page.getByRole('button', { name: /^Aiuto / });
}
async function continueGame(page: Page) {
  await page.getByRole('button', { name: /Continua/ }).click();
}
async function saved(page: Page): Promise<Profile> {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey);
}
async function useHelp(page: Page) {
  await help(page).click();
  await page.getByRole('button', { name: 'Utilizza aiuto' }).click();
}

test('annulla, chiude e consuma una sola volta offline anche con doppia conferma', async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await continueGame(page);
  await cells(page).nth(0).tap();
  await expect(cells(page).nth(0)).toHaveAccessibleName(/croce$/);
  expect((await saved(page)).availableHints).toBe(10);
  await help(page).click();
  const dialog = page.getByRole('dialog', { name: 'Rivela impronta' });
  await expect(dialog.getByText('Aiuti disponibili: 10')).toBeVisible();
  await dialog.getByRole('button', { name: 'Annulla' }).click();
  await help(page).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect((await saved(page)).availableHints).toBe(10);
  await help(page).click();
  await dialog
    .getByRole('button', { name: 'Utilizza aiuto' })
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
  const revealed = cells(page).nth(0);
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  await expect(revealed.locator('img')).toHaveAttribute('src', /revealed-paw|^data:/);
  expect((await saved(page)).availableHints).toBe(9);
  expect((await saved(page)).session?.hintsUsed).toBe(1);
  await revealed.tap();
  await revealed.tap();
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);

  const firstBounds = (await cells(page).nth(0).boundingBox())!;
  const secondBounds = (await cells(page).nth(1).boundingBox())!;
  const x = (rect: { x: number; width: number }) => rect.x + rect.width / 2;
  const y = firstBounds.y + firstBounds.height / 2;
  await page.mouse.move(x(secondBounds), y);
  await page.mouse.down();
  await page.mouse.move(x(firstBounds), y);
  await page.mouse.up();
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  await expect(cells(page).nth(1)).toHaveAccessibleName(/croce$/);
  await page.getByRole('button', { name: 'Prova' }).click();
  await expect(help(page)).toHaveCount(0);
  await revealed.tap();
  await revealed.tap();
  const undo = page.getByRole('button', { name: 'Undo' });
  await expect(undo).toBeDisabled();
  await cells(page).nth(2).tap();
  await undo.click();
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await continueGame(page);
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  await page.reload();
  await continueGame(page);
  await expect(page.getByText('MODALITÀ PROVA', { exact: true })).toBeVisible();
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  await page.getByRole('button', { name: 'Annulla' }).click();
  expect(await saved(page)).toMatchObject({
    availableHints: 9,
    session: { hintsUsed: 1 },
  });
});

test('riparte offline da zero dopo reset e sconfitta e conta solo gli aiuti del tentativo vinto', async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await continueGame(page);
  const revealed = cells(page).nth(first.solution[0]);
  const last = first.solution.at(-1)!;
  async function doubleTap(index: number) {
    await cells(page).nth(index).tap();
    await cells(page).nth(index).tap();
  }
  async function expectFreshAttempt(balance: number) {
    await expect(page.getByText('MODALITÀ NORMALE', { exact: true })).toBeVisible();
    await expect(help(page)).toHaveAccessibleName(`Aiuto ${balance}`);
    await expect(page.getByRole('button', { name: /vuota$/ })).toHaveCount(first.size ** 2);
    expect(await saved(page)).toMatchObject({
      availableHints: balance,
      completedLevelIds: [],
      session: newSession(first),
    });
  }
  await useHelp(page);
  await page.clock.runFor(1200);
  await doubleTap(last);
  await doubleTap(1);
  await cells(page).nth(2).tap();
  const beforeReset = (await saved(page)).session!;
  expect(beforeReset.game.board).toEqual(
    expect.arrayContaining(['paw', 'revealed-paw', 'error-cross', 'cross']),
  );
  expect(beforeReset).toMatchObject({ hintsUsed: 1, game: { lives: 2, errors: 1 } });
  expect(beforeReset.elapsedMs).toBeGreaterThanOrEqual(1200);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Ricomincia' }).click();
  await expectFreshAttempt(9);

  await useHelp(page);
  for (const index of [1, 2, 3]) {
    await doubleTap(index);
  }
  await expect(page.getByRole('heading', { name: 'Vite esaurite' })).toBeVisible();
  await expect(page.getByText('Aiuti utilizzati', { exact: true })).toHaveCount(0);
  const finished = await saved(page);
  expect(finished).toMatchObject({
    availableHints: 8,
    session: { hintsUsed: 1, game: { lives: 0, errors: 3, status: 'lost' } },
  });
  expect(finished.session?.game.board[first.solution[0]]).toBe('revealed-paw');
  await page.getByRole('button', { name: 'Ricomincia' }).click();
  await expectFreshAttempt(8);

  await useHelp(page);
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  for (const index of first.solution.slice(1)) await doubleTap(index);
  await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
  await expect(page.getByText('Aiuti utilizzati', { exact: true }).locator('..')).toHaveText(
    'Aiuti utilizzati1',
  );
  expect(await saved(page)).toMatchObject({
    availableHints: 7,
    completedLevelIds: [first.id],
    session: { hintsUsed: 1, game: { lives: 3, errors: 0, status: 'won' } },
  });
});

test('vince con l’ultimo aiuto, salva la statistica e conserva il saldo zero al livello successivo', async ({
  page,
}) => {
  const session = newSession(first);
  first.solution.slice(0, -1).forEach((index, i) => {
    session.game.board[index] = i === 0 ? 'revealed-paw' : 'paw';
  });
  session.hintsUsed = 1;
  await page.addInitScript(
    ({ key, session }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(
          key,
          JSON.stringify({ schemaVersion: 2, availableHints: 1, completedLevelIds: [], session }),
        );
      }
    },
    { key: profileKey, session },
  );
  await page.goto('./');
  await continueGame(page);
  await useHelp(page);
  await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
  await expect(
    page.locator('.flow-stats > div').filter({ hasText: 'Aiuti utilizzati' }).locator('strong'),
  ).toHaveText('2');
  await expect(help(page)).toHaveCount(0);
  expect(await saved(page)).toMatchObject({
    completedLevelIds: [first.id],
    availableHints: 0,
    session: { hintsUsed: 2, game: { status: 'won', lives: 3, errors: 0 } },
  });
  await page.getByRole('button', { name: 'Prossimo livello' }).click();
  await expect(help(page)).toBeDisabled();
  await expect(help(page)).toHaveAccessibleName('Aiuto 0');
  await page.reload();
  await continueGame(page);
  await expect(help(page)).toBeDisabled();
  expect((await saved(page)).completedLevelIds).toEqual([first.id]);
});

test('comandi a due colonne da almeno 44 px su 320×568', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./');
  await continueGame(page);
  const controls = page.locator('.game-actions button');
  const board = page.getByRole('group', { name: /Tabellone/ });
  const boardWidth = (await board.boundingBox())!.width;
  async function checkControls() {
    await expect(controls).toHaveCount(4);
    const [a, b, c, d] = await Promise.all(
      (await controls.all()).map((button) => button.boundingBox()),
    );
    if (!a || !b || !c || !d) throw new Error('Comandi mancanti');
    for (const box of [a, b, c, d]) {
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(Math.abs(box.width - a.width)).toBeLessThan(0.1);
    }
    expect(a.height).toBeGreaterThanOrEqual(64);
    expect(a.y).toBe(b.y);
    expect(c.y).toBe(d.y);
    expect(a.x).toBe(c.x);
    expect(b.x).toBe(d.x);
    expect(c.y).toBeGreaterThan(a.y);
    expect(b.x + b.width - a.x).toBeCloseTo(boardWidth, 0);
  }
  await checkControls();
  await page.getByRole('button', { name: 'Prova' }).click();
  await checkControls();
  await page.getByRole('button', { name: 'Home', exact: true }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: 'Home', exact: true })).toBeInViewport();
  expect((await board.boundingBox())!.width).toBe(boardWidth);
});
