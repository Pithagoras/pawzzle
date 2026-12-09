import { test } from '@playwright/test';

export function useLegacyCatalogFixture() {
  test.use({ baseURL: 'http://127.0.0.1:4174/pawzzle/' });
  test.beforeEach(async ({ context }) => {
    await context.addInitScript(() => sessionStorage.setItem('pawzzle-test-legacy', 'true'));
  });
}
