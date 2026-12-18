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
    await page.screenshot({ path: 'docs/f613-ux/' + name + '.png', animations: 'disabled' });
  }
}

async function profileTotal(page: Page, total: number) {
  await expect(page.locator('.home-score')).toHaveCount(0);
  await button(page, 'Il mio profilo').click();
  const portrait = page.getByRole('img', { name: 'Magnus' });
  await expect(portrait).toBeInViewport({ ratio: 1 });
  await expect(page.getByText('Punti complessivi', { exact: true })).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.profile-page .multiplier')).toBeInViewport({ ratio: 1 });
  expect(
    await portrait.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return [img.naturalWidth, img.naturalHeight, !!(await caches.match(img.currentSrc))];
    }),
  ).toEqual([512, 512, true]);
  await expect(page.locator('.profile-page .score-number')).toHaveText(String(total));
  await button(page, 'Torna alla Home').click();
}
test('Magnus dal primo avvio, profilo disponibile offline', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:4173/pawzzle/');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await profileTotal(page, 0);
});
async function pause(page: Page) {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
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
    await profileTotal(page, 9);

    await pause(page);
    await open(page);
    const board = page.locator('.board');
    const before = await board.boundingBox();
    expect(
      await page
        .locator('.game-mode')
        .evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth &&
            Array.from(el.children).every((c) => c.clientHeight <= el.clientHeight),
        ),
    ).toBe(true);
    await expect(page.locator('.multiplier .lit')).toHaveCount(3);
    await expect(board).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator('.multiplier')).toHaveText('×3');
    await expect(page.locator('.score-award')).toHaveCount(0);
    await expect(page.locator('.game-lives img')).toHaveCount(3);
    await expect(page.locator('.difficulty')).toHaveText('EASY');
    if (width === 390) await shot(page, 'partita-x3');
    await cell(page, last).tap();
    await cell(page, last).tap();

    const dialog = page.locator('.score-dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img')).toHaveCount(3);
    await expect(dialog.locator('.coin')).toHaveText('×3');
    const count = dialog.locator('.score-number');
    await expect(count).toHaveText('0');
    expect((await read(page)).score).toEqual({ total: 18, multiplier: 4 });
    for (const n of [1, 2, 3]) {
      await page.clock.runFor(n === 1 ? 600 : 280);
      await expect(count).toHaveText('+' + n * 3);
      await expect(dialog.locator('img[data-lit=true]')).toHaveCount(n);
    }
    await page.clock.runFor(250);
    await expect(dialog.locator('.lit')).toHaveCount(4);
    await expect(dialog).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator('.flow-stats')).toBeVisible();
    expect(await board.boundingBox()).toEqual(before);
    if (width === 390) await shot(page, 'vittoria');
    if (width !== 320) {
      await page.clock.runFor(500);
      await expect(dialog).toHaveCount(0);
      await expect(page.getByText('Livello completato')).toBeVisible();
    }
    expect((await read(page)).score).toEqual({ total: 18, multiplier: 4 });
    await page.reload();
    await expect(page.locator('.score-dialog')).toHaveCount(0);
    await button(page, 'Il mio profilo').click();
    await expect(page.locator('.profile-page .score-number')).toHaveText('18');
    await expect(page.locator('.lit')).toHaveCount(4);
    if (width === 390) await shot(page, 'profilo');
    await button(page, 'Torna alla Home').click();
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
  await expect(page.locator('.score-hearts img')).toHaveCount(1);
  await expect(page.locator('.score-dialog .score-number')).toHaveText('+3');
  await expect(page.locator('.score-number')).toHaveCSS('animation-name', 'none');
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
  await pause(page);
  await button(page, 'Conferma').click();
  await page.clock.runFor(1500);
  await expect(page.locator('.score-dialog .score-number')).toHaveText('+12');
  await expect(page.locator('.multiplier[data-max=true] .lit')).toHaveCount(5);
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
  await expect(page.locator('.multiplier')).toHaveText('×1');
  await expect(page.locator('.dim')).toHaveCount(2);
  expect(
    await page
      .locator('.dim')
      .evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).animationDelay)),
  ).toEqual(['0.11s', '0s']);
  await expect(page.locator('.score-dialog .score-number')).toHaveCount(0);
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
  await expect(page.locator('.score-dialog')).toHaveCount(0);
  await page.getByText(/Usa uno/).click();
  await expect(page.locator('.score-dialog')).toBeVisible();
  await expect(page.locator('.streak-bonus,.medal-dialog')).toHaveCount(0);
  await page.locator('.score-dialog').tap();
  await expect(page.locator('.streak-bonus')).toContainText('nuovo sfondo');
  await expect(page.locator('.medal-dialog h3')).toHaveText('Zampe in cammino', { timeout: 8000 });
  expect(await read(page)).toMatchObject({ score, streak: { freezes: 0, run: { count: 3 } } });
  await page.reload();
  await profileTotal(page, 15);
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
  await profileTotal(page, 0);
  await expect(page.locator('.home-continue')).toHaveAccessibleName('Continua Livello 52');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, 'home');
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page);
  await expect(page.locator('.multiplier')).toHaveText('×1');
  for (const i of samples.A52.solution) await cell(page, i).dblclick();
  await expect(page.locator('.score-dialog .score-number')).toHaveText('+3');
  await expect(page.locator('.score-number')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.medal-dialog')).toBeVisible();
  await page.reload();
  await profileTotal(page, 3);
  await expect(page.locator('.home-continue')).toHaveAccessibleName('Continua Livello 53');
  await open(page);
  await expect(page.locator('.multiplier')).toHaveText('×2');
  expect(await read(page)).toMatchObject({
    availableHints: 0,
    soundEffects: false,
    score: { total: 3, multiplier: 2 },
    achievements: { wins: 1 },
  });
});

for (const lives of [1, 2]) {
  test('massimo, audio disattivato, vite ' + lives, async ({ page }) => {
    const { last } = await seed(page, 2, lives, 5, { soundEffects: false });
    await pause(page);
    await open(page);
    await page.evaluate(() => {
      AudioBufferSourceNode.prototype.start = () => {
        document.title = 'audio';
      };
    });
    await cell(page, last).dblclick();
    await page.clock.runFor(610);
    await expect(page.locator('.score-number')).toHaveText('+5');
    await page.clock.runFor(800);
    await expect(page.locator('.score-number')).toHaveText('+' + 5 * lives);
    await expect(page.locator('.multiplier .lit')).toHaveCount(5);
    expect(await page.title()).not.toBe('audio');
    await page.locator('.score-dialog').tap();
    await expect(page.locator('.score-dialog')).toHaveCount(0);
    await expect(page.getByText('Livello completato')).toBeVisible();
  });
}
