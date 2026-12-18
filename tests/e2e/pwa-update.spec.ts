import { advanceWithMedals } from './next-level';
import { assigned, samples } from '../fixtures/grid11';
import { HINT_CONSUMPTION_ENABLED as consumes } from '../../src/application/hints';
import { catalogV2 } from '../../src/data/catalog-v2';
import { createHash } from 'node:crypto';
import { deployment, serveDeployment } from './local-deployment';
import { expect, test } from '@playwright/test';
import { catalog } from '../../src/data/catalog';
import { profileKey } from '../../src/infrastructure/profile-storage';
import { freshProfile, type Profile } from '../../src/application/progression';

const previousHints = process.env.PAWZZLE_PREVIOUS_HINTS;
if (previousHints) {
  test('LEVEL_002 conserva a saldo zero il diritto al suggerimento da T1 a T2 offline', async ({
    page,
    context,
  }) => {
    let files = await deployment(previousHints);
    const { url, close } = await serveDeployment(() => files);
    try {
      const profile = freshProfile(2026121301, true);
      profile.completedLevelIds = [catalogV2[0].id];
      profile.availableHints = 0;
      await page.addInitScript(
        ({ key, raw }) => {
          if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
        },
        { key: profileKey, raw: JSON.stringify({ schemaVersion: 4, ...profile }) },
      );
      const saved = () =>
        page.evaluate((k) => JSON.parse(localStorage.getItem(k)!) as Profile, profileKey);
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      const open = async (action: string) => {
        await button('Aiuto 0').click();
        await page.getByRole('button', { name: /^Suggerimento logico/ }).click();
        await button(action).click();
      };
      await page.goto(url);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      // Start from an installed app, with the old worker controlling this navigation.
      await page.reload();
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await page.locator('.home-continue').click();
      await page.locator('.board .cell').first().dblclick();
      await open('Utilizza aiuto');
      await expect(page.getByText('Celle incompatibili', { exact: true })).toBeVisible();
      await button('Ho capito, continua').click();
      await button('Home').click();
      const before = await saved();
      expect(before.session).toMatchObject({
        puzzleId: 'LEVEL_002',
        logicalHint: 1,
        hintsUsed: 1,
        logicalHintsUsed: 1,
      });
      files = await deployment('dist');
      await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
      await page.waitForFunction(
        async () =>
          (await navigator.serviceWorker.getRegistration())?.waiting?.state === 'installed',
      );
      await Promise.all([
        page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
        button('Aggiorna Pawzzle').click(),
      ]);
      await page.locator('.home-continue').waitFor();
      await context.setOffline(true);
      await page.reload();
      await page.locator('.home-continue').click();
      await open('Riapri suggerimento');
      await expect(page.getByText(/Metti l’impronta/)).toBeVisible();
      await expect(page.locator('.logical-hint button')).toHaveCount(1);
      await expect(page.locator('.board .cell').nth(38)).toHaveAttribute('data-spotlight', 'true');
      expect(await saved()).toMatchObject({
        availableHints: 0,
        session: { game: before.session!.game, logicalHint: 1, hintsUsed: 1, logicalHintsUsed: 1 },
      });
    } finally {
      await close();
    }
  });
}

for (const procedural of [false, true]) {
  test(`una nuova revisione resta in attesa e preserva offline una partita ${procedural ? 'procedurale' : 'statica'}`, async ({
    context,
  }) => {
    const files = await deployment('dist');
    const html = files.get('/pawzzle/index.html')!.toString();
    const nextHtml = html.replace(
      '</head>',
      '<meta name="pawzzle-test-version" content="2"></head>',
    );
    const hash = createHash('md5').update(nextHtml).digest('hex');
    const worker = files.get('/pawzzle/sw.js')!.toString();
    const nextWorker = worker.replace(
      /(url:"index.html",revision:")[^"]+/,
      (_, prefix) => prefix + hash,
    );
    expect(nextWorker).not.toBe(worker);

    const updatedFiles = new Map(files);
    updatedFiles.set('/pawzzle/index.html', Buffer.from(nextHtml));
    updatedFiles.set('/pawzzle/sw.js', Buffer.from(nextWorker));
    let updated = false;
    const { url, close } = await serveDeployment(() => (updated ? updatedFiles : files));
    try {
      const page = await context.newPage();
      if (procedural) {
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
                    seed: 20261204,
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
      }
      await page.goto(url);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await page.getByRole('button', { name: /Continua/ }).click();
      const active = await page.evaluate((key) => {
        const profile = JSON.parse(localStorage.getItem(key)!) as Profile;
        return profile.procedural?.active;
      }, profileKey);
      if (procedural) expect(active?.level).toBe(11);
      const correct = active?.solution[0] ?? catalogV2[0].solution[0];
      const wrong = active
        ? active.regions.findIndex((_, cell) => !active.solution.includes(cell))
        : catalogV2[0].regions.findIndex((_, cell) => !catalogV2[0].solution.includes(cell));
      const cells = page.getByRole('group').getByRole('button');
      await cells.nth(correct).dblclick();
      await expect(cells.nth(correct)).toHaveAccessibleName(/impronta$/);
      await page.getByRole('button', { name: 'Aiuto 10' }).click();
      await page.getByRole('button', { name: /^Rivela impronta/ }).click();
      await page.getByRole('button', { name: 'Utilizza aiuto' }).click();
      const revealed = page.getByRole('button', { name: /impronta rivelata$/ });
      await expect(revealed).toHaveCount(1);
      const revealedLabel = await revealed.getAttribute('aria-label');
      let navigations = 0;
      page.on('framenavigated', (frame) => {
        if (frame === page.mainFrame()) navigations++;
      });
      await page.evaluate(() => {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          document.documentElement.dataset.controllerChanged = 'true';
        });
      });

      updated = true;
      await page.evaluate(async () => {
        await (await navigator.serviceWorker.ready).update();
      });
      await page.waitForFunction(
        async () =>
          (await navigator.serviceWorker.getRegistration())?.waiting?.state === 'installed',
      );
      await expect(page.getByRole('button', { name: 'Aggiorna Pawzzle' })).toBeVisible();
      await cells.nth(wrong).dblclick();
      await expect(cells.nth(wrong)).toHaveAccessibleName(/croce di errore$/);
      await expect(page.getByRole('img', { name: 'Vite residue: 2 su 3' })).toBeVisible();
      await expect(page.locator('meta[name=pawzzle-test-version]')).toHaveCount(0);
      await expect(page.locator('html[data-controller-changed]')).toHaveCount(0);
      expect(navigations).toBe(0);
      await page.close();

      const reopened = await context.newPage();
      await reopened.goto(url);
      await expect(reopened.locator('meta[name=pawzzle-test-version]')).toHaveCount(1);
      await reopened.waitForFunction(() => !!navigator.serviceWorker.controller);
      await context.setOffline(true);
      await reopened.reload();
      await expect(reopened.locator('meta[name=pawzzle-test-version]')).toHaveCount(1);
      await reopened.getByRole('button', { name: /Continua/ }).click();
      const restored = reopened.getByRole('group').getByRole('button');
      await expect(restored.nth(correct)).toHaveAccessibleName(/impronta$/);
      await expect(restored.nth(wrong)).toHaveAccessibleName(/croce di errore$/);
      if (procedural) {
        const reloaded = await reopened.evaluate(
          (key) => JSON.parse(localStorage.getItem(key)!),
          profileKey,
        );
        expect(reloaded.procedural.active).toEqual(active);
      }
      await expect(
        reopened.getByRole('button', { name: revealedLabel!, exact: true }),
      ).toBeVisible();
      await expect(
        reopened.getByRole('button', { name: consumes ? 'Aiuto 9' : 'Aiuto 10' }),
      ).toBeVisible();
      await expect(reopened.getByRole('img', { name: 'Vite residue: 2 su 3' })).toBeVisible();
      await restored.nth(wrong).dblclick();
      await expect(reopened.getByRole('img', { name: 'Vite residue: 2 su 3' })).toBeVisible();
    } finally {
      await close();
    }
  });
}

for (const [phase, baselineDirectory] of [
  ['F6.7', process.env.PAWZZLE_F67_BASELINE],
  ['F6.1', process.env.PAWZZLE_F62_BASELINE],
  ['F6.5a.1', process.env.PAWZZLE_F66_BASELINE],
] as const) {
  if (!baselineDirectory) continue;
  for (const trial of [true, false]) {
    test(`aggiorna la build ${phase} con ${trial ? 'Prova e Undo' : 'suggerimento acquistato'} e riapre offline`, async ({
      page,
      context,
    }) => {
      const initial = phase === 'F6.7' ? (trial ? 1 : 2) : 10;
      const baseline = await deployment(baselineDirectory);
      const current = await deployment('dist');
      let files = baseline;
      const { url, close } = await serveDeployment(() => files);
      const save = () =>
        page.evaluate((key) => JSON.parse(localStorage.getItem(key)!) as Profile, profileKey);
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      const resume = () => page.getByRole('button', { name: /Continua/ }).click();
      const cells = page.getByRole('group', { name: /Tabellone/ }).getByRole('button');
      try {
        await page.addInitScript(
          ({ key, ids, phase, initial }) => {
            if (localStorage.getItem(key)) return;
            localStorage.setItem(
              key,
              JSON.stringify({
                schemaVersion: 4,
                catalogVersion: 2,
                completedLevelIds: ids,
                availableHints: initial,
                ...(phase !== 'F6.1'
                  ? {
                      backgroundId: 'orizzonte-orbitale',
                      soundEffects: false,
                      microanimations: false,
                    }
                  : {}),
                session: null,
                procedural: {
                  curveVersion: 3,
                  seed: 20261204,
                  completed: 0,
                  active: null,
                  reserve: [],
                  recent: [],
                  search: null,
                },
              }),
            );
          },
          { key: profileKey, ids: catalogV2.map(({ id }) => id), phase, initial },
        );
        await page.goto(url);
        await page.waitForFunction(() => !!navigator.serviceWorker.controller);
        await expect(page.locator('link[rel=apple-touch-icon]')).toHaveAttribute(
          'href',
          phase === 'F6.1' ? /apple-touch-icon\.png$/ : /app-icon-180\.png$/,
        );
        await resume();
        const active = (await save()).procedural!.active!;
        await cells.nth(active.solution[0]).dblclick();
        await button(`Aiuto ${initial}`).click();
        await page.getByRole('button', { name: /^Rivela impronta/ }).click();
        await button('Utilizza aiuto').click();
        const revealed = page.getByRole('button', { name: /impronta rivelata$/ });
        await expect(revealed).toHaveCount(1);
        if (phase !== 'F6.1') {
          await expect(page.locator('.ambient-scene')).toHaveAttribute('src', /orizzonte-orbitale/);
        }
        if (trial) {
          await button('Prova').click();
          await cells.nth(active.solution[0]).click();
          await expect(button('Undo')).toBeEnabled();
        } else {
          await button(`Aiuto ${initial - 1}`).click();
          await page.getByRole('button', { name: /^Suggerimento logico/ }).click();
          await button('Utilizza aiuto').click();
          await button('Ho capito, continua').click();
        }
        await expect
          .poll(async () => (await save()).procedural!.reserve.length, { timeout: 20000 })
          .toBe(5);
        // Open the existing installation in a new navigation before delivering the update.
        await page.reload();
        await page.waitForFunction(() => !!navigator.serviceWorker.controller);
        await resume();
        const before = await save();
        expect(before.availableHints).toBe(initial - (trial ? 1 : 2));
        expect(before.completedLevelIds).toHaveLength(10);
        expect(before.session!.trial?.undoHistory.length ?? 0).toBe(trial ? 1 : 0);
        const old = phase !== 'F6.1' ? await context.newPage() : undefined;
        if (old) {
          await old.goto(url);
          await old.waitForFunction(() => !!navigator.serviceWorker.controller);
          await old.getByRole('button', { name: 'Impostazioni' }).click();
          await expect(
            old.getByRole(phase === 'F6.7' ? 'switch' : 'checkbox', { name: 'Effetti sonori' }),
          ).not.toBeChecked();
        }
        files = current;
        await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
        await expect(button('Aggiorna Pawzzle')).toBeVisible();
        await expect(page.locator('link[rel=apple-touch-icon]')).toHaveAttribute(
          'href',
          phase === 'F6.1' ? /apple-touch-icon\.png$/ : /app-icon-180\.png$/,
        );
        await Promise.all([
          page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
          button('Aggiorna Pawzzle').click(),
        ]);
        if (old) {
          await old.waitForFunction(
            (key) => JSON.parse(localStorage.getItem(key)!).soundEffects === false,
            profileKey,
          );
          await old.close();
        }
        await expect(page.locator('link[rel=apple-touch-icon]')).toHaveAttribute(
          'href',
          /app-icon-180\.png$/,
        );
        await page.waitForFunction(() => !!navigator.serviceWorker.controller);
        await context.setOffline(true);
        await page.reload();
        await expect(page.locator('link[rel=apple-touch-icon]')).toHaveAttribute(
          'href',
          /app-icon-180\.png$/,
        );
        const after = await save();
        expect(after).toEqual({
          ...before,
          session: { ...before.session, elapsedMs: after.session!.elapsedMs },
        });
        expect(after.session!.elapsedMs).toBeGreaterThanOrEqual(before.session!.elapsedMs);
        await resume();
        await expect(revealed).toHaveCount(1);
        if (trial) {
          await expect(cells.nth(active.solution[0])).toHaveAccessibleName(/vuota \(ipotesi\)$/);
          await button('Undo').click();
          await expect(cells.nth(active.solution[0])).toHaveAccessibleName(/impronta$/);
        } else {
          await button(`Aiuto ${initial - 2}`).click();
          await page.getByRole('button', { name: /^Suggerimento logico/ }).click();
          await button('Riapri suggerimento').click();
          await expect(page.getByRole('heading', { name: 'Suggerimento logico' })).toBeVisible();
          expect((await save()).availableHints).toBe(initial - 2);
          expect((await save()).session!.hintsUsed).toBe(before.session!.hintsUsed);
          if (phase === 'F6.7' && !consumes) {
            await button('Ho capito').click();
            await button('Aiuto 0').click();
            await page.getByRole('button', { name: /^Rivela impronta/ }).click();
            await button('Utilizza aiuto').click();
            await expect(revealed).toHaveCount(2);
            expect(await save()).toMatchObject({
              availableHints: 0,
              session: { hintsUsed: before.session!.hintsUsed + 1 },
            });
          }
        }
      } finally {
        await close();
      }
    });
  }
}

const collectionBaseline = process.env.PAWZZLE_F63_BASELINE;
if (collectionBaseline) {
  test('aggiorna F6.2a e una successiva revisione del manifesto mantenendo lo sfondo offline', async ({
    context,
    page,
  }) => {
    const baseline = await deployment(collectionBaseline);
    const current = await deployment('dist');
    const future = new Map(current);
    const manifestPath = '/pawzzle/backgrounds-manifest.json';
    const manifest = JSON.parse(current.get(manifestPath)!.toString());
    manifest.version++;
    const orbital = manifest.backgrounds.find(
      (item: { id: string }) => item.id === 'orizzonte-orbitale',
    );
    orbital.revision++;
    orbital.title = 'Orizzonte orbitale · revisione';
    const manifestBody = Buffer.from(JSON.stringify(manifest));
    future.set(manifestPath, manifestBody);
    const htmlPath = '/pawzzle/index.html';
    const html = current.get(htmlPath)!.toString();
    const entry = /assets\/index-[\w-]+\.js/.exec(html)![0];
    const nextEntry = entry.replace('.js', '-future.js');
    const script = current.get('/pawzzle/' + entry)!.toString();
    const nextScript = script.replace('Orizzonte orbitale', orbital.title);
    expect(nextScript).not.toBe(script);
    future.set('/pawzzle/' + nextEntry, Buffer.from(nextScript));
    const nextHtml = html.replace(entry, nextEntry);
    future.set(htmlPath, Buffer.from(nextHtml));
    const sw = current.get('/pawzzle/sw.js')!.toString();
    future.set(
      '/pawzzle/sw.js',
      Buffer.from(
        sw
          .replace(entry, nextEntry)
          .replace(
            /(url:"index.html",revision:")[^"]+/,
            '$1' + createHash('md5').update(nextHtml).digest('hex'),
          )
          .replace(
            /(url:"backgrounds-manifest.json",revision:")[^"]+/,
            '$1' + createHash('md5').update(manifestBody).digest('hex'),
          ),
      ),
    );
    let files = baseline;
    const { url, close } = await serveDeployment(() => files);
    const openCollection = () => page.getByRole('button', { name: 'La mia collezione' }).click();
    const asset = page.locator('.ambient-scene');
    const loadUpdate = async (target: typeof files) => {
      files = target;
      await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
      const update = page.getByRole('button', { name: 'Aggiorna Pawzzle' });
      await expect(update).toBeVisible();
      await Promise.all([
        page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
        update.click(),
      ]);
      await page.waitForLoadState('load');
    };
    try {
      await page.addInitScript(
        ({ key, completedLevelIds }) => {
          if (localStorage.getItem(key)) return;
          localStorage.setItem(
            key,
            JSON.stringify({
              schemaVersion: 4,
              catalogVersion: 2,
              completedLevelIds,
              availableHints: 7,
              session: null,
              procedural: {
                curveVersion: 3,
                seed: 20261204,
                completed: 0,
                active: null,
                reserve: [],
                recent: [],
                search: null,
              },
            }),
          );
        },
        { key: profileKey, completedLevelIds: catalogV2.map(({ id }) => id) },
      );
      await page.goto(url);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await expect(page.getByRole('button', { name: 'Continua Livello 11' })).toBeVisible({
        timeout: 15000,
      });
      await page.reload();
      await expect(asset).toHaveCount(0);
      await loadUpdate(current);
      await expect(asset).toHaveAttribute('src', /il-rifugio/);
      await context.setOffline(true);
      await page.reload();
      await openCollection();
      await expect(page.getByText('Sfondi sbloccati: 2/11')).toBeVisible();
      await page
        .getByRole('button', { name: 'Anteprima · Orizzonte orbitale', exact: true })
        .click();
      await page.getByRole('button', { name: 'Usa questo sfondo' }).click();
      await page.getByRole('button', { name: 'Torna alla Collezione' }).click();
      await page.getByRole('button', { name: 'Torna alla Home' }).click();
      await expect(asset).toHaveAttribute('src', /orizzonte-orbitale/);
      await context.setOffline(false);
      await loadUpdate(future);
      await expect(asset).toHaveAttribute('src', /orizzonte-orbitale/);
      await context.setOffline(true);
      await page.reload();
      await expect(asset).toHaveAttribute('src', /orizzonte-orbitale/);
      const revision = await page.evaluate(
        async () => (await (await fetch('./backgrounds-manifest.json')).json()).version,
      );
      expect(revision).toBe(manifest.version);
      await expect(page.getByRole('button', { name: 'Continua Livello 11' })).toBeVisible();
      await openCollection();
      const card = page.getByRole('article').filter({ hasText: orbital.title });
      await expect(card.getByText('In uso')).toBeVisible();
      await expect(page.getByText('Complimenti! Hai sbloccato un nuovo sfondo.')).toHaveCount(0);
      const saved = await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!),
        profileKey,
      );
      expect(saved).toMatchObject({
        availableHints: 7,
        backgroundId: 'orizzonte-orbitale',
        completedLevelIds: catalogV2.map(({ id }) => id),
      });
    } finally {
      await close();
    }
  });
}

for (const [phase, audioBaseline] of [
  ['F6.4', process.env.PAWZZLE_F65_BASELINE],
  ['F6.5', process.env.PAWZZLE_F65A_BASELINE],
  ['F6.5a.1', process.env.PAWZZLE_F66_BASELINE],
] as const) {
  if (!audioBaseline) continue;
  const previousAudio = phase !== 'F6.4';
  test(`aggiorna ${phase} conservando preferenze e partita e scarica gli otto WAV per l’offline`, async ({
    page,
    context,
  }) => {
    const baseline = await deployment(audioBaseline);
    const current = await deployment('dist');
    let files = baseline;
    const { url, close } = await serveDeployment(() => files);
    const button = (name: string | RegExp) => page.getByRole('button', { name });
    try {
      if (previousAudio) {
        await page.addInitScript(
          ({ key, completedLevelIds }) => {
            if (localStorage.getItem(key)) return;
            localStorage.setItem(
              key,
              JSON.stringify({
                schemaVersion: 4,
                catalogVersion: 2,
                completedLevelIds,
                availableHints: 7,
                session: null,
              }),
            );
          },
          { key: profileKey, completedLevelIds: catalogV2.slice(0, 2).map(({ id }) => id) },
        );
      }
      await page.goto(url);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await button('Impostazioni').click();
      await page.getByRole('checkbox', { name: 'Microanimazioni' }).uncheck();
      const sound = page.getByRole('checkbox', { name: 'Effetti sonori' });
      if (previousAudio) await sound.uncheck();
      else await expect(sound).toHaveCount(0);
      await button('Torna alla Home').click();
      await button(/Continua/).click();
      const cell = page.locator('.board .cell').first();
      await cell.tap();
      await expect(cell).toHaveAccessibleName(/croce$/);
      await button(/^Home$/).click();
      await page.reload();
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);

      const expectedAudio = [...current.entries()].filter(([path]) => path.includes('/audio/'));
      expect(expectedAudio).toHaveLength(8);
      const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
      if (previousAudio) {
        const replaced = expectedAudio.filter(
          ([path, body]) => !baseline.has(path) || hash(baseline.get(path)!) !== hash(body),
        );
        expect(replaced.map(([path]) => path.split('/').at(-1)).sort()).toEqual(
          phase === 'F6.5a.1'
            ? ['A-risveglio.wav']
            : [
                '01-croce-inserita.wav',
                '02-croce-rimossa.wav',
                '03-impronta-corretta.wav',
                'A-risveglio.wav',
              ],
        );
      }
      const progress = await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).completedLevelIds,
        profileKey,
      );
      files = current;
      await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
      const update = button('Aggiorna Pawzzle');
      await expect(update).toBeVisible();
      await page.waitForFunction(
        async () =>
          (await navigator.serviceWorker.getRegistration())?.waiting?.state === 'installed',
      );
      await Promise.all([
        page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
        update.click(),
      ]);
      await page.waitForLoadState('load');
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      const urls = await page.evaluate(async () => {
        const keys = await caches.keys();
        const lists = await Promise.all(keys.map(async (key) => (await caches.open(key)).keys()));
        return [...new Set(lists.flat().map((entry) => new URL(entry.url).pathname))].filter(
          (path) => path.includes('/audio/'),
        );
      });
      expect(urls).toHaveLength(8);
      expect(urls.every((path) => /\/(?:0[1-7]-[a-z-]+|A-risveglio)\.wav$/.test(path))).toBe(true);
      await context.setOffline(true);
      const cachedHashes = await page.evaluate(async (urls) => {
        return Promise.all(
          urls.map(async (path) => {
            const response = await fetch(path);
            const digest = new Uint8Array(
              await crypto.subtle.digest('SHA-256', await response.arrayBuffer()),
            );
            return [
              path,
              Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join(''),
            ];
          }),
        );
      }, urls);
      expect(Object.fromEntries(cachedHashes)).toEqual(
        Object.fromEntries(expectedAudio.map(([path, body]) => [path, hash(body)])),
      );
      await page.reload();
      await button('Impostazioni').click();
      await expect(page.getByRole('switch', { name: 'Microanimazioni' })).not.toBeChecked();
      const updatedSound = page.getByRole('switch', { name: 'Effetti sonori' });
      if (previousAudio) await expect(updatedSound).not.toBeChecked();
      else await expect(updatedSound).toBeChecked();
      expect(
        await page.evaluate(
          (key) => JSON.parse(localStorage.getItem(key)!).completedLevelIds,
          profileKey,
        ),
      ).toEqual(progress);
      await button('Torna alla Home').click();
      await button(/Continua/).click();
      await expect(cell).toHaveAccessibleName(/croce$/);
    } finally {
      await close();
    }
  });
}

const previous = process.env.PAWZZLE_PREVIOUS;
const rollback = process.env.PAWZZLE_ROLLBACK;
const sibling = process.env.PAWZZLE_SIBLING;
if (previous && rollback && sibling) {
  test('aggiornamento stabile, ritorno sicuro e riattivazione con due PWA', async ({ context }) => {
    test.setTimeout(90000);
    const other = await deployment(sibling);
    const together = (stable: Map<string, Buffer>) => {
      const files = new Map(stable);
      for (const [key, value] of other)
        files.set(key.replace('/pawzzle/', '/pawzzle-exp11/'), value);
      return files;
    };
    let files = together(await deployment(previous));
    const { url, close } = await serveDeployment(() => files);
    try {
      const exp = await context.newPage();
      const page = await context.newPage();
      const initial = assigned('A52', ['A53', 'A54', 'A55', 'A56', 'A57']);
      initial.session!.elapsedMs = 12345;
      await exp.goto(url.replace('/pawzzle/', '/pawzzle-exp11/'));
      await exp.waitForFunction(() => !!navigator.serviceWorker.controller);
      const snapshot = () =>
        exp.evaluate(async () => {
          const items = [];
          for (const name of await caches.keys()) {
            const cache = await caches.open(name);
            for (const request of await cache.keys()) {
              if (!new URL(request.url).pathname.startsWith('/pawzzle-exp11/')) continue;
              const body = await (await cache.match(request))!.arrayBuffer();
              items.push([
                name,
                request.url,
                ...new Uint8Array(await crypto.subtle.digest('SHA-256', body)),
              ]);
            }
          }
          return {
            items: items.sort(),
            data: localStorage.getItem('pawzzle.exp11.v1.savegame'),
            scope: navigator.serviceWorker.controller?.scriptURL,
          };
        });
      // Wait for the sibling's own asynchronous queue before comparing its storage.
      await exp.waitForFunction(
        () =>
          JSON.parse(localStorage.getItem('pawzzle.exp11.v1.savegame') ?? 'null')?.procedural
            .reserve.length === 5,
      );
      const before = await snapshot();
      expect(before.items.length).toBeGreaterThan(20);
      await page.addInitScript(
        ({ key, value }) => {
          if (!sessionStorage.getItem('initialized')) {
            localStorage.setItem(key, value);
            sessionStorage.setItem('initialized', 'yes');
          }
        },
        { key: profileKey, value: JSON.stringify({ schemaVersion: 4, ...initial }) },
      );
      await page.goto(url);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await page.reload();
      const home = page.locator('.home-continue');
      await home.waitFor();
      const read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), profileKey);
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      const cells = page.locator('.board .cell');
      const update = async (folder: string) => {
        const saved = await read();
        const next = together(await deployment(folder));
        expect(files.get('/pawzzle/sw.js')!.equals(next.get('/pawzzle/sw.js')!)).toBe(false);
        files = next;
        await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
        const apply = button('Aggiorna Pawzzle');
        await apply.waitFor();
        await page.waitForFunction(
          async () =>
            (await navigator.serviceWorker.getRegistration())?.waiting?.state === 'installed',
        );
        await Promise.all([
          page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
          apply.click(),
        ]);
        await home.waitFor();
        const assets = Array.from(next.keys()).filter(
          (path) =>
            path.startsWith('/pawzzle/') &&
            !path.startsWith('/pawzzle/workbox-') &&
            path !== '/pawzzle/sw.js',
        );
        const digests = await page.evaluate(
          async (urls) =>
            Promise.all(
              urls.map(async (path) => {
                const response = await caches.match(path, { ignoreSearch: true });
                if (!response) throw Error('Missing precache ' + path);
                return Array.from(
                  new Uint8Array(
                    await crypto.subtle.digest('SHA-256', await response.arrayBuffer()),
                  ),
                );
              }),
            ),
          assets,
        );
        expect(digests).toEqual(
          assets.map((path) => Array.from(createHash('sha256').update(next.get(path)!).digest())),
        );
        expect(await read()).toEqual(saved);
        expect(await snapshot()).toEqual(before);
        expect(await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(
          url + 'sw.js',
        );
      };
      const advance = async (solution: readonly number[]) => {
        for (const i of solution) await cells.nth(i).dblclick();
        await advanceWithMedals(button('Prossimo livello'));
        await page.waitForFunction(
          (k) => JSON.parse(localStorage.getItem(k)!).procedural.reserve.length === 5,
          profileKey,
        );
      };
      await home.click();
      await button('Prova').click();
      await cells.last().click();
      await page.locator('.game-home').click();
      expect((await read()).session.trial).toBeTruthy();
      await update('dist');
      await home.click();
      await button('Undo').click();
      await button('Annulla').click();
      await advance(samples.A52.solution);
      const queue = (await read()).procedural.reserve;
      expect(queue.at(-1)).toMatchObject({ level: 58, size: 11 });
      await page.locator('.game-home').click();
      await update(rollback);
      await context.setOffline(true);
      await exp.reload();
      await page.reload();
      await home.click();
      await advance(samples.A53.solution);
      expect((await read()).procedural.reserve[3]).toEqual(queue[4]);
      await page.locator('.game-home').click();
      await context.setOffline(false);
      await update('dist');
      await context.setOffline(true);
      await page.reload();
      await home.waitFor();
      expect((await read()).procedural.reserve[3]).toEqual(queue[4]);
      expect(await snapshot()).toEqual(before);
    } finally {
      await close();
    }
  });
}

const paidHints = process.env.PAWZZLE_PAID_HINTS;
if (paidHints && !consumes) {
  for (const level of [1, 10]) {
    test(
      'aggiornamento in attesa durante il suggerimento e riapertura gratuita con consumo attivo L' +
        level,
      async ({ page, context }) => {
        let files = await deployment('dist');
        const { url, close } = await serveDeployment(() => files);
        try {
          const saved = () =>
            page.evaluate((k) => JSON.parse(localStorage.getItem(k)!) as Profile, profileKey);
          const button = (name: string | RegExp) => page.getByRole('button', { name });
          const open = async (action: string) => {
            await page.locator('.home-continue').click();
            await button(/^Aiuto /).click();
            await button(/^Suggerimento logico/).click();
            await button(action).click();
            await expect(page.locator('.logical-hint')).toBeVisible();
          };
          if (level === 10) {
            const profile = freshProfile(2026121301, true);
            profile.completedLevelIds = catalogV2.slice(0, 9).map((p) => p.id);
            await page.addInitScript(
              ({ key, raw }) => {
                if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
              },
              { key: profileKey, raw: JSON.stringify({ schemaVersion: 4, ...profile }) },
            );
          }
          const previews = () =>
            page
              .locator('.board .cell')
              .evaluateAll((items) =>
                items.flatMap((cell, i) =>
                  getComputedStyle(cell, '::before').backgroundImage === 'none' ? [] : [i],
                ),
              );
          const expected = level === 10 ? [9, 39, 49, 59, 69, 79, 89, 99] : [];
          await page.goto(url);
          await page.waitForFunction(() => !!navigator.serviceWorker.controller);
          await page.reload();
          await open('Utilizza aiuto');
          expect(await previews()).toEqual(expected);
          const before = await saved();
          const bounds = await page.locator('.board').boundingBox();
          const text = await page.locator('.logical-hint p').innerText();
          files = await deployment(paidHints);
          await page.evaluate(async () => {
            await (await navigator.serviceWorker.ready).update();
          });
          await page.waitForFunction(
            async () =>
              (await navigator.serviceWorker.getRegistration())?.waiting?.state === 'installed',
          );
          await expect(button('Aggiorna Pawzzle')).toHaveCount(0);
          await expect(page.locator('.logical-hint p')).toHaveText(text);
          expect(await previews()).toEqual(expected);
          expect(await page.locator('.board').boundingBox()).toEqual(bounds);
          await button('Ho capito').click();
          expect(await previews()).toEqual([]);
          await Promise.all([
            page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
            button('Aggiorna Pawzzle').click(),
          ]);
          await page.locator('.home-continue').waitFor();
          await context.setOffline(true);
          await page.reload();
          await open('Riapri suggerimento');
          await expect(page.locator('.logical-hint p')).toHaveText(text);
          expect(await previews()).toEqual(expected);
          expect(await saved()).toMatchObject({
            availableHints: before.availableHints,
            session: {
              game: before.session!.game,
              logicalHint: 1,
              hintsUsed: 1,
              logicalHintsUsed: 1,
            },
          });
        } finally {
          await close();
        }
      },
    );
  }
}
