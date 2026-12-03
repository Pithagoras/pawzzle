import { expect, test } from '@playwright/test';
import { firstPuzzle } from '../../src/data/first-puzzle';
import { layouts } from '../fixtures/layouts';

test('verifica manuale, errore generico, reset confermato e vittoria', async ({ page }) => {
  await page.clock.install();
  await page.goto('./');
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const cells = page.getByRole('group', { name: 'Tabellone 6 per 6' }).getByRole('button');
  const verify = page.getByRole('button', { name: 'Verifica' });
  const reset = page.getByRole('button', { name: 'Ricomincia' });
  await expect(cells).toHaveCount(36);
  await expect(cells.nth(1)).toHaveCSS('border-left-width', '3px');
  await expect(cells.nth(2)).toHaveCSS('border-left-width', '1px');
  await expect(verify).toBeDisabled();
  async function place(indices: readonly number[]) {
    for (const index of indices) {
      await cells.nth(index).tap();
      await cells.nth(index).tap();
    }
  }
  await place([0, 1, 2, 3, 4, 5]);
  await expect(page.getByText('Errori 0')).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  await verify.click();
  await expect(page.getByRole('status')).toHaveText('La disposizione non è corretta.');
  await expect(page.getByText('Errori 1')).toBeVisible();
  await verify.click();
  await expect(page.getByText('Errori 1')).toBeVisible();
  await place([6]);
  await expect(verify).toBeDisabled();
  page.once('dialog', (dialog) => dialog.dismiss());
  await reset.click();
  await expect(page.getByText('Impronte 7/6')).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await reset.click();
  await expect(page.getByText('Impronte 0/6')).toBeVisible();
  await expect(page.getByText('Errori 0')).toBeVisible();
  await place(firstPuzzle.solution);
  await expect(page.getByText('Puzzle completato!')).toHaveCount(0);
  await verify.click();
  await expect(page.getByRole('status')).toHaveText('Puzzle completato!');
  await expect(cells.nth(0)).toBeDisabled();
  await page.reload();
  await expect(page.getByRole('status')).toHaveText('Puzzle completato!');
});

for (const { size } of layouts) {
  test(`fixture ${size}×${size} su viewport mobile`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(`http://127.0.0.1:4174/pawzzle/?fixture=${size}`);
    const grid = page.getByRole('group', { name: `Tabellone ${size} per ${size}` });
    const cells = grid.getByRole('button');
    await expect(cells).toHaveCount(size ** 2);
    await expect(cells.nth(size)).toHaveCSS('border-top-width', '3px');
    await expect(cells.nth(1)).toHaveCSS('border-left-width', '1px');
    if (size !== 10) return;
    expect(
      await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
        viewportWidth: innerWidth,
        viewportHeight: innerHeight,
      })),
    ).toEqual({ width: 320, height: 568, viewportWidth: 320, viewportHeight: 568 });
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    const last = cells.nth(99);
    await last.tap();
    await expect(last).toHaveAccessibleName(/croce$/);
    await last.tap();
    await expect(last).toHaveAccessibleName(/impronta$/);
    const first = (await cells.nth(0).boundingBox())!;
    const ninth = (await cells.nth(8).boundingBox())!;
    const y = first.y + first.height / 2;
    await page.mouse.move(first.x + first.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(ninth.x + ninth.width / 2, y);
    await page.mouse.up();
    for (let index = 0; index < 9; index++)
      await expect(cells.nth(index)).toHaveAccessibleName(/croce$/);
    await page.mouse.move(first.x + first.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(ninth.x + ninth.width / 2, y);
    await page.mouse.up();
    for (let index = 0; index < 9; index++)
      await expect(cells.nth(index)).toHaveAccessibleName(/vuota$/);
    await expect(last).toHaveAccessibleName(/impronta$/);
  });
}
