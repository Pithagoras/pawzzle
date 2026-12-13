import { HINT_CONSUMPTION_ENABLED as consumes } from '../../src/application/hints';
import { catalogV2 } from '../../src/data/catalog-v2';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, relative } from 'node:path';
import { expect, test } from '@playwright/test';
import { catalog } from '../../src/data/catalog';
import { profileKey } from '../../src/infrastructure/profile-storage';
import type { Profile } from '../../src/application/progression';

const types: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

async function deployment(directory: string) {
  return new Map(
    await Promise.all(
      (await readdir(directory, { recursive: true, withFileTypes: true }))
        .filter((entry) => entry.isFile())
        .map(async (entry) => {
          const path = join(entry.parentPath, entry.name);
          const url = '/pawzzle/' + relative(directory, path).replaceAll('\\', '/');
          return [url, await readFile(path)] as const;
        }),
    ),
  );
}

async function serveDeployment(files: () => Map<string, Buffer>) {
  const server = createServer((request, response) => {
    let path = new URL(request.url!, 'http://127.0.0.1').pathname;
    if (path === '/pawzzle/') path += 'index.html';
    const body = files().get(path);
    if (!body) {
      response.writeHead(404).end();
      return;
    }
    response.setHeader('content-type', types[extname(path)] ?? 'application/octet-stream');
    response.setHeader('cache-control', 'no-store');
    response.end(body);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Missing test server address');
  return {
    url: `http://127.0.0.1:${address.port}/pawzzle/`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
        server.closeAllConnections();
      }),
  };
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
            await button('Ho capito, continua').click();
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
    manifest.backgrounds[1].revision++;
    manifest.backgrounds[1].title = 'Orizzonte orbitale · revisione';
    const manifestBody = Buffer.from(JSON.stringify(manifest));
    future.set(manifestPath, manifestBody);
    const htmlPath = '/pawzzle/index.html';
    const html = current.get(htmlPath)!.toString();
    const entry = /assets\/index-[\w-]+\.js/.exec(html)![0];
    const nextEntry = entry.replace('.js', '-future.js');
    const script = current.get('/pawzzle/' + entry)!.toString();
    const nextScript = script.replace('Orizzonte orbitale', manifest.backgrounds[1].title);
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
      await expect(page.getByText('Sfondi sbloccati: 2/2')).toBeVisible();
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
      expect(revision).toBe(2);
      await expect(page.getByRole('button', { name: 'Continua Livello 11' })).toBeVisible();
      await openCollection();
      const card = page.getByRole('article').filter({ hasText: manifest.backgrounds[1].title });
      await expect(card.getByText('In uso')).toBeVisible();
      await expect(page.getByText('Nuovo sfondo sbloccato!')).toHaveCount(0);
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
