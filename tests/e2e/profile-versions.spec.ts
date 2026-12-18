import { advanceWithMedals } from './next-level';
import { test, expect, type Page } from '@playwright/test';
import { profileKey } from '../../src/infrastructure/profile-storage';
import { assigned, samples } from '../fixtures/grid11';
import { deployment, serveDeployment } from './local-deployment';

const previous = process.env.PAWZZLE_PREVIOUS;
const rollback = process.env.PAWZZLE_ROLLBACK;
const home = (page: Page) => page.locator('.home-continue');
const stored = (page: Page) => page.evaluate((k) => localStorage.getItem(k), profileKey);
const warning = (page: Page) => page.getByRole('button', { name: 'Ricarica partita' });

if (previous && rollback && process.env.PAWZZLE_RELEASE_PROBES === '1') {
  // Freeze the two JS versions independently of the SW reload tested by pwa-update.
  for (const legacy of [false, true])
    test(
      legacy
        ? 'uncooperative old writer (negative control)'
        : 'cooperative OFF and ON share an exclusive writer',
      async ({ browser }) => {
        test.setTimeout(50000);
        const context = await browser.newContext({ serviceWorkers: 'block' });
        let files = await deployment(legacy ? previous : rollback);
        const { url, close } = await serveDeployment(() => files);
        try {
          const a = await context.newPage(),
            b = await context.newPage();
          await a.addInitScript(
            ({ key, raw }) => {
              if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
            },
            {
              key: profileKey,
              raw: JSON.stringify({
                schemaVersion: 4,
                ...assigned('A52', ['A53', 'A54', 'A55', 'A56', 'A57']),
              }),
            },
          );
          await a.goto(url);
          await home(a).waitFor();
          const before = await stored(a);
          files = await deployment('dist');
          await b.goto(url);
          if (!legacy) {
            await expect(warning(b)).toBeVisible();
            expect(await stored(b)).toBe(before);
            await a.evaluate(() => window.dispatchEvent(new Event('pagehide')));
            await warning(b).click();
          }
          await home(b).waitFor();
          const js = (p: Page) => p.locator('script[type=module][src]').first().getAttribute('src');
          expect(await js(b)).not.toEqual(await js(a));
          await home(b).click();
          for (const i of samples.A52.solution) await b.locator('.board .cell').nth(i).dblclick();
          await advanceWithMedals(b.getByRole('button', { name: 'Prossimo livello' }));
          await b.waitForFunction(
            (k) => JSON.parse(localStorage.getItem(k)!).procedural.reserve.length === 5,
            profileKey,
          );
          await b.locator('.game-home').click();
          const advanced = await stored(b);
          expect(JSON.parse(advanced!).procedural.reserve.at(-1)).toMatchObject({
            level: 58,
            size: 11,
          });
          if (legacy) {
            await home(a).click();
            await a.locator('.board .cell').first().click();
            await a.locator('.game-home').click();
            await expect(warning(b)).toBeVisible();
          } else {
            await a.evaluate(() => window.dispatchEvent(new Event('pageshow')));
            await expect(warning(a)).toBeVisible();
            expect(await stored(a)).toBe(advanced);
          }
          const after = await stored(b);
          await a.close();
          await b.close();
          const fresh = await context.newPage();
          await fresh.goto(url);
          await home(fresh).waitFor();
          expect(await stored(fresh)).toBe(after);
          if (legacy) {
            expect(JSON.parse(after!).procedural.active.level).toBe(52);
            expect(JSON.parse(after!).procedural.reserve.at(-1).level).toBe(57);
          } else expect(after).toBe(advanced);
        } finally {
          await context.close();
          await close();
        }
      },
    );
}

// Optional comparison against the archived unguarded candidate. No production instrumentation.
const unguarded = process.env.PAWZZLE_BEFORE_GUARD;
if (unguarded)
  test('save overhead', async ({ browser, browserName }) => {
    test.setTimeout(180000);
    for (const guarded of [false, true, true, false]) {
      const files = await deployment(guarded ? 'dist' : unguarded);
      const { url, close } = await serveDeployment(() => files);
      const page = await browser.newPage({ viewport: { width: 430, height: 932 } });
      try {
        await page.addInitScript(
          ({ key, raw }) => {
            if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
            const log = {
              tap: [] as number[],
              drag: [] as number[],
              writes: 0,
              reads: 0,
              worker: [] as number[],
              lock: [] as number[],
            };
            Object.assign(window, { log });
            const request = navigator.locks.request.bind(navigator.locks);
            Object.defineProperty(navigator.locks, 'request', {
              value: (name: string, opts: LockOptions, callback: LockGrantedCallback<unknown>) => {
                const start = performance.now();
                return request(name, opts, (lock) => {
                  log.lock.push(performance.now() - start);
                  return callback(lock);
                });
              },
            });
            const post = Worker.prototype.postMessage;
            Worker.prototype.postMessage = function (this: Worker, data: unknown) {
              const start = performance.now();
              this.addEventListener('message', () => log.worker.push(performance.now() - start), {
                once: true,
              });
              post.call(this, data, {});
            };
            const get = Storage.prototype.getItem,
              set = Storage.prototype.setItem;
            Storage.prototype.getItem = function (k) {
              if (k === key) log.reads++;
              return get.call(this, k);
            };
            Storage.prototype.setItem = function (k, v) {
              if (k === key) log.writes++;
              return set.call(this, k, v);
            };
            for (const type of ['pointermove', 'pointerup']) {
              let start = 0,
                writes = 0;
              window.addEventListener(
                type,
                () => {
                  start = performance.now();
                  writes = log.writes;
                },
                true,
              );
              window.addEventListener(type, () => {
                if (log.writes > writes)
                  log[type === 'pointermove' ? 'drag' : 'tap'].push(performance.now() - start);
              });
            }
          },
          { key: profileKey, raw: JSON.stringify({ schemaVersion: 4, ...assigned('D57') }) },
        );
        await page.goto(url);
        await home(page).click();
        const cells = page.locator('.board .cell');
        const pos = async (i: number) => {
          const r = (await cells.nth(i).boundingBox())!;
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        };
        const points = await Promise.all(Array.from({ length: 20 }, (_, i) => pos(i)));
        for (let rep = 0; rep < 4; rep++) {
          for (const { x, y } of points.slice(0, 10)) await page.mouse.click(x, y);
          await page.mouse.move(points[10].x, points[10].y);
          await page.mouse.down();
          await page.mouse.move(points[19].x, points[19].y, { steps: 9 });
          await page.mouse.up();
        }
        await page.waitForFunction(
          (k) => JSON.parse(localStorage.getItem(k)!).procedural.reserve.length === 5,
          profileKey,
        );
        const stats = await page.evaluate((key) => {
          const log = (
            window as unknown as {
              log: {
                tap: number[];
                drag: number[];
                worker: number[];
                reads: number;
                writes: number;
                lock: number[];
              };
            }
          ).log;
          const reads = log.reads;
          const expected = localStorage.getItem(key);
          const start = performance.now();
          for (let i = 0; i < 5000; i++)
            if (localStorage.getItem(key) !== expected) throw Error('changed');
          return { ...log, reads, probeMs: performance.now() - start, bytes: expected!.length };
        }, profileKey);
        console.log('OVERHEAD', JSON.stringify({ browserName, guarded, ...stats }));
        expect(stats.tap.length).toBeGreaterThan(0);
        expect(stats.drag.length).toBeGreaterThan(0);
        expect(stats.worker).toHaveLength(5);
        expect(stats.lock).toHaveLength(guarded ? 1 : 0);
      } finally {
        await page.close();
        await close();
      }
    }
  });
