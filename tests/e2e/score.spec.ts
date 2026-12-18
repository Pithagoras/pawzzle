import { assigned, samples } from '../fixtures/grid11';
import { test, expect, type Page } from '@playwright/test';
import { catalog } from '../../src/data/catalog';
import { newSession, type Profile } from '../../src/application/progression';
import { emptyAlbum } from '../../src/domain/achievements';
import { beforeReward } from '../fixtures/streak';
import { hour } from '../../src/domain/streak';
import { confirmRestart } from './confirm-restart';
import { useLegacyCatalogFixture } from './legacy-catalog-fixture';

useLegacyCatalogFixture();
const key = 'pawzzle.savegame';
const read = (page: Page): Promise<Profile> =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
const open = (page: Page) => page.locator('.home-continue').click();
const cell = (page: Page, i: number) => page.locator('.board .cell').nth(i);
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
async function seed(
  page: Page,
  done: number,
  lives: number,
  multiplier: number,
  extra: Partial<Profile> = {},
) {
  const puzzle = catalog[done];
  const session = newSession(puzzle);
  session.elapsedMs = 152000;
  for (const i of puzzle.solution.slice(0, -1)) session.game.board[i] = 'paw';
  const wrong = puzzle.regions.map((_, i) => i).filter((i) => !puzzle.solution.includes(i));
  for (const i of wrong.slice(0, 3 - lives)) session.game.board[i] = 'error-cross';
  session.game.errors = 3 - lives;
  session.game.lives = lives;
  const profile = {
    schemaVersion: 2,
    completedLevelIds: catalog.slice(0, done).map((p) => p.id),
    session,
    availableHints: 10,
    score: { total: 9, multiplier },
    achievements: {
      ...emptyAlbum(),
      wins: done,
      lastWin: done,
      dates: { 'first-puzzle': '2026-01-01', flawless: '2026-01-01' },
    },
    ...extra,
  };
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.evaluate(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
    key,
    profile,
  });
  await page.context().setOffline(true);
  await page.reload();
  return { last: puzzle.solution.at(-1)!, wrong: wrong[3 - lives] };
}
async function shot(page: Page, name: string) {
  if (process.env.PAWZZLE_SCORE_SHOTS && test.info().project.name === 'chromium') {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: 'docs/f613/' + name + '.png', animations: 'disabled' });
  }
}
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [414, 848],
  [414, 896],
  [430, 932],
]) {
  test('punteggio, geometria e riapertura offline ' + width + '×' + height, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const { last } = await seed(page, 2, 3, 3);
    await expect(page.locator('.home-score')).toHaveText('9 punti');
    if (width === 390) await shot(page, 'home');
    await open(page);
    const board = page.locator('.board');
    const before = await board.boundingBox();
    await expect(board).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator('.multiplier')).toHaveText('×3');
    await expect(page.locator('.score-award')).toHaveCount(0);
    await expect(page.locator('.game-lives img')).toHaveCount(3);
    await expect(page.locator('.difficulty')).toHaveText('EASY');
    if (width === 390) await shot(page, 'partita-x3');
    await cell(page, last).dblclick();
    await expect(page.locator('.score-formula')).toHaveText('× 3 = +9 punti');
    await expect(page.locator('.score-formula img')).toHaveCount(3);
    await expect(page.locator('.score-next')).toHaveText('Moltiplicatore ×4');
    await expect(page.locator('.flow-stats')).toBeVisible();
    expect(await board.boundingBox()).toEqual(before);
    expect(
      await page.locator('.game-mode').evaluate((e) => {
        const [label, award] = e.children;
        return (
          e.scrollWidth <= e.clientWidth &&
          e.scrollHeight <= e.clientHeight &&
          label.getBoundingClientRect().right <= award.getBoundingClientRect().left
        );
      }),
    ).toBe(true);
    if (width === 390) await shot(page, 'vittoria-tre-vite');
    expect((await read(page)).score).toEqual({ total: 18, multiplier: 4 });
    await page.reload();
    await expect(page.locator('.home-score')).toHaveText('18 punti');
    await open(page);
    await expect(page.locator('.multiplier')).toHaveText('×4');
    if (width === 390) await shot(page, 'incremento-x4');
    expect((await read(page)).score).toEqual({ total: 18, multiplier: 4 });
  });
}
test('una vita e aiuto conclusivo, movimento ridotto', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seed(page, 2, 1, 3);
  await open(page);
  await page.getByRole('button', { name: /^Aiuto / }).click();
  await page.getByRole('button', { name: /^Rivela impronta/ }).click();
  await button(page, 'Utilizza aiuto').click();
  await expect(page.locator('.score-formula img')).toHaveCount(1);
  await expect(page.locator('.score-formula')).toHaveText('× 3 = +3 punti');
  await expect(page.locator('.score-formula b')).toHaveCSS('animation-name', 'none');
  expect(await read(page)).toMatchObject({
    score: { total: 12, multiplier: 4 },
    session: { hintsUsed: 1 },
  });
  await shot(page, 'vittoria-una-vita');
});
test('Prova, Undo, conferma e massimo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { last } = await seed(page, 3, 3, 4, { score: { total: 18, multiplier: 4 } });
  await open(page);
  await button(page, 'Prova').click();
  await cell(page, last).dblclick();
  await button(page, 'Undo').click();
  await button(page, 'Annulla').click();
  await button(page, 'Prova').click();
  await cell(page, last).dblclick();
  expect((await read(page)).score).toEqual({ total: 18, multiplier: 4 });
  await button(page, 'Conferma').click();
  await expect(page.locator('.score-formula')).toHaveText('× 4 = +12 punti');
  await expect(page.locator('.score-next')).toHaveText('Moltiplicatore massimo ×5');
  expect((await read(page)).score).toEqual({ total: 30, multiplier: 5 });
  await shot(page, 'massimo');
  await page.setViewportSize({ width: 320, height: 568 });
  expect(
    await page
      .locator('.game-mode')
      .evaluate((e) => e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight),
  ).toBe(true);
  await page.reload();
  await open(page);
  await expect(page.locator('.multiplier')).toHaveText('×5');
});
test('Home e inattività conservano il moltiplicatore, sconfitta e riapertura', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { wrong } = await seed(page, 2, 1, 3);
  await open(page);
  await button(page, 'Home').click();
  await page.clock.setFixedTime(Date.now() + 72 * hour);
  await open(page);
  await expect(page.locator('.multiplier')).toHaveText('×3');
  await cell(page, wrong).dblclick();
  await expect(page.locator('.score-reset')).toHaveText('Moltiplicatore tornato a ×1');
  await expect(page.locator('.score-formula')).toHaveCount(0);
  await shot(page, 'sconfitta');
  expect(await read(page)).toMatchObject({
    score: { total: 9, multiplier: 1 },
    achievements: { failures: 1 },
  });
  await page.reload();
  await open(page);
  await expect(page.locator('.multiplier')).toHaveText('×1');
});
test('Ricomincia volontario senza sconfitta o punti', async ({ page }) => {
  await seed(page, 2, 2, 3);
  await open(page);
  await confirmRestart(page);
  await expect(page.locator('.multiplier')).toHaveText('×3');
  expect(await read(page)).toMatchObject({
    score: { total: 9, multiplier: 3 },
    achievements: { failures: 0 },
    session: { game: { lives: 3 } },
  });
});
test('premi al decimo puzzle e saldo durante recupero e celebrazione', async ({ page }) => {
  const start = Date.UTC(2026, 1, 10, 12);
  await page.clock.setFixedTime(start);
  const prior = beforeReward(2, start);
  const { last } = await seed(page, 9, 2, 3, {
    ...prior,
    streak: { ...prior.streak!, freezes: 1 },
  });
  await open(page);
  await page.clock.setFixedTime(start + 2 * hour);
  await cell(page, last).dblclick();
  await expect(page.getByText(/Vittoria salvata/)).toBeVisible();
  const score = { total: 15, multiplier: 4 };
  expect(await read(page)).toMatchObject({
    score,
    unlockedBackgrounds: ['giardino-giapponese'],
    achievements: { wins: 10 },
    streak: { waitingWin: { level: 10 } },
  });
  await page.getByText(/Usa uno/).click();
  await expect(page.locator('.streak-bonus')).toContainText('nuovo sfondo');
  await expect(page.locator('.medal-dialog h3')).toHaveText('Zampe in cammino', { timeout: 8000 });
  expect(await read(page)).toMatchObject({ score, streak: { freezes: 0, run: { count: 3 } } });
  await page.reload();
  await expect(page.locator('.home-score')).toHaveText('15 punti');
  expect((await read(page)).score).toEqual(score);
});

test('build ordinaria, profilo precedente al livello 52, punteggio da zero e risultato procedurale', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const prior = assigned('A52', ['A53', 'A54', 'A55', 'A56', 'A57']);
  await page.addInitScript(
    ({ key, raw }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
    },
    { key, raw: JSON.stringify({ schemaVersion: 4, ...prior }) },
  );
  await page.goto('http://127.0.0.1:4173/pawzzle/');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await expect(page.locator('.home-score')).toHaveText('0 punti');
  await expect(page.getByText('51 puzzle completati')).toBeVisible();
  await open(page);
  await expect(page.locator('.multiplier')).toHaveText('×1');
  for (const i of samples.A52.solution) await cell(page, i).dblclick();
  await expect(page.locator('.score-formula')).toHaveText('× 1 = +3 punti');
  await expect(page.locator('.score-formula b')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.medal-dialog')).toBeVisible();
  await page.reload();
  await expect(page.locator('.home-score')).toHaveText('3 punti');
  await expect(page.getByText('52 puzzle completati')).toBeVisible();
  await open(page);
  await expect(page.locator('.multiplier')).toHaveText('×2');
  expect(await read(page)).toMatchObject({
    availableHints: 0,
    soundEffects: false,
    score: { total: 3, multiplier: 2 },
    achievements: { wins: 1 },
  });
});
