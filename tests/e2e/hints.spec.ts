import { advanceWithMedals } from './next-level';
import { hintStates } from '../fixtures/hint-states';
import { HINT_CONSUMPTION_ENABLED as consumes } from '../../src/application/hints';
import { confirmRestart } from './confirm-restart';
import { useLegacyCatalogFixture } from './legacy-catalog-fixture';
import { explainHint } from '../../src/presentation/spotlight';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { catalog } from '../../src/data/catalog';
import { freshProfile, newSession } from '../../src/application/progression';
import { selectProceduralPuzzle } from '../../src/application/procedural-selection';
import { analyzeDeduction } from '../../src/domain/puzzle-deduction';
import { findLogicalHint } from '../../src/application/logical-hint';
import type { Profile } from '../../src/application/progression';
import { profileKey } from '../../src/infrastructure/profile-storage';

useLegacyCatalogFixture();

const first = catalog[0];
function cells(page: Page) {
  return page.getByRole('group', { name: /Tabellone/ }).getByRole('button');
}
function help(page: Page) {
  return page.getByRole('button', { name: /^Aiuto / });
}
async function continueGame(page: Page) {
  await page.getByRole('button', { name: /Continua/ }).click();
}
async function saved(page: Page): Promise<Profile> {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), profileKey);
}
async function useHelp(page: Page) {
  await help(page).click();
  await page.getByRole('button', { name: /^Rivela impronta/ }).click();
  await page.getByRole('button', { name: 'Utilizza aiuto' }).click();
}

test('saldo zero, riapertura e statistiche persistenti dei due aiuti', async ({ page }) => {
  await page.addInitScript(
    ({ key, session }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(
          key,
          JSON.stringify({ schemaVersion: 2, availableHints: 0, completedLevelIds: [], session }),
        );
    },
    { key: profileKey, session: newSession(first) },
  );
  await page.goto('./');
  await continueGame(page);
  await cells(page).nth(first.solution[0]).dblclick();
  await expect(help(page)).toHaveAccessibleName('Aiuto 0');
  if (consumes) {
    await expect(help(page)).toBeDisabled();
    return;
  }
  for (const action of ['Utilizza aiuto', 'Riapri suggerimento']) {
    await help(page).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).not.toContainText('1 aiuto');
    await dialog.getByRole('button', { name: /^Suggerimento logico/ }).click();
    await expect(dialog).not.toContainText('Costo');
    await dialog.getByRole('button', { name: action }).click();
    await page.getByRole('button', { name: /^Ho capito/ }).click();
    expect(await saved(page)).toMatchObject({
      availableHints: 0,
      session: { hintsUsed: 1, logicalHintsUsed: 1 },
    });
  }
  await useHelp(page);
  await page.reload();
  await continueGame(page);
  expect(await saved(page)).toMatchObject({
    availableHints: 0,
    session: { hintsUsed: 2, logicalHintsUsed: 1 },
  });
});

test('acquista un suggerimento offline, rilegge la spiegazione gratis e usa lo stesso saldo per rivelare', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await continueGame(page);
  await cells(page).nth(first.solution[0]).dblclick();
  const before = (await saved(page)).session!.game;
  const grid = page.getByRole('group', { name: /Tabellone/ });
  const bounds = await grid.boundingBox();
  async function choose() {
    await help(page).click();
    await page.getByRole('button', { name: /^Suggerimento logico/ }).click();
  }
  await choose();
  await page.getByRole('button', { name: 'Annulla' }).click();
  expect((await saved(page)).availableHints).toBe(10);
  await choose();
  const beforeConfirm = await grid.boundingBox();
  await page.getByRole('button', { name: 'Utilizza aiuto' }).evaluate((node: HTMLButtonElement) => {
    node.click();
    node.click();
  });
  await expect(cells(page).nth(31)).toHaveAttribute('data-hint-action', 'place');
  expect(await grid.boundingBox()).toEqual(beforeConfirm);
  expect(await grid.boundingBox()).toMatchObject({ width: bounds!.width, height: bounds!.height });
  await expect(page.getByRole('heading', { name: 'Pawzzle' })).toBeVisible();
  await expect(help(page)).toHaveCount(0);
  await expect(grid.locator('button:disabled')).toHaveCount(first.size ** 2);
  const cell = (await cells(page).nth(1).boundingBox())!;
  await page.mouse.click(cell.x + cell.width / 2, cell.y + cell.height / 2);

  await expect(grid.locator('[data-spotlight]')).not.toHaveCount(0);
  expect(await grid.boundingBox()).toMatchObject({ width: bounds!.width, height: bounds!.height });
  await expect(page.getByRole('navigation', { name: 'Passaggi della spiegazione' })).toHaveCount(0);
  expect(await saved(page)).toMatchObject({
    availableHints: consumes ? 9 : 10,
    session: { game: before, hintsUsed: 1, logicalHintsUsed: 1, logicalHint: 1 },
  });
  await page.reload();
  await continueGame(page);
  await choose();
  await page.getByRole('button', { name: 'Riapri suggerimento' }).click();

  await expect(page.getByText(/Metti l’impronta/)).toBeVisible();
  await expect(cells(page).nth(31)).toHaveAttribute('data-spotlight', 'true');
  expect((await saved(page)).availableHints).toBe(consumes ? 9 : 10);
  await page.getByRole('button', { name: 'Ho capito' }).click();
  await expect(page.getByRole('heading', { name: 'Pawzzle' })).toBeVisible();
  await expect(grid.locator('button:disabled')).toHaveCount(0);
  await page.getByRole('button', { name: 'Prova' }).click();
  await expect(grid.locator('[data-spotlight]')).toHaveCount(0);
  await expect(help(page)).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: /^Suggerimento logico|^Rivela impronta/ }),
  ).toHaveCount(0);
  expect((await saved(page)).session?.logicalHint).toBeUndefined();
  await page.getByRole('button', { name: 'Annulla' }).click();
  await useHelp(page);
  expect(await saved(page)).toMatchObject({
    availableHints: consumes ? 8 : 10,
    session: { hintsUsed: 2, logicalHintsUsed: 1 },
  });
  const marks = (await saved(page)).session!.game.board;
  for (const cell of first.solution) {
    if (marks[cell] === 'empty') await cells(page).nth(cell).dblclick();
  }
  await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
  await expect(
    page.locator('.flow-stats > div').filter({ hasText: 'Aiuti utilizzati' }).locator('strong'),
  ).toHaveText('2');
  await expect(grid.locator('[data-spotlight]')).toHaveCount(0);
});

for (const viewport of [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 1280, height: 900 },
]) {
  test(`consulta una prova T7 a ${viewport.width}×${viewport.height}`, async ({ page }) => {
    const seed = 20261204;
    const generated = selectProceduralPuzzle({ id: 1, level: 103, seed, round: 0, excluded: [] });
    if (generated.kind !== 'ready') throw new Error('Fixture procedurale attesa');
    const { puzzle } = generated;
    const session = newSession(puzzle);
    const layout = { size: puzzle.size, regions: puzzle.regions };
    for (const step of analyzeDeduction(layout).trace) {
      if (findLogicalHint(layout, session.game.board)?.step.technique === 'T7') break;
      for (const cell of step.confirmed) session.game.board[cell] = 'paw';
      for (const cell of step.excluded) session.game.board[cell] = 'cross';
    }
    const hint = findLogicalHint(layout, session.game.board);
    if (hint?.step.technique !== 'T7') throw new Error('Suggerimento T7 atteso');
    const profile = freshProfile(seed);
    profile.completedLevelIds = catalog.map(({ id }) => id);
    profile.session = session;
    Object.assign(profile.procedural!, {
      active: puzzle,
      completed: 92,
      recent: [puzzle.fingerprint],
    });
    await page.setViewportSize(viewport);
    await page.addInitScript(
      ({ key, profile }) => {
        if (!localStorage.getItem(key))
          localStorage.setItem(key, JSON.stringify({ schemaVersion: 3, ...profile }));
      },
      { key: profileKey, profile },
    );
    await page.goto('./');
    await continueGame(page);
    const grid = page.getByRole('group', { name: /Tabellone/ });
    const bounds = await grid.boundingBox();
    const boardTop = await grid.evaluate((board) => board.getBoundingClientRect().top + scrollY);
    await help(page).click();
    await page.getByRole('button', { name: /^Suggerimento logico/ }).click();
    await page.getByRole('button', { name: 'Utilizza aiuto' }).click();
    expect(await grid.evaluate((board) => board.getBoundingClientRect().top + scrollY)).toBe(
      boardTop,
    );

    const panel = page.getByRole('region', { name: 'Suggerimento logico' });
    await expect(panel.getByRole('button')).toHaveCount(1);
    const explanation = explainHint(hint.suggestion, layout, session.game.board);
    await expect(panel.locator('p')).toHaveText(explanation.text);
    expect(explanation.hypothesis?.consequences.length).toBeGreaterThan(0);
    const effect = hint.step.proof.assumption.cell;
    await expect(cells(page).nth(effect)).toHaveAttribute(
      'data-hint-action',
      hint.suggestion.action,
    );
    for (const i of explanation.lit)
      if (i !== effect) await expect(cells(page).nth(i)).toHaveAttribute('data-spotlight', 'true');
    expect(await grid.boundingBox()).toMatchObject({
      width: bounds!.width,
      height: bounds!.height,
    });
    await page.getByRole('button', { name: 'Ho capito' }).click();
    expect(await grid.evaluate((board) => board.getBoundingClientRect().top + scrollY)).toBe(
      boardTop,
    );
    expect(await grid.boundingBox()).toMatchObject({
      width: bounds!.width,
      height: bounds!.height,
    });
    expect(await saved(page)).toMatchObject({
      availableHints: consumes ? 9 : 10,
      session: { game: session.game, logicalHint: 1 },
    });
  });
}

test('una scrittura fallita non addebita il suggerimento logico', async ({ page }) => {
  await page.goto('./');
  await continueGame(page);
  await cells(page).nth(first.solution[0]).dblclick();
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key && JSON.parse(value).session?.logicalHint) {
        throw new DOMException('Quota', 'QuotaExceededError');
      }
      write.call(this, name, value);
    };
  }, profileKey);
  await help(page).click();
  await page.getByRole('button', { name: /^Suggerimento logico/ }).click();
  await page.getByRole('button', { name: 'Utilizza aiuto' }).click();
  await expect(page.getByText(/Salvataggio non riuscito/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Suggerimento logico' })).toHaveCount(0);
  expect(await saved(page)).toMatchObject({ availableHints: 10, session: { hintsUsed: 0 } });
});

test('annulla, chiude e consuma una sola volta offline anche con doppia conferma', async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await continueGame(page);
  await cells(page).nth(0).tap();
  await expect(cells(page).nth(0)).toHaveAccessibleName(/croce$/);
  expect((await saved(page)).availableHints).toBe(10);
  await help(page).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Aiuti disponibili: 10')).toBeVisible();
  await dialog.getByRole('button', { name: 'Annulla' }).click();
  await help(page).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect((await saved(page)).availableHints).toBe(10);
  await help(page).click();
  await dialog.getByRole('button', { name: /^Rivela impronta/ }).click();
  await dialog
    .getByRole('button', { name: 'Utilizza aiuto' })
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
  const revealed = cells(page).nth(0);
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  await expect(revealed.locator('img')).toHaveAttribute('src', /revealed-paw|^data:/);
  expect((await saved(page)).availableHints).toBe(consumes ? 9 : 10);
  expect((await saved(page)).session?.hintsUsed).toBe(1);
  await revealed.tap();
  await revealed.tap();
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);

  const firstBounds = (await cells(page).nth(0).boundingBox())!;
  const secondBounds = (await cells(page).nth(1).boundingBox())!;
  const x = (rect: { x: number; width: number }) => rect.x + rect.width / 2;
  const y = firstBounds.y + firstBounds.height / 2;
  await page.mouse.move(x(secondBounds), y);
  await page.mouse.down();
  await page.mouse.move(x(firstBounds), y);
  await page.mouse.up();
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  await expect(cells(page).nth(1)).toHaveAccessibleName(/croce$/);
  await page.getByRole('button', { name: 'Prova' }).click();
  await expect(help(page)).toHaveCount(0);
  await revealed.tap();
  await revealed.tap();
  const undo = page.getByRole('button', { name: 'Undo' });
  await expect(undo).toBeDisabled();
  await cells(page).nth(2).tap();
  await undo.click();
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await continueGame(page);
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  await page.reload();
  await continueGame(page);
  await expect(page.getByText('MODALITÀ PROVA', { exact: true })).toBeVisible();
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  await page.getByRole('button', { name: 'Annulla' }).click();
  expect(await saved(page)).toMatchObject({
    availableHints: consumes ? 9 : 10,
    session: { hintsUsed: 1 },
  });
});

test('riparte offline da zero dopo reset e sconfitta e conta solo gli aiuti del tentativo vinto', async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await continueGame(page);
  const revealed = cells(page).nth(first.solution[0]);
  const last = first.solution.at(-1)!;
  async function doubleTap(index: number) {
    await cells(page).nth(index).tap();
    await cells(page).nth(index).tap();
  }
  async function expectFreshAttempt(balance: number) {
    await expect(page.getByText('MODALITÀ NORMALE', { exact: true })).toBeVisible();
    await expect(help(page)).toHaveAccessibleName(`Aiuto ${balance}`);
    await expect(page.getByRole('button', { name: /vuota$/ })).toHaveCount(first.size ** 2);
    expect(await saved(page)).toMatchObject({
      availableHints: balance,
      completedLevelIds: [],
      session: newSession(first),
    });
  }
  await useHelp(page);
  await page.clock.runFor(1200);
  await doubleTap(last);
  await doubleTap(1);
  await cells(page).nth(2).tap();
  const beforeReset = (await saved(page)).session!;
  expect(beforeReset.game.board).toEqual(
    expect.arrayContaining(['paw', 'revealed-paw', 'error-cross', 'cross']),
  );
  expect(beforeReset).toMatchObject({ hintsUsed: 1, game: { lives: 2, errors: 1 } });
  expect(beforeReset.elapsedMs).toBeGreaterThanOrEqual(1200);
  await confirmRestart(page);
  await expectFreshAttempt(consumes ? 9 : 10);

  await useHelp(page);
  for (const index of [1, 2, 3]) {
    await doubleTap(index);
  }
  await expect(page.getByRole('heading', { name: 'Vite esaurite' })).toBeVisible();
  await expect(page.getByText('Aiuti utilizzati', { exact: true })).toHaveCount(0);
  const finished = await saved(page);
  expect(finished).toMatchObject({
    availableHints: consumes ? 8 : 10,
    session: { hintsUsed: 1, game: { lives: 0, errors: 3, status: 'lost' } },
  });
  expect(finished.session?.game.board[first.solution[0]]).toBe('revealed-paw');
  await page.getByRole('button', { name: 'Ricomincia' }).click();
  await expectFreshAttempt(consumes ? 8 : 10);

  await useHelp(page);
  await expect(revealed).toHaveAccessibleName(/impronta rivelata$/);
  for (const index of first.solution.slice(1)) await doubleTap(index);
  await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
  await expect(page.getByText('Aiuti utilizzati', { exact: true }).locator('..')).toHaveText(
    'Aiuti utilizzati1',
  );
  expect(await saved(page)).toMatchObject({
    availableHints: consumes ? 7 : 10,
    completedLevelIds: [first.id],
    session: { hintsUsed: 1, game: { lives: 3, errors: 0, status: 'won' } },
  });
});

test('vince con un aiuto residuo, salva la statistica e conserva il saldo al livello successivo', async ({
  page,
}) => {
  const session = newSession(first);
  first.solution.slice(0, -1).forEach((index, i) => {
    session.game.board[index] = i === 0 ? 'revealed-paw' : 'paw';
  });
  session.hintsUsed = 1;
  await page.addInitScript(
    ({ key, session }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(
          key,
          JSON.stringify({ schemaVersion: 2, availableHints: 1, completedLevelIds: [], session }),
        );
      }
    },
    { key: profileKey, session },
  );
  await page.goto('./');
  await continueGame(page);
  await useHelp(page);
  await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
  await expect(
    page.locator('.flow-stats > div').filter({ hasText: 'Aiuti utilizzati' }).locator('strong'),
  ).toHaveText('2');
  await expect(help(page)).toHaveCount(0);
  expect(await saved(page)).toMatchObject({
    completedLevelIds: [first.id],
    availableHints: consumes ? 0 : 1,
    session: { hintsUsed: 2, game: { status: 'won', lives: 3, errors: 0 } },
  });
  await advanceWithMedals(page.getByRole('button', { name: 'Prossimo livello' }));
  await expect(help(page)).toBeEnabled({ enabled: !consumes });
  await expect(help(page)).toHaveAccessibleName(consumes ? 'Aiuto 0' : 'Aiuto 1');
  await page.reload();
  await continueGame(page);
  await expect(help(page)).toBeEnabled({ enabled: !consumes });
  expect((await saved(page)).completedLevelIds).toEqual([first.id]);
});

test('comandi contestuali su una riga e Home accessibile nell’intestazione a 320×568', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./');
  await continueGame(page);
  const controls = page.locator('.game-actions button');
  const board = page.getByRole('group', { name: /Tabellone/ });
  const boardWidth = (await board.boundingBox())!.width;
  async function checkControls(names: RegExp[]) {
    await expect(controls).toHaveCount(3);
    const boxes = await Promise.all((await controls.all()).map((button) => button.boundingBox()));
    const first = boxes[0]!;
    for (const [index, box] of boxes.entries()) {
      await expect(controls.nth(index)).toHaveAccessibleName(names[index]);
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.width).toBeCloseTo(first.width, 0);
      expect(box!.y).toBe(first.y);
      if (index > 0) expect(box!.x).toBeGreaterThan(boxes[index - 1]!.x);
    }
    expect(boxes[2]!.x + boxes[2]!.width - first.x).toBeCloseTo(boardWidth, 0);
  }
  await checkControls([/^Aiuto /, /^Prova$/, /^Ricomincia$/]);
  await page.getByRole('button', { name: 'Prova' }).click();
  await checkControls([/^Undo$/, /^Conferma$/, /^Annulla$/]);
  const home = page.locator('header').getByRole('button', { name: 'Home', exact: true });
  await expect(home).toBeInViewport();
  expect(await home.boundingBox()).toMatchObject({ width: 44, height: 44 });
  await expect(home).toHaveText('');
  await expect(home).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  expect((await board.boundingBox())!.width).toBe(boardWidth);
});

test('sospende e riapre lo stesso aiuto, poi dà precedenza al conflitto', async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await other.goto('./icons/app-icon.svg');
  await page.goto('./');
  await continueGame(page);
  const open = async (name: string) => {
    await help(page).click();
    await page.getByRole('button', { name: /^Suggerimento logico/ }).click();
    await page.getByRole('button', { name }).click();
    await expect(page.locator('.logical-hint')).toBeVisible();
  };
  await open('Utilizza aiuto');
  const before = await saved(page);
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await expect(page.locator('#root')).toHaveJSProperty('inert', true);
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
  await expect(page.locator('#root')).toHaveJSProperty('inert', false);
  await page.getByRole('button', { name: 'Ho capito' }).click();
  await page.locator('.game-home').click();
  await continueGame(page);
  await open('Riapri suggerimento');
  expect(await saved(page)).toMatchObject({
    availableHints: before.availableHints,
    session: { game: before.session!.game, hintsUsed: 1, logicalHintsUsed: 1 },
  });
  const external = await other.evaluate((key) => {
    const value = JSON.stringify({ ...JSON.parse(localStorage.getItem(key)!), availableHints: 7 });
    localStorage.setItem(key, value);
    return value;
  }, profileKey);
  await expect(page.getByText('Partita aggiornata altrove')).toBeVisible();
  await expect(page.locator('.logical-hint')).toHaveCount(0);
  expect(await page.evaluate((key) => localStorage.getItem(key), profileKey)).toBe(external);
});

test('le X vuote offline non scrivono mosse e si riaprono senza un altro addebito', async ({
  page,
  context,
}) => {
  const state = [...hintStates(true)].find((s) => s.id === 'legacy-LEVEL_001-3')!;
  const h = findLogicalHint(state.layout, state.board)!.suggestion;
  expect(h.action).toBe('exclude');
  expect(h.actions.length).toBeGreaterThan(1);
  const session = newSession(first);
  session.game.board = state.board;
  await page.addInitScript(
    ({ key, session }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(
          key,
          JSON.stringify({ schemaVersion: 2, availableHints: 10, completedLevelIds: [], session }),
        );
    },
    { key: profileKey, session },
  );
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await continueGame(page);
  const before = await saved(page);
  expect(before.session!.game).toEqual(session.game);
  const previews = () =>
    cells(page).evaluateAll((items) =>
      items.flatMap((cell, i) =>
        getComputedStyle(cell, '::before').backgroundImage === 'none' ? [] : [i],
      ),
    );
  const expected = [...h.actions].sort((a, b) => a - b);
  async function checkSave() {
    const after = await saved(page);
    expect(after).toEqual({
      ...before,
      availableHints: consumes ? 9 : 10,
      session: {
        ...before.session!,
        elapsedMs: after.session!.elapsedMs,
        logicalHint: 1,
        hintsUsed: 1,
        logicalHintsUsed: 1,
      },
    });
  }
  for (const action of ['Utilizza aiuto', 'Riapri suggerimento']) {
    await help(page).click();
    await page.getByRole('button', { name: /^Suggerimento logico/ }).click();
    await page.getByRole('button', { name: action }).click();
    await expect(page.locator('.logical-hint')).toBeVisible();
    expect(await previews()).toEqual(expected);
    await checkSave();
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
    await expect(page.locator('#root')).toHaveJSProperty('inert', false);
    expect(await previews()).toEqual(expected);
    await page.getByRole('button', { name: 'Ho capito' }).click();
    expect(await previews()).toEqual([]);
    await checkSave();
  }
  await cells(page).nth(expected[0]).click();
  const updated = (await saved(page)).session!;
  expect(updated.logicalHint).toBeUndefined();
  const board = [...session.game.board];
  board[expected[0]] = 'cross';
  expect(updated.game.board).toEqual(board);
});
