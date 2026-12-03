import { expect, test } from '@playwright/test';
import { DEMO_STORAGE_KEY, LEGACY_STORAGE_KEY } from '../../src/infrastructure/demo-storage';

test.use({ baseURL: 'http://127.0.0.1:4174/pawzzle/' });

test('all’apertura migra il salvataggio SPK e dopo il reset non ripristina la copia legacy', async ({
  page,
}) => {
  const raw = JSON.stringify(['paw', 'cross', ...Array(14).fill('empty')]);
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: LEGACY_STORAGE_KEY,
    raw,
  });
  await page.goto('./');
  const cells = page.getByRole('group').getByRole('button');
  await expect(cells.nth(0)).toHaveAccessibleName(/impronta$/);
  await expect(cells.nth(1)).toHaveAccessibleName(/croce$/);
  await expect
    .poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), DEMO_STORAGE_KEY))
    .toEqual({ schemaVersion: 1, board: JSON.parse(raw) });
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Azzera demo' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: /: vuota$/ })).toHaveCount(16);
  expect(await page.evaluate((key) => localStorage.getItem(key), LEGACY_STORAGE_KEY)).toBe(raw);
});

test('un salvataggio non supportato resta intatto durante le modifiche in memoria', async ({
  page,
}) => {
  const raw = '{"schemaVersion":2,"board":[]}';
  await page.addInitScript(
    ({ key, raw }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
    },
    { key: DEMO_STORAGE_KEY, raw },
  );
  await page.goto('./');
  await expect(page.getByRole('status')).toContainText('Impossibile leggere');
  const first = page.getByRole('group').getByRole('button').nth(0);
  await first.tap();
  await expect(first).toHaveAccessibleName(/croce$/);
  expect(await page.evaluate((key) => localStorage.getItem(key), DEMO_STORAGE_KEY)).toBe(raw);
});
