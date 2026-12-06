import { expect, it } from 'vitest';
import { catalog } from '../../src/data/catalog';
import { analyzeDeduction } from '../../src/domain/puzzle-deduction';
import { classifyDifficulty } from '../../src/domain/puzzle-difficulty';
import { generatePuzzle } from '../../src/domain/puzzle-generator';
import {
  categoryForExperimental,
  classifyDifficultyV2,
  profileDeductiveRhythm,
} from '../../src/domain/experimental-difficulty';

it('conserva EASY per la chiusura elementare a prescindere dal carico di lavoro', () => {
  const puzzle = catalog[4];
  expect(classifyDifficulty(puzzle)).toMatchObject({ version: 1, category: 'EASY' });
  const model = classifyDifficultyV2(puzzle);
  expect(model).toMatchObject({
    version: 2,
    category: 'EASY',
    reason: 'ELEMENTARY_SUFFICIENT',
    requiredGroup: 'T2',
    load: 0,
  });
  if (model.status !== 'CLASSIFIED') throw new Error('Analisi deduttiva attesa');
  expect(model.rhythm.cascades).toEqual([
    { start: 0, paws: puzzle.size, unlocked: false, final: true },
  ]);
  expect(model.rhythm.singletons.structural).toBe(1);
  expect(model.rhythm.singletons.elementary).toBeGreaterThan(0);
  expect(model.rhythm.singletons.advanced).toBe(0);
  expect(classifyDifficultyV2(puzzle)).toEqual(model);
});

it('riconosce una sequenza esperta senza contraddizioni e preserva il gate sulle prove', () => {
  const v1 = classifyDifficulty(catalog.at(-1)!);
  if (v1.status !== 'CLASSIFIED') throw new Error('Classificazione v1 attesa');
  expect(categoryForExperimental('T6', v1.logic, 3.8, true, true, false)).toEqual({
    category: 'EXPERT',
    reason: 'SUSTAINED_SEQUENCE',
  });
  expect(categoryForExperimental('T7', v1.logic, 3.8, true, true, false).category).toBe('EXPERT');
  expect(categoryForExperimental('T7', v1.logic, 10, true, false, true)).toEqual({
    category: null,
    reason: 'PROOF_LIMIT',
  });
  expect(classifyDifficultyV2(catalog[0], { maxWork: 0 })).toEqual({
    status: 'UNCLASSIFIED',
    reason: 'INDETERMINATE',
  });
  expect(classifyDifficultyV2(catalog[0], { isCancelled: () => true })).toEqual({
    status: 'UNCLASSIFIED',
    reason: 'INDETERMINATE',
  });
});

it('esclude dalla categoria un puzzle unico che richiede più di otto prove', () => {
  const generated = generatePuzzle({
    size: 7,
    seed: 75700075,
    strategy: 'less-compact-multi-front',
    geometryStrength: 2,
    maxCandidates: 256,
    maxSolverNodes: 50000,
    maxWork: 2000000,
  });
  if (generated.status !== 'success') throw new Error('Certificazione di unicità attesa');
  expect(classifyDifficulty(generated.puzzle)).toMatchObject({
    version: 1,
    category: 'MASTER',
    withinLimits: false,
  });
  expect(classifyDifficultyV2(generated.puzzle)).toMatchObject({
    version: 2,
    requiredGroup: 'T7',
    category: null,
    reason: 'PROOF_LIMIT',
    withinLimits: false,
    logic: { contradictions: 11 },
  });
});

it('distingue regioni risolte, ambiguità residua e cascata sbloccata', () => {
  const puzzle = catalog[3];
  const model = classifyDifficultyV2(puzzle);
  if (model.status !== 'CLASSIFIED') throw new Error('Classificazione attesa');
  expect(model.rhythm.episodes.T2[0]).toMatchObject({ multi: 6, progress: 0 });
  expect(model.rhythm.episodes.T2[0].triple).toBeGreaterThan(0);
  expect(model.rhythm.singletons).toMatchObject({ structural: 0 });
  expect(model.rhythm.singletons.elementary).toBeGreaterThan(0);
  const first = classifyDifficultyV2(catalog[0]);
  if (first.status !== 'CLASSIFIED') throw new Error('Classificazione attesa');
  expect(first.rhythm.singletons.advanced).toBeGreaterThan(0);
  expect(model.rhythm.cascades.at(-1)).toMatchObject({ paws: 6, unlocked: true, final: true });
});

it('mantiene carico e ambiguità separando gli effetti equivalenti e conserva il gruppo sotto simmetria', () => {
  const puzzle = catalog.at(-1)!;
  const { size, regions } = puzzle;
  const trace = analyzeDeduction(puzzle).trace;
  const whole = profileDeductiveRhythm(puzzle, trace)!;
  const split = profileDeductiveRhythm(
    puzzle,
    trace.flatMap((step) =>
      step.technique !== 'T7' && !step.confirmed.length && step.excluded.length > 1
        ? step.excluded.map((cell) => ({ ...step, excluded: [cell] }))
        : [step],
    ),
  )!;
  expect(split.peakLoad).toBe(whole.peakLoad);
  expect(split.peakAmbiguity).toBe(whole.peakAmbiguity);
  expect(split.maxBeforeConfirmation).toBe(whole.maxBeforeConfirmation);
  expect(split.cascades).toEqual(whole.cascades);
  const classification = classifyDifficultyV2(puzzle);
  if (classification.status !== 'CLASSIFIED') throw new Error('Fixture attesa');
  for (const transformed of [
    regions.map((r) => size - 1 - r),
    regions.map((_, cell) => regions[(size - 1 - (cell % size)) * size + Math.floor(cell / size)]),
    regions.map((_, cell) => regions[Math.floor(cell / size) * size + size - 1 - (cell % size)]),
  ]) {
    const candidate = classifyDifficultyV2({ size, regions: transformed });
    expect(candidate).toMatchObject({
      requiredGroup: classification.requiredGroup,
      withinLimits: true,
    });
  }
});
