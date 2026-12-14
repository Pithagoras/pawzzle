import { describe, expect, it } from 'vitest';
import { catalog } from '../../src/data/catalog';
import type { PuzzleLayout } from '../../src/domain/puzzle';
import {
  analyzeDeduction,
  applyDeduction,
  createDeductionState,
  nextDeduction,
  TECHNIQUES,
} from '../../src/domain/puzzle-deduction';
import type {
  DeductionPremises,
  DeductionState,
  DeductionStep,
  Technique,
} from '../../src/domain/puzzle-deduction';
import { enumerateSolutions } from '../fixtures/puzzle-reference';

const irregular = {
  size: 5,
  regions: [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4],
};
const certifiedExclusions = [4, 6, 9, 15];
const stripes = (size: number): PuzzleLayout => ({
  size,
  regions: Array.from({ length: size ** 2 }, (_, index) => Math.floor(index / size)),
});

function stateFor(layout: PuzzleLayout, premises: DeductionPremises = {}) {
  const state = createDeductionState(layout, premises);
  if (!state) throw new Error('Stato valido atteso');
  return state;
}

function compatible(layout: PuzzleLayout, state: DeductionState) {
  return enumerateSolutions(layout.size, layout.regions).filter((solution) =>
    state.cells.every(
      (cell, index) => cell === 'candidate' || (cell === 'confirmed') === solution.includes(index),
    ),
  );
}

function verifyEffects(step: DeductionStep, solutions: number[][]) {
  expect(solutions.length).toBeGreaterThan(0);
  expect(step.confirmed.length + step.excluded.length).toBeGreaterThan(0);
  for (const solution of solutions) {
    expect(step.confirmed.every((cell) => solution.includes(cell))).toBe(true);
    expect(step.excluded.every((cell) => !solution.includes(cell))).toBe(true);
  }
}

function transform(layout: PuzzleLayout, premises: DeductionPremises) {
  const turn = (cell: number) =>
    (cell % layout.size) * layout.size + Math.floor(cell / layout.size);
  return {
    layout: { ...layout, regions: layout.regions.map((_, index) => layout.regions[turn(index)]) },
    premises: {
      confirmed: premises.confirmed?.map(turn),
      certifiedExclusions: premises.certifiedExclusions?.map(turn),
    },
  };
}

const positiveCases: {
  technique: Technique;
  layout: PuzzleLayout;
  premises: DeductionPremises;
  sources?: number;
}[] = [
  { technique: 'T1', layout: irregular, premises: { confirmed: [16], certifiedExclusions } },
  {
    technique: 'T2',
    layout: {
      size: 5,
      regions: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 2, 4, 4, 4, 4, 4],
    },
    premises: { certifiedExclusions: [5, 6, 7, 8, 17] },
  },
  { technique: 'T3', layout: irregular, premises: { certifiedExclusions } },
  { technique: 'T4', layout: irregular, premises: { certifiedExclusions } },
  { technique: 'T5', layout: irregular, premises: { certifiedExclusions } },
  { technique: 'T6', layout: irregular, premises: { certifiedExclusions }, sources: 2 },
  {
    technique: 'T6',
    layout: stripes(6),
    premises: { certifiedExclusions: [1, 3, 5, 7, 9, 11, 13, 15, 17] },
    sources: 3,
  },
  { technique: 'T7', layout: irregular, premises: { certifiedExclusions } },
];

describe('implicazioni logiche su stati con più soluzioni', () => {
  it.each(positiveCases)(
    '$technique preserva tutte le configurazioni, anche trasponendo la griglia',
    (fixture) => {
      for (const { layout, premises } of [fixture, transform(fixture.layout, fixture.premises)]) {
        const state = stateFor(layout, premises);
        const solutions = compatible(layout, state);
        expect(solutions.length).toBeGreaterThan(1);
        const techniques: Technique[] =
          fixture.technique === 'T7' ? ['T1', 'T2', 'T7'] : [fixture.technique];
        const result = nextDeduction(state, { techniques });
        expect(result).toMatchObject({
          status: 'DEDUCTION',
          deduction: { technique: fixture.technique },
        });
        if (result.status !== 'DEDUCTION') throw new Error('Deduzione attesa');
        if (fixture.sources)
          expect(result.deduction).toMatchObject({ sourceUnitCount: fixture.sources });
        expect(
          result.deduction.premiseExclusions.every((cell) => state.cells[cell] === 'excluded'),
        ).toBe(true);
        verifyEffects(result.deduction, solutions);
        const advanced = applyDeduction(state, result.deduction);
        expect(advanced).not.toBeNull();
        expect(compatible(layout, advanced!)).toEqual(solutions);
        expect(applyDeduction(advanced!, result.deduction)).toBeNull();
      }
    },
  );

  it.each(TECHNIQUES)(
    '%s si arresta su una griglia simmetrica senza premesse sufficienti',
    (technique) => {
      const state = stateFor(stripes(5));
      expect(nextDeduction(state, { techniques: [technique] }).status).toBe('STALLED');
      expect(compatible(stripes(5), state).length).toBeGreaterThan(1);
    },
  );

  it.each(TECHNIQUES)('%s rileva un conflitto nelle premesse prima di dedurre', (technique) => {
    const state = stateFor(stripes(5), { confirmed: [0, 6] });
    expect(nextDeduction(state, { techniques: [technique] })).toMatchObject({
      status: 'CONTRADICTION',
      conflict: { kind: 'adjacent-paws', cells: [0, 6] },
    });
  });
});

it('ricostruisce una prova T7 a un solo livello e non usa una prova interrotta', () => {
  const premises = { certifiedExclusions };
  const options = { techniques: ['T1', 'T2', 'T7'] as const };
  const state = stateFor(irregular, premises);
  const result = nextDeduction(state, options);
  if (result.status !== 'DEDUCTION' || result.deduction.technique !== 'T7') {
    throw new Error('Contraddizione ipotetica attesa');
  }
  const { proof } = result.deduction;
  expect(proof.assumption).toEqual({ cell: 18, value: 'confirmed' });
  let branch = stateFor(irregular, { ...premises, confirmed: [18] });
  expect(compatible(irregular, branch)).toEqual([]);
  expect(proof.trace.length).toBeGreaterThan(0);
  for (const deduction of proof.trace) {
    expect(nextDeduction(branch, { techniques: ['T1', 'T2'] })).toMatchObject({ deduction });
    branch = applyDeduction(branch, deduction)!;
  }
  expect(nextDeduction(branch, { techniques: [] })).toMatchObject({
    status: 'CONTRADICTION',
    conflict: proof.conflict,
  });
  expect(nextDeduction(state, { ...options, maxWork: result.metrics.work - 1 })).toMatchObject({
    status: 'INDETERMINATE',
    reason: 'budget',
    metrics: { contradictionsProved: 0 },
  });
  let checks = 0;
  expect(
    nextDeduction(state, { ...options, isCancelled: () => ++checks === result.metrics.work }),
  ).toMatchObject({
    status: 'INDETERMINATE',
    reason: 'cancelled',
    metrics: { contradictionsProved: 0 },
  });
  expect(state.cells[18]).toBe('candidate');
});

it('T7 conferma una cella se escluderla svuoterebbe un’unità', () => {
  expect(nextDeduction(stateFor(stripes(1)), { techniques: ['T7'] })).toMatchObject({
    status: 'DEDUCTION',
    deduction: {
      technique: 'T7',
      confirmed: [0],
      proof: { assumption: { cell: 0, value: 'excluded' } },
    },
  });
});

it('separa input invalidi, premesse incompatibili, cancellazione e stallo', () => {
  expect(analyzeDeduction(stripes(11)).status).toBe('STALLED');
  expect(analyzeDeduction(stripes(12)).status).toBe('INVALID');
  expect(analyzeDeduction({ size: 2, regions: [0, 1, 1, 0] }).status).toBe('INVALID');
  expect(analyzeDeduction(stripes(5), { confirmed: [0], certifiedExclusions: [0] }).status).toBe(
    'INVALID',
  );
  expect(analyzeDeduction(stripes(5), { certifiedExclusions: [25] }).status).toBe('INVALID');
  expect(analyzeDeduction(stripes(5), {}, { maxWork: -1 }).status).toBe('INVALID');
  expect(analyzeDeduction(stripes(5), { confirmed: [0, 1] })).toMatchObject({
    status: 'CONTRADICTION',
    conflict: { kind: 'multiple-in-unit' },
  });
  expect(analyzeDeduction(stripes(5), { certifiedExclusions: [0, 1, 2, 3, 4] })).toMatchObject({
    status: 'CONTRADICTION',
    conflict: { kind: 'empty-unit' },
  });
  let checks = 0;
  expect(analyzeDeduction(stripes(5), {}, { isCancelled: () => checks++ === 4 })).toMatchObject({
    status: 'INDETERMINATE',
    reason: 'cancelled',
    trace: [],
  });
  const markings = { confirmed: [], manualCrosses: [0, 1, 2, 3] };
  expect(analyzeDeduction(stripes(5), markings, { techniques: ['T1', 'T2'] })).toMatchObject({
    status: 'STALLED',
    trace: [],
  });
});

it('ripete e riproduce ogni passo della traccia di uno stato ambiguo', () => {
  const premises = { certifiedExclusions };
  const result = analyzeDeduction(irregular, premises);
  expect(analyzeDeduction(irregular, premises)).toEqual(result);
  expect(result.status).toBe('STALLED');
  expect(result.trace.length).toBeGreaterThan(0);
  let state = stateFor(irregular, premises);
  const solutions = compatible(irregular, state);
  for (const deduction of result.trace) {
    verifyEffects(deduction, solutions);
    expect(nextDeduction(state)).toMatchObject({ deduction });
    state = applyDeduction(state, deduction)!;
  }
  expect(state).toEqual(result.state);
});

it.each(catalog)(
  'risolve logicamente $id e verifica gli effetti contro la soluzione dichiarata',
  ({ size, regions, solution }) => {
    const result = analyzeDeduction({ size, regions });
    expect(result.status).toBe('SOLVED');
    for (const deduction of result.trace) verifyEffects(deduction, [[...solution]]);
    const confirmed = result.state?.cells.flatMap((cell, index) =>
      cell === 'confirmed' ? [index] : [],
    );
    expect(confirmed).toEqual(solution);
    expect(result.metrics.deductions).toBe(result.trace.length);
  },
);
