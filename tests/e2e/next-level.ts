import { expect, type Page, type Locator } from '@playwright/test';

// A paused test clock also pauses automatic score dismissal.
// A fast click requests the next level as soon as the last medal is confirmed.
export async function advanceWithMedals(button: Locator) {
  const page = button.page();
  if (await page.locator('.score-dialog').isVisible()) await page.locator('.score-dialog').click();
  const dialog = page.getByRole('dialog', { name: 'Nuovo traguardo!' });
  const confirm = () => confirmMedals(page);
  await page.addLocatorHandler(dialog, confirm);
  try {
    await button.click();
  } finally {
    await page.removeLocatorHandler(dialog);
  }
  await confirm();
  await expect(dialog).toHaveCount(0);
}

export async function confirmMedals(page: Page) {
  const dialog = page.getByRole('dialog', { name: 'Nuovo traguardo!' });
  while (await dialog.isVisible()) {
    await dialog.getByRole('button', { name: 'Continua', exact: true }).click();
  }
}
