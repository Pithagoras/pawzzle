import { expect, test } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { newSession } from '../../src/application/progression';
import { catalogV2 } from '../../src/data/catalog-v2';
import { profileKey } from '../../src/infrastructure/profile-storage';

const documentBounds = (locator: Locator) =>
  locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + scrollX, y: y + scrollY, width, height };
  });

async function measureInk(image: Locator, peakMs?: number) {
  return image.evaluate(async (element: HTMLImageElement, time) => {
    await element.decode();
    if (time !== undefined) element.getAnimations()[0].currentTime = time;
    const canvas = document.createElement('canvas');
    const size = 120;
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d')!;
    context.drawImage(element, 0, 0, size, size);
    const pixels = context.getImageData(0, 0, size, size).data;
    let left = size;
    let top = size;
    let right = -1;
    let bottom = -1;
    let outlined = false;
    for (let index = 0; index < size * size; index++) {
      const offset = index * 4;
      if (!pixels[offset + 3]) continue;
      const x = index % size;
      const y = Math.floor(index / size);
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      if (pixels[offset] === 104 && pixels[offset + 1] === 64 && pixels[offset + 2] === 44) {
        outlined = true;
      }
    }
    const box = element.getBoundingClientRect();
    const parent = (
      element.closest('.game-mode') ?? element.parentElement!
    ).getBoundingClientRect();
    return {
      outlined,
      clear:
        left > 0 &&
        top > 0 &&
        right < size - 1 &&
        bottom < size - 1 &&
        box.left + (left * box.width) / size >= parent.left &&
        box.top + (top * box.height) / size >= parent.top &&
        box.left + ((right + 1) * box.width) / size <= parent.right &&
        box.top + ((bottom + 1) * box.height) / size <= parent.bottom,
    };
  }, peakMs);
}

for (const puzzle of [catalogV2[0], catalogV2[8]]) {
  test(`contorno e HUD senza ritagli su ${puzzle.size}×${puzzle.size} a 320×568`, async ({
    page,
  }) => {
    const session = newSession(puzzle);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.clock.install();
    await page.addInitScript(
      ({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)),
      {
        key: profileKey,
        profile: {
          schemaVersion: 4,
          catalogVersion: 2,
          completedLevelIds: catalogV2.slice(0, puzzle.level - 1).map(({ id }) => id),
          availableHints: 10,
          soundEffects: false,
          session,
        },
      },
    );
    await page.goto('./');
    await page.addStyleTag({
      content: '[data-motion] img, img[data-motion] { animation-play-state: paused !important }',
    });
    await page.getByRole('button', { name: /Continua Livello/ }).click();
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    const board = page.locator('.board');
    const before = await documentBounds(board);
    const cells = board.getByRole('button');
    const correct = cells.nth(puzzle.solution[0]);
    const wrong = cells.nth(puzzle.regions.findIndex((_, i) => !puzzle.solution.includes(i)));

    await correct.tap();
    expect(await measureInk(correct.locator('img'))).toEqual({ clear: true, outlined: true });
    await correct.tap();
    await expect(correct.locator('img')).toHaveCSS('animation-name', 'stamp');
    expect(await measureInk(correct.locator('img'), 180 * 0.42)).toEqual({
      clear: true,
      outlined: true,
    });
    expect(await documentBounds(board)).toEqual(before);

    await wrong.tap();
    await wrong.tap();
    const hud = page.locator('.game-lives');
    const empty = hud.locator('[data-spent]');
    await expect(empty).toHaveCSS('animation-name', 'heart-pulse');
    const svg = (image: Locator) =>
      image.evaluate(async (element: HTMLImageElement) => (await fetch(element.src)).text());
    expect(await svg(empty)).toContain('#806658');
    expect((await measureInk(empty, 240 * 0.32)).clear).toBe(true);
    const adjacent = await hud.locator('img:not([data-spent])').last().boundingBox();
    const pulsing = await empty.boundingBox();
    expect(pulsing!.x).toBeGreaterThan(adjacent!.x + adjacent!.width);
    const hudBounds = await documentBounds(hud);
    await page.getByRole('button', { name: 'Prova', exact: true }).click();
    expect(await svg(empty)).toContain('#C8B2A7');
    expect(await documentBounds(hud)).toEqual(hudBounds);
    expect(await documentBounds(board)).toEqual(before);
  });
}

test('Vivace su viewport Android 360×800, medaglie e anello universale', async ({ page }) => {
  const puzzle = catalogV2[8];
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(
    ({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)),
    {
      key: profileKey,
      profile: {
        schemaVersion: 4,
        catalogVersion: 2,
        completedLevelIds: catalogV2.slice(0, 8).map((p) => p.id),
        availableHints: 0,
        session: newSession(puzzle),
      },
    },
  );
  await page.goto('./');
  await page.locator('.home-continue').click();
  const cells = page.locator('.cell');
  await expect(cells).toHaveCount(100);
  const background = (region: number) =>
    page
      .locator('.cell.region-' + region)
      .first()
      .evaluate((el) => getComputedStyle(el, '::before').backgroundColor);
  expect(await background(9)).toBe('rgb(217, 87, 101)');
  expect(await background(5)).toBe('rgb(223, 131, 194)');
  const medal = page.locator('.region-medals img[data-region="9"]');
  const svg = (image: Locator) =>
    image.evaluate(async (el: HTMLImageElement) => (await fetch(el.src)).text());
  await expect(medal).toHaveAttribute('data-state', 'pending');
  expect(await svg(medal)).toContain('#D95765');
  await cells.nth(puzzle.solution.find((i) => puzzle.regions[i] === 9)!).dblclick();
  await expect(medal).toHaveAttribute('data-state', 'complete');
  expect(await svg(medal)).toContain('#D95765');
  const wrong = puzzle.regions.findIndex((_, i) => !puzzle.solution.includes(i));
  await cells.nth(wrong).dblclick();
  const error = await svg(cells.nth(wrong).locator('img'));
  expect(error.match(/stroke=["']#641B36["']/g)).toHaveLength(2);
  expect(error).toContain('#FFF9EF');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
