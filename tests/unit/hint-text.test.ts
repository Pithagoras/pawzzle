import { expect, it } from 'vitest';
import { hintStates } from '../fixtures/hint-states';
import { analyzeLogicalHint, findLogicalHint } from '../../src/application/logical-hint';
import { explainHint, position } from '../../src/presentation/spotlight';
import { createDeductionState, findConflict } from '../../src/domain/deduction-state';
import {
  applyDeduction,
  findDirectDeduction,
  type DirectDeduction,
} from '../../src/domain/deduction-rules';
const corpus = [...hintStates(), ...hintStates(true)];

it('688 stati: ruoli, riferimenti, cause geometriche e sole azioni residue', () => {
  expect(corpus).toHaveLength(688);
  let partial = 0,
    supported = 0,
    alternatives = 0;
  const lengths: number[] = [],
    kept: number[] = [];
  for (const { layout, board } of corpus) {
    const { hint, reconstructed } = analyzeLogicalHint(layout, board);
    const { step, suggestion: h } = hint!;
    const e = explainHint(h, layout, board),
      { text, lit } = e;
    expect(explainHint(h, layout, board)).toEqual(e);
    expect(text).toMatch(/^[^.]+\.\s[\s\S]+\.$/);
    expect(text).not.toMatch(
      /T[1-7]|undefined|NaN|errat|cerchio|tratteggiat|angoli|cornic|dopo altre deduzioni|candidat/,
    );
    if (h.represented.length) partial++;
    expect(e.actions).toEqual(h.action === 'place' ? step.confirmed : step.excluded);
    expect(e.action).toBe(h.action);
    if (h.action === 'exclude') {
      expect(text).toMatch(
        h.actions.length === 1 ? /Escludila|Escludi la casella/ : /Escludile|Escludi le caselle/,
      );
      for (const i of e.actions) {
        expect(board[i]).toBe('empty');
        expect(h.represented).not.toContain(i);
      }
    } else expect(text).toContain('Metti l’impronta');
    const expected = new Set([...h.actions, ...h.candidates]);
    if (h.technique === 'T1' || (h.technique === 'T2' && !h.directSupport))
      for (const i of h.premises) expected.add(i);
    const n = layout.size;
    const distance = (i: number, j: number) => [
      Math.abs(Math.floor(i / n) - Math.floor(j / n)),
      Math.abs((i % n) - (j % n)),
    ];
    if (h.directSupport) {
      supported++;
      const { paw, excluded } = h.directSupport;
      expected.add(paw);
      expect(board[paw]).toBe('paw');
      expect(new Set(e.support.flatMap((g) => g.cells))).toEqual(new Set(excluded));
      expect(text).toContain(position(h.actions[0], n));
      for (const g of e.support)
        for (const i of g.cells) {
          alternatives++;
          expected.add(i);
          expect(g.paw).toBe(paw);
          expect(board[i]).toBe('empty');
          expect(h.premises).toContain(i);
          expect(h.actions).not.toContain(i);
          const [r, c] = distance(i, paw);
          expect(g.orthogonal.includes(i)).toBe(r + c === 1);
          expect(g.reason).toBe(
            !r
              ? 'row'
              : !c
                ? 'column'
                : layout.regions[i] === layout.regions[paw]
                  ? 'region'
                  : 'diagonal',
          );
          if (g.reason === 'diagonal') expect([r, c]).toEqual([1, 1]);
        }
    }
    const [source, target] = h.units;
    const belongs = (i: number, u: typeof source) =>
      u.index ===
      (u.kind === 'row' ? Math.floor(i / n) : u.kind === 'column' ? i % n : layout.regions[i]);
    if (h.technique === 'T2') {
      expect(new Set([...h.premises, ...h.candidates])).toEqual(
        new Set(board.flatMap((_, i) => (belongs(i, source) ? [i] : []))),
      );
    }
    if (h.technique === 'T3' || h.technique === 'T4') {
      expect(h.candidates.every((i) => belongs(i, source) && belongs(i, target))).toBe(true);
      expect(h.actions.every((i) => !belongs(i, source) && belongs(i, target))).toBe(true);
      if (h.technique === 'T3')
        expect(text.includes('Tutte le caselle')).toBe(h.premises.length === 0);
    }
    if (h.technique === 'T5')
      for (const i of h.actions)
        for (const j of h.candidates) expect(Math.max(...distance(i, j))).toBe(1);
    if (h.technique === 'T6') {
      const a = h.units.slice(0, h.sourceUnitCount),
        b = h.units.slice(h.sourceUnitCount);
      expect(a.length).toBe(b.length);
      for (const group of [a, b])
        expect(h.candidates.every((i) => group.some((u) => belongs(i, u)))).toBe(true);
      expect(
        h.actions.every((i) => b.some((u) => belongs(i, u)) && !a.some((u) => belongs(i, u))),
      ).toBe(true);
    }
    if (step.technique === 'T7') {
      const { assumption, trace, conflict } = step.proof;
      lengths.push(trace.length);
      const plan = e.hypothesis!;
      kept.push(plan.consequences.length);
      expect(plan.cell).toBe(assumption.cell);
      expect(
        text.startsWith(assumption.value === 'excluded' ? 'Se escludessi' : 'Se mettessi'),
      ).toBe(true);
      expect(text).toContain('senza posizioni possibili');
      expect(conflict.kind).toBe('empty-unit');
      if ('unit' in conflict)
        expect(text).toContain('riga ' + (conflict.unit.index + 1) + ' rimarrebbe');
      let state = createDeductionState(layout, {
        confirmed: board.flatMap((v, i) => (v === 'paw' ? [i] : [])),
      })!;
      for (const d of reconstructed) state = applyDeduction(state, d)!;
      expect(plan.conflictCells).toEqual(
        conflict.cells.filter((i) => state.cells[i] === 'candidate'),
      );
      const cells = [...state.cells];
      cells[plan.cell] = assumption.value;
      state = { ...state, cells };
      for (const { step: d, effects } of plan.consequences) {
        expect(findConflict(state)).toBeNull();
        const choices: DirectDeduction[] = [];
        findDirectDeduction(
          state,
          new Set([d.technique]),
          () => true,
          (c) => choices.push(c),
        );
        const proof = choices.find(
          (c) =>
            c.units.every((u, j) => d.units[j]?.kind === u.kind && d.units[j]?.index === u.index) &&
            c.premises.join() === d.premises.join(),
        );
        expect(proof).toBeDefined();
        for (const i of effects) expect([...proof!.confirmed, ...proof!.excluded]).toContain(i);
        state = applyDeduction(state, {
          ...d,
          excluded: d.excluded.filter((i) => effects.includes(i)),
          confirmed: d.confirmed.filter((i) => effects.includes(i)),
        })!;
        for (const i of [...d.premises, ...effects]) expected.add(i);
      }
      expect(findConflict(state)).toEqual(conflict);
    }
    expect(lit).toEqual(expected);
    for (const i of h.represented) expect(lit.has(i)).toBe(false);
  }
  expect([partial, supported, alternatives]).toEqual([90, 80, 129]);
  expect(lengths.sort((a, b) => a - b)).toEqual([2, 2, 4, 8, 15, 15, 16]);
  expect(kept.sort((a, b) => a - b)).toEqual([2, 2, 2, 3, 13, 13, 14]);
});

it('T2-06 distingue il vuoto escluso dalla destinazione, anche se segnata', () => {
  const { layout, board: initial } = corpus.find((x) => x.id === 'A58-21')!;
  const board = [...initial];
  board[62] = 'empty';
  for (const mark of ['empty', 'cross'] as const) {
    board[52] = mark;
    const h = findLogicalHint(layout, board)!.suggestion;
    const e = explainHint(h, layout, board);
    expect(e.lit).toEqual(new Set([52, 60, 62]));
    expect(e.actions).toEqual([52]);
    expect(e.text.includes('senza marcatura')).toBe(mark === 'empty');
    expect(e.text).toContain('stessa riga');
    expect(e.action).toBe('place');
  }
});

it('T1 di sola regione isolata: esclude solo il bersaglio residuo', () => {
  const { layout, board: initial } = corpus.find((x) => x.id === 'A55-9')!;
  expect(initial[32]).toBe('paw');
  const board = initial.map((v, i) =>
    v === 'empty' && (Math.floor(i / 10) === 3 || i % 10 === 2) ? 'cross' : v,
  );
  const h = findLogicalHint(layout, board)!.suggestion;
  expect(h).toMatchObject({
    technique: 'T1',
    actions: [61],
    units: [{ kind: 'region', index: 3 }],
  });
  const e = explainHint(h, layout, board);
  expect(e.text).toContain('La regione viola');
  expect(e.lit).toEqual(new Set([32, 61]));
});
