import { test, expect, type Page } from '@playwright/test';
import { hintStates } from '../fixtures/hint-states';
import { findLogicalHint, type HintSuggestion } from '../../src/application/logical-hint';
import { createDeductionState, nextDeduction } from '../../src/domain/puzzle-deduction';

const states = [...hintStates(), ...hintStates(true)];
const sizes = [
  [320, 568],
  [360, 800],
  [390, 844],
  [414, 848],
  [430, 932],
  [1280, 900],
];
const examples = [
  ['legacy-LEVEL_001-0', 'T2', 1],
  ['LEVEL_001-1', 'T2-X', 2],
  ['LEVEL_005-9', 'T4', 3],
  ['LEVEL_007-7', 'T6-coppia', 4],
  ['A54-0', 'T3', 2],
  ['D58-0', 'T3-11', 0],
  ['LEVEL_002-5', 'T1', 2],
  ['LEVEL_005-17', 'T5', 5],
  ['A55-7', 'T6-tripla', 2],
  ['A64-15', 'T7-indiretta', 2],
  ['LEVEL_001-0', 'T7-diretta', 2],
] as const;

function example(id: string, name: string) {
  const { layout, solution, board: initial } = states.find((s) => s.id === id)!;
  const board = [...initial];
  if (name === 'T3') {
    const full = findLogicalHint(layout, board)!.suggestion;
    expect(full.actions).toHaveLength(8);
    for (const i of full.actions.slice(0, 6)) board[i] = 'cross';
  }
  if (name === 'T2-X') {
    board[7] = 'cross';
    board[10] = 'cross';
  }
  if (name === 'T1') {
    board[38] = 'revealed-paw';
    board[35] = 'error-cross';
  }
  let suggestion: HintSuggestion = findLogicalHint(layout, board)!.suggestion;
  if (name === 'T7-diretta') {
    // Isolate a genuine immediate conflict. In normal selection T2 wins here.
    const result = nextDeduction(createDeductionState(layout)!, { techniques: ['T7'] });
    if (result.status !== 'DEDUCTION' || result.deduction.technique !== 'T7') throw Error('T7');
    const { assumption, conflict, trace } = result.deduction.proof;
    expect(trace).toHaveLength(0);
    expect(result.deduction.confirmed).toEqual(suggestion.actions);
    suggestion = {
      technique: 'T7',
      action: 'place',
      actions: result.deduction.confirmed,
      represented: [],
      premises: conflict.cells,
      candidates: [assumption.cell],
      sourceUnitCount: 0,
      units: 'unit' in conflict ? [conflict.unit] : [],
      contradiction: { assumption, conflict, indirect: false },
    };
  }
  expect(suggestion.technique).toBe(name.slice(0, 2));
  if (name === 'T3') {
    expect(suggestion.actions).toEqual([89, 99]);
    expect(suggestion.represented).toHaveLength(6);
  }
  if (name === 'T2-X') expect(suggestion.actions).toEqual([7]);
  if (name.startsWith('T6'))
    expect(suggestion.sourceUnitCount).toBe(name.endsWith('tripla') ? 3 : 2);
  return {
    puzzle: { ...layout, id, solution, level: Number(id.slice(6, 9)) || 103, difficulty: 'NORMAL' },
    board,
    suggestion,
  };
}

function geometry(page: Page) {
  return page.evaluate(() => [
    scrollY,
    ...Array.from(
      document.querySelectorAll('.game-header,.game-mode,.board,.region-medals'),
      (el) => el.getBoundingClientRect().toJSON(),
    ),
  ]);
}
for (const [index, [id, name, shot]] of examples.entries()) {
  test('geometria e ruoli ' + name, async ({ page, browserName }) => {
    const data = example(id, name);
    const h = data.suggestion;
    await page.addInitScript(
      (value) => sessionStorage.setItem('hint-example', value),
      JSON.stringify(data),
    );
    await page.setViewportSize({ width: sizes[shot][0], height: sizes[shot][1] });
    await page.goto('http://127.0.0.1:4174/pawzzle/');
    await page.locator('.game-actions').waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const cells = page.locator('.board .cell');
    const marks = () =>
      cells.evaluateAll((items) => items.map((el) => el.querySelector('img')?.src));
    const original = await marks();
    for (const [i, [width, height]] of sizes.entries()) {
      if (index >= 6 && i !== shot) continue;
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.scrollTo(0, 0));
      const before = await geometry(page);
      expect(before).toHaveLength(5);
      const click = (name: RegExp) =>
        page.getByRole('button', { name }).evaluate((el: HTMLButtonElement) => el.click());
      await click(/^Aiuto /);
      await click(/^Suggerimento logico/);
      await click(/Utilizza aiuto|Riapri suggerimento/);
      const close = page.getByRole('button', { name: 'Ho capito' });
      await expect(close).toBeVisible();
      if (h.contradiction)
        expect(
          (await page.locator('.logical-hint p').innerText()).includes('dopo altre deduzioni'),
        ).toBe(h.contradiction.indirect);
      expect(await geometry(page)).toEqual(before);
      expect(await marks()).toEqual(original);
      await expect(page.locator('.cell:disabled')).toHaveCount(data.board.length);
      expect(
        await cells.evaluateAll((items) =>
          items.map((e, i) => (e.hasAttribute('data-hint-action') ? i : -1)).filter((i) => i >= 0),
        ),
      ).toEqual([...h.actions].sort((a, b) => a - b));
      expect(
        await cells.evaluateAll((items) => items.map((e) => e.getAttribute('data-hint-role'))),
      ).toEqual(
        data.board.map((_, j) =>
          h.actions.includes(j)
            ? 'effect'
            : h.candidates.includes(j)
              ? 'candidate'
              : h.premises.includes(j) || j === h.directSupport?.paw
                ? 'premise'
                : h.represented.includes(j)
                  ? 'represented'
                  : null,
        ),
      );
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('.logical-hint')!.getBoundingClientRect().top >=
              document.querySelector('.region-progress')!.getBoundingClientRect().bottom,
        ),
      ).toBe(true);
      expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      if (i === shot && browserName === 'chromium' && process.env.PAWZZLE_HINT_SCREENSHOTS)
        await page.screenshot({
          path: process.env.PAWZZLE_HINT_SCREENSHOTS + '/' + name + '.png',
          fullPage: true,
          animations: 'disabled',
        });
      await close.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await expect
        .poll(() =>
          close.evaluate((el) => {
            const { left, top, right, bottom } = el.getBoundingClientRect();
            return (
              left >= 0 &&
              top >= 0 &&
              right <= innerWidth &&
              bottom <= innerHeight &&
              [left + 6, right - 6].every((x) =>
                [top + 6, bottom - 6].every((y) => document.elementFromPoint(x, y) === el),
              )
            );
          }),
        )
        .toBe(true);
      await expect(close).toBeInViewport({ ratio: 0.99 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await click(/^Ho capito$/);
      await expect(page.locator('.game-actions')).toBeVisible();
      expect(await geometry(page)).toEqual(before);
      expect(await marks()).toEqual(original);
      await expect(page.locator('[data-hint-role],.cell:disabled')).toHaveCount(0);
    }
  });
}
