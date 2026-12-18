import { beforeReward } from '../fixtures/streak';
import { newSession } from '../../src/application/progression';
import { confirmRestart } from './confirm-restart';
import { catalog } from '../../src/data/catalog';
import { test, expect } from '@playwright/test';
import { win, hour } from '../../src/domain/streak';
import { localStamp } from '../../src/infrastructure/streak-clock';
import { useLegacyCatalogFixture } from './legacy-catalog-fixture';
useLegacyCatalogFixture();
function series(days: number, at: number) {
  let s = win(undefined, 1, localStamp(at - (days - 1) * 23 * hour));
  for (let i = 2; i <= days; i++) s = win(s, i, localStamp(at - (days - i) * 23 * hour));
  return s;
}
test('serie offline, accredito arretrati unico, recupero di collaudo', async ({
  page,
  context,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const at = Date.UTC(2026, 1, 10, 12);
  await page.clock.setFixedTime(at + 20 * hour);
  const streak = series(7, at);
  streak.milestones[0].claimedAt = at;
  streak.milestones[0].hints = 1;
  streak.milestones[1].hints = 2;
  await page.goto('./');
  const flame = page.getByRole('button', { name: /Serie giornaliera/ });
  await expect(flame).toBeVisible();
  // The flame can render before the first service worker installation finishes.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.evaluate(
    ({ s, ids }) =>
      localStorage.setItem(
        'pawzzle.savegame',
        JSON.stringify({
          schemaVersion: 2,
          completedLevelIds: ids,
          session: null,
          availableHints: 10,
          streak: s,
        }),
      ),
    { s: streak, ids: catalog.slice(0, 7).map((p) => p.id) },
  );
  await page.reload();
  await expect(flame).toHaveText('7!');
  await expect(flame.locator('svg')).toHaveCount(1);
  await expect(flame.locator('small')).toHaveCount(0);
  const shot = async (name: string) => {
    if (process.env.PAWZZLE_STREAK_SCREENSHOTS && info.project.name === 'chromium') {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: 'docs/f6113/' + name + '.png' });
    }
  };
  await page.setViewportSize({ width: 320, height: 568 });
  expect((await flame.boundingBox())!.width).toBeLessThan(120);
  await expect(page.getByRole('button', { name: 'Impostazioni' })).toBeInViewport();
  await page.setViewportSize({ width: 390, height: 844 });

  await flame.click();
  await expect(page.getByText(/Riscuoti/)).toHaveCount(0);
  expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.clock.setFixedTime(at + 25 * hour);
  await page.reload();
  await expect(flame).toHaveText('7');
  await flame.click();
  await expect(page.getByText(/Riscuoti/)).toHaveCount(0);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!).availableHints),
  ).toBe(12);
  await expect(page.getByText('Giorni recenti')).toHaveCount(0);
  await page.getByText('Chiudi').click();
  await page.locator('.home-continue').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText(/Usa uno/)).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.evaluate(() => history.pushState(null, '', '#choice'));
  await page.goBack();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.mouse.click(4, 4);
  await expect(page.getByRole('dialog')).toBeVisible();
  await shot('recupero');
  await page.getByText(/Guarda una/).click();
  await expect(page.locator('.board')).toBeVisible();
  await page.reload();
  await flame.click();
  await expect(page.getByText('Attivo · 23:00:00')).toBeVisible();
  await page.clock.setFixedTime(at + 48 * hour);
  await page.reload();
  await expect(flame).toHaveText('0');
});

test('Prova confermata accredita una sola vittoria offline', async ({ page, context }) => {
  await page.clock.install();
  await page.goto('./');
  await expect(page.locator('.flame')).toHaveText('0');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.getByRole('button', { name: /Continua/ }).click();
  await page.clock.pauseAt(new Date(Date.now() + 1500));
  await page.getByRole('button', { name: 'Prova' }).click();
  for (const i of catalog[0].solution) {
    const cell = page.locator('.board .cell').nth(i);
    await cell.dblclick();
  }
  const saved = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!).streak);
  expect(await saved()).toBeUndefined();
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Conferma' }).click();
  await expect(page.getByText('Ben fatto!')).toBeVisible();
  expect((await saved()).run.count).toBe(1);
  await page.reload();
  await expect(page.locator('.flame')).toHaveText('1');
  await page.locator('.flame').click();
  await expect(page.getByText('1 in serie · Record 1')).toBeVisible();
  await expect(page.getByText('1/7 giornate · +2 aiuti')).toBeVisible();
  expect((await saved()).history).toHaveLength(1);
});

const start = Date.UTC(2026, 1, 1, 12);
async function seed(page: import('@playwright/test').Page, h: number, days = 7) {
  await page.clock.setFixedTime(start + h * hour);
  await page.goto('./');
  await expect(page.locator('.flame')).toHaveText('0');
  // Let the first installation claim the page before reloading the fixture on WebKit.
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const streak = series(days, start);
  for (const m of streak.milestones) m.claimedAt = start;
  await page.evaluate((p) => localStorage.setItem('pawzzle.savegame', JSON.stringify(p)), {
    schemaVersion: 2,
    completedLevelIds: catalog.slice(0, days).map((p) => p.id),
    session: null,
    availableHints: 13,
    streak,
  });
  await page.reload();
  await expect(page.locator('.flame')).toHaveText(
    String(days) + (days > 1 && h >= 20 && h < 24 ? '!' : ''),
  );
}
test('Freeze offline su ripresa, persistenza e consumo unico', async ({ page, context }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, 10);
  await page.locator('.home-continue').click();
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await page.locator('.flame').click();
  await page.getByText(/\+1 Freeze/).click();
  await page.getByText('Chiudi').click();
  await page.clock.setFixedTime(start + 25 * hour);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.locator('.home-continue').click();
  if (process.env.PAWZZLE_STREAK_SCREENSHOTS && info.project.name === 'chromium')
    await page.screenshot({ path: info.outputPath('freeze.png') });
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === 'pawzzle.savegame') {
        Storage.prototype.setItem = write;
        throw new DOMException('quota', 'QuotaExceededError');
      }
      write.call(this, k, v);
    };
  });
  await page.getByText(/Usa uno/).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toBeVisible();
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!).streak.freezes),
  ).toBe(1);
  await page.getByText(/Usa uno/).click();
  await expect(page.locator('.board')).toBeVisible();
  await page.reload();
  await expect(page.locator('.flame')).toHaveText('7');
  await page.locator('.home-continue').click();
  await expect(page.locator('.board')).toBeVisible();
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!).streak);
  expect(s.freezes).toBe(0);
  expect(s.history.filter((e: { method: string }) => e.method === 'freeze')).toHaveLength(1);
});
for (const choice of ['decline', 'rewarded', 'expire']) {
  test('scadenza durante la partita, vittoria persistente · ' + choice, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await seed(page, 23);
    await page.locator('.home-continue').click();
    await page.clock.setFixedTime(start + 25 * hour);
    await page.getByRole('button', { name: 'Prova' }).click();
    for (const i of catalog[7].solution) {
      const cell = page.locator('.board .cell').nth(i);
      await cell.dblclick();
    }
    await expect(page.getByText(/Salva la tua serie/)).toHaveCount(0);
    await page.getByRole('button', { name: 'Conferma' }).click();
    await expect(page.getByText(/Vittoria salvata/)).toBeVisible();
    const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!));
    if (
      choice === 'rewarded' &&
      process.env.PAWZZLE_STREAK_SCREENSHOTS &&
      info.project.name === 'chromium'
    )
      await page.screenshot({ path: 'docs/f6113/vittoria.png' });
    const before = await read();
    expect(before.completedLevelIds).toHaveLength(7 + 1);
    expect(before.streak.run.count).toBe(7);
    await page.reload();
    await expect(page.getByText(/Vittoria salvata/)).toBeVisible();
    if (choice === 'expire') await page.clock.setFixedTime(start + 48 * hour);
    else await page.getByText(choice === 'decline' ? /Continua senza/ : /Guarda una/).click();
    await expect(page.getByText(/Vittoria salvata/)).toHaveCount(0);
    const after = await read();
    expect(after.session).toEqual(before.session);
    expect(after.completedLevelIds).toEqual(before.completedLevelIds);
    expect(after.streak.waitingWin).toBeUndefined();
    expect(after.streak.run.count).toBe(choice === 'rewarded' ? 8 : 1);
    expect(after.streak.run.last.at).toBe(start + 25 * hour);
  });
}
test('produzione senza simulazioni, rinuncia libera', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(start + 10 * hour);
  await page.addInitScript(
    (s) => {
      if (!localStorage.getItem('pawzzle.savegame'))
        localStorage.setItem(
          'pawzzle.savegame',
          JSON.stringify({
            schemaVersion: 2,
            completedLevelIds: Array.from({ length: 7 }, (_, i) => 'LEVEL_00' + (i + 1)),
            session: null,
            availableHints: 10,
            streak: s,
          }),
        );
    },
    series(7, start),
  );
  await page.goto('http://127.0.0.1:4173/pawzzle/');
  await expect(page.locator('.flame')).toHaveText('7');
  if (process.env.PAWZZLE_STREAK_SCREENSHOTS && info.project.name === 'chromium')
    await page.screenshot({ path: info.outputPath('attivo.png') });
  await page.locator('.flame').click();
  await expect(page.getByText(/solo test/)).toHaveCount(0);
  if (process.env.PAWZZLE_STREAK_SCREENSHOTS && info.project.name === 'chromium')
    await page.screenshot({ path: 'docs/f6113/serie.png' });
  await page.getByText('Chiudi').click();
  await page.clock.setFixedTime(start + 25 * hour);
  await page.locator('.home-continue').click();
  await expect(page.getByText(/Guarda una/)).toBeDisabled();
  await expect(page.getByText(/Usa uno/)).toBeDisabled();
  if (process.env.PAWZZLE_STREAK_SCREENSHOTS && info.project.name === 'chromium')
    await page.screenshot({ path: info.outputPath('ordinaria.png') });
  await page.getByText(/Continua senza/).click();
  await expect(page.locator('.board')).toBeVisible();
  await page.reload();
  await expect(page.locator('.flame')).toHaveText('0');
});
test('riavvio bloccato fino alla scelta anche dopo reload', async ({ page }) => {
  await seed(page, 23);
  await page.locator('.home-continue').click();
  await page.clock.setFixedTime(start + 25 * hour);
  await confirmRestart(page);
  await expect(page.getByText('Salva la tua serie')).toBeVisible();
  await page.reload();
  await page.locator('.home-continue').click();
  await expect(page.getByText('Salva la tua serie')).toBeVisible();
  await page.getByText(/Continua senza/).click();
  await expect(page.locator('.board')).toBeVisible();
});
test('una giornata senza preavviso né recupero', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, 21, 1);
  await expect(page.locator('.flame b')).toHaveCount(0);
  if (process.env.PAWZZLE_STREAK_SCREENSHOTS && info.project.name === 'chromium')
    await page.screenshot({ path: info.outputPath('origine.png') });
  await page.clock.setFixedTime(start + 24 * hour);
  await page.reload();
  await expect(page.locator('.flame')).toHaveText('0');
  await page.locator('.flame').click();
  await expect(page.getByText('0 in serie · Record 1')).toBeVisible();
  await page.getByText('Chiudi').click();
  await page.locator('.home-continue').click();
  await expect(page.locator('.board')).toBeVisible();
  await expect(page.getByText('Salva la tua serie')).toHaveCount(0);
});
test('secondo e terzo giorno senza aiuti di serie offline', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, 18, 1);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  for (const i of [1, 2]) {
    await page.clock.setFixedTime(start + i * 18 * hour);
    await page.locator('.home-continue').click();
    await page.getByRole('button', { name: 'Prova' }).click();
    for (const n of catalog[i].solution) {
      const cell = page.locator('.board .cell').nth(n);
      await cell.dblclick();
    }
    await page.getByRole('button', { name: 'Conferma' }).click();
    await expect(page.getByText('Ben fatto!')).toBeVisible();
    await expect(page.locator('.streak-bonus')).toHaveCount(0);
    await page.reload();
    await expect(page.locator('.flame')).toHaveText(String(i + 1));
    const state = await page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!));
    expect(state.availableHints).toBe(13);
    expect(state.streak.record).toBe(i + 1);
    await expect(page.locator('.streak-bonus')).toHaveCount(0);
  }
});

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [414, 896],
  [430, 932],
  [1280, 900],
]) {
  test('partecipazione e sfondo a ' + width + 'x' + height, async ({ page, context }, info) => {
    await page.setViewportSize({ width, height });
    await page.clock.setFixedTime(start);
    const puzzle = catalog[9];
    const session = newSession(puzzle);
    for (const i of puzzle.solution.slice(0, -1)) session.game.board[i] = 'paw';
    const profile = {
      schemaVersion: 2,
      completedLevelIds: catalog.slice(0, 9).map((p) => p.id),
      session,
      availableHints: 10,
      ...beforeReward(6, start),
    };
    await page.goto('./');
    await expect(page.locator('.flame')).toBeVisible();
    await page.evaluate(async (data) => {
      await navigator.serviceWorker.ready;
      localStorage.setItem('pawzzle.savegame', JSON.stringify(data));
    }, profile);
    await context.setOffline(true);
    await page.reload();
    await page.locator('.flame').click();
    const track = page.locator('.day-track');
    await expect(track.locator('i')).toHaveCount(7);
    await expect(track.locator('[data-filled=true]')).toHaveCount(6);
    await expect(page.getByText('6/7 giornate · +2 aiuti')).toBeVisible();
    await expect(page.locator('dialog.series img')).toHaveCount(0);
    await expect(page.locator('dialog.series')).not.toContainText('sfondo');
    expect(
      await page.locator('dialog.series').evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await expect(track).toBeInViewport({ ratio: 1 });
    const shot = async (name: string) => {
      if (
        width === 390 &&
        process.env.PAWZZLE_STREAK_SCREENSHOTS &&
        info.project.name === 'chromium'
      )
        await page.screenshot({ path: 'docs/f6113/' + name + '.png' });
    };
    await shot('dettaglio');
    await page.getByText('Chiudi').click();
    await page.locator('.home-continue').click();
    const cell = page.locator('.board .cell').nth(puzzle.solution.at(-1)!);
    await cell.dblclick();
    const bonus = page.locator('.streak-bonus');
    await expect(bonus).toContainText(
      'Complimenti! Hai giocato per 7 giornate e ottenuto 2 aiuti gratuiti.',
    );
    await expect(bonus).toContainText('Complimenti! Hai sbloccato un nuovo sfondo.');
    await expect(bonus).toBeInViewport({ ratio: 1 });
    await shot('simultanee');
    await page.reload();
    await expect(page.locator('.flame')).toHaveText('7');
    await expect(bonus).toHaveCount(0);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!));
    expect(saved.availableHints).toBe(12);
    expect(saved.participation.days).toHaveLength(7);
    expect(saved.unlockedBackgrounds).toEqual(['giardino-giapponese']);
    await expect(page.locator('.ambient-scene')).toHaveAttribute('src', /il-rifugio/);
    await page.getByRole('button', { name: 'La mia collezione', exact: true }).click();
    await expect(page.getByText('Sfondi sbloccati: 2/11')).toBeVisible();
    await shot('collezione');
  });
}
for (const prize of ['partecipazione', 'sfondo']) {
  test('solo premio ' + prize + ' e nessun doppio dopo riapertura', async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.clock.setFixedTime(start);
    const done = prize === 'sfondo' ? 9 : 6;
    const puzzle = catalog[done];
    const session = newSession(puzzle);
    for (const i of puzzle.solution.slice(0, -1)) session.game.board[i] = 'paw';
    const six = beforeReward(6, start);
    const profile = {
      schemaVersion: 2,
      completedLevelIds: catalog.slice(0, done).map((p) => p.id),
      session,
      availableHints: 10,
      streak:
        prize === 'sfondo' ? six.streak : win(undefined, 6, localStamp(start - 3 * 24 * hour)),
      participation: prize === 'partecipazione' ? six.participation : undefined,
    };
    await page.goto('./');
    await expect(page.locator('.flame')).toBeVisible();
    await page.evaluate(
      (data) => localStorage.setItem('pawzzle.savegame', JSON.stringify(data)),
      profile,
    );
    await page.reload();
    await page.locator('.home-continue').click();
    const cell = page.locator('.board .cell').nth(puzzle.solution.at(-1)!);
    await cell.dblclick();
    const bonus = page.locator('.streak-bonus');
    await expect(bonus).toHaveText(
      prize === 'partecipazione'
        ? 'Complimenti! Hai giocato per 7 giornate e ottenuto 2 aiuti gratuiti.'
        : 'Complimenti! Hai sbloccato un nuovo sfondo.',
    );
    if (process.env.PAWZZLE_STREAK_SCREENSHOTS && info.project.name === 'chromium')
      await page.screenshot({ path: 'docs/f6113/' + prize + '.png' });
    await page.reload();
    await expect(page.locator('.flame')).toBeVisible();
    await expect(bonus).toHaveCount(0);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('pawzzle.savegame')!));
    expect(saved.availableHints).toBe(prize === 'partecipazione' ? 12 : 10);
    expect(saved.participation.days).toHaveLength(prize === 'partecipazione' ? 7 : 1);
    expect(saved.unlockedBackgrounds).toEqual(prize === 'sfondo' ? ['giardino-giapponese'] : []);
  });
}
