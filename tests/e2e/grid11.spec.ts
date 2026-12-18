import { advanceWithMedals } from './next-level';
import { HINT_CONSUMPTION_ENABLED as consumes } from '../../src/application/hints';
import { test, expect } from '@playwright/test';
import { assigned, samples } from '../fixtures/grid11';
import { profileKey } from '../../src/infrastructure/profile-storage';
import { GRID_11_GENERATION_ENABLED } from '../../src/domain/production-balance';

for (const mixed of [true, false]) {
  test(
    mixed
      ? 'consuma 11 già assegnato e reintegra offline'
      : 'nuova richiesta L58 rispetta la configurazione',
    async ({ page, context }) => {
      const profile = assigned('D57', mixed ? ['D58'] : []);
      await page.addInitScript(
        ({ key, data }) => {
          if (!localStorage.getItem(key)) localStorage.setItem(key, data);
        },
        { key: profileKey, data: JSON.stringify({ schemaVersion: 4, ...profile }) },
      );
      await page.goto('./');
      const full = () =>
        page.waitForFunction(
          (k) => JSON.parse(localStorage.getItem(k)!).procedural?.reserve.length === 5,
          profileKey,
        );
      const read = () =>
        page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).procedural, profileKey);
      await full();
      if (!mixed) {
        expect((await read()).reserve[0].requested.size).toBe(GRID_11_GENERATION_ENABLED ? 11 : 10);
        return;
      }
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await context.setOffline(true);
      await page.locator('.home-continue').click();
      const cells = page.locator('.board .cell');
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      for (const i of samples.D57.solution) await cells.nth(i).dblclick();
      await advanceWithMedals(button('Prossimo livello'));
      await expect(cells).toHaveCount(121);
      await full();
      expect((await read()).active).toEqual(samples.D58);
      await expect(page.locator('.region-medals img')).toHaveCount(11);
      expect(
        await page
          .locator('.cell.region-10')
          .first()
          .evaluate((e) => getComputedStyle(e, '::before').backgroundColor),
      ).toBe('rgb(130, 148, 182)');
      await button('Prova').click();
      await cells.last().click();
      await page.reload();
      await page.locator('.home-continue').click();
      await button('Undo').click();
      await expect(button('Undo')).toBeDisabled();
      await button('Annulla').click();
      for (const i of samples.D58.solution) await cells.nth(i).dblclick();
      await expect(button('Prossimo livello')).toBeVisible();
    },
  );
}

test('L58 attivo offline, aiuti persistenti e geometria da 320 px', async ({ page, context }) => {
  const initial = assigned('D58', ['D59']);
  await page.addInitScript(
    ({ key, data }) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem(key, data);
        sessionStorage.setItem('seeded', '1');
      }
    },
    { key: profileKey, data: JSON.stringify({ schemaVersion: 4, ...initial }) },
  );
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k)!).procedural.reserve.length === 5,
    profileKey,
  );
  await context.setOffline(true);
  const open = () => page.locator('.home-continue').click();
  await open();
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [430, 932],
    [1280, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('.board .cell')).toHaveCount(121);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    const rectangles = await page
      .locator('.region-medals img')
      .evaluateAll((elements) => elements.map((e) => e.getBoundingClientRect()));
    expect(rectangles).toHaveLength(11);
    expect(
      await page
        .locator('.region-medals img')
        .evaluateAll((elements) => elements.every((e) => (e as HTMLImageElement).naturalWidth > 0)),
    ).toBe(true);
    for (const [i, r] of rectangles.entries()) {
      expect(r.y).toBe(rectangles[0].y);
      expect(r.width).toBeGreaterThan(0);
      expect(r.left).toBeGreaterThanOrEqual(i ? rectangles[i - 1].right - 0.1 : 0);
      expect(r.right).toBeLessThanOrEqual(width);
    }
  }
  const click = (name: RegExp) => page.getByRole('button', { name }).click();
  if (consumes) {
    await expect(page.getByRole('button', { name: 'Aiuto 0' })).toBeDisabled();
    return;
  }
  for (const action of [/^Utilizza aiuto/, /^Riapri suggerimento/]) {
    await click(/^Aiuto 0/);
    await click(/^Suggerimento logico/);
    await click(action);
    await click(/^Ho capito/);
    await page.reload();
    await open();
  }
  await click(/^Aiuto 0/);
  await click(/^Rivela impronta/);
  await click(/^Utilizza aiuto/);
  await page.reload();
  await open();
  expect(
    await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), profileKey),
  ).toMatchObject({
    availableHints: 0,
    session: { hintsUsed: 2, logicalHintsUsed: 1 },
    procedural: { active: samples.D58 },
  });
});
