import { expect, test } from '@playwright/test';
import { profileKey } from '../../src/infrastructure/profile-storage';
import { deployment, serveDeployment } from './local-deployment';

// Exercise the exact published assets on an isolated loopback origin.
const previous = process.env.PAWZZLE_CURVE3_DIST;
if (previous) {
  test('aggiornamento PWA v3 → v4, protezione, annullamento e ripartenza esplicita offline', async ({
    page,
    context,
  }) => {
    let files = await deployment(previous);
    const { url, close } = await serveDeployment(() => files);
    const raw = () => page.evaluate((k) => localStorage.getItem(k)!, profileKey);
    const full = () =>
      page.waitForFunction(
        (k) => JSON.parse(localStorage.getItem(k)!)?.procedural.reserve.length === 5,
        profileKey,
      );
    const home = page.locator('.home-continue');
    try {
      await page.goto(url);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await full();
      await page.reload();
      await home.click();
      await page.locator('.board .cell').first().click();
      await expect(page.locator('.board .cell').first()).toHaveAccessibleName(/croce$/);
      await page.getByRole('button', { name: 'Home', exact: true }).click();
      await home.waitFor();
      const before = await raw();
      expect(JSON.parse(before).procedural.curveVersion).toBe(3);
      expect(JSON.parse(before).session.game.board[0]).toBe('cross');
      files = await deployment('dist');
      await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
      await page.waitForFunction(
        async () =>
          (await navigator.serviceWorker.getRegistration())?.waiting?.state === 'installed',
      );
      await Promise.all([
        page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
        page.getByRole('button', { name: 'Aggiorna Pawzzle' }).click(),
      ]);
      const protectedText = page.getByText(/Profilo di collaudo precedente/);
      await expect(protectedText).toBeVisible();
      expect(await raw()).toBe(before);
      await context.setOffline(true);
      await page.reload();
      await expect(protectedText).toBeVisible();
      await page.getByRole('button', { name: 'Impostazioni' }).click();
      const reset = page.getByRole('button', { name: 'Reset profilo' });
      await reset.click();
      await page.getByRole('button', { name: 'Annulla' }).click();
      expect(await raw()).toBe(before);
      expect(page.workers()).toHaveLength(0);
      await reset.click();
      await page.getByRole('dialog').getByRole('button', { name: 'Reset profilo' }).click();
      await expect(home).toContainText('Livello 1');
      await full();
      const fresh = JSON.parse(await raw());
      expect(fresh).toMatchObject({
        schemaVersion: 4,
        session: null,
        completedLevelIds: [],
        procedural: { curveVersion: 4, completed: 0, active: null, search: null },
      });
      expect(fresh.procedural.reserve.map((q: { classifierId: string }) => q.classifierId)).toEqual(
        Array(5).fill('B-E'),
      );
      await page.reload();
      await home.click();
      await expect(page.locator('.board .cell')).toHaveCount(49);
      expect(JSON.parse(await raw()).session.game.board.every((v: string) => v === 'empty')).toBe(
        true,
      );
    } finally {
      await close();
    }
  });
}
