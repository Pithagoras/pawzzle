import { advanceWithMedals } from './next-level';
import { beforeReward } from '../fixtures/streak';
import { confirmRestart } from './confirm-restart';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { catalogV2 } from '../../src/data/catalog-v2';
import { newSession } from '../../src/application/progression';
import { profileKey } from '../../src/infrastructure/profile-storage';

interface Trace {
  contexts: number;
  maxSources: number;
  liveSources: () => number;
  decodes: string[];
  starts: { id: string; when: number }[];
  stops: string[];
  resumes: number;
  blocked: boolean;
  notifyInterruptedOnResume: boolean;
  vibrations: number[];
  finish: () => void;
  suspend: () => void;
}

declare global {
  interface Window {
    soundTrace: Trace;
  }
}

const wave = {
  insert: 'dd6a42417872',
  remove: 'fae5214e21ec',
  paw: '09a5ed572c59',
  error: '3056a15936ff',
  life: '07db7fb3bfee',
  victory: '513d02bb4f1c',
  unlock: 'cc10dacac765',
  opening: 'd73d23101ed5',
};

async function observeAudio(page: Page, vibrate = false) {
  await page.addInitScript((vibrate) => {
    type Buffer = { id: string; duration: number };
    class Source {
      buffer!: Buffer;
      onended: (() => void) | null = null;
      connect() {}
      disconnect() {}
      start(when: number) {
        live.add(this);
        trace.maxSources = Math.max(trace.maxSources, live.size);
        trace.starts.push({ id: this.buffer.id, when });
      }
      stop() {
        live.delete(this);
        trace.stops.push(this.buffer.id);
      }
    }
    const live = new Set<Source>();
    let context: Audio | undefined;
    const trace: Trace = {
      contexts: 0,
      maxSources: 0,
      liveSources: () => live.size,
      decodes: [],
      starts: [],
      stops: [],
      resumes: 0,
      blocked: false,
      notifyInterruptedOnResume: false,
      vibrations: [],
      finish() {
        for (const source of live) source.onended?.();
        live.clear();
      },
      suspend() {
        if (!context) throw Error('Contesto assente');
        context.state = 'interrupted';
        context.onstatechange?.();
      },
    };
    class Audio {
      state = 'suspended';
      get currentTime() {
        return performance.now() / 1000;
      }
      destination = {};
      onstatechange: (() => void) | null = null;
      constructor() {
        context = this;
        trace.contexts++;
      }
      createGain() {
        return { gain: { value: 1 }, connect() {} };
      }
      async resume() {
        trace.resumes++;
        if (trace.notifyInterruptedOnResume) {
          trace.notifyInterruptedOnResume = false;
          await Promise.resolve();
          this.onstatechange?.();
          this.state = 'running';
          this.onstatechange?.();
        } else if (!trace.blocked) this.state = 'running';
      }
      async decodeAudioData(bytes: ArrayBuffer) {
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
        const id = Array.from(hash.slice(0, 6), (byte) => byte.toString(16).padStart(2, '0')).join(
          '',
        );
        trace.decodes.push(id);
        return { id, duration: (bytes.byteLength - 44) / 88200 };
      }
      createBufferSource() {
        return new Source();
      }
    }
    window.soundTrace = trace;
    Object.defineProperty(window, 'AudioContext', { value: Audio });
    Object.defineProperty(navigator, 'vibrate', {
      value: vibrate ? (duration: number) => (trace.vibrations.push(duration), true) : undefined,
    });
  }, vibrate);
}

const command = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const open = (page: Page) => command(page, /Continua Livello/).click();
const cells = (page: Page) => page.locator('.board .cell');
const played = (page: Page) =>
  page.evaluate(() =>
    window.soundTrace.starts.map(({ id }) => id).filter((id) => id !== 'd73d23101ed5'),
  );
const finish = (page: Page) => page.evaluate(() => window.soundTrace.finish());
const decoded = (page: Page, count = 8) =>
  expect.poll(() => page.evaluate(() => window.soundTrace.decodes.length)).toBe(count);

for (const [soundEffects, microanimations] of [
  [true, true],
  [false, true],
  [true, false],
]) {
  test(`dodici riavvii con audio ${soundEffects} e onda ${microanimations}`, async ({ page }) => {
    await page.clock.install();
    await observeAudio(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(
      ({ key, soundEffects, microanimations }) => {
        localStorage.setItem(
          key,
          JSON.stringify({
            schemaVersion: 4,
            catalogVersion: 2,
            completedLevelIds: [],
            session: null,
            availableHints: 10,
            soundEffects,
            microanimations,
          }),
        );
        document.addEventListener('animationstart', (event) => {
          if (
            event.animationName !== 'opening-wave' ||
            !(event.target as Element).matches('.cell:first-child')
          )
            return;
          const root = document.documentElement;
          root.dataset.waveStarts = String(Number(root.dataset.waveStarts ?? 0) + 1);
        });
      },
      { key: profileKey, soundEffects, microanimations },
    );
    await page.goto('./');
    await open(page);
    if (soundEffects) await decoded(page);
    const count = () =>
      page.evaluate(
        (id) => ({
          waves: Number(document.documentElement.dataset.waveStarts ?? 0),
          jingles: window.soundTrace.starts.filter((source) => source.id === id).length,
        }),
        wave.opening,
      );
    let attempts = 1;
    const expectEffects = () =>
      expect.poll(count).toEqual({
        waves: microanimations ? attempts : 0,
        jingles: soundEffects ? attempts : 0,
      });
    await expectEffects();
    for (let index = 0; index < 11; index++) {
      if (index % 2 === 0) {
        await expect(page.locator('[data-game-grid]')).not.toHaveAttribute('data-opening-wave');
        await finish(page);
      }
      if (soundEffects && index === 4) {
        await page.evaluate(() => {
          window.soundTrace.suspend();
          window.soundTrace.notifyInterruptedOnResume = true;
        });
      }
      await confirmRestart(page);
      attempts++;
      await expectEffects();
    }

    await cells(page).first().tap();
    await confirmRestart(page, false);
    await expect(cells(page).first()).toHaveAccessibleName(/croce$/);
    await expectEffects();
    const puzzle = catalogV2[0];
    const wrong = puzzle.regions
      .map((_, index) => index)
      .filter((index) => !puzzle.solution.includes(index) && index !== 0);
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    for (const index of wrong.slice(0, 3)) {
      await cells(page).nth(index).tap();
      await cells(page).nth(index).tap();
    }
    await expect(page.getByRole('heading', { name: 'Vite esaurite' })).toBeVisible();
    await command(page, 'Ricomincia').tap();
    attempts++;
    await expectEffects();
    await expect(cells(page).first()).toHaveAccessibleName(/vuota$/);
    expect(await page.evaluate(() => window.soundTrace.maxSources)).toBeLessThanOrEqual(1);
  });
}

test('tap, doppio tap, errore e ripresa del contesto senza riprodurre effetti arretrati', async ({
  page,
}) => {
  await observeAudio(page);
  await page.clock.install();
  await page.goto('./');
  expect(await played(page)).toEqual([]);
  await open(page);
  await decoded(page);
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const solution = catalogV2[0].solution;
  const cell = cells(page).nth(solution[0]);
  const wrong = cells(page).nth(solution[0] === 0 ? 1 : 0);
  await cell.tap();
  await expect(cell).toHaveAccessibleName(/croce$/);
  expect(await played(page)).toEqual([wave.insert]);
  await cell.tap();
  await expect(cell).toHaveAccessibleName(/impronta$/);
  expect(await played(page)).toEqual([wave.insert, wave.paw]);
  await cell.tap();
  expect(await played(page)).toEqual([wave.insert, wave.paw]);
  await finish(page);
  await wrong.tap();
  await wrong.tap();
  await expect(wrong).toHaveAccessibleName(/croce di errore$/);
  expect(await played(page)).toEqual([wave.insert, wave.paw, wave.insert, wave.error]);
  await page.evaluate(() => {
    window.soundTrace.blocked = true;
    window.soundTrace.suspend();
  });
  const next = cells(page).nth(solution[1]);
  await next.tap();
  await expect(next).toHaveAccessibleName(/croce$/);
  expect(await played(page)).toHaveLength(4);
  await page.evaluate(() => {
    window.soundTrace.blocked = false;
  });
  await page.clock.runFor(251);
  await next.tap();
  await expect(next).toHaveAccessibleName(/vuota$/);
  expect(await played(page)).toHaveLength(4);
  await page.clock.runFor(251);
  await next.tap();
  expect(await played(page)).toEqual([wave.insert, wave.paw, wave.insert, wave.error, wave.insert]);
  expect(await page.evaluate(() => window.soundTrace.contexts)).toBe(1);
  await decoded(page);
});

test('preferenze indipendenti e audio in precache dopo riapertura offline', async ({
  page,
  context,
}) => {
  await observeAudio(page);
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await command(page, 'Impostazioni').click();
  const audio = page.getByRole('switch', { name: 'Effetti sonori' });
  await expect(audio).toBeChecked();
  await expect(page.getByRole('switch', { name: 'Feedback aptico' })).toHaveCount(0);
  await page.getByRole('switch', { name: 'Microanimazioni' }).uncheck();
  await audio.uncheck();
  await context.setOffline(true);
  await page.reload();
  await command(page, 'Impostazioni').click();
  await expect(audio).not.toBeChecked();
  await expect(page.getByRole('switch', { name: 'Microanimazioni' })).not.toBeChecked();
  await command(page, 'Torna alla Home').click();
  await open(page);
  await cells(page).first().tap();
  expect(await played(page)).toEqual([]);
  expect(await page.evaluate(() => window.soundTrace.contexts)).toBe(0);
  await command(page, /^Home$/).click();
  await command(page, 'Impostazioni').click();
  await audio.check();
  await command(page, 'Torna alla Home').click();
  await open(page);
  await decoded(page);
  expect(await played(page)).toEqual([]);
  await cells(page).first().tap();
  expect(await played(page)).toEqual([wave.remove]);
});

test('Prova neutra e conferma con un solo riepilogo per due errori', async ({ page }) => {
  await observeAudio(page);
  await page.clock.install();
  await page.goto('./');
  await open(page);
  await decoded(page);
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await command(page, 'Prova').click();
  const layout = catalogV2[0];
  const wrong = layout.regions.map((_, i) => i).filter((i) => !layout.solution.includes(i));
  for (const index of [layout.solution[0], ...wrong.slice(0, 2)]) {
    await cells(page).nth(index).tap();
    await cells(page).nth(index).tap();
  }
  expect(await played(page)).toEqual([wave.insert, wave.insert, wave.insert]);
  await command(page, 'Undo').click();
  expect(await played(page)).toHaveLength(3);
  await cells(page).nth(wrong[1]).tap();
  await cells(page).nth(wrong[1]).tap();
  await command(page, 'Conferma').click();
  expect(await played(page)).toEqual([
    wave.insert,
    wave.insert,
    wave.insert,
    wave.insert,
    wave.life,
  ]);
  await expect(page.getByRole('img', { name: 'Vite residue: 1 su 3' })).toBeVisible();
  await command(page, 'Prova').click();
  await command(page, 'Annulla').click();
  expect(await played(page)).toHaveLength(5);
});

test('drag limita i suoni senza limitare le celle, aptica solo per tap', async ({ page }) => {
  await observeAudio(page, true);
  await page.clock.install();
  await page.goto('./');
  await command(page, 'Impostazioni').click();
  await page.getByRole('switch', { name: 'Feedback aptico' }).check();
  await command(page, 'Torna alla Home').click();
  await page.reload();
  await open(page);
  await decoded(page);
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const points = await cells(page).evaluateAll((buttons) =>
    buttons.slice(0, 5).map((button) => {
      const area = button.getBoundingClientRect();
      return { x: area.x + area.width / 2, y: area.y + area.height / 2 };
    }),
  );
  await page.mouse.move(points[0].x, points[0].y);
  await page.mouse.down();
  for (const index of [1, 2, 3]) await page.mouse.move(points[index].x, points[index].y);
  await page.clock.runFor(100);
  await page.mouse.move(points[4].x, points[4].y);
  await page.mouse.up();
  for (let index = 0; index < 5; index++) {
    await expect(cells(page).nth(index)).toHaveAccessibleName(/croce$/);
  }
  expect(await played(page)).toEqual([wave.insert, wave.insert]);
  expect(await page.evaluate(() => window.soundTrace.vibrations.filter(Boolean))).toEqual([]);
  await cells(page).first().tap();
  expect(await played(page)).toEqual([wave.insert, wave.insert, wave.remove]);
  expect(await page.evaluate(() => window.soundTrace.vibrations.filter(Boolean))).toEqual([8]);
});

test('vittoria prioritaria e sblocco in sequenza, annullato lasciando la schermata', async ({
  page,
}) => {
  await observeAudio(page, true);
  const puzzle = catalogV2[9];
  const session = newSession(puzzle);
  for (const index of puzzle.solution.slice(0, -1)) session.game.board[index] = 'paw';
  await page.addInitScript(
    ({ key, profile }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(profile));
    },
    {
      key: profileKey,
      profile: {
        schemaVersion: 4,
        catalogVersion: 2,
        availableHints: 3,
        hapticFeedback: true,
        ...beforeReward(),
        completedLevelIds: catalogV2.slice(0, 9).map(({ id }) => id),
        session,
      },
    },
  );
  await page.clock.install();
  await page.goto('./');
  await open(page);
  await decoded(page);
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const last = cells(page).nth(puzzle.solution.at(-1)!);
  await last.tap();
  await last.tap();
  await expect(page.locator('.score-dialog')).toBeVisible();
  expect(await played(page)).toEqual([wave.insert, wave.victory]);
  await page.clock.runFor(1900);
  await expect(page.getByText('Complimenti! Hai sbloccato un nuovo sfondo.')).toBeVisible();
  await expect(page.locator('.game-result-slot .flow-stats')).toBeVisible();
  expect(await played(page)).toEqual([wave.insert, wave.victory, wave.unlock]);
  expect(await page.evaluate(() => window.soundTrace.vibrations.filter(Boolean))).toEqual([8, 12]);
  const times = await page.evaluate(() =>
    window.soundTrace.starts.filter(({ id }) => id !== 'd73d23101ed5').map(({ when }) => when),
  );
  expect(times[2] - times[1]).toBeCloseTo(1.9, 3);
  await command(page, 'Osserva').click();
  expect(
    await page.evaluate(() => window.soundTrace.stops.filter((id) => id !== 'd73d23101ed5')),
  ).toEqual([wave.insert, wave.victory, wave.unlock]);
  await page.reload();
  expect(await played(page)).toEqual([]);
});

test.describe('errore di caricamento dalla rete', () => {
  // A controlled page can receive this WAV from the precache before the route runs.
  test.use({ serviceWorkers: 'block' });

  test('asset assente, timbro rivelato e nessuna nuova decodifica a caldo', async ({ page }) => {
    await observeAudio(page);
    const missing = '/audio/01-croce-inserita.wav';
    await page.route('**' + missing, (route) => route.fulfill({ status: 404 }));
    await page.goto('./');
    const [response] = await Promise.all([
      page.waitForResponse((response) => response.url().endsWith(missing)),
      open(page),
    ]);
    expect(response.status()).toBe(404);

    const available = [
      wave.remove,
      wave.paw,
      wave.error,
      wave.life,
      wave.victory,
      wave.unlock,
      wave.opening,
    ].sort();
    const decodedIds = () => page.evaluate(() => window.soundTrace.decodes.slice().sort());
    await expect.poll(decodedIds).toEqual(available);
    await cells(page).first().tap();
    await expect(cells(page).first()).toHaveAccessibleName(/croce$/);
    expect(await played(page)).toEqual([]);
    await command(page, /Aiuto \d+/).click();
    await command(page, /Rivela impronta/).click();
    await command(page, 'Utilizza aiuto').click();
    await expect(page.getByRole('button', { name: /impronta rivelata$/ })).toBeVisible();
    expect(await played(page)).toEqual([wave.paw]);
    expect(await decodedIds()).toEqual(available);
  });
});

test('Risveglio parte sul nuovo tentativo e cede al primo tap', async ({ page }) => {
  await observeAudio(page);
  await page.goto('./');
  const openings = () =>
    page.evaluate(
      (id) => window.soundTrace.starts.filter((source) => source.id === id).length,
      wave.opening,
    );
  expect(await openings()).toBe(0);
  await open(page);
  await decoded(page);
  expect(await openings()).toBe(1);
  await cells(page).first().tap();
  expect(await page.evaluate(() => window.soundTrace.stops)).toEqual([wave.opening]);
  await command(page, /^Home$/).click();
  await open(page);
  expect(await openings()).toBe(1);
  await command(page, 'Prova').click();
  await command(page, 'Annulla').click();
  expect(await openings()).toBe(1);
  await confirmRestart(page);
  expect(await openings()).toBe(2);
  await page.reload();
  await open(page);
  await decoded(page);
  expect(await openings()).toBe(0);
});

test('sessione offline attraverso tre livelli con sorgenti audio limitate', async ({
  page,
  context,
}) => {
  await observeAudio(page);
  await page.clock.install();
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await open(page);
  await decoded(page);
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await context.setOffline(true);
  for (const [index, puzzle] of catalogV2.slice(0, 3).entries()) {
    await expect(page.getByText('Livello ' + puzzle.level, { exact: true })).toBeVisible();
    const spare = puzzle.regions.findIndex((_, cell) => !puzzle.solution.includes(cell));
    for (let turn = 0; turn < 4; turn++) {
      await cells(page).nth(spare).tap();
      await page.clock.runFor(251);
    }
    await command(page, 'Prova').click();
    await cells(page).nth(spare).tap();
    await command(page, 'Undo').click();
    await command(page, 'Annulla').click();
    for (const cell of puzzle.solution) {
      await cells(page).nth(cell).tap();
      await cells(page).nth(cell).tap();
    }
    await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
    await page.locator('.score-dialog').click();
    if (index < 2) await advanceWithMedals(command(page, 'Prossimo livello'));
  }
  await command(page, /^Home$/).click();
  const audio = await page.evaluate(() => ({
    contexts: window.soundTrace.contexts,
    decodes: window.soundTrace.decodes.length,
    starts: window.soundTrace.starts.length,
    max: window.soundTrace.maxSources,
    live: window.soundTrace.liveSources(),
  }));
  expect(audio).toMatchObject({ contexts: 1, decodes: 8, max: 1, live: 0 });
  expect(audio.starts).toBeGreaterThan(30);
  expect(
    await page.evaluate(
      (id) => window.soundTrace.starts.filter((source) => source.id === id).length,
      wave.opening,
    ),
  ).toBe(3);
  await page.reload();
  await expect(page.locator('.home-continue')).toHaveAccessibleName('Continua Livello 4');
  expect(await played(page)).toEqual([]);
});

test.describe('buffer del jingle tardivo', () => {
  test.use({ serviceWorkers: 'block' });

  test('entrare in Prova cancella il jingle ancora in caricamento', async ({ page }) => {
    await observeAudio(page);
    const { promise: release, resolve } = Promise.withResolvers<void>();
    await page.route('**/audio/A-risveglio.wav', async (route) => {
      await release;
      await route.continue();
    });
    try {
      await page.goto('./');
      await open(page);
      await command(page, 'Prova').click();
    } finally {
      resolve();
    }
    await decoded(page);
    expect(await page.evaluate(() => window.soundTrace.starts)).toEqual([]);
  });
});
