import { advanceWithMedals } from './next-level';
import { readdirSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { freshProfile, newSession, type Profile } from '../../src/application/progression';
import type { PuzzleJob, PuzzleOutcome } from '../../src/application/procedural-selection';
import { catalogV2 } from '../../src/data/catalog-v2';
import { puzzle, replay } from '../fixtures/production-difficulty';
import { profileKey } from '../../src/infrastructure/profile-storage';

const seed = 1288149701;
const read = (page: Page): Promise<Profile> =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), profileKey);
async function seedOnce(page: Page, data: Profile) {
  await page.addInitScript(
    ({ key, raw }) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, raw);
    },
    { key: profileKey, raw: JSON.stringify({ schemaVersion: 4, ...data }) },
  );
}

test('curva 3 protetta anche dopo annullamento, reset esplicito solo sul profilo sintetico', async ({
  page,
}) => {
  const old = freshProfile(seed, true);
  old.procedural!.curveVersion = 3;
  old.availableHints = 3;
  old.procedural!.search = { level: 11, round: 2, blocked: true };
  await seedOnce(page, old);
  await page.goto('./');
  await expect(page.getByText(/Profilo di collaudo precedente/)).toBeVisible();
  await expect(page.locator('.home-continue')).toHaveCount(0);
  const open = page.getByRole('button', { name: 'Reset profilo' });
  await page.getByRole('button', { name: 'Impostazioni' }).click();
  await open.click();
  await page.getByRole('button', { name: 'Annulla' }).click();
  await page.reload();
  await expect(page.getByText(/Profilo di collaudo precedente/)).toBeVisible();
  expect(await read(page)).toEqual({ schemaVersion: 4, ...old });
  expect(page.workers()).toHaveLength(0);
  await page.getByRole('button', { name: 'Impostazioni' }).click();
  await open.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset profilo' }).click();
  await expect(page.locator('.home-continue')).toBeVisible();
  expect((await read(page)).procedural?.curveVersion).toBe(4);
});

for (const level of [51, 58, 107, 110, 111, 150]) {
  test('Worker di produzione sul job congelato ' + level, async ({ page, browserName }) => {
    const old = freshProfile(seed, true);
    old.procedural!.curveVersion = 3;
    await seedOnce(page, old);
    await page.goto('./');
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const file = readdirSync('dist/assets').find(
      (name) => name.startsWith('puzzle.worker-') && name.endsWith('.js'),
    );
    expect(file).toBeTruthy();
    const { job, out } = replay(level);
    const response = await page.evaluate(
      ({ file, job }) =>
        new Promise<{ ms: number; outcome: PuzzleOutcome }>((resolve, reject) => {
          const start = performance.now();
          const worker = new Worker('./assets/' + file, { type: 'module' });
          const timer = setTimeout(() => {
            worker.terminate();
            reject(Error('timeout 12 s'));
          }, 12000);
          worker.onmessage = ({ data }) => {
            clearTimeout(timer);
            worker.terminate();
            resolve({ ms: performance.now() - start, outcome: data });
          };
          worker.onerror = () => {
            clearTimeout(timer);
            worker.terminate();
            reject(Error('worker'));
          };
          worker.postMessage(job);
        }),
      { file, job },
    );
    console.log('DC6d Worker', browserName, level, response.ms);
    expect(response.outcome).toEqual(out);
  });
}

test('blocco, round pendente, ripresa offline e ricostituzione dopo riapertura', async ({
  page,
  context,
}) => {
  const data = freshProfile(seed, true);
  const active = puzzle(57);
  data.completedLevelIds = catalogV2.map((x) => x.id);
  data.session = newSession(active);
  for (const i of active.solution) data.session.game.board[i] = 'paw';
  data.session.game.status = 'won';
  data.soundEffects = false;
  data.backgroundId = 'orizzonte-orbitale';
  Object.assign(data.procedural!, { active, completed: 47, recent: [active.fingerprint] });
  await seedOnce(page, data);
  await page.addInitScript(() => {
    const Real = Worker;
    window.Worker = class extends Real {
      postMessage(job: PuzzleJob) {
        if (job.level === 58 && job.round === 0) {
          setTimeout(
            () =>
              this.dispatchEvent(
                new MessageEvent('message', {
                  data: { kind: 'exhausted', attempts: 48, id: job.id },
                }),
              ),
            0,
          );
          return;
        }
        if (job.level === 58 && job.round === 1 && !sessionStorage.getItem('held')) {
          sessionStorage.setItem('held', '1');
          return;
        }
        super.postMessage(job);
      }
    };
  });
  await page.goto('./');
  const retry = page.getByRole('button', { name: 'Riprova' });
  await expect(retry).toBeVisible();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(retry).toBeVisible();
  expect((await read(page)).procedural?.search).toEqual({ level: 58, round: 0, blocked: true });
  await retry.click();
  await page.waitForFunction(() => sessionStorage.getItem('held') === '1');
  expect((await read(page)).procedural?.search).toEqual({ level: 58, round: 1, blocked: false });
  await page.reload();
  const full = (p: Page) =>
    p.waitForFunction(
      (k) => JSON.parse(localStorage.getItem(k)!).procedural.reserve.length === 5,
      profileKey,
    );
  await full(page);
  const saved = (await read(page)).procedural!;
  expect(saved.search).toBeNull();
  expect(saved.reserve.map((x) => x.level)).toEqual([58, 59, 60, 61, 62]);
  expect(saved.reserve.every((x) => x.classifierId === 'B-E')).toBe(true);
  await page.locator('.home-continue').click();
  await full(page);
  const next = await read(page);
  expect(next.procedural?.active).toEqual(saved.reserve[0]);
  expect(next.procedural?.reserve.slice(0, 4)).toEqual(saved.reserve.slice(1));
  expect(next.procedural?.reserve[4].level).toBe(63);
  expect(next.procedural?.recent).toEqual([active.fingerprint, saved.reserve[0].fingerprint]);
  expect(
    new Set([...next.procedural!.recent, ...next.procedural!.reserve.map((x) => x.fingerprint)])
      .size,
  ).toBe(7);
  const url = page.url();
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto(url);
  await expect(reopened.locator('.home-continue')).toContainText('58');
  expect(await read(reopened)).toMatchObject({
    backgroundId: 'orizzonte-orbitale',
    soundEffects: false,
    procedural: next.procedural,
  });
});

test('B-E 11×11 salva aiuti, tempo, Prova, errori e vittoria offline', async ({
  page,
  context,
}) => {
  const profile = freshProfile(seed, true);
  const active = puzzle(58);
  profile.completedLevelIds = catalogV2.map((x) => x.id);
  profile.session = newSession(active);
  profile.availableHints = 0;
  profile.microanimations = false;
  Object.assign(profile.procedural!, {
    active,
    completed: 47,
    recent: [active.fingerprint],
    reserve: [59, 60, 61, 62, 63].map((l) => puzzle(l)),
  });
  await seedOnce(page, profile);
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  const open = () => page.locator('.home-continue').click();
  const cmd = (name: RegExp) => page.getByRole('button', { name }).click();
  const cells = page.locator('.board .cell');
  await open();
  for (const action of [/^Utilizza aiuto/, /^Riapri suggerimento/]) {
    await cmd(/^Aiuto 0/);
    await cmd(/^Suggerimento logico/);
    await cmd(action);
    await cmd(/^Ho capito/);
    await page.reload();
    await open();
  }
  await cmd(/^Aiuto 0/);
  await cmd(/^Rivela impronta/);
  await cmd(/^Utilizza aiuto/);
  await page.reload();
  await open();
  const after = await read(page);
  expect(after.session).toMatchObject({ logicalHintsUsed: 1, hintsUsed: 2 });
  expect(after.session!.elapsedMs).toBeGreaterThan(0);
  const wrong = active.regions.findIndex((_, i) => !active.solution.includes(i));
  const remaining = active.solution.filter((i) => after.session!.game.board[i] !== 'revealed-paw');
  expect(remaining).toHaveLength(10);
  await cells.nth(wrong).dblclick();
  await cmd(/^Prova$/);
  await cells.nth(remaining[0]).dblclick();
  await page.reload();
  await open();
  const saved = await read(page);
  expect(saved.session!.elapsedMs).toBeGreaterThan(after.session!.elapsedMs);
  expect(saved.session!.game).toMatchObject({ errors: 1, lives: 2 });
  expect(saved.session!.game.board[wrong]).toBe('error-cross');
  expect(saved.session!.trial!.workingBoard[remaining[0]]).toBe('paw');
  await cmd(/^Undo$/);
  await cmd(/^Annulla$/);
  expect((await read(page)).session!.trial).toBeNull();
  await cmd(/^Prova$/);
  await cells.nth(remaining[0]).dblclick();
  await cmd(/^Conferma$/);
  expect((await read(page)).session!.game.board[remaining[0]]).toBe('paw');
  for (const i of remaining.slice(1)) await cells.nth(i).dblclick();
  await advanceWithMedals(page.getByRole('button', { name: 'Prossimo livello' }));
  await expect.poll(async () => (await read(page)).procedural?.active?.level).toBe(59);
  expect((await read(page)).procedural?.completed).toBe(48);
});
