import { catalog } from '../../src/data/catalog';
import { test, expect } from '@playwright/test';
import { win, hour } from '../../src/domain/streak';
import { localStamp } from '../../src/infrastructure/streak-clock';
import { useLegacyCatalogFixture } from './legacy-catalog-fixture';
useLegacyCatalogFixture();
test('serie offline, riscossione unica, recupero di collaudo', async ({ page, context }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const at = Date.UTC(2026, 1, 10, 12);
  await page.clock.setFixedTime(at + 20 * hour);
  const streak = [1, 2, 3].reduce<ReturnType<typeof win> | undefined>(
    (s, i) => win(s, i, localStamp(at - (3 - i) * 23 * hour)),
    undefined,
  );
  await page.goto('./');
  const flame = page.getByRole('button', { name: /Serie giornaliera/ });
  await expect(flame).toBeVisible();
  await page.evaluate(
    ({ s, ids }) =>
      localStorage.setItem(
        'pawzzle.savegame',
        JSON.stringify({
          schemaVersion: 2,
          completedLevelIds: ids,
          session: null,
          availableHints: 10,
          streak: s,
        }),
      ),
    { s: streak, ids: catalog.slice(0, 3).map((p) => p.id) },
  );
  await page.reload();
  await expect(flame).toContainText('!');
  const shot = async (name: string) => {
    if (process.env.PAWZZLE_STREAK_SCREENSHOTS && info.project.name === 'chromium') {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: 'docs/f611/' + name + '.png' });
    }
  };
  await page.setViewportSize({ width: 320, height: 568 });
  expect((await flame.boundingBox())!.width).toBeLessThan(120);
  await expect(page.getByRole('button', { name: 'Impostazioni' })).toBeInViewport();
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('home');
  await flame.click();
  await shot('premio');
  await context.setOffline(true);
  await page.getByText('Riscuoti 1 aiuto').click();
  await expect(page.getByText('Premio aggiunto al saldo!')).toBeVisible();
  await context.setOffline(false);
  await page.clock.setFixedTime(at + 25 * hour);
  await page.reload();
  await expect(flame).toContainText('↺');
  await flame.click();
  await expect(page.getByText(/Riscuoti/)).toHaveCount(0);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!).availableHints),
  ).toBe(11);
  await shot('recupero');
  await page.getByText(/Simula recupero/).click();
  await expect(page.getByText('Recupero simulato riuscito')).toBeVisible();
  await expect(page.getByText('3 in serie · Record 3')).toBeVisible();
  await expect(page.getByText('Attivo · 23:00:00')).toBeVisible();
  await page.clock.setFixedTime(at + 48 * hour);
  await page.reload();
  await expect(flame).toHaveText('0');
});

test('Prova confermata accredita una sola vittoria offline', async ({ page, context }) => {
  await page.clock.install();
  await page.goto('./');
  await expect(page.locator('.flame')).toHaveText('0');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.getByRole('button', { name: /Continua/ }).click();
  await page.clock.pauseAt(new Date(Date.now() + 1500));
  await page.getByRole('button', { name: 'Prova' }).click();
  for (const i of catalog[0].solution) {
    const cell = page.locator('.board .cell').nth(i);
    await cell.tap();
    await cell.tap();
  }
  const saved = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!).streak);
  expect(await saved()).toBeUndefined();
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Conferma' }).click();
  await expect(page.getByText('Ben fatto!')).toBeVisible();
  expect((await saved()).run.count).toBe(1);
  await page.reload();
  await expect(page.locator('.flame')).toHaveText('1');
  expect((await saved()).history).toHaveLength(1);
});
for (const merge of [true, false]) {
  test(
    'serie provvisoria e profilo invariato dopo ' + (merge ? 'fusione' : 'rinuncia'),
    async ({ page }) => {
      const at = Date.UTC(2026, 1, 10, 12);
      await page.clock.setFixedTime(at + 26 * hour);
      const previous = win(undefined, 1, localStamp(at));
      const pending = win(previous, 2, localStamp(at + 25 * hour));
      await page.goto('./');
      await expect(page.locator('.flame')).toHaveText('0');
      await page.evaluate((p) => localStorage.setItem('pawzzle.savegame', JSON.stringify(p)), {
        schemaVersion: 2,
        completedLevelIds: catalog.slice(0, 2).map((p) => p.id),
        session: null,
        availableHints: 13,
        streak: pending,
      });
      await page.reload();
      await expect(page.locator('.flame')).toContainText('↺');
      await page.getByRole('button', { name: /Continua Livello 3/ }).click();
      await page.getByRole('button', { name: 'Home', exact: true }).click();
      const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!));
      const before = await read();
      await page.locator('.flame').click();
      await page.getByText(merge ? /Simula recupero/ : /Rinuncia al recupero/).click();
      await expect(page.getByText(/Simula recupero/)).toHaveCount(0);
      const after = await read();
      expect(after.streak.pending).toBeUndefined();
      expect(after.session).toEqual(before.session);
      expect(after.completedLevelIds).toEqual(before.completedLevelIds);
      expect(after.availableHints).toBe(13);
      await page.reload();
      await expect(page.locator('.flame')).toHaveText(merge ? '2' : '1');
    },
  );
}
