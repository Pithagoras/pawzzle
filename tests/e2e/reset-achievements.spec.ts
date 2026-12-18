import { RESERVE_CAPACITY } from '../../src/domain/procedural-puzzle';
import { test, expect } from '@playwright/test';
import { catalog } from '../../src/data/catalog';
import { newSession, type Profile } from '../../src/application/progression';
import { emptyAlbum, medals } from '../../src/domain/achievements';
import { beforeReward } from '../fixtures/streak';
import { useLegacyCatalogFixture } from './legacy-catalog-fixture';

useLegacyCatalogFixture();

test('Reset achievement offline conserva il profilo e conta solo le nuove vittorie', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const saved = (): Promise<Profile> =>
    page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!));
  const puzzle = catalog[6];
  const session = newSession(puzzle);
  session.elapsedMs = 125000;
  session.game.board[puzzle.regions.findIndex((_, i) => !puzzle.solution.includes(i))] =
    'error-cross';
  session.game.errors = 1;
  session.game.lives = 2;
  for (const i of puzzle.solution.slice(0, -1)) session.game.board[i] = 'paw';
  const prior = beforeReward();
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.evaluate(
    (profile) => localStorage.setItem('pawzzle.savegame', JSON.stringify(profile)),
    {
      ...prior,
      streak: { ...prior.streak, freezes: 2 },
      schemaVersion: 2,
      completedLevelIds: catalog.slice(0, 6).map((p) => p.id),
      session,
      score: { total: 42, multiplier: 4 },
      availableHints: 17,
      soundEffects: false,
      microanimations: false,
      hapticFeedback: true,
      unlockedBackgrounds: ['giardino-giapponese'],
      backgroundId: 'giardino-giapponese',
      achievements: {
        wins: 6,
        lastWin: 6,
        failures: 3,
        failureLevel: 7,
        dayLevel: 6,
        days: 6,
        series: prior.streak!.run.id,
        hard: 2,
        flawless: 4,
        dates: Object.fromEntries(medals.map((m) => [m.id, '2026-01-01'])),
      },
    },
  );
  await context.setOffline(true);
  await page.reload();
  await page.locator('.home-continue').click();
  await button('Home').click();
  // Compare entire snapshots after the independent background worker has finished filling the reserve.
  await expect.poll(async () => (await saved()).procedural?.reserve.length).toBe(RESERVE_CAPACITY);
  const before = await saved();
  await button('I miei traguardi').click();
  await expect(page.locator('.album-total b')).toHaveText('28/28');
  await button('Torna alla Home').click();
  await button('Impostazioni').click();
  const name = 'Reset achievement';
  const reset = button(name);
  const dialog = page.getByRole('dialog', { name });
  await reset.scrollIntoViewIfNeeded();
  await expect(reset).toBeInViewport();
  expect((await reset.boundingBox())!.x).toBeGreaterThan(
    (await button('Reset profilo').boundingBox())!.x,
  );
  await reset.click();
  await dialog.getByText('Annulla').click();
  expect(await saved()).toEqual(before);
  await reset.click();
  await dialog.getByRole('button', { name }).click();
  await expect(dialog).toHaveCount(0);
  expect(await saved()).toEqual({ ...before, achievements: emptyAlbum() });
  await page.reload();
  await button('I miei traguardi').click();
  await expect(page.locator('.album-total b')).toHaveText('0/28');
  await expect(
    page.locator('.socket img, .medal-dialog, .album progress:not([value="0"])'),
  ).toHaveCount(0);
  await button('Torna alla Home').click();
  await page.locator('.home-continue').click();
  await page.locator('.board .cell').nth(puzzle.solution.at(-1)!).dblclick();
  await page.locator('.score-dialog').tap();
  await expect(page.locator('.medal-dialog h3')).toHaveText('La prima impronta');
  await page.locator('.medal-dialog button').click();
  await expect(page.locator('.medal-dialog')).toHaveCount(0);
  expect(await saved()).toMatchObject({
    achievements: { wins: 1, lastWin: 7, days: 1, failures: 0 },
    streak: { record: 7, freezes: 2 },
    availableHints: 19,
  });
  expect(Object.keys((await saved()).achievements!.dates)).toEqual(['first-puzzle']);
});
