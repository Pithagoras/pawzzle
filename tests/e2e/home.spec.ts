import { test, expect } from '@playwright/test';
import { backgrounds } from '../../src/data/backgrounds';
import { assigned, samples } from '../fixtures/grid11';
import { beforeReward } from '../fixtures/streak';

test('Home Storybook offline, undici scene e comandi accessibili', async ({ page, context }) => {
  const profile = {
    schemaVersion: 4,
    ...assigned('A52', ['A53', 'A54', 'A55', 'A56', 'A57']),
    ...beforeReward(3, Date.now() + 22 * 3600000),
    unlockedBackgrounds: backgrounds.slice(1).map((b) => b.id),
  };
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(
    (p) => localStorage.setItem('pawzzle.savegame', JSON.stringify(p)),
    profile,
  );
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  const play = page.getByRole('button', { name: 'Continua Livello 52' });
  await expect(play).toHaveAccessibleDescription(samples.A52.difficulty);
  await expect(page.locator('.flame')).toHaveText('3');
  await expect(page.locator('.testing-tools')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(/puzzle completati|impronta alla volta/i);
  const logo = page.getByRole('img', { name: 'Pawzzle' });
  expect(
    await logo.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return !!(await caches.match(img.currentSrc));
    }),
  ).toBe(true);
  const shot = async (name: string) => {
    if (process.env.PAWZZLE_HOME_SHOTS && test.info().project.name === 'chromium')
      await page.screenshot({ path: 'docs/f614/' + name + '.png' });
  };
  for (const item of backgrounds) {
    if (item !== backgrounds[0]) {
      await page.getByRole('button', { name: 'La mia collezione' }).click();
      await page.getByRole('button', { name: 'Usa sfondo · ' + item.title }).click();
      await page.getByRole('button', { name: 'Torna alla Home' }).click();
    }
    const scene = page.locator('.ambient-scene');
    await expect(scene).toHaveAttribute('src', new RegExp(item.scene + '$'));
    await scene.evaluate((img: HTMLImageElement) => img.decode());
    await logo.evaluate((img: HTMLImageElement) => img.decode());
    if (
      ['il-rifugio', 'giardino-giapponese', 'orizzonte-orbitale', 'giardino-delle-stelle'].includes(
        item.id,
      )
    )
      await shot(item.id);
  }
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [414, 848],
    [430, 932],
  ]) {
    await page.setViewportSize({ width, height });
    if (width === 320) await shot('minimo-320');
    const inset = await page.addStyleTag({ content: 'body{--safe-top:47px;--safe-bottom:34px}' });
    const buttons = page.locator('.flow-screen button:visible');
    await expect(buttons).toHaveCount(6);
    const rects = await buttons.evaluateAll((nodes) =>
      nodes.map((el) => el.getBoundingClientRect().toJSON()),
    );
    const sign = (await logo.boundingBox())!;
    expect(rects[0].top).toBe(47);
    expect(rects[1].top).toBe(47);
    expect(sign.y).toBeGreaterThanOrEqual(47 + 46);
    expect(rects[2].top).toBeGreaterThan(sign.y + sign.height + height * 0.25);
    for (const [i, r] of rects.entries()) {
      expect(
        r.left >= 0 && r.right <= width && r.top >= 47 && r.bottom <= height - 34 && r.height >= 44,
      ).toBe(true);
      for (const b of rects.slice(i + 1))
        expect(
          r.right <= b.left || r.left >= b.right || r.bottom <= b.top || r.top >= b.bottom,
        ).toBe(true);
    }
    await inset.evaluate((el) => el.parentNode?.removeChild(el));
  }
  await play.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.game .difficulty')).toHaveText(samples.A52.difficulty);
});
