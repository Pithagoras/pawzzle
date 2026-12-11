import type { Page } from '@playwright/test';

export async function confirmRestart(page: Page, accept = true) {
  await page.getByRole('button', { name: 'Ricomincia', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Ricominciare il puzzle?' })
    .getByRole('button', { name: accept ? 'Ricomincia' : 'Annulla', exact: true })
    .click();
}
