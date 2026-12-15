import { test, expect, type Page } from '@playwright/test';
import { explainHint } from '../../src/presentation/spotlight';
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
  ['A64-13', 'T7-esclusione', 2],
  ['A64-15', 'T7-indiretta', 2],
  ['LEVEL_001-0', 'T7-diretta', 2],
  ['A64-14', 'T7-seconda', 3],
  ['A55-19', 'T7-01', 3],
  ['A55-23', 'T7-02', 3],
  ['A55-18', 'T7-03', 3],
  ['A55-17', 'T7-04', 3],
  ['LEVEL_001-0', 'T2-01', 3],
  ['A58-20', 'T2-04', 3],
  ['LEVEL_005-14', 'T2-05', 3],
  ['A58-21', 'T2-06', 3],
  ['A58-9', 'T4-02', 3],
] as const;

function example(id: string, name: string) {
  const { layout, solution, board: initial } = states.find((s) => s.id === id)!;
  const board = [...initial];
  if (name === 'T2-06') board[62] = 'empty';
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
      contradiction: { assumption, conflict, trace, indirect: false },
    };
  }
  expect(suggestion.technique).toBe(name.slice(0, 2));
  if (name === 'T3') {
    expect(suggestion.actions).toEqual([89, 99]);
    expect(suggestion.represented).toHaveLength(6);
  }
  if (name === 'T4-02') expect(suggestion.actions).toHaveLength(18);
  if (name === 'T2-06') expect(suggestion.directSupport).toEqual({ paw: 60, excluded: [62] });
  if (name === 'T2-05') expect(suggestion.directSupport).toEqual({ paw: 35, excluded: [34, 42] });
  if (name === 'T7-esclusione') expect(suggestion.action).toBe('exclude');
  if (name === 'T7-indiretta') expect(suggestion.action).toBe('place');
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
// Reuse live cells and the game stylesheet at the three actual 11-column widths.
async function palette(page: Page, folder: string) {
  await page.evaluate(async () => {
    const source = document.querySelector<HTMLElement>('.board')!;
    const preview = source.querySelector('[data-hint-action="exclude"]')!;
    const ordinary = source.querySelector('button:has(img)')!;
    const sheet = document.createElement('section');
    sheet.id = 'cross-samples';
    sheet.style.cssText =
      'position:relative;z-index:10;width:390px;padding:12px;background:#fff9ef;text-align:center';
    for (const width of [296, 366, 390]) {
      const caption = document.createElement('div');
      caption.textContent = '11×11 · ' + (width + 24) + ' px';
      caption.style.cssText = 'font-weight:800;margin:8px 0';
      sheet.append(caption);
      const grid = source.cloneNode(false) as HTMLElement;
      grid.style.setProperty('--size', '11');
      grid.style.width = width + 'px';
      for (const sample of [ordinary, preview]) {
        for (let i = 0; i < 11; i++) {
          const cell = sample.cloneNode(true) as HTMLElement;
          cell.className = 'cell region-' + i;
          cell.dataset.region = String(i);
          cell.dataset.spotlight = 'true';
          grid.append(cell);
        }
      }
      sheet.append(grid);
    }
    document.body.append(sheet);
    await Promise.all([...sheet.querySelectorAll('img')].map((img) => img.decode()));
  });
  const sheet = page.locator('#cross-samples');
  try {
    await sheet.screenshot({ path: folder + '/palette.png' });
  } finally {
    await sheet.evaluate((el) => el.remove());
  }
}
async function compare(page: Page, path: string, labels: string[], shots: Buffer[]) {
  const strip = await page.context().newPage();
  try {
    await strip.setViewportSize({ width: 390 * shots.length, height: 884 });
    await strip.setContent(
      '<style>body{display:flex;margin:0;font:600 18px/40px system-ui;text-align:center;background:#fff9ef;color:#49332b}img{display:block}</style>' +
        shots
          .map(
            (shot, i) =>
              '<div>' +
              labels[i] +
              '<img src="data:image/png;base64,' +
              shot.toString('base64') +
              '"></div>',
          )
          .join(''),
    );
    await strip.screenshot({ path, fullPage: true });
  } finally {
    await strip.close();
  }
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
    const surfaces = (dimmed: boolean) =>
      page.evaluate((dimmed) => {
        const sample = document.createElement('span');
        document.body.append(sample);
        const matches = ['.board-frame', '.board'].map((selector, i) => {
          const base = i === 0 ? '#fff9ef' : '#fffdf8';
          sample.style.backgroundColor = dimmed
            ? 'color-mix(in srgb, ' + base + ', black 50%)'
            : base;
          return (
            getComputedStyle(document.querySelector(selector)!).backgroundColor ===
            getComputedStyle(sample).backgroundColor
          );
        });
        sample.remove();
        return matches;
      }, dimmed);
    expect(await surfaces(false)).toEqual([true, true]);
    const originalColors = await cells.evaluateAll((items) =>
      items.map((el) => getComputedStyle(el, '::before').backgroundColor),
    );
    for (const [i, [width, height]] of sizes.entries()) {
      if (index >= 6 && i !== shot && !(h.technique === 'T7' && [320, 414, 430].includes(width)))
        continue;
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.scrollTo(0, 0));
      const folder = browserName === 'chromium' && process.env.PAWZZLE_HINT_SCREENSHOTS;
      const capture = folder && i === shot && name === 'T3';
      const shotOptions = { fullPage: true, animations: 'disabled' } as const;
      const initial = capture ? await page.screenshot(shotOptions) : null;
      const before = await geometry(page);
      expect(before).toHaveLength(5);
      const click = (name: RegExp) =>
        page.getByRole('button', { name }).evaluate((el: HTMLButtonElement) => el.click());
      await click(/^Aiuto /);
      await click(/^Suggerimento logico/);
      await click(/Utilizza aiuto|Riapri suggerimento/);
      const close = page.getByRole('button', { name: 'Ho capito' });
      await expect(close).toBeVisible();
      expect(await surfaces(true)).toEqual([true, true]);
      const explanation = explainHint(h, data.puzzle, data.board);
      const paragraph = page.locator('.logical-hint p');
      await expect(paragraph).toHaveText(explanation.text);
      expect(await paragraph.textContent()).toBe(explanation.text);
      const strong = paragraph.locator('strong');
      if (h.contradiction) {
        const forced = explanation.hypothesis!.consequences.filter(
          (c) => c.step.technique === 'T2',
        );
        await expect(strong).toHaveCount(2 + forced.length);
        await expect(strong.first()).toHaveText(/^Se (mettessi|escludessi)/);
        await expect(strong.last()).toHaveText(
          h.action === 'place' ? /^Metti l’impronta/ : /^Escludi la casella/,
        );
        await expect(strong.first()).toHaveCSS('font-weight', '800');
      } else await expect(strong).toHaveCount(0);
      const pBounds = (await paragraph.boundingBox())!,
        bBounds = (await close.boundingBox())!;
      if (h.contradiction?.indirect) {
        expect(bBounds.y).toBeGreaterThan(pBounds.y + pBounds.height);
        expect(Math.abs(pBounds.x + pBounds.width - bBounds.x - bBounds.width)).toBeLessThan(1);
        expect(pBounds.width).toBeCloseTo(
          (await page.locator('.logical-hint').boundingBox())!.width - 28,
          0,
        );
      } else if (width >= 360) expect(bBounds.x).toBeGreaterThan(pBounds.x + pBounds.width);
      else expect(bBounds.width).toBeCloseTo(pBounds.width, 0);
      if (h.contradiction)
        expect(Boolean(explanation.hypothesis?.consequences.length)).toBe(h.contradiction.indirect);
      expect(
        await page.locator('.logical-hint').evaluate((el) => {
          const p = el.querySelector('p')!,
            b = el.querySelector('button')!.getBoundingClientRect(),
            r = p.getBoundingClientRect(),
            box = el.getBoundingClientRect();
          return (
            r.bottom <= box.bottom &&
            r.right <= box.right &&
            p.scrollWidth <= p.clientWidth + 1 &&
            p.scrollHeight <= p.clientHeight + 1 &&
            (r.right <= b.left || r.bottom <= b.top)
          );
        }),
      ).toBe(true);
      expect(await geometry(page)).toEqual(before);
      expect(await marks()).toEqual(original);
      await expect(page.locator('.cell:disabled')).toHaveCount(data.board.length);
      expect(
        await cells.evaluateAll((items) =>
          items.map((e, i) => (e.hasAttribute('data-hint-action') ? i : -1)).filter((i) => i >= 0),
        ),
      ).toEqual([...h.actions].sort((a, b) => a - b));
      const expected = new Set([...h.actions, ...h.candidates]);
      if (h.technique === 'T1' || (h.technique === 'T2' && !h.directSupport))
        h.premises.forEach((i) => expected.add(i));
      if (h.directSupport)
        for (const i of [h.directSupport.paw, ...h.directSupport.excluded]) expected.add(i);
      if (explanation.hypothesis) {
        for (const i of explanation.hypothesis.conflictCells) expected.add(i);
        for (const { step, effects } of explanation.hypothesis.consequences)
          for (const i of [...step.premises, ...effects]) expected.add(i);
      }
      const appearance = () =>
        cells.evaluateAll((items) =>
          items.map((el) => {
            const overlay = getComputedStyle(el, '::after');
            return [
              el.hasAttribute('data-spotlight'),
              overlay.content === 'none' ? null : overlay.backgroundColor,
              getComputedStyle(el, '::before').backgroundColor,
            ];
          }),
        );
      const previews = () =>
        cells.evaluateAll((items) =>
          items.flatMap((el, i) => {
            const style = getComputedStyle(el, '::before');
            if (style.backgroundImage === 'none') return [];
            return [
              {
                i,
                empty: el.matches(':empty'),
                interactive: style.pointerEvents,
                size: style.backgroundSize,
              },
            ];
          }),
        );
      const exclusions = h.action === 'exclude' ? [...h.actions].sort((a, b) => a - b) : [];
      expect(await previews()).toEqual(
        exclusions.map((i) => ({ i, empty: true, interactive: 'none', size: '94% 94%' })),
      );
      const shades = await appearance();
      expect(shades).toEqual(
        data.board.map((_, j) => [
          expected.has(j),
          expected.has(j) ? null : 'rgba(0, 0, 0, 0.5)',
          originalColors[j],
        ]),
      );
      await expect(page.locator('[data-hint-role]')).toHaveCount(0);
      await expect(page.locator('.logical-hint p')).toHaveCount(1);
      await expect(page.locator('.logical-hint button')).toHaveCount(1);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('.logical-hint')!.getBoundingClientRect().top >=
              document.querySelector('.region-progress')!.getBoundingClientRect().bottom,
        ),
      ).toBe(true);
      expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const picture =
        folder && (i === shot || (name === 'T3-11' && width === 414))
          ? await page.screenshot({
              ...shotOptions,
              path: folder + '/' + name + (i === shot ? '' : '-414') + '.png',
            })
          : null;
      if (capture && picture) {
        // Change only the preview, keeping the very same message and board.
        const hidden = await page.addStyleTag({
          content: '.board .cell::before {background-image:none!important}',
        });
        const plain = await page.screenshot(shotOptions);
        await hidden.evaluate((el) => {
          el.parentNode?.removeChild(el);
        });
        await compare(
          page,
          folder + '/confronto.png',
          ['Spotlight', 'Spotlight con X vuote'],
          [plain, picture],
        );
      }
      if (capture) await palette(page, folder);
      if (h.contradiction?.indirect) {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await expect
          .poll(() =>
            page
              .locator('.logical-hint p')
              .evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight + 1),
          )
          .toBe(true);
      }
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
      await expect(
        page.locator(
          '[data-hint-role],[data-spotlight],[data-consulting],[data-hint-action],.cell:disabled',
        ),
      ).toHaveCount(0);
      expect(await surfaces(false)).toEqual([true, true]);
      expect(await previews()).toEqual([]);
      expect(await appearance()).toEqual(originalColors.map((color) => [false, null, color]));
      if (capture && initial && picture)
        await compare(
          page,
          folder + '/stabilita.png',
          ['Prima', 'Durante', 'Dopo'],
          [initial, picture, await page.screenshot(shotOptions)],
        );
    }
  });
}
