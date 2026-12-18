import { emptyAlbum } from '../../src/domain/achievements';
import { backgrounds } from '../../src/data/backgrounds';
import { beforeReward } from '../fixtures/streak';
import { confirmRestart } from './confirm-restart';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { catalogV2 } from '../../src/data/catalog-v2';
import { catalog } from '../../src/data/catalog';
import { completedCount, freshProfile, newSession } from '../../src/application/progression';
import { selectProceduralPuzzle } from '../../src/application/procedural-selection';
import { profileKey } from '../../src/infrastructure/profile-storage';

const regression = 'http://127.0.0.1:4174/pawzzle/';
const unlockMessage = 'Complimenti! Hai sbloccato un nuovo sfondo.';
const catalogButton = (page: Page) => page.getByRole('button', { name: 'La mia collezione' });
const preview = (page: Page, name: string) =>
  page.getByRole('button', { name: `Anteprima · ${name}` });
const scene = (page: Page) => page.locator('.ambient-scene');

for (const viewport of [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 1280, height: 900 },
]) {
  test(`ritorno dall’anteprima sempre visibile a ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page, previousProfile(10));
    await page.goto('./');
    await catalogButton(page).click();
    for (const name of ['Il rifugio', 'Orizzonte orbitale']) {
      await preview(page, name).tap();
      const back = page.getByRole('button', { name: 'Torna alla Collezione', exact: true });
      const art = page.locator('.ambient-art');
      const box = (await back.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      expect(box.y + box.height).toBeLessThanOrEqual((await art.boundingBox())!.y);
      await page.getByRole('link', { name: 'Apri a piena risoluzione' }).scrollIntoViewIfNeeded();
      await expect(back).toBeInViewport({ ratio: 1 });
      expect(await back.boundingBox()).toEqual(box);
      await back.tap();
      await expect(page.getByRole('button', { name: 'Usa sfondo · Il rifugio' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    }
  });
}
const continueGame = (page: Page) => page.getByRole('button', { name: /Continua/ }).click();

async function seed(page: Page, profile: unknown, legacy = false) {
  await page.addInitScript(
    ({ key, profile, legacy }) => {
      if (legacy) sessionStorage.setItem('pawzzle-test-legacy', 'true');
      if (!sessionStorage.getItem('collection-test-seeded')) {
        localStorage.setItem(key, JSON.stringify(profile));
        sessionStorage.setItem('collection-test-seeded', 'true');
      }
    },
    { key: profileKey, profile, legacy },
  );
}

function previousProfile(completed: number, backgroundId?: string) {
  return {
    ...freshProfile(20261204, true),
    schemaVersion: 4,
    completedLevelIds: catalogV2.slice(0, completed).map(({ id }) => id),
    backgroundId,
  };
}

async function documentBounds(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + scrollX, y: y + scrollY, width, height };
  });
}

async function selectOrbital(page: Page) {
  await catalogButton(page).click();
  await expect(page.getByText('Sfondi sbloccati: 2/11')).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('max', '50');
  await preview(page, 'Orizzonte orbitale').click();
  await page.getByRole('button', { name: 'Usa questo sfondo' }).click();
  await expect(page.getByRole('button', { name: 'Sfondo in uso' })).toBeDisabled();
  await page.getByRole('button', { name: 'Torna alla Collezione' }).click();
  await page.getByRole('button', { name: 'Torna alla Home' }).click();
}

test('profilo nuovo, prima installazione offline e anteprima integrale', async ({
  page,
  context,
}) => {
  await page.goto('./');
  await expect(scene(page)).toHaveAttribute('src', /il-rifugio/);
  await expect(page.getByText('Prossimo sfondo al livello 10')).toHaveCount(0);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await catalogButton(page).click();
  await expect(page.getByRole('heading', { name: 'La mia collezione' })).toBeVisible();
  await expect(page.getByText('Sfondi sbloccati: 1/11')).toBeVisible();
  await expect(page.getByText('Mancano 10 puzzle')).toBeVisible();
  await expect(page.getByText('0/10 puzzle completati')).toBeVisible();
  const lockedThumbnail = page.locator('.collection-next .ambient-thumb');
  await expect(lockedThumbnail).toHaveAttribute('src', /giardino-giapponese/);
  await expect(lockedThumbnail).toHaveCSS('filter', 'brightness(0.62)');
  await lockedThumbnail.evaluate((image: HTMLImageElement) => image.decode());
  await expect(page.getByText('Bloccato · 25 puzzle completati')).toBeVisible();
  await expect(preview(page, 'Orizzonte orbitale')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Usa sfondo · Orizzonte orbitale' })).toHaveCount(
    0,
  );
  await expect(page.locator('.ambient-card[data-locked] .ambient-thumb').first()).toHaveCSS(
    'filter',
    'brightness(0.62)',
  );
  await expect(page.getByText('In uso', { exact: true })).toBeVisible();
  await preview(page, 'Il rifugio').click();
  const image = page.locator('.ambient-art');
  await expect(image).toHaveCSS('object-fit', 'contain');
  const dimensions = await image.evaluate(async (element: HTMLImageElement) => {
    await element.decode();
    return [element.naturalWidth, element.naturalHeight, element.alt];
  });
  expect(dimensions).toEqual([941, 1672, expect.stringContaining('Interno accogliente')]);
  await expect(page.locator('.board')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Sfondo in uso' })).toBeDisabled();
  const inventory = await page.evaluate(async () => {
    const manifest = await (await fetch('./backgrounds-manifest.json')).json();
    const images = manifest.backgrounds.flatMap((item: { scene: string; thumbnail: string }) => [
      item.scene,
      item.thumbnail,
    ]);
    return [
      manifest.version,
      await Promise.all(
        images.map(async (path: string) => {
          const image = new Image();
          image.src = path;
          await image.decode();
          return image.naturalWidth;
        }),
      ),
    ];
  });
  expect(inventory).toEqual([3, backgrounds.flatMap((item) => [item.width, item.thumbnailWidth])]);
});

test('sblocco offline al decimo puzzle nella settima giornata, persistente e senza ripetere l’avviso', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const last = catalogV2[9];
  const session = newSession(last);
  for (const index of last.solution.slice(0, -1)) session.game.board[index] = 'paw';
  await seed(page, { ...previousProfile(9), ...beforeReward(), session });
  await page.clock.install();
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.getByRole('button', { name: /Continua Livello 10/ }).click();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await context.setOffline(true);
  const grid = page.getByRole('group', { name: /Tabellone/ });
  const bounds = await documentBounds(grid);
  const originalScene = await scene(page).elementHandle();
  const lastCell = grid.getByRole('button').nth(last.solution.at(-1)!);
  await lastCell.tap();
  await expect(lastCell).toHaveAccessibleName(/croce$/);
  await lastCell.tap();
  await page.locator('.score-dialog').click();
  await expect(page.getByText(unlockMessage)).toHaveCount(1);
  expect(await documentBounds(grid)).toEqual(bounds);
  expect(await scene(page).evaluate((element, before) => element === before, originalScene)).toBe(
    true,
  );
  await expect(scene(page)).toHaveAttribute('src', /il-rifugio/);
  await expect(grid.locator('button:disabled')).toHaveCount(100);
  await expect(page.locator('.game-result-slot .flow-stats')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Home', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Osserva' }).click();
  await expect(page.getByRole('heading', { name: 'Giardino giapponese' })).toBeVisible();
  await page.getByRole('button', { name: 'Usa questo sfondo' }).click();
  await page.getByRole('button', { name: 'Indietro' }).click();
  await expect(page.getByText(unlockMessage)).toHaveCount(0);
  await expect(grid.locator('button:disabled')).toHaveCount(100);
  await expect(scene(page)).toHaveAttribute('src', /giardino-giapponese/);
  await page.reload();
  await expect(page.getByText(unlockMessage)).toHaveCount(0);
  await expect(scene(page)).toHaveAttribute('src', /giardino-giapponese/);
  await expect(page.getByText('Prossimo sfondo al livello 10')).toHaveCount(0);
});

for (const done of [10, 11]) {
  test(`profilo precedente con ${done} completati, conservazione dello sfondo precedente e progressione`, async ({
    page,
  }) => {
    const profile = previousProfile(done);
    if (done === 11) {
      const result = selectProceduralPuzzle({
        id: 1,
        level: 11,
        seed: 20261204,
        round: 0,
        excluded: [],
        selectionVersion: 2,
      });
      if (result.kind !== 'ready') throw new Error('Fixture procedurale attesa');
      const session = newSession(result.puzzle);
      for (const index of result.puzzle.solution) session.game.board[index] = 'paw';
      session.game.status = 'won';
      Object.assign(profile, {
        session,
        procedural: {
          ...profile.procedural,
          completed: 1,
          active: result.puzzle,
          recent: [result.puzzle.fingerprint],
        },
      });
    }
    await seed(page, profile);
    await page.goto('./');
    await expect(catalogButton(page)).toBeVisible();
    expect(
      completedCount(
        await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey),
      ),
    ).toBe(done);
    await expect(page.getByText(unlockMessage)).toHaveCount(0);
    await expect(page.getByText('Prossimo sfondo al livello 10')).toHaveCount(0);
    await selectOrbital(page);
    await expect(scene(page)).toHaveAttribute('src', /orizzonte-orbitale/);
    await expect(page.getByRole('button', { name: `Continua Livello ${done + 1}` })).toBeVisible({
      timeout: 15000,
    });
    await continueGame(page);
    const board = page.getByRole('group', { name: /Tabellone/ });
    await expect(board).toBeVisible();
    await confirmRestart(page);
    await expect(board.locator('button').first()).toHaveAccessibleName(/vuota$/);
    await expect(scene(page)).toHaveAttribute('src', /orizzonte-orbitale/);
    await page.getByRole('button', { name: 'Home', exact: true }).click();
    await page.getByRole('button', { name: 'Impostazioni' }).click();
    await page.getByRole('button', { name: 'Reset profilo' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Reset profilo' }).click();
    await expect(scene(page)).toHaveAttribute('src', /il-rifugio/);
    await catalogButton(page).click();
    await expect(page.getByText('Sfondi sbloccati: 1/11')).toBeVisible();
    await expect(page.getByText('Mancano 10 puzzle')).toBeVisible();
  });
}

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [430, 932],
  [1280, 900],
]) {
  for (const [done, remaining] of [
    [4, 'Mancano 6 puzzle'],
    [9, 'Manca 1 puzzle'],
  ] as const) {
    test(`prossima ricompensa dopo ${done} puzzle a ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await seed(page, { ...previousProfile(done), ...beforeReward(done) });
      await page.goto('./');
      await expect(page.getByRole('heading', { name: 'Prossima ricompensa' })).toHaveCount(0);
      await catalogButton(page).click();
      const panel = page.locator('.collection-next');
      await expect(panel.getByText('Giardino giapponese')).toBeVisible();
      await expect(panel.getByText(remaining, { exact: true })).toBeVisible();
      await expect(panel.getByText(`${done}/10 puzzle completati`)).toBeVisible();
      const progress = panel.getByRole('progressbar', {
        name: 'Progresso verso la prossima ricompensa',
      });
      await expect(progress).toHaveAttribute('value', String(done));
      await expect(progress).toHaveAttribute('max', '10');
      await expect(panel).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
  }

  test(`collezione completa a ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seed(page, {
      ...previousProfile(10),
      unlockedBackgrounds: backgrounds.slice(1).map((item) => item.id),
    });
    await page.goto('./');
    await catalogButton(page).click();
    await expect(page.locator('.collection-complete')).toBeInViewport({ ratio: 1 });
    await expect(page.getByText('Sfondi sbloccati: 11/11')).toBeVisible();
    const back = page.getByRole('button', { name: 'Torna alla Home' });
    const initial = (await back.boundingBox())!;
    expect(initial.x).toBeLessThan(width / 2);
    expect(initial.y).toBeLessThan(80);
    expect(Math.min(initial.width, initial.height)).toBeGreaterThanOrEqual(44);
    await page.locator('.ambient-card').last().scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await expect(back).toBeInViewport({ ratio: 1 });
    expect(await back.boundingBox()).toEqual(initial);
    await expect(page.getByRole('progressbar')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await back.click();
    await expect(catalogButton(page)).toBeVisible();
  });
}

test.describe('risorse mancanti senza intervento della cache', () => {
  test.use({ serviceWorkers: 'block' });
  test('fallback per ID sconosciuto o bloccato e per risorsa mancante', async ({ page }) => {
    await seed(page, previousProfile(2, 'sfondo-futuro'));
    await page.route('**/scene.webp', (route) => route.abort());
    await page.goto('./');
    await expect(scene(page)).toHaveCount(0);
    expect(
      await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).backgroundId, profileKey),
    ).toBe('sfondo-futuro');
    await catalogButton(page).click();
    await expect(page.getByText('In uso', { exact: true })).toBeVisible();
    await preview(page, 'Il rifugio').click();
    await expect(page.getByText('Illustrazione non disponibile.')).toBeVisible();
    await page.getByRole('button', { name: 'Torna alla Collezione' }).click();
    await page.getByRole('button', { name: 'Torna alla Home' }).click();
    await continueGame(page);
    await expect(page.getByRole('group', { name: /Tabellone/ })).toBeVisible();
    await page.evaluate((key) => {
      const profile = JSON.parse(localStorage.getItem(key)!);
      localStorage.setItem(key, JSON.stringify({ ...profile, backgroundId: 'orizzonte-orbitale' }));
    }, profileKey);
    await page.unroute('**/scene.webp');
    await page.reload();
    await expect(scene(page)).toHaveAttribute('src', /il-rifugio/);
  });
});

for (const viewport of [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 1280, height: 900 },
]) {
  test(`stessa griglia 6×6 legacy con le due ambientazioni a ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    // A selected future threshold is resolved against the real catalog in production.
    // Use the fixture to exercise a legacy visual layout with each persisted choice.
    await seed(
      page,
      {
        schemaVersion: 2,
        availableHints: 10,
        completedLevelIds: [],
        session: newSession(catalog[0]),
      },
      true,
    );
    await page.goto(regression);
    await continueGame(page);
    await page.evaluate(() => document.fonts.ready);
    const grid = page.getByRole('group', { name: 'Tabellone 6 per 6' });
    const first = await documentBounds(grid);
    const hud = page.getByRole('region', { name: 'Stato delle regioni' });
    const hudBefore = await documentBounds(hud);
    const imageBefore = await scene(page).elementHandle();
    await grid.getByRole('button').first().click();
    await page.getByRole('button', { name: 'Prova' }).click();
    expect(await documentBounds(grid)).toEqual(first);
    expect(await documentBounds(hud)).toEqual(hudBefore);
    expect(await scene(page).evaluate((element, before) => element === before, imageBefore)).toBe(
      true,
    );
    await expect(grid).toHaveCSS('gap', '2px');
    // Substitute the second approved asset on the same element to isolate layout from progression.
    await scene(page).evaluate((image: HTMLImageElement) => {
      image.src = image.src.replace('il-rifugio', 'orizzonte-orbitale');
    });
    await scene(page).evaluate((image: HTMLImageElement) => image.decode());
    expect(await documentBounds(grid)).toEqual(first);
    expect(await documentBounds(hud)).toEqual(hudBefore);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
  });
}

test('una scrittura fallita conserva la selezione precedente', async ({ page }) => {
  await seed(page, previousProfile(10));
  await page.goto('./');
  await catalogButton(page).click();
  await preview(page, 'Orizzonte orbitale').click();
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key && JSON.parse(value).backgroundId === 'orizzonte-orbitale') {
        throw new DOMException('Quota', 'QuotaExceededError');
      }
      return write.call(this, name, value);
    };
  }, profileKey);
  const command = page.getByRole('button', { name: 'Usa questo sfondo' });
  await command.click();
  await expect(
    page.getByText('Salvataggio non riuscito. Le modifiche restano in memoria.'),
  ).toBeVisible();
  await expect(command).toBeEnabled();
  await page.getByRole('button', { name: 'Torna alla Collezione' }).click();
  await page.getByRole('button', { name: 'Torna alla Home' }).click();
  await expect(scene(page)).toHaveAttribute('src', /il-rifugio/);
});
test('selezione diretta offline e anteprima indipendente conservano la partita', async ({
  page,
  context,
}) => {
  const profile = previousProfile(10);
  const ready = selectProceduralPuzzle({
    id: 1,
    level: 11,
    seed: 20261204,
    round: 0,
    excluded: [],
    selectionVersion: 2,
  });
  if (ready.kind !== 'ready') throw new Error('Fixture procedurale attesa');
  const session = newSession(ready.puzzle);
  session.game.board[0] = 'cross';
  Object.assign(profile, { session, procedural: { ...profile.procedural, active: ready.puzzle } });
  await seed(page, profile);
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await catalogButton(page).click();
  const select = page.getByRole('button', { name: 'Usa sfondo · Orizzonte orbitale' });
  const eye = preview(page, 'Orizzonte orbitale');
  const cards = page.locator('.ambient-cards');
  const geometry = await documentBounds(cards);
  const box = await eye.boundingBox();
  expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44);
  await eye.tap();
  await expect(page.getByRole('heading', { name: 'Orizzonte orbitale' })).toBeVisible();
  await page.getByRole('button', { name: 'Torna alla Collezione' }).click();
  await expect(scene(page)).toHaveAttribute('src', /il-rifugio/);
  // Compare full snapshots only after the independent background refill has settled.
  await page.waitForFunction(
    (key) => JSON.parse(localStorage.getItem(key)!).procedural.reserve.length === 5,
    profileKey,
  );
  const before = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey);
  await select.tap();
  await expect(select).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'La mia collezione' })).toBeVisible();
  await expect(scene(page)).toHaveAttribute('src', /orizzonte-orbitale/);
  expect(await documentBounds(cards)).toEqual(geometry);
  const after = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey);
  expect(after).toEqual({ ...before, backgroundId: 'orizzonte-orbitale' });
  await select.focus();
  await expect(select).toBeFocused();
  await select.press('Space');
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey)).toEqual(
    after,
  );
  await page.reload();
  await catalogButton(page).click();
  await expect(select).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Torna alla Home' }).click();
  await continueGame(page);
  const grid = page.locator('[data-game-grid]');
  await expect(grid.getByRole('button').first()).toHaveAccessibleName(/croce$/);
  await expect(grid).not.toHaveAttribute('data-opening-wave');

  await page.evaluate(() => {
    document.addEventListener('animationstart', (event) => {
      if (event.animationName === 'opening-wave') {
        document.documentElement.dataset.observedOpening = 'true';
      }
    });
  });
  await confirmRestart(page);
  await expect(page.locator('html')).toHaveAttribute('data-observed-opening', 'true');
  await expect(scene(page)).toHaveAttribute('src', /orizzonte-orbitale/);
});
test('decimo puzzle offline, sfondo e medaglia, selezione e riapertura', async ({
  page,
  context,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const last = catalogV2[9];
  const session = newSession(last);
  session.elapsedMs = 180000;
  session.game.errors = 1;
  for (const i of last.solution.slice(0, -1)) session.game.board[i] = 'paw';
  await seed(page, {
    ...previousProfile(9),
    session,
    achievements: { ...emptyAlbum(), wins: 9, lastWin: 9, dates: { 'first-puzzle': '2026-01-01' } },
  });
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  const shot = async (name: string) => {
    if (process.env.PAWZZLE_COLLECTION_SHOTS && info.project.name === 'chromium') {
      await page.evaluate(() => document.fonts.ready);
      await page
        .locator('.ambient-thumb')
        .evaluateAll((nodes) => Promise.all(nodes.map((n) => (n as HTMLImageElement).decode())));
      await page.screenshot({ path: 'docs/collection/' + name + '.png', animations: 'disabled' });
    }
  };
  await catalogButton(page).click();
  await expect(page.getByText('9/10 puzzle completati')).toBeVisible();
  await expect(page.getByText('Manca 1 puzzle')).toBeVisible();
  await expect(page.getByText('Bloccato · 10 puzzle completati')).toBeVisible();
  await shot('prima');
  await page.getByRole('button', { name: 'Torna alla Home' }).click();
  await continueGame(page);
  await page.locator('.board .cell').nth(last.solution.at(-1)!).dblclick();
  await expect(page.getByText('Ben fatto!')).toBeVisible();
  await expect(page.getByText(unlockMessage)).toHaveCount(1);
  await expect(page.locator('.medal-dialog')).toHaveCount(0);
  await expect(page.getByText(unlockMessage)).toHaveCount(0);
  await expect(page.locator('.medal-dialog h3')).toHaveText('Zampe in cammino');
  await page.locator('.medal-dialog button').click();
  await page.reload();
  await expect(page.locator('.flame')).toHaveText('1');
  await expect(scene(page)).toHaveAttribute('src', /il-rifugio/);
  await catalogButton(page).click();
  await expect(page.getByText('Sfondi sbloccati: 2/11')).toBeVisible();
  await expect(page.getByText('10/25 puzzle completati')).toBeVisible();
  await expect(page.getByText('Mancano 15 puzzle')).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '10');
  await expect(page.getByRole('progressbar')).toHaveAttribute('max', '25');
  await expect(preview(page, 'Giardino giapponese')).toBeVisible();
  await expect(page.getByText(unlockMessage)).toHaveCount(0);
  await shot('dopo');
});
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [414, 848],
  [414, 896],
  [430, 932],
  [1280, 900],
]) {
  test('catalogo acquisito offline a ' + width + '×' + height, async ({ page, context }, info) => {
    test.setTimeout(120000);
    const capture = process.env.PAWZZLE_F6114 && info.project.name === 'chromium';
    await page.setViewportSize({ width, height });
    const prior = beforeReward(2);
    prior.streak!.record = 365;
    await seed(page, {
      ...previousProfile(2, 'orizzonte-orbitale'),
      ...prior,
      unlockedBackgrounds: backgrounds.slice(1).map((item) => item.id),
    });
    await page.goto('./');
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await expect(scene(page)).toHaveAttribute('src', /orizzonte-orbitale/);
    await expect(page.locator('.streak-bonus')).toHaveCount(0);
    await context.setOffline(true);
    await page.reload();
    await expect(scene(page)).toHaveAttribute('src', /orizzonte-orbitale/);
    for (const item of backgrounds) {
      await catalogButton(page).click();
      await expect(page.locator('.ambient-card')).toHaveCount(11);
      await expect(page.getByText('Collezione completa!')).toBeVisible();
      await expect(page.getByText('In uso', { exact: true })).toHaveCount(1);
      expect(
        await page
          .locator('.ambient-card h2')
          .evaluateAll((nodes) => nodes.every((n) => n.scrollWidth <= n.clientWidth)),
      ).toBe(true);
      if (capture && width === 390 && item === backgrounds[0]) {
        await page
          .locator('.ambient-thumb')
          .evaluateAll((images) =>
            Promise.all(images.map((i) => (i as HTMLImageElement).decode())),
          );
        await page.screenshot({ path: 'docs/f6114/collezione.jpg', quality: 92, fullPage: true });
      }
      const select = page.getByRole('button', { name: 'Usa sfondo · ' + item.title });
      await select.click();
      await expect(select).toHaveAttribute('aria-pressed', 'true');
      await page.getByRole('button', { name: 'Torna alla Home' }).click();
      await page.reload();
      await expect(scene(page)).toHaveAttribute('src', new RegExp(item.scene + '$'));
      await scene(page).evaluate((i: HTMLImageElement) => i.decode());
      await expect(scene(page)).toHaveCSS('object-fit', 'cover');
      expect(await scene(page).boundingBox()).toEqual({ x: 0, y: 0, width, height });
      await expect(page.locator('.home-continue')).toBeInViewport();
      if (capture)
        await page.screenshot({
          path: 'dist-regression/' + width + '-' + height + '-home-' + item.id + '.jpg',
          quality: 92,
        });
      await continueGame(page);
      await expect(page.locator('.board')).toBeInViewport({ ratio: 0.99 });
      await expect(scene(page)).toHaveAttribute('src', new RegExp(item.scene + '$'));
      if (capture)
        await page.screenshot({
          path: 'dist-regression/' + width + '-' + height + '-game-' + item.id + '.jpg',
          quality: 92,
        });
      await page.getByRole('button', { name: /^Aiuto / }).click();
      await page.getByRole('button', { name: /^Suggerimento logico/ }).click();
      await page.getByRole('button', { name: /Utilizza aiuto|Riapri suggerimento/ }).click();
      await expect(page.locator('.board [data-spotlight]').first()).toBeVisible();
      await page.getByRole('button', { name: /^Ho capito/ }).click();
      await page.getByRole('button', { name: 'Home', exact: true }).click();
    }
  });
}
