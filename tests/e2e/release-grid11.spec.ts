import { advanceWithMedals } from './next-level';
import { execFileSync } from 'node:child_process';
import { catalog } from '../../src/data/catalog';
import { catalogV2 } from '../../src/data/catalog-v2';
import { layoutFingerprint, type ProceduralPuzzle } from '../../src/domain/procedural-puzzle';
import { shapeSignature } from '../../src/domain/production-balance';
import type { PuzzleJob, PuzzleOutcome } from '../../src/application/procedural-selection';

import { selectProceduralPuzzle } from '../../src/application/procedural-selection';
import { newSession } from '../../src/application/progression';
import { test, expect, type Page } from '@playwright/test';
import { assigned, samples } from '../fixtures/grid11';
import { profileKey } from '../../src/infrastructure/profile-storage';
import { deployment, serveDeployment } from './local-deployment';

const previous = process.env.PAWZZLE_PREVIOUS;
const rollback = process.env.PAWZZLE_ROLLBACK;
async function seed(page: Page, profile: ReturnType<typeof assigned>) {
  await page.addInitScript(
    ({ key, value }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, value);
    },
    { key: profileKey, value: JSON.stringify({ schemaVersion: 4, ...profile }) },
  );
}
const read = (page: Page) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).procedural, profileKey);
const home = (page: Page) => page.locator('.home-continue');
async function load(page: Page, url: string) {
  await page.goto(url);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await home(page).waitFor();
}
const script = (page: Page) => page.locator('script[type=module][src]').first().getAttribute('src');
const full = (page: Page) =>
  page.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k)!).procedural.reserve.length === 5,
    profileKey,
  );
async function stage(page: Page) {
  await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
  await page.waitForFunction(
    async () => (await navigator.serviceWorker.getRegistration())?.waiting?.state === 'installed',
  );
}
const summary = (p: Awaited<ReturnType<typeof read>>) => [
  p.completed,
  p.active.level,
  p.reserve.map((q: { level: number; size: number }) => [q.level, q.size]),
];
if (previous && rollback && process.env.PAWZZLE_RELEASE_PROBES === '1') {
  for (const scenario of ['baseline', 'candidate', 'upgrade', 'frozen', 'standalone']) {
    test('concurrency ' + scenario, async ({ context, browserName }) => {
      test.skip(['frozen', 'standalone'].includes(scenario) && browserName !== 'chromium', 'CDP');
      test.setTimeout(60000);
      let files = await deployment(scenario === 'candidate' ? 'dist' : previous);
      const { url, close } = await serveDeployment(() => files);
      try {
        let a = await context.newPage(),
          b = await context.newPage();
        if (scenario === 'standalone') {
          const client = await context.newCDPSession(a);
          await client.send('Emulation.setEmulatedMedia', {
            features: [{ name: 'display-mode', value: 'standalone' }],
          });
          test.skip(
            !(await a.evaluate(() => matchMedia('(display-mode: standalone)').matches)),
            'standalone media unavailable',
          );
        }
        await seed(a, assigned('A52', ['A53', 'A54', 'A55', 'A56', 'A57']));
        await load(a, url);
        await a.reload();
        await home(a).waitFor();
        const blocked = (p: Page) => p.getByRole('button', { name: 'Ricarica partita' });
        if (scenario === 'candidate') {
          await b.goto(url);
          await blocked(b).waitFor();
        } else await load(b, url);
        const old = await script(b);
        const cdp = scenario === 'frozen' ? await context.newCDPSession(b) : null;
        if (cdp) await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
        if (scenario === 'upgrade' || scenario === 'standalone' || cdp) {
          files = await deployment('dist');
          await stage(a);
          await Promise.all([
            a.waitForEvent('framenavigated', (f) => f === a.mainFrame()),
            a.getByRole('button', { name: 'Aggiorna Pawzzle' }).click(),
          ]);
          await home(a).or(blocked(a)).waitFor();
          expect(await script(a)).not.toBe(old);
          // Whichever updated document acquired the lock is the only editor.
          if (await blocked(a).isVisible()) {
            if (cdp) await cdp.send('Page.setWebLifecycleState', { state: 'active' });
            [a, b] = [b, a];
          }
          await home(a).waitFor();
        }
        await home(a).click();
        for (const i of samples.A52.solution) await a.locator('.board .cell').nth(i).dblclick();
        await advanceWithMedals(a.getByRole('button', { name: 'Prossimo livello' }));
        await full(a);
        await a.locator('.game-home').click();
        const snapshot = (p: Page) => p.evaluate((k) => localStorage.getItem(k), profileKey);
        const saved = await snapshot(a);
        const advanced = await read(a);
        expect(advanced.active.level).toBe(53);
        expect(advanced.reserve.at(-1).size).toBe(scenario === 'baseline' ? 10 : 11);
        if (cdp) await cdp.send('Page.setWebLifecycleState', { state: 'active' });
        const beforeAction = await script(b);
        if (scenario === 'baseline') {
          await home(b).click();
          await b.locator('.board .cell').first().click();
          await b.locator('.game-home').click();
        } else {
          await expect(blocked(b)).toBeVisible();
          await expect(home(b)).toHaveCount(0);
          expect(await snapshot(b)).toEqual(saved);
        }
        const after = await read(a);
        const scripts = [old, await script(a), await script(b)];
        await b.close();
        await a.close();
        const fresh = await context.newPage();
        await load(fresh, url);
        const reopened = await read(fresh);
        console.log(
          'PROBE',
          JSON.stringify({
            browserName,
            scenario,
            beforeAction,
            scripts,
            advanced: summary(advanced),
            after: summary(after),
            reopened: summary(reopened),
          }),
        );
        if (scenario === 'baseline') {
          // Historical negative control only. Never accept this outcome on a candidate.
          expect(reopened.active.level).toBe(52);
          expect(reopened.reserve.at(-1).level).toBe(57);
          return;
        }
        expect(summary(reopened)).toEqual(summary(advanced));
        expect(after).toEqual(advanced);
        expect(await snapshot(fresh)).toEqual(saved);
      } finally {
        await close();
      }
    });
  }
}
function archived() {
  const data = execFileSync(
    'git',
    ['show', 'af59aa5:docs/experiments/grid-11x11/mixed/jobs.json'],
    { maxBuffer: 16000000, encoding: 'utf8' },
  );
  const rows: { policy: string; seed: number; level: number; puzzle: ProceduralPuzzle }[] =
    JSON.parse(data).rows;
  const seed = 2026121301;
  const history = rows
    .filter((x) => x.policy === 'D' && x.seed === seed && x.level < 66)
    .map((x) => x.puzzle);
  const job: PuzzleJob = {
    id: 66,
    level: 66,
    seed,
    round: 0,
    selectionVersion: 2,
    excluded: [
      ...new Set([...catalog, ...catalogV2].map(layoutFingerprint)),
      ...history.slice(-16).map((p) => p.fingerprint),
    ],
    recentShapes: history.slice(-2).map(shapeSignature),
  };
  return job;
}
if (previous && rollback && process.env.PAWZZLE_RELEASE_PROBES === '1') {
  test('timings', async ({ browser, browserName }) => {
    test.setTimeout(180000);
    const job = archived();
    const builds = [previous, rollback, 'dist'];
    for (let rep = 0; rep < 3; rep++)
      for (let i = 0; i < 3; i++) {
        const index = (i + rep) % 3,
          folder = builds[index];
        const files = await deployment(folder);
        const worker = [...files.keys()].find((k) => k.includes('/puzzle.worker-'))!;
        const { url, close } = await serveDeployment(() => files);
        const page = await browser.newPage();
        try {
          await seed(page, assigned('A54'));
          await page.addInitScript(() => {
            const post = Worker.prototype.postMessage;
            const events: { level: number; ms: number; start: number }[] = [];
            Object.assign(window, { events });
            Worker.prototype.postMessage = function (this: Worker, message: PuzzleJob) {
              const start = performance.now();
              this.addEventListener(
                'message',
                () => events.push({ level: message.level, start, ms: performance.now() - start }),
                { once: true },
              );
              post.call(this, message, {});
            };
          });
          await page.goto(url);
          await full(page);
          const stats = await page.evaluate(() => {
            const { events } = window as unknown as {
              events: { level: number; ms: number; start: number }[];
            };
            const last = events[4];
            return {
              jobs: events.map((x) => [x.level, Math.round(x.ms)]),
              fill: Math.round(last.start + last.ms - events[0].start),
            };
          });
          const q = await read(page);
          expect(q.reserve[3].requested.size).toBe(index === 2 ? 11 : 10);
          const { ms, result } = await page.evaluate(
            ({ worker, job }) =>
              new Promise<{ ms: number; result: PuzzleOutcome }>((resolve, reject) => {
                const start = performance.now();
                const w = new Worker(worker, { type: 'module' });
                const timer = setTimeout(() => {
                  w.terminate();
                  reject(Error('timeout 12 s'));
                }, 12000);
                w.onmessage = (e) => {
                  clearTimeout(timer);
                  w.terminate();
                  resolve({ ms: Math.round(performance.now() - start), result: e.data });
                };
                w.postMessage(job);
              }),
            { worker, job },
          );
          expect(result.kind).toBe('ready');
          if (result.kind !== 'ready') throw Error('missing');
          if (index === 2) expect(result.puzzle).toEqual(samples.D66);
          console.log(
            'TIMING',
            JSON.stringify({
              browserName,
              index,
              rep,
              ...stats,
              L66: ms,
              attempts: result.attempts,
              target: result.puzzle.requested.size,
              size: result.puzzle.size,
            }),
          );
        } finally {
          await page.close();
          await close();
        }
      }
  });
  test('rollback pending', async ({ browser, browserName }) => {
    test.setTimeout(90000);
    const files = await deployment(rollback);
    const { url, close } = await serveDeployment(() => files);
    try {
      for (const round of [0, 1]) {
        const page = await browser.newPage();
        await seed(page, assigned('D57', [], ['D57'], { level: 58, round, blocked: false }));
        await load(page, url);
        await full(page);
        const p = await read(page);
        expect(p.search).toBeNull();
        expect(p.reserve[0].requested.size).toBe(10);
        expect(p.reserve.every((v: ProceduralPuzzle) => v.size <= 10)).toBe(true);
        console.log('RETURN', browserName, round, JSON.stringify(summary(p)));
        await page.close();
      }
      for (const profile of [
        assigned('D65', ['D66']),
        assigned('D59', [], ['D58', 'D59']),
        assigned('A54', ['A55', 'A56', 'A57', 'A58', 'A59']),
        assigned('D57', [], ['D57'], { level: 58, round: 1, blocked: true }),
      ]) {
        const page = await browser.newPage();
        await seed(page, profile);
        await load(page, url);
        if (!profile.procedural!.search) await full(page);
        const p = await read(page);
        expect(p.active).toEqual(profile.procedural!.active);
        expect(p.recent).toEqual(profile.procedural!.recent);
        expect(p.search).toEqual(profile.procedural!.search);
        expect(p.reserve.slice(0, profile.procedural!.reserve.length)).toEqual(
          profile.procedural!.reserve,
        );
        await page.close();
      }
    } finally {
      await close();
    }
  });
}
if (previous && rollback && process.env.PAWZZLE_RELEASE_PROBES === '1') {
  test('activation during dispatched job', async ({ page, browserName }) => {
    test.setTimeout(60000);
    let files = await deployment(previous);
    const { url, close } = await serveDeployment(() => files);
    try {
      await seed(page, assigned('A52', ['A53', 'A54', 'A55', 'A56', 'A57']));
      await load(page, url);
      await page.reload();
      await home(page).waitFor();
      const old = await script(page);
      files = await deployment('dist');
      await stage(page);
      await page.evaluate(async () => {
        const post = Worker.prototype.postMessage;
        Worker.prototype.postMessage = function (this: Worker, message: PuzzleJob) {
          post.call(this, message, {});
          if (message.level === 58) {
            sessionStorage.setItem('dispatched', String(message.level));
            this.addEventListener('message', () => sessionStorage.setItem('returned', 'yes'), {
              once: true,
            });
            navigator.serviceWorker.addEventListener(
              'controllerchange',
              () =>
                sessionStorage.setItem('change', sessionStorage.getItem('returned') ?? 'pending'),
              { once: true },
            );
          }
        };
      });
      await home(page).click();
      for (const i of samples.A52.solution) await page.locator('.board .cell').nth(i).dblclick();
      await advanceWithMedals(page.getByRole('button', { name: 'Prossimo livello' }));
      await page.locator('.game-home').click();
      const update = page.getByRole('button', { name: 'Aggiorna Pawzzle' });
      await update.waitFor({ timeout: 5000 });
      expect(
        await page.evaluate(() => [
          sessionStorage.getItem('dispatched'),
          sessionStorage.getItem('returned'),
        ]),
      ).toEqual(['58', null]);
      await Promise.all([
        page.waitForEvent('framenavigated', {
          predicate: (f) => f === page.mainFrame(),
          timeout: 10000,
        }),
        update.click(),
      ]);
      await home(page).waitFor();
      await full(page);
      expect(await script(page)).not.toBe(old);
      const p = await read(page);
      const trace = await page.evaluate(() => [
        sessionStorage.getItem('dispatched'),
        sessionStorage.getItem('change'),
      ]);
      console.log('ACTIVATE', browserName, JSON.stringify(trace), JSON.stringify(summary(p)));
      expect(trace).toEqual(['58', 'pending']);
      expect(p.active).toEqual(samples.A53);
      expect(p.reserve.slice(0, 4)).toEqual([samples.A54, samples.A55, samples.A56, samples.A57]);
      expect(p.reserve[4]).toMatchObject({ level: 58, size: 11 });
    } finally {
      await close();
    }
  });
}
if (previous && rollback && process.env.PAWZZLE_RELEASE_PROBES === '1') {
  test('threshold and booked slots', async ({ browser }) => {
    test.setTimeout(80000);
    const files = await deployment('dist');
    const { url, close } = await serveDeployment(() => files);
    try {
      const r = selectProceduralPuzzle({
        level: 50,
        id: 50,
        selectionVersion: 2,
        seed: 2026121301,
        round: 0,
        excluded: [],
      });
      if (r.kind !== 'ready') throw Error('missing L50');
      const at50 = assigned('A51', ['A51', 'A52', 'A53', 'A54', 'A55']);
      at50.procedural!.active = r.puzzle;
      at50.procedural!.recent = [r.puzzle.fingerprint];
      at50.procedural!.completed = 39;
      at50.session = newSession(r.puzzle);
      for (const initial of [at50, assigned('A54', ['A55', 'A56', 'A57', 'A58', 'A59'])]) {
        const page = await browser.newPage();
        await seed(page, initial);
        await load(page, url);
        const progress = initial.procedural!;
        expect(await read(page)).toEqual(progress);
        await home(page).click();
        for (const i of progress.active!.solution)
          await page.locator('.board .cell').nth(i).dblclick();
        await advanceWithMedals(page.getByRole('button', { name: 'Prossimo livello' }));
        await full(page);
        const current = await read(page);
        expect(current.active).toEqual(progress.reserve[0]);
        expect(current.reserve.slice(0, 4)).toEqual(progress.reserve.slice(1));
        expect(current.reserve[4].requested.size).toBeLessThanOrEqual(10);
        console.log('BOUNDARY', JSON.stringify(summary(current)));
        await page.close();
      }
    } finally {
      await close();
    }
  });
}
