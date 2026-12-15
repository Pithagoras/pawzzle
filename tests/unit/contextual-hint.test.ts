import { expect, it } from 'vitest';
import { analyzeLogicalHint, findLogicalHint } from '../../src/application/logical-hint';
import type { CellState } from '../../src/domain/board';
import { createDeductionState, nextDeduction, TECHNIQUES } from '../../src/domain/puzzle-deduction';
import { findDirectDeduction } from '../../src/domain/deduction-rules';
import { hintStates } from '../fixtures/hint-states';

const corpus = [...hintStates()];
const sample = (id: string) => structuredClone(corpus.find((s) => s.id === id)!);
const stripes = { size: 6, regions: Array.from({ length: 36 }, (_, i) => Math.floor(i / 6)) };
const blank = () => Array<CellState>(36).fill('empty');

it('LEVEL_002, T2 immediata prima di T1, anche in presenza di una X estranea', () => {
  const { layout } = sample('LEVEL_002-0');
  const board = Array<CellState>(49).fill('empty');
  board[0] = 'paw';
  const original = nextDeduction(createDeductionState(layout, { confirmed: [0] })!);
  expect(original).toMatchObject({ deduction: { technique: 'T1' } });
  const choice = findLogicalHint(layout, board)!.suggestion;
  expect(choice).toMatchObject({
    technique: 'T2',
    actions: [38],
    units: [{ kind: 'region', index: 5 }],
  });
  board[13] = 'cross';
  expect(sample('LEVEL_002-0').solution).toContain(13);
  expect(findLogicalHint(layout, board)!.suggestion).toEqual(choice);
});

it('tutti i tredici prefissi T1 di F6.8a con un candidato unico immediato', () => {
  const ids = [
    'LEVEL_002-1',
    'LEVEL_002-3',
    'A56-1',
    'D57-1',
    'A57-1',
    'A62-1',
    'A62-3',
    'A62-5',
    'A62-7',
    'A63-1',
    'A53-1',
    'A53-3',
    'A53-5',
  ];
  for (const id of ids) {
    const { board, layout } = sample(id);
    const confirmed = board.flatMap((v, i) => (v === 'paw' ? [i] : []));
    const initial = createDeductionState(layout, { confirmed })!;
    expect(nextDeduction(initial)).toMatchObject({ deduction: { technique: 'T1' } });
    expect(nextDeduction(initial, { techniques: ['T2'] })).toMatchObject({
      deduction: { technique: 'T2' },
    });
    expect(findLogicalHint(layout, board)?.suggestion.technique).toBe('T2');
  }
});

it('T3 con otto effetti, sei già segnati: mantiene entrambe le alternative e solo due azioni', () => {
  const layout = {
    size: 10,
    regions: Array.from({ length: 100 }, (_, i) => (i < 2 ? 0 : Math.max(1, Math.floor(i / 10)))),
  };
  const board = Array<CellState>(100).fill('empty');
  const known = [2, 3, 4, 5, 6, 7];
  for (const i of known) board[i] = 'cross';
  const hint = findLogicalHint(layout, board)!;
  expect(hint.suggestion).toMatchObject({
    technique: 'T3',
    candidates: [0, 1],
    represented: known,
    actions: [8, 9],
  });
  expect(hint.step.excluded).toEqual([8, 9]);
});

it('T2 prima della stessa conclusione dimostrabile per contraddizione', () => {
  const board = blank();
  const excluded = [1, 2, 3, 4, 5];
  for (const i of excluded) board[i] = 'error-cross';
  const state = createDeductionState(stripes, { certifiedExclusions: excluded })!;
  expect(nextDeduction(state, { techniques: ['T7'] })).toMatchObject({
    deduction: { technique: 'T7', confirmed: [0] },
  });
  expect(findLogicalHint(stripes, board)!.suggestion).toMatchObject({
    technique: 'T2',
    actions: [0],
  });
  for (const i of excluded) board[i] = 'cross';
  expect(findLogicalHint(stripes, board)?.step.technique).not.toBe('T2');
});

it('nessuna ipotesi o mossa su posizione irrisolta senza prova, risolta o annullata', () => {
  expect(findLogicalHint(stripes, blank())).toBeNull();
  const { layout, solution, board } = sample('A55-17');
  const before = structuredClone(board);
  const proof = analyzeLogicalHint(layout, board);
  expect(proof.hint?.suggestion.technique).toBe('T7');
  expect(analyzeLogicalHint(layout, board, { maxWork: proof.work - 1 })).toMatchObject({
    hint: null,
    work: proof.work - 1,
  });
  expect(analyzeLogicalHint(layout, board, { maxWork: proof.work })).toEqual(proof);
  let calls = 0;
  expect(findLogicalHint(layout, board, { isCancelled: () => ++calls === proof.work })).toBeNull();
  expect(board).toEqual(before);
  for (const i of solution) board[i] = 'paw';
  expect(findLogicalHint(layout, board)).toBeNull();
});

it('T1 con una sola ragione, scarta quelle complete e confronta gli effetti mancanti', () => {
  const board = blank();
  board[0] = 'paw';
  expect(findLogicalHint(stripes, board)!.suggestion).toMatchObject({
    technique: 'T1',
    actions: [1, 2, 3, 4, 5],
  });
  board[2] = 'cross';
  expect(findLogicalHint(stripes, board)!.suggestion.actions).toEqual([6, 12, 18, 24, 30]);
  for (const i of [6, 12, 18, 24, 30]) board[i] = 'cross';
  expect(findLogicalHint(stripes, board)!.suggestion).toMatchObject({
    actions: [1, 3, 4, 5],
    represented: [2],
  });
});

it('non anticipa T2 se le alternative vuote richiedono più impronte indipendenti', () => {
  const board = blank();
  board[0] = board[9] = 'paw';
  // Row 3: columns 1,3,4,5 are direct peers, column 2 is a certified error.
  board[13] = 'error-cross';
  const hint = findLogicalHint(stripes, board)!;
  expect(hint.step.technique).toBe('T1');
  for (const i of [12, 14, 15, 16]) board[i] = 'cross';
  expect(findLogicalHint(stripes, board)!.suggestion).toMatchObject({
    technique: 'T2',
    actions: [17],
  });
});

it('conserva una sola origine visibile per una T2 che usa esclusioni dirette', () => {
  const { layout, board } = sample('LEVEL_001-1');
  expect(findLogicalHint(layout, board)!.suggestion).toMatchObject({
    technique: 'T2',
    actions: [7],
    directSupport: { paw: 43, excluded: [8] },
  });
});

it.each([
  ['LEVEL_005-5', 'T3', [8, 24, 32, 40], [16]],
  ['LEVEL_005-9', 'T4', [33, 34, 50, 58], [24, 32, 37, 61]],
  ['A54-20', 'T5', [27], [28]],
  ['A55-7', 'T6', [33, 34, 38, 39, 58], [31, 51]],
] as const)('effetti residui %s', (id, technique, actions, represented) => {
  const { layout, board } = sample(id);
  const hint = findLogicalHint(layout, board)!;
  expect(hint.suggestion).toMatchObject({ technique, actions, represented });
  expect(hint.step.excluded).toEqual(actions);
  expect(hint.suggestion.candidates).toEqual(hint.step.premises);
  expect(hint.suggestion.premises).toEqual(hint.step.premiseExclusions);
});

it.each(['A55-17', 'A55-23'])(
  'T7 conserva il verso, il conflitto e la prova in memoria %s',
  (id) => {
    const { layout, board } = sample(id);
    const { step, suggestion } = findLogicalHint(layout, board)!;
    if (step.technique !== 'T7') throw Error('T7 attesa');
    expect(step.proof.trace.length).toBeGreaterThan(0);
    expect(suggestion.contradiction).toEqual({
      assumption: step.proof.assumption,
      conflict: step.proof.conflict,
      trace: step.proof.trace,
      indirect: true,
    });
    expect(suggestion.actions).toEqual([step.proof.assumption.cell]);
    expect(suggestion.action).toBe(
      step.proof.assumption.value === 'excluded' ? 'place' : 'exclude',
    );
    expect(suggestion.units).toHaveLength(1);
  },
);

it('633 stati F6.8a, determinismo, premesse visibili, precedenza, azioni certificate e dimensioni', () => {
  const seen = new Set<string>(),
    sizes = new Set<number>();
  let immediate = 0;
  expect(corpus).toHaveLength(633);
  const six = [...hintStates(true)];
  expect(six.length).toBeGreaterThan(0);
  for (const { id, layout, board, solution } of [...corpus, ...six]) {
    sizes.add(layout.size);
    const confirmed = board.flatMap((v, i) => (v === 'paw' ? [i] : []));
    const initial = createDeductionState(layout, { confirmed })!;
    const { hint, work, reconstructed } = analyzeLogicalHint(layout, board);
    if (!hint) throw Error('Suggerimento mancante ' + id);
    const { step, suggestion: s } = hint;
    seen.add(s.technique);
    expect(work).toBeLessThanOrEqual(50000);
    expect(findLogicalHint(layout, board)).toEqual(hint);
    expect(s.actions.length).toBeGreaterThan(0);
    expect(s.actions.every((i) => solution.includes(i) === (s.action === 'place'))).toBe(true);
    expect(
      s.actions.every(
        (i) => board[i] === 'empty' || (s.action === 'place' && board[i] === 'cross'),
      ),
    ).toBe(true);
    expect(s.represented.every((i) => board[i] === 'cross' && !solution.includes(i))).toBe(true);
    const exclusions = reconstructed.flatMap((d) => d.excluded);
    expect(exclusions.every((i) => board[i] === 'cross' && !solution.includes(i))).toBe(true);
    const visible = createDeductionState(layout, { confirmed, certifiedExclusions: exclusions })!;
    if (step.technique === 'T1') expect(confirmed).toContain(step.premises[0]);
    if (s.directSupport) {
      const { paw, excluded } = s.directSupport;
      expect(confirmed).toContain(paw);
      expect(
        excluded.every(
          (i) =>
            initial.adjacent[paw].includes(i) ||
            initial.unitIds[paw].some((u) => initial.units[u].cells.includes(i)),
        ),
      ).toBe(true);
    }
    expect(
      step.premiseExclusions.every(
        (i) => exclusions.includes(i) || s.directSupport?.excluded.includes(i),
      ),
    ).toBe(true);
    if (
      nextDeduction(initial, { techniques: ['T1'] }).status === 'DEDUCTION' &&
      nextDeduction(initial, { techniques: ['T2'] }).status === 'DEDUCTION'
    ) {
      expect(s.technique).toBe('T2');
      immediate++;
    }
    // Check for a simpler actionable rule on the proved visible state independently of ranking.
    const order = [['T2'], ['T1'], ['T3', 'T4'], ['T5'], ['T6'], ['T7']];
    const higher = order
      .slice(
        0,
        order.findIndex((t) => t.includes(s.technique)),
      )
      .flat();
    const enabled = new Set(TECHNIQUES.filter((t) => higher.includes(t)));
    findDirectDeduction(
      visible,
      enabled,
      () => true,
      (d) => {
        if (d.confirmed.length || d.excluded.some((i) => board[i] === 'empty'))
          throw Error(id + ' precedenza ' + d.technique);
      },
    );
  }
  expect(immediate).toBeGreaterThanOrEqual(13);
  expect([...seen].sort()).toEqual(TECHNIQUES);
  expect([...sizes].sort((a, b) => a - b)).toEqual([6, 7, 8, 9, 10, 11]);
});
