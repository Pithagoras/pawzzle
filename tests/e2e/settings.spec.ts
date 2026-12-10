import { expect, test } from '@playwright/test';
import { catalogV2 } from '../../src/data/catalog-v2';
import { profileKey } from '../../src/infrastructure/profile-storage';

const sizes = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 1280, height: 900 },
];

for (const scene of ['il-rifugio', 'orizzonte-orbitale']) {
  for (const viewport of sizes) {
    test(`Impostazioni accessibili a ${viewport.width}×${viewport.height} con ${scene}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(
        ({ key, scene, ids }) => {
          Object.defineProperty(navigator, 'vibrate', {
            value: scene === 'orizzonte-orbitale' ? () => true : undefined,
          });
          if (!localStorage.getItem(key)) {
            localStorage.setItem(
              key,
              JSON.stringify({
                schemaVersion: 4,
                catalogVersion: 2,
                completedLevelIds: ids,
                backgroundId: scene,
                availableHints: 10,
                session: null,
              }),
            );
          }
        },
        { key: profileKey, scene, ids: catalogV2.map(({ id }) => id) },
      );
      await page.goto('./');
      const background = page.locator('.ambient-scene');
      await expect(background).toHaveAttribute('src', new RegExp(scene));
      const settings = page.getByRole('button', { name: 'Impostazioni' });
      await settings.click();
      await expect(page.getByRole('heading', { name: 'Impostazioni' })).toBeVisible();
      await expect(page.getByRole('img', { name: 'Pawzzle' })).toBeVisible();
      await expect(page.getByRole('switch', { name: 'Feedback aptico' })).toHaveCount(
        scene === 'orizzonte-orbitale' ? 1 : 0,
      );
      const sound = page.getByRole('switch', { name: 'Effetti sonori' });
      await expect(sound).toBeChecked();
      await expect(sound).toHaveAccessibleDescription('Suoni e motivi musicali.');
      await expect(sound).toHaveCSS('background-position', /100%|right/);
      const panels = await page
        .locator('.settings-panel')
        .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().width));
      expect(panels).toHaveLength(3);
      expect(new Set(panels).size).toBe(1);
      expect(
        await page
          .locator('label.settings-row')
          .evaluateAll((rows) => rows.every((row) => row.getBoundingClientRect().height >= 44)),
      ).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      if (process.env.PAWZZLE_SETTINGS_SCREENSHOTS && test.info().project.name === 'chromium') {
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({
          fullPage: true,
          path: `${process.env.PAWZZLE_SETTINGS_SCREENSHOTS}/${scene}-${viewport.width}.png`,
        });
      }
      await page.keyboard.press('Tab');
      await expect(sound).toBeFocused();
      await expect(sound).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Space');
      await expect(sound).not.toBeChecked();
      await expect(sound).toHaveCSS('background-position', /^2px|left/);
      await page.locator('summary').click();
      await expect(page.getByRole('region', { name: 'Come si gioca' })).toContainText('250 ms');
      await page.getByRole('button', { name: 'Torna alla Home' }).click();
      await expect(background).toHaveAttribute('src', new RegExp(scene));
      await page.reload();
      await settings.click();
      await expect(sound).not.toBeChecked();
    });
  }
}
