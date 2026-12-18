import { beforeReward } from '../fixtures/streak';
import { hour } from '../../src/domain/streak';
import { test, expect } from '@playwright/test';
import { catalog } from '../../src/data/catalog';
import { medals, emptyAlbum } from '../../src/domain/achievements';
import { newSession } from '../../src/application/progression';
import { useLegacyCatalogFixture } from './legacy-catalog-fixture';
useLegacyCatalogFixture();

for (const multiple of [false, true]) {
  test(
    multiple
      ? 'sblocchi multipli offline, fanfara e bacheca'
      : 'medaglia singola, audio disattivato e movimento ridotto',
    async ({ page, context }, info) => {
      await page.setViewportSize(
        multiple ? { width: 390, height: 844 } : { width: 320, height: 568 },
      );
      if (!multiple) await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript(() => {
        const original = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...args) {
          if (this.buffer?.duration === 1 && this.buffer.numberOfChannels === 1)
            document.body.dataset.fanfare = 'yes';
          return original.apply(this, args);
        };
      });
      const puzzle = catalog[0];
      const session = newSession(puzzle);
      for (const i of puzzle.solution.slice(0, -1)) session.game.board[i] = 'paw';
      if (!multiple) {
        session.elapsedMs = 125000;
        session.game.errors = 1;
      }
      await page.goto('./');
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await page.evaluate(
        (data) => localStorage.setItem('pawzzle.savegame', JSON.stringify(data)),
        {
          schemaVersion: 2,
          completedLevelIds: [],
          session,
          availableHints: 10,
          soundEffects: multiple,
        },
      );
      await context.setOffline(true);
      await page.reload();
      await page.locator('.home-continue').click();
      await page.locator('.board .cell').nth(puzzle.solution.at(-1)!).dblclick();
      const dialog = page.getByRole('dialog', { name: 'Nuovo traguardo!' });
      await expect(dialog.locator('h3')).toHaveText('La prima impronta');
      await expect(dialog.getByRole('button')).toBeInViewport({ ratio: 1 });
      const shot = async (name: string) => {
        if (process.env.PAWZZLE_MEDALS && info.project.name === 'chromium' && multiple)
          await page.screenshot({ path: 'docs/f612bc/' + name + '.png', animations: 'disabled' });
      };
      if (multiple) {
        await expect(page.locator('body')).toHaveAttribute('data-fanfare', 'yes');
        await expect(dialog.locator('small')).toHaveText('1 / 3');
        await shot('celebrazione');
        for (const name of ['Zampa fulminea', 'Impronte impeccabili']) {
          await dialog.getByText('Continua').click();
          await expect(dialog.locator('h3')).toHaveText(name);
        }
      } else {
        await expect(dialog.locator('small')).toHaveCount(0);
        await expect(dialog.locator('.medal-art')).toHaveCSS('animation-name', 'none');
        await expect(page.locator('body')).not.toHaveAttribute('data-fanfare', 'yes');
      }
      await dialog.getByText('Continua').click();
      await expect(dialog).toHaveCount(0);
      await page.reload();
      await page.getByRole('button', { name: 'I miei traguardi' }).click();
      const count = multiple ? 3 : 1;
      await expect(page.locator('.album-total b')).toHaveText(count + '/28');
      await expect(page.locator('.socket img')).toHaveCount(count);
      await expect(page.locator('.socket svg')).toHaveCount(28 - count);
      await expect(page.locator('time')).toHaveCount(count);
      await expect(page.locator('.album-meter').first()).toHaveText('1/10');
      await expect(dialog).toHaveCount(0);
      await shot('bacheca');
      if (multiple)
        expect(
          await page.evaluate(
            async (ids) => {
              const canvas = document.createElement('canvas');
              canvas.width = canvas.height = 512;
              const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
              for (const id of ids) {
                const img = new Image();
                img.src = './art/medals/' + id + '.webp';
                await img.decode();
                ctx.clearRect(0, 0, 512, 512);
                ctx.drawImage(img, 0, 0);
                if (
                  img.naturalWidth !== 512 ||
                  img.naturalHeight !== 512 ||
                  ctx.getImageData(0, 0, 1, 1).data[3] !== 0 ||
                  ctx.getImageData(256, 256, 1, 1).data[3] === 0
                )
                  return id;
              }
              return 'ok';
            },
            medals.map((m) => m.id),
          ),
        ).toBe('ok');
      await page.getByRole('button', { name: 'Torna alla Home' }).click();
      await expect(page.locator('.home-continue')).toBeVisible();
    },
  );
}

test('recupero a fine partita, poi premio sfondo e infine medaglia', async ({ page }) => {
  const start = Date.UTC(2026, 1, 10, 12);
  await page.clock.setFixedTime(start);
  const { streak } = beforeReward(2, start);
  const puzzle = catalog[9];
  const session = newSession(puzzle);
  session.elapsedMs = 150000;
  session.game.errors = 1;
  for (const i of puzzle.solution.slice(0, -1)) session.game.board[i] = 'paw';
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.evaluate((data) => localStorage.setItem('pawzzle.savegame', JSON.stringify(data)), {
    schemaVersion: 2,
    completedLevelIds: catalog.slice(0, 9).map((p) => p.id),
    session,
    availableHints: 10,
    streak: { ...streak, freezes: 1 },
    achievements: {
      ...emptyAlbum(),
      wins: 2,
      lastWin: 2,
      days: 2,
      dayLevel: 2,
      series: streak!.run.id,
      dates: { 'first-puzzle': streak!.run.last.date },
    },
  });
  await page.reload();
  await page.locator('.home-continue').click();
  await page.clock.setFixedTime(start + 2 * hour);
  await page.locator('.board .cell').nth(puzzle.solution.at(-1)!).dblclick();
  const medal = page.locator('.medal-dialog');
  await expect(page.getByText(/Vittoria salvata/)).toBeVisible();
  await expect(medal).toHaveCount(0);
  await expect(page.locator('.streak-bonus')).toHaveCount(0);
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('pawzzle.savegame')!).unlockedBackgrounds,
    ),
  ).toEqual(['giardino-giapponese']);
  await page.getByText(/Usa uno/).click();
  await expect(page.locator('.streak-bonus')).toContainText('nuovo sfondo');
  await expect(medal).toHaveCount(0);
  await expect(page.locator('.streak-bonus')).toHaveCount(0);
  await expect(medal.locator('h3')).toHaveText('Istinto felino');
  await expect(medal.locator('small')).toHaveText('1 / 2');
  await medal.getByText('Continua').click();
  await expect(medal.locator('small')).toHaveText('2 / 2');
  await expect(medal.locator('h3')).toHaveText("Prende forma un'abitudine");
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await page.reload();
  await page.getByRole('button', { name: 'I miei traguardi' }).click();
  await expect(medal).toHaveCount(0);
  await expect(page.locator('[data-achievement="streak-3"] time')).toHaveCount(1);
  await expect(page.locator('[data-achievement="streak-7"] .album-meter')).toHaveText('3/7');
});
