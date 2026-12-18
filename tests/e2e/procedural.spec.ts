import { advanceWithMedals } from './next-level';
import { HINT_CONSUMPTION_ENABLED as consumes } from '../../src/application/hints';
import { confirmRestart } from './confirm-restart';
import { useLegacyCatalogFixture } from './legacy-catalog-fixture';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { newSession } from '../../src/application/progression';
import { selectProceduralPuzzle } from '../../src/application/procedural-selection';
import type { Profile } from '../../src/application/progression';
import { catalog } from '../../src/data/catalog';
import { CURVE_VERSION, LEGACY_CURVE_VERSION } from '../../src/domain/difficulty-progression';
import { profileKey } from '../../src/infrastructure/profile-storage';
import { enumerateSolutions } from '../fixtures/puzzle-reference';
import { expectRegionColors } from './region-colors';

useLegacyCatalogFixture();

async function seedCompletedCatalog(page: Page) {
  const last = catalog.at(-1)!;
  const session = newSession(last);
  last.solution.forEach((cell) => (session.game.board[cell] = 'paw'));
  session.game.status = 'won';
  await page.addInitScript(
    ({ key, session, ids }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(
          key,
          JSON.stringify({
            schemaVersion: 2,
            completedLevelIds: ids,
            availableHints: 7,
            session,
          }),
        );
      }
      const fill = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = (buffer) => {
        if (buffer instanceof Uint32Array && buffer.length === 1) {
          buffer[0] = 20261204;
          return buffer;
        }
        return fill(buffer);
      };
    },
    { key: profileKey, session, ids: catalog.map(({ id }) => id) },
  );
}

function saved(page: Page): Promise<Profile & { schemaVersion: number }> {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey);
}

test('migra offline una vittoria salvata, riprova dopo un errore e riempie la nuova riserva', async ({
  page,
  context,
}) => {
  const seed = 20261204;
  const legacy = { curveVersion: LEGACY_CURVE_VERSION } as const;
  const first = selectProceduralPuzzle(
    { id: 1, level: 11, seed, round: 0, excluded: [] },
    undefined,
    legacy,
  );
  if (first.kind !== 'ready') throw new Error('Partita conclusa della curva 1 attesa');
  const active = first.puzzle;
  const second = selectProceduralPuzzle(
    { id: 2, level: 12, seed, round: 0, excluded: [active.fingerprint] },
    undefined,
    legacy,
  );
  if (second.kind !== 'ready') throw new Error('Riserva della curva 1 attesa');
  const session = newSession(active);
  active.solution.forEach((cell) => (session.game.board[cell] = 'paw'));
  session.game.status = 'won';
  session.elapsedMs = 12345;
  const old = {
    schemaVersion: 3,
    completedLevelIds: catalog.map(({ id }) => id),
    availableHints: 6,
    session,
    procedural: {
      seed,
      completed: 1,
      active,
      reserve: [second.puzzle],
      recent: [active.fingerprint],
      search: { level: 13, round: 2, blocked: true },
    },
  };
  await page.addInitScript(
    ({ key, curveVersion }) => {
      const Original = Worker;
      const migrationPage = sessionStorage.getItem('curva-test') !== null;
      window.Worker = class extends Original {
        postMessage(message: { level: number }) {
          if (migrationPage) {
            const profile = JSON.parse(localStorage.getItem(key)!);
            if (profile.procedural.curveVersion !== curveVersion) {
              sessionStorage.setItem('curva-prima-del-salvataggio', '1');
            }
            sessionStorage.setItem(
              'curva-primo-job',
              sessionStorage.getItem('curva-primo-job') ?? String(message.level),
            );
          }
          super.postMessage(message);
        }
      };
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key && sessionStorage.getItem('curva-test') === 'blocca') {
          throw new DOMException('Quota', 'QuotaExceededError');
        }
        set.call(this, name, value);
      };
    },
    { key: profileKey, curveVersion: CURVE_VERSION },
  );
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.evaluate(
    ({ key, old }) => {
      localStorage.setItem(key, JSON.stringify(old));
      sessionStorage.setItem('curva-test', 'blocca');
    },
    { key: profileKey, old },
  );
  await page.reload();
  await expect(page.getByText(/Salvataggio non riuscito/)).toBeVisible();
  expect(await saved(page)).toEqual(old);
  expect(await page.evaluate(() => sessionStorage.getItem('curva-primo-job'))).toBeNull();
  await page.evaluate(() => sessionStorage.setItem('curva-test', 'consenti'));
  await page.reload();
  await expect
    .poll(async () => (await saved(page)).procedural?.reserve.length, { timeout: 20000 })
    .toBe(5);
  const updated = await saved(page);
  expect(updated).toMatchObject({
    session,
    availableHints: 6,
    procedural: { curveVersion: CURVE_VERSION, completed: 1, active, recent: [active.fingerprint] },
  });
  expect(updated.procedural?.reserve.map(({ level }) => level)).toEqual([12, 13, 14, 15, 16]);
  expect(await page.evaluate(() => sessionStorage.getItem('curva-primo-job'))).toBe('12');
  expect(
    await page.evaluate(() => sessionStorage.getItem('curva-prima-del-salvataggio')),
  ).toBeNull();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Continua Livello 12' })).toBeVisible();
  expect(await saved(page)).toEqual(updated);
});

test('migra la fine del catalogo, genera offline e conserva lo stesso puzzle nei nuovi tentativi', async ({
  page,
  context,
}) => {
  await seedCompletedCatalog(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => (sessionStorage.getItem('test-visible') ? 'visible' : 'hidden'),
    });
    const RealWorker = Worker;
    window.Worker = class extends RealWorker {
      postMessage(message: unknown) {
        sessionStorage.setItem(
          'test-posted',
          String(Number(sessionStorage.getItem('test-posted')) + 1),
        );
        super.postMessage(message);
      }

      terminate() {
        sessionStorage.setItem(
          'test-terminated',
          String(Number(sessionStorage.getItem('test-terminated')) + 1),
        );
        super.terminate();
      }
    };
  });
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await expect(page.getByText('Preparazione del prossimo puzzle')).toBeVisible();
  expect(await saved(page)).toMatchObject({
    schemaVersion: 3,
    availableHints: 7,
    procedural: { completed: 0, reserve: [] },
  });
  expect(await page.evaluate(() => sessionStorage.getItem('test-posted'))).toBeNull();
  await page.evaluate(() => {
    sessionStorage.setItem('test-visible', '1');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect
    .poll(async () => (await saved(page)).procedural?.reserve.length, {
      timeout: 20000,
    })
    .toBe(5);
  const before = (await saved(page)).procedural!;
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('test-terminated'))).toBe('1');
  expect(await page.evaluate(() => sessionStorage.getItem('test-posted'))).toBe('5');
  expect(before.reserve.map(({ level }) => level)).toEqual([11, 12, 13, 14, 15]);
  expect(new Set(before.reserve.map(({ fingerprint }) => fingerprint)).size).toBe(5);
  const first = before.reserve[0];
  expect(enumerateSolutions(first.size, first.regions)).toEqual([first.solution]);
  const start = page.getByRole('button', { name: 'Continua Livello 11' });
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key && JSON.parse(value).session?.puzzleId === 'PROC_11') {
        Storage.prototype.setItem = write;
        throw new DOMException('Quota', 'QuotaExceededError');
      }
      write.call(this, name, value);
    };
  }, profileKey);
  await start.click();
  await expect(page.getByText('Salvataggio non riuscito.', { exact: false })).toBeVisible();
  expect((await saved(page)).procedural).toEqual(before);
  await start.click();
  const cells = page.getByRole('group', { name: /Tabellone/ }).getByRole('button');
  const grid = page.getByRole('group', { name: /Tabellone/ });
  await expect(cells).toHaveCount(first.size ** 2);
  await expectRegionColors(grid, first.size);
  await expect
    .poll(async () => (await saved(page)).procedural?.reserve.at(-1)?.level, {
      timeout: 15000,
    })
    .toBe(16);
  expect((await saved(page)).procedural?.active).toEqual(first);
  await page.getByRole('button', { name: 'Aiuto 7' }).click();
  await page.getByRole('button', { name: /^Rivela impronta/ }).click();
  await page.getByRole('button', { name: 'Utilizza aiuto' }).click();
  await expect(page.getByRole('button', { name: consumes ? 'Aiuto 6' : 'Aiuto 7' })).toBeVisible();
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Continua Livello 11' }).click();
  await expect(page.getByRole('button', { name: /impronta rivelata$/ })).toHaveCount(1);
  const wrong = Array.from({ length: first.size ** 2 }, (_, cell) => cell)
    .filter((cell) => !first.solution.includes(cell))
    .slice(0, 3);
  for (const cell of wrong) await cells.nth(cell).dblclick();
  await expect(page.getByRole('heading', { name: 'Vite esaurite' })).toBeVisible();
  await page.getByRole('button', { name: 'Ricomincia' }).click();
  await expect(page.getByRole('button', { name: consumes ? 'Aiuto 6' : 'Aiuto 7' })).toBeVisible();
  await expect(page.getByRole('button', { name: /: vuota$/ })).toHaveCount(first.size ** 2);
  expect((await saved(page)).procedural?.active).toEqual(first);
  await cells.nth(wrong[0]).click();
  await confirmRestart(page);
  expect((await saved(page)).procedural?.active).toEqual(first);
  await grid.scrollIntoViewIfNeeded();
  const placement = await grid.boundingBox();
  for (const cell of first.solution) await cells.nth(cell).dblclick();
  await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
  expect(await grid.boundingBox()).toEqual(placement);
  await expect(grid.locator('button:disabled')).toHaveCount(first.size ** 2);
  await advanceWithMedals(page.getByRole('button', { name: 'Prossimo livello' }));
  await expect(page.getByText('Livello 12', { exact: true })).toBeVisible();
  expect(await saved(page)).toMatchObject({
    availableHints: consumes ? 6 : 7,
    completedLevelIds: catalog.map(({ id }) => id),
    procedural: { completed: 1, active: before.reserve[1] },
  });
  const second = before.reserve[1];
  await cells.nth(second.solution[0]).dblclick();
  await page.getByRole('button', { name: consumes ? 'Aiuto 6' : 'Aiuto 7' }).click();
  await page.getByRole('button', { name: /^Suggerimento logico/ }).click();
  await page.getByRole('button', { name: 'Utilizza aiuto' }).click();
  await expect(page.getByRole('region', { name: 'Suggerimento logico' })).toBeVisible();
  expect((await saved(page)).session?.logicalHintsUsed).toBe(1);
});

test('mostra Riprova dopo un esaurimento e riparte solo su richiesta, anche dopo reload', async ({
  page,
}) => {
  await seedCompletedCatalog(page);
  await page.addInitScript(() => {
    const RealWorker = Worker;
    window.Worker = class extends RealWorker {
      postMessage(message: { id: number }) {
        if (sessionStorage.getItem('test-exhausted')) {
          super.postMessage(message);
          return;
        }
        sessionStorage.setItem('test-exhausted', '1');
        setTimeout(
          () =>
            this.dispatchEvent(
              new MessageEvent('message', {
                data: { kind: 'exhausted', id: message.id, attempts: 48 },
              }),
            ),
          0,
        );
      }
    };
  });
  await page.goto('./');
  const retry = page.getByRole('button', { name: 'Riprova' });
  await expect(retry).toBeVisible();
  await page.reload();
  await expect(retry).toBeVisible();
  expect((await saved(page)).procedural?.search).toEqual({ level: 11, round: 0, blocked: true });
  await retry.click();
  await expect(page.getByRole('button', { name: 'Continua Livello 11' })).toBeVisible({
    timeout: 16000,
  });
  expect((await saved(page)).procedural?.reserve[0].level).toBe(11);
});

test('resetta il profilo offline, ignora risposte precedenti e conserva le chiavi legacy', async ({
  page,
  context,
}) => {
  await seedCompletedCatalog(page);
  const legacyKey = 'pawzzle.core.LEVEL_001.v3';
  const legacyGame = newSession(catalog[0]).game;
  legacyGame.board[0] = 'paw';
  await page.addInitScript(
    ({ key, game }) => {
      localStorage.setItem(key, JSON.stringify({ schemaVersion: 3, ...game, trial: null }));
      localStorage.setItem('test-unrelated', 'preservato');
      const RealWorker = Worker;
      window.Worker = class extends RealWorker {
        postMessage(message: { id: number }) {
          if (sessionStorage.getItem('held-reset-job')) {
            super.postMessage(message);
            return;
          }
          sessionStorage.setItem('held-reset-job', String(message.id));
          const receive = this.onmessage;
          window.addEventListener(
            'stale-test-outcome',
            () => {
              receive?.call(
                this,
                new MessageEvent('message', {
                  data: { kind: 'exhausted', id: message.id, attempts: 48 },
                }),
              );
            },
            { once: true },
          );
        }
      };
    },
    { key: legacyKey, game: legacyGame },
  );
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.waitForFunction(() => sessionStorage.getItem('held-reset-job'));
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Impostazioni' }).click();
  const tools = page.getByRole('region', { name: 'Strumenti di collaudo' });
  const reset = tools.getByRole('button', { name: 'Reset profilo' });
  const confirmation = page.getByRole('dialog', { name: 'Reset profilo' });
  const before = await saved(page);
  await reset.click();
  await confirmation.getByRole('button', { name: 'Annulla' }).click();
  expect(await saved(page)).toEqual(before);
  expect((await saved(page)).completedLevelIds).toHaveLength(10);
  await reset.click();
  await expect(confirmation.getByText(/irreversibile/)).toBeVisible();
  await confirmation.getByRole('button', { name: 'Reset profilo' }).click();
  expect((await saved(page)).completedLevelIds).toHaveLength(0);
  await page.evaluate(() => window.dispatchEvent(new Event('stale-test-outcome')));
  const start = page.getByRole('button', { name: 'Continua Livello 1' });
  await expect(start).toBeVisible();
  expect(await saved(page)).toMatchObject({
    completedLevelIds: [],
    session: null,
    availableHints: 10,
    procedural: { active: null, completed: 0, recent: [], search: null },
  });
  await expect
    .poll(async () => (await saved(page)).procedural?.reserve.length, {
      timeout: 20000,
    })
    .toBe(5);
  await page.reload();
  await start.click();
  await expect(page.getByRole('button', { name: 'Aiuto 10' })).toBeVisible();
  await expect(page.getByRole('button', { name: /: vuota$/ })).toHaveCount(36);
  expect(await page.evaluate((key) => localStorage.getItem(key) !== null, legacyKey)).toBe(true);
  expect(await page.evaluate(() => localStorage.getItem('test-unrelated'))).toBe('preservato');
});

for (const procedural of [false, true]) {
  test(`reset da un profilo ${procedural ? 'procedurale' : 'statico parziale'} con scrittura atomica`, async ({
    page,
  }) => {
    const seed = 20261204;
    function fixture(level: number, excluded: string[] = []) {
      const outcome = selectProceduralPuzzle({ id: 1, level, seed, round: 0, excluded });
      if (outcome.kind !== 'ready') throw new Error('Fixture certificata attesa');
      return outcome.puzzle;
    }
    const recent = procedural ? [fixture(11).fingerprint] : [];
    const active = procedural ? fixture(12, recent) : null;
    if (active) recent.push(active.fingerprint);
    const reserve = procedural ? [fixture(13, recent)] : [];
    const session = newSession(active ?? catalog[1]);
    session.trial = {
      workingBoard: [...session.game.board],
      undoHistory: [[...session.game.board]],
    };
    const profile: Profile = {
      completedLevelIds: catalog.slice(0, procedural ? 10 : 1).map(({ id }) => id),
      availableHints: 3,
      session,
      procedural: {
        curveVersion: CURVE_VERSION,
        seed,
        completed: Number(procedural),
        active,
        reserve,
        recent,
        search: { level: procedural ? 14 : 11, round: 0, blocked: true },
      },
    };
    await page.addInitScript(
      ({ key, profile }) => {
        if (!localStorage.getItem(key))
          localStorage.setItem(key, JSON.stringify({ schemaVersion: 3, ...profile }));
      },
      { key: profileKey, profile },
    );
    await page.goto('./');
    await expect(
      page.getByRole('button', { name: `Continua Livello ${procedural ? 12 : 2}` }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Impostazioni' }).click();
    const reset = page
      .getByRole('region', { name: 'Strumenti di collaudo' })
      .getByRole('button', { name: 'Reset profilo' });
    const confirm = page
      .getByRole('dialog', { name: 'Reset profilo' })
      .getByRole('button', { name: 'Reset profilo' });
    await page.evaluate((key) => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key && JSON.parse(value).completedLevelIds.length === 0) {
          Storage.prototype.setItem = set;
          throw new DOMException('Quota', 'QuotaExceededError');
        }
        set.call(this, name, value);
      };
    }, profileKey);
    await reset.click();
    await confirm.click();
    await expect(page.getByText(/Salvataggio non riuscito/)).toBeVisible();
    expect(await saved(page)).toEqual({ schemaVersion: 3, ...profile });
    await reset.click();
    await confirm.click();
    await expect(page.getByRole('button', { name: 'Continua Livello 1' })).toBeVisible();
    expect(await saved(page)).toMatchObject({
      completedLevelIds: [],
      session: null,
      availableHints: 10,
      procedural: { curveVersion: CURVE_VERSION, active: null, recent: [], completed: 0 },
    });
  });
}
