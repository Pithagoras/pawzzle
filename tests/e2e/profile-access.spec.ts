import { writeFile } from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';
import { profileKey } from '../../src/infrastructure/profile-storage';
import { assigned, samples } from '../fixtures/grid11';
import { advanceWithMedals } from './next-level';
const base = () => assigned('A52', ['A53', 'A54', 'A55', 'A56', 'A57']);
const saved = (page: Page) => page.evaluate((k) => localStorage.getItem(k), profileKey);
const home = (page: Page) => page.locator('.home-continue');
const retry = (page: Page) => page.getByRole('button', { name: 'Ricarica partita' });
async function seed(page: Page, profile = base()) {
  await page.addInitScript(
    ({ key, value }) => {
      if (!sessionStorage.getItem('prepared')) {
        localStorage.setItem(key, value);
        sessionStorage.setItem('prepared', '1');
      }
    },
    { key: profileKey, value: JSON.stringify({ schemaVersion: 4, ...profile }) },
  );
}
async function recover(page: Page, expected: string) {
  await expect(retry(page)).toBeVisible();
  await expect(home(page)).toHaveCount(0);
  expect(await saved(page)).toBe(expected);
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  expect(await saved(page)).toBe(expected);
  await Promise.all([
    page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
    retry(page).click(),
  ]);
  await home(page).waitFor();
  expect(await saved(page)).toBe(expected);
  await home(page).click();
  await page.locator('.board .cell').first().click();
  await page.locator('.game-home').click();
  expect(JSON.parse((await saved(page))!).session.game.board[0]).not.toBe('empty');
}
for (const mode of ['missing', 'reject', 'throw']) {
  test('lock unavailable ' + mode, async ({ page }) => {
    await seed(page);
    await page.addInitScript(
      (mode) =>
        Object.defineProperty(navigator, 'locks', {
          value:
            mode === 'missing'
              ? undefined
              : {
                  request() {
                    if (mode === 'throw') throw Error('disabled');
                    return Promise.reject(Error('denied'));
                  },
                },
        }),
      mode,
    );
    await page.goto('./');
    await expect(retry(page)).toBeVisible();
    const expected = JSON.stringify({ schemaVersion: 4, ...base() });
    expect(await saved(page)).toBe(expected);
    await page.reload();
    await expect(retry(page)).toBeVisible();
    expect(await saved(page)).toBe(expected);
  });
}

// Only the failing WebKit case. No extra storage reads or waits in the race.
function observeClose(key: string) {
  const role = location.pathname.endsWith('.svg') ? 'external' : 'app';
  const documentId = performance.timeOrigin;
  const describe = (raw: string | null) => {
    const p = raw && JSON.parse(raw);
    return p && [p.session?.puzzleId, p.availableHints, p.session?.elapsedMs];
  };
  const log = (event: string, ...data: unknown[]) =>
    console.debug(
      'profile-close',
      JSON.stringify([documentId, performance.now(), role, event, ...data]),
    );
  const { getItem, setItem } = Storage.prototype;
  let lastRead: string | null = null;
  Storage.prototype.getItem = function (k) {
    const value = getItem.call(this, k);
    if (k === key) lastRead = value;
    return value;
  };
  Storage.prototype.setItem = function (k, v) {
    setItem.call(this, k, v);
    if (k === key)
      log('write', describe(lastRead), describe(v), role === 'app' ? new Error().stack : undefined);
  };
  // Capture before the fixture suppresses delivery to the application.
  window.addEventListener(
    'storage',
    (e) => {
      if (e.key === key) log('storage', e.url, describe(e.oldValue), describe(e.newValue));
    },
    true,
  );
  for (const name of ['pagehide', 'visibilitychange'])
    window.addEventListener(
      name,
      () => log(name, document.visibilityState, describe(lastRead)),
      true,
    );
}

test.afterEach(async ({ context }, info) => {
  if (info.project.name !== 'webkit-iphone' || info.title !== 'stale snapshot close') return;
  if (info.status === 'passed') return context.tracing.stop();
  try {
    // Record independent bytes only after a failure, without starting another editor.
    const fresh = await context.newPage();
    await fresh.goto('./icons/app-icon.svg');
    const readings = [];
    for (const tab of context.pages()) {
      readings.push({ url: tab.url(), fresh: tab === fresh, raw: await saved(tab) });
    }
    await writeFile(info.outputPath('profile-after-failure.json'), JSON.stringify(readings));
  } finally {
    await context.tracing.stop({ path: info.outputPath('profile-close-trace.zip') });
  }
});

for (const mode of ['trial', 'hint', 'advance', 'reset', 'timer', 'close', 'storage']) {
  test('stale snapshot ' + mode, async ({ page, context }) => {
    test.setTimeout(45000);
    if (mode === 'close' && test.info().project.name === 'webkit-iphone') {
      await context.tracing.start({ snapshots: true });
      await context.addInitScript(observeClose, profileKey);
    }
    const other = await context.newPage();
    await other.goto('./icons/app-icon.svg');
    await seed(page);
    // Except for the storage case, force the synchronous check to run without notification.
    if (mode !== 'storage')
      await page.addInitScript(() =>
        window.addEventListener('storage', (e) => e.stopImmediatePropagation()),
      );
    await page.goto('./');
    await home(page).waitFor();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    const button = (name: string | RegExp) =>
      page.getByRole('button', { name, exact: typeof name === 'string' });
    const cells = page.locator('.board .cell');
    if (mode === 'reset') {
      await button('Impostazioni').click();
      await button('Reset profilo').click();
    } else await home(page).click();
    if (mode === 'trial') {
      await button('Prova').click();
      await cells.last().click();
    }
    if (mode === 'hint') {
      await button(/^Aiuto /).click();
      await button(/^Rivela impronta/).click();
    }
    if (mode === 'advance') for (const i of samples.A52.solution) await cells.nth(i).dblclick();
    const prior = await saved(page);
    const expected = JSON.stringify({
      schemaVersion: 4,
      ...assigned('D58'),
      availableHints: 7,
      procedural: {
        ...assigned('D58').procedural!,
        search: { level: 59, round: 0, blocked: true },
      },
    });
    expect(prior).not.toBe(expected);
    await other.evaluate(({ key, value }) => localStorage.setItem(key, value), {
      key: profileKey,
      value: expected,
    });
    if (mode === 'trial') await button('Undo').click();
    if (mode === 'hint') await button('Utilizza aiuto').click();
    if (mode === 'advance') await advanceWithMedals(button('Prossimo livello'));
    if (mode === 'reset')
      await page.getByRole('dialog').getByRole('button', { name: 'Reset profilo' }).click();
    if (mode === 'close') {
      await page.close();
      expect(await saved(other)).toBe(expected);
      // The app requests the lock with ifAvailable, so it won't queue a retry.
      // Observe teardown from the same-origin SVG before starting the next editor.
      const profileLocks = () =>
        other.evaluate(async (key) => {
          const { held = [], pending = [] } = await navigator.locks.query();
          return {
            held: held.filter((lock) => lock.name === key).length,
            pending: pending.filter((lock) => lock.name === key).length,
          };
        }, profileKey);
      await expect.poll(profileLocks).toEqual({ held: 0, pending: 0 });
      await other.goto('./');
      await expect.poll(profileLocks).toEqual({ held: 1, pending: 0 });
      await expect(home(other)).toBeVisible();
      expect(await saved(other)).toBe(expected);
      return;
    }
    await expect(page.getByText('Partita aggiornata altrove')).toBeVisible({ timeout: 8000 });
    await recover(page, expected);
  });
}

test('simultaneous initial writes grant exactly one editor', async ({ context }) => {
  const pages = [await context.newPage(), await context.newPage()];
  for (const page of pages)
    await page.addInitScript((key) => {
      const original = navigator.locks.request.bind(navigator.locks);
      const save = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k === key)
          sessionStorage.setItem('writes', String(Number(sessionStorage.getItem('writes')) + 1));
        return save.call(this, k, v);
      };
      Object.defineProperty(navigator.locks, 'request', {
        value: (name: string, options: LockOptions, callback: LockGrantedCallback<unknown>) =>
          new Promise((resolve) => {
            Object.assign(window, { startLock: () => resolve(original(name, options, callback)) });
          }),
      });
    }, profileKey);
  await Promise.all(
    pages.map(async (p) => {
      await p.goto('./');
      await p.waitForFunction(() => 'startLock' in window);
    }),
  );
  await Promise.all(
    pages.map((p) =>
      p.evaluate(() => (window as unknown as { startLock: () => void }).startLock()),
    ),
  );
  await Promise.all(pages.map((p) => home(p).or(retry(p)).waitFor()));
  // React may paint Home before the effect that writes the first profile.
  const editors = await Promise.all(pages.map((p) => home(p).isVisible()));
  expect(editors.filter(Boolean)).toHaveLength(1);
  const winner = pages[editors.indexOf(true)],
    loser = pages[editors.indexOf(false)];
  await expect(retry(loser)).toBeVisible();
  await winner.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k) ?? 'null')?.procedural.reserve.length === 5,
    profileKey,
  );
  const writes = await Promise.all(
    pages.map((p) => p.evaluate(() => Number(sessionStorage.getItem('writes')) > 0)),
  );
  expect(writes).toEqual(editors);
  const snapshot = await saved(winner);
  expect(await saved(loser)).toBe(snapshot);
  await winner.close();
  await loser.close();
  const fresh = await context.newPage();
  await fresh.goto('./');
  await home(fresh).waitFor();
  expect(await saved(fresh)).toBe(snapshot);
});
test('two producers, pause and stale Worker response offline', async ({ page, context }) => {
  test.setTimeout(50000);
  const other = await context.newPage();
  await seed(page, assigned('A52', ['A53', 'A54', 'A55', 'A56']));
  await page.addInitScript(() => {
    const Real = window.Worker;
    window.Worker = class extends Real {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        this.addEventListener(
          'message',
          (e) => {
            e.stopImmediatePropagation();
            const handler = this.onmessage!;
            Object.assign(window, { deliverLate: () => handler.call(this, e) });
          },
          { capture: true },
        );
      }
      terminate() {
        sessionStorage.setItem('terminated', 'yes');
        super.terminate();
      }
    };
  });
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller && 'deliverLate' in window);
  const before = await saved(page);
  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  expect(await page.evaluate(() => sessionStorage.getItem('terminated'))).toBe('yes');
  await other.goto('./');
  await home(other).waitFor();
  await other.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k)!).procedural.reserve.length === 5,
    profileKey,
  );
  const expected = await saved(other);
  expect(expected).not.toEqual(before);
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
  await expect(retry(page)).toBeVisible();
  await page.evaluate(() => (window as unknown as { deliverLate: () => void }).deliverLate());
  expect(await saved(other)).toBe(expected);
  await other.close();
  await page.close();
  const fresh = await context.newPage();
  await fresh.goto('./');
  await home(fresh).waitFor();
  expect(await saved(fresh)).toBe(expected);
});
