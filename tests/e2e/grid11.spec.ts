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
      await button('Prossimo livello').click();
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
