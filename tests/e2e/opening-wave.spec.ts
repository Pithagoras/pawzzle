import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { freshProfile, newSession } from '../../src/application/progression';
import { catalogV2 } from '../../src/data/catalog-v2';
import { profileKey } from '../../src/infrastructure/profile-storage';

const regression = 'http://127.0.0.1:4174/pawzzle/';
const grid = (page: Page) => page.locator('[data-game-grid]');
const start = (page: Page) => page.getByRole('button', { name: /Continua/ }).click();

async function freezeWave(page: Page) {
  await page.addInitScript(() => {
    document.addEventListener('animationstart', (event) => {
      if (event.animationName !== 'opening-wave') return;
      const board = (event.target as HTMLElement).closest('.board')!;
      for (const animation of board.getAnimations({ subtree: true })) {
        if ('animationName' in animation && animation.animationName === 'opening-wave') {
          animation.pause();
          animation.currentTime = 270;
        }
      }
    });
  });
}

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [430, 932],
  [1280, 900],
]) {
  for (const size of [6, 7, 8, 9, 10]) {
    test(`onda diagonale ${size}×${size} a ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await freezeWave(page);
      await page.goto(`${regression}?fixture=${size}`);
      await start(page);
      const board = grid(page);
      const cells = board.getByRole('button');
      await expect(cells).toHaveCount(size ** 2);
      await expect(cells.first()).toHaveCSS('animation-name', 'opening-wave');
      const measure = () =>
        board.evaluate((element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          return [x + scrollX, y + scrollY, width, height];
        });
      const before = await measure();
      const delays = await cells.evaluateAll((elements) =>
        elements.map((cell) => parseFloat(getComputedStyle(cell).getPropertyValue('--wave-delay'))),
      );
      expect(delays[0]).toBe(0);
      expect(delays[1]).toBeCloseTo(delays[size], 6);
      expect(delays.at(-1)).toBe(330);
      await cells.first().tap();
      await expect(cells.first()).toHaveAccessibleName(/croce$/);
      await expect(cells.first()).toHaveCSS('animation-name', 'none');
      await expect(cells.first()).toHaveCSS('filter', 'none');
      expect(await measure()).toEqual(before);
    });
  }
}

test('nuovo tentativo, ripresa, riavvio e annullamento entrando in Prova', async ({ page }) => {
  await freezeWave(page);
  await page.goto(`${regression}?fixture=7`);
  await start(page);
  await expect(grid(page)).toHaveAttribute('data-opening-wave', 'true');
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await start(page);
  await expect(grid(page)).not.toHaveAttribute('data-opening-wave');
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Ricomincia' }).click();
  await expect(grid(page)).toHaveAttribute('data-opening-wave', 'true');
  await page.getByRole('button', { name: 'Prova', exact: true }).click();
  await expect(grid(page)).not.toHaveAttribute('data-opening-wave');
});

test('Riduci movimento sopprime l’onda', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${regression}?fixture=7`);
  await start(page);
  await expect(grid(page).getByRole('button').first()).toHaveCSS('animation-name', 'none');
});
test('doppio tap e drag iniziali preservano il gesto; audio e movimento indipendenti', async ({
  page,
}) => {
  await freezeWave(page);
  await page.goto(`${regression}?fixture=7`);
  await page.getByRole('button', { name: 'Impostazioni' }).click();
  await page.getByRole('switch', { name: 'Effetti sonori' }).click();
  await page.getByRole('button', { name: 'Torna alla Home' }).click();
  await start(page);
  const cells = grid(page).getByRole('button');
  await expect(cells.first()).toHaveCSS('animation-name', 'opening-wave');
  await cells.first().dblclick();
  await expect(cells.first()).toHaveAccessibleName(/impronta$/);
  await expect(grid(page)).not.toHaveAttribute('data-opening-wave');

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Ricomincia' }).click();
  await expect(cells.first()).toHaveCSS('animation-name', 'opening-wave');
  const first = (await cells.first().boundingBox())!;
  const third = (await cells.nth(2).boundingBox())!;
  const y = first.y + first.height / 2;
  await page.mouse.move(first.x + first.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(third.x + third.width / 2, y);
  await page.mouse.up();
  for (let index = 0; index <= 2; index++) {
    await expect(cells.nth(index)).toHaveAccessibleName(/croce$/);
  }
  await expect(grid(page)).not.toHaveAttribute('data-opening-wave');

  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await page.getByRole('button', { name: 'Impostazioni' }).click();
  await page.getByRole('switch', { name: 'Microanimazioni' }).click();
  await page.getByRole('button', { name: 'Torna alla Home' }).click();
  await start(page);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Ricomincia' }).click();
  await expect(grid(page)).not.toHaveAttribute('data-opening-wave');
});
test('il passaggio di livello e il riavvio dopo sconfitta avviano una nuova onda', async ({
  page,
}) => {
  const first = catalogV2[0];
  const session = newSession(first);
  for (const index of first.solution.slice(0, -1)) session.game.board[index] = 'paw';
  await page.addInitScript(
    ({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)),
    { key: profileKey, profile: { schemaVersion: 4, ...freshProfile(20261204, true), session } },
  );
  await freezeWave(page);
  const workerReady = page.waitForEvent('worker');
  await page.goto('./');
  await workerReady;
  await start(page);
  const cells = grid(page).getByRole('button');
  await expect(grid(page)).not.toHaveAttribute('data-opening-wave');
  await cells.nth(first.solution.at(-1)!).dblclick();
  await page.getByRole('button', { name: 'Prossimo livello' }).click();
  await expect(grid(page)).toHaveAttribute('data-opening-wave', 'true');
  const second = catalogV2[1];
  const wrong = second.regions
    .map((_, index) => index)
    .filter((index) => !second.solution.includes(index));
  for (const index of wrong.slice(0, 3)) await cells.nth(index).dblclick();
  await expect(grid(page)).not.toHaveAttribute('data-opening-wave');
  await page.getByRole('button', { name: 'Ricomincia' }).click();
  await expect(grid(page)).toHaveAttribute('data-opening-wave', 'true');
});
