import { advanceWithMedals } from './next-level';
import { expect, test } from '@playwright/test';
import { newSession } from '../../src/application/progression';
import { catalog } from '../../src/data/catalog';
import { catalogV2 } from '../../src/data/catalog-v2';
import { profileKey } from '../../src/infrastructure/profile-storage';

test('migra offline una partita 6×6 e assegna il nuovo catalogo dal livello successivo', async ({
  context,
  page,
}) => {
  const legacy = catalog[0];
  const session = newSession(legacy);
  const mark = legacy.regions.findIndex((_, cell) => !legacy.solution.includes(cell));
  session.game.board[mark] = 'cross';
  await page.addInitScript(
    ({ key, session }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(
          key,
          JSON.stringify({
            schemaVersion: 2,
            completedLevelIds: [],
            availableHints: 7,
            session,
          }),
        );
      }
    },
    { key: profileKey, session },
  );
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: /Continua/ }).click();
  const oldBoard = page.getByRole('group', { name: 'Tabellone 6 per 6' });
  await expect(oldBoard.getByRole('button').nth(mark)).toHaveAccessibleName(/croce$/);
  for (const cell of legacy.solution) await oldBoard.getByRole('button').nth(cell).dblclick();
  await expect(page.getByText('Ben fatto!')).toBeVisible();
  await advanceWithMedals(page.getByRole('button', { name: 'Prossimo livello' }));
  await expect(page.getByRole('group', { name: 'Tabellone 7 per 7' })).toBeVisible();
  const profile = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey);
  expect(profile).toMatchObject({
    schemaVersion: 4,
    catalogVersion: 2,
    availableHints: 7,
    completedLevelIds: [legacy.id],
    session: { puzzleId: catalogV2[1].id },
  });
  expect(profile.session.legacyStatic).toBeUndefined();
});

test('la produzione assegna il livello 11 certificato v2 senza rete', async ({ context, page }) => {
  await page.addInitScript(
    ({ key, ids }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(
          key,
          JSON.stringify({
            schemaVersion: 3,
            completedLevelIds: ids,
            availableHints: 10,
            session: null,
            procedural: {
              seed: 20261241,
              completed: 0,
              active: null,
              reserve: [],
              recent: [],
              search: null,
            },
          }),
        );
      }
    },
    { key: profileKey, ids: catalog.map(({ id }) => id) },
  );
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: /Continua/ }).click();
  await expect(
    page.getByRole('group', { name: /Tabellone [7-9] per [7-9]|Tabellone 10 per 10/ }),
  ).toBeVisible({ timeout: 15000 });
  const result = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey);
  expect(result.procedural).toMatchObject({
    curveVersion: 4,
    active: { level: 11, selectionVersion: 2, difficultyVersion: 2, classifierId: 'B-E' },
  });
  expect(result.procedural.active.size).toBeGreaterThanOrEqual(7);
});

test('una scrittura fallita conserva il vecchio profilo e sospende il Worker fino al salvataggio', async ({
  page,
}) => {
  const session = newSession(catalog[0]);
  const legacy = { schemaVersion: 2, completedLevelIds: [], availableHints: 4, session };
  await page.addInitScript(
    ({ key, legacy }) => {
      localStorage.setItem(key, JSON.stringify(legacy));
      Reflect.set(globalThis, 'pawzzleBlockWrite', true);
      Reflect.set(globalThis, 'pawzzleWorkerStarts', 0);
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key && Reflect.get(globalThis, 'pawzzleBlockWrite')) throw Error('Quota');
        write.call(this, name, value);
      };
      const BrowserWorker = window.Worker;
      window.Worker = class extends BrowserWorker {
        constructor(...args: ConstructorParameters<typeof Worker>) {
          super(...args);
          const starts = Reflect.get(globalThis, 'pawzzleWorkerStarts');
          Reflect.set(globalThis, 'pawzzleWorkerStarts', starts + 1);
        }
      };
    },
    { key: profileKey, legacy },
  );
  await page.goto('./');
  await expect(page.getByText('Salvataggio non riuscito.', { exact: false })).toBeVisible();
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey)).toEqual(
    legacy,
  );
  expect(await page.evaluate(() => Reflect.get(globalThis, 'pawzzleWorkerStarts'))).toBe(0);
  await page.evaluate(() => Reflect.set(globalThis, 'pawzzleBlockWrite', false));
  await page.getByRole('button', { name: /Continua/ }).click();
  await expect(page.getByRole('group', { name: 'Tabellone 6 per 6' })).toBeVisible();
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey);
  expect(saved).toMatchObject({
    schemaVersion: 4,
    availableHints: 4,
    session: { ...session, legacyStatic: true },
  });
});
