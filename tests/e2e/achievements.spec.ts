import { achievementFamilies } from '../../src/data/achievements';
import { test, expect } from '@playwright/test';

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [414, 848],
  [430, 932],
  [1280, 900],
]) {
  test('catalogo completo offline e ritorno ' + width + '×' + height, async ({ page, context }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    await page.getByRole('button', { name: 'I miei traguardi' }).click();
    const album = page.locator('.album');
    await expect(album.getByRole('heading', { level: 1 })).toHaveText('I miei traguardi');
    await expect(album.getByRole('heading', { level: 2 })).toHaveText([
      'Progressione',
      'Costanza',
      'Velocità',
      'Precisione',
      'Maestria',
      'Perseveranza',
    ]);
    await expect(album.getByRole('article')).toHaveCount(28);
    await expect(album.locator('.socket')).toHaveCount(28);
    await expect(album.locator('time')).toHaveCount(0);
    await expect(album.getByText('0/28')).toBeVisible();
    await expect(album.getByRole('progressbar', { name: 'Medaglie conquistate' })).toHaveAttribute(
      'value',
      '0',
    );
    const entries = achievementFamilies.flatMap((family) => family.entries);
    const cards = album.getByRole('article');
    await expect(cards.locator('h3')).toHaveText(entries.map((entry) => entry.title));
    await expect(cards.locator('p')).toHaveText(entries.map((entry) => entry.description));
    expect(
      await cards.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('data-achievement')),
      ),
    ).toEqual(entries.map((entry) => entry.id));
    await expect(album.locator('.album-meter')).toHaveText(
      entries.filter((entry) => entry.target).map((entry) => '0/' + entry.target),
    );
    await expect(cards.locator('progress[value="0"]')).toHaveCount(15);
    expect(
      await album.locator('.album-pages').evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const back = album.getByRole('button', { name: 'Torna alla Home' });
    const box = (await back.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual((await album.locator('h1').boundingBox())!.x);
    await album.locator('article').last().scrollIntoViewIfNeeded();
    expect(await album.locator('.album-pages').evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await expect(back).toBeInViewport({ ratio: 1 });
    expect(await back.boundingBox()).toEqual(box);
    await back.click();
    await page.locator('.home-continue').click();
    await expect(page.locator('.game-level').getByText('Livello 1')).toBeVisible();
    await expect(page.locator('.difficulty')).toHaveText('EASY');
    const logo = (await page.locator('.game-logo img').boundingBox())!;
    expect(logo.x + logo.width).toBeLessThanOrEqual(
      (await page.locator('.game-level').boundingBox())!.x,
    );
    await expect(page.locator('.board')).toBeInViewport({ ratio: 0.99 });
  });
}
