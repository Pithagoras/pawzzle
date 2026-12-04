import { expect, it } from 'vitest';
import { catalog } from '../../src/data/catalog';
import { generatePuzzle } from '../../src/domain/puzzle-generator';
import { analyzeDeduction } from '../../src/domain/puzzle-deduction';
import {
  analyzeDifficultyTrace,
  checkDifficultyCompatibility,
  classifyDifficulty,
  difficultyTarget,
} from '../../src/domain/puzzle-difficulty';
import { DEFAULT_LATE_WEIGHTS, profileForLevel } from '../../src/domain/difficulty-progression';

const generationLimits = { maxCandidates: 1024, maxSolverNodes: 50000, maxWork: 5000000 };

it('preserva la valutazione logica quando cambia la dimensione o il raggruppamento della traccia', () => {
  const { trace } = analyzeDeduction(catalog[3]);
  const metrics = analyzeDifficultyTrace(6, trace);
  const large = analyzeDifficultyTrace(10, trace);
  expect(large.logic).toEqual(metrics.logic);
  expect(large.workload.area).toBe(100);
  expect(metrics.workload.area).toBe(36);

  const split = trace.flatMap((step) =>
    step.technique === 'T6' && step.excluded.length > 1
      ? step.excluded.map((cell) => ({ ...step, excluded: [cell] }))
      : [step],
  );
  expect(split.length).toBeGreaterThan(trace.length);
  expect(analyzeDifficultyTrace(6, split).logic).toEqual(metrics.logic);
  expect(analyzeDifficultyTrace(6, split).workload.deductions).toBeGreaterThan(
    metrics.workload.deductions,
  );
});

it.each(catalog)('classifica in modo deterministico $id conservando il catalogo', (puzzle) => {
  const { size, regions } = puzzle;
  const result = classifyDifficulty({ size, regions });
  expect(result).toMatchObject({ status: 'CLASSIFIED', version: 1, withinLimits: true });
  expect(classifyDifficulty({ size, regions })).toEqual(result);
  if (result.status !== 'CLASSIFIED') throw new Error('Classificazione attesa');
  const target = difficultyTarget(size, result.category)!;
  expect(checkDifficultyCompatibility({ size, regions }, target)).toEqual({
    compatible: true,
    assessment: result,
  });
});

it('usa il primo gruppo che risolve e preserva gli arresti dell’analisi', () => {
  expect(classifyDifficulty(catalog[1])).toMatchObject({ category: 'EASY', requiredGroup: 'T2' });
  expect(classifyDifficulty(catalog[3])).toMatchObject({ category: 'HARD', requiredGroup: 'T6' });
  expect(classifyDifficulty(catalog[0], { maxWork: 0 })).toEqual({
    status: 'UNCLASSIFIED',
    reason: 'INDETERMINATE',
  });
  expect(classifyDifficulty({ size: 6, regions: [] })).toEqual({
    status: 'UNCLASSIFIED',
    reason: 'INVALID',
  });
  expect(classifyDifficulty({ size: 11, regions: [] })).toEqual({
    status: 'UNCLASSIFIED',
    reason: 'INVALID',
  });
  const stripes = Array.from({ length: 36 }, (_, i) => Math.floor(i / 6));
  expect(classifyDifficulty({ size: 6, regions: stripes })).toEqual({
    status: 'UNCLASSIFIED',
    reason: 'STALLED',
  });
  const impossible = stripes.map((region, cell) => (cell < 12 && cell % 6 !== 0 ? 2 : region));
  expect(classifyDifficulty({ size: 6, regions: impossible })).toEqual({
    status: 'UNCLASSIFIED',
    reason: 'CONTRADICTION',
  });
});

it('rifiuta incompatibilità di dimensione, unicità, categoria e tecniche', () => {
  const layout = catalog[0];
  const target = difficultyTarget(6, 'NORMAL')!;
  const ambiguous = { size: 6, regions: Array.from({ length: 36 }, (_, i) => Math.floor(i / 6)) };
  expect(checkDifficultyCompatibility(ambiguous, target)).toMatchObject({
    compatible: false,
    reason: 'UNCERTIFIED',
  });
  expect(checkDifficultyCompatibility(layout, target, { maxSolverNodes: 0 })).toMatchObject({
    compatible: false,
    reason: 'UNCERTIFIED',
  });
  expect(checkDifficultyCompatibility(layout, target, { maxWork: 0 })).toMatchObject({
    compatible: false,
    reason: 'DEDUCTION',
  });
  expect(checkDifficultyCompatibility(layout, difficultyTarget(7, 'NORMAL')!)).toMatchObject({
    compatible: false,
    reason: 'SIZE',
  });
  expect(checkDifficultyCompatibility(layout, difficultyTarget(6, 'EASY')!)).toMatchObject({
    compatible: false,
    reason: 'CATEGORY',
  });
  expect(
    checkDifficultyCompatibility(layout, { ...target, techniques: ['T1', 'T2'] }),
  ).toMatchObject({
    compatible: false,
    reason: 'TECHNIQUES',
  });
});

it('classifica un risultato del Generator e impone i limiti sulle prove', () => {
  const generated = generatePuzzle({ size: 9, seed: 1, ...generationLimits });
  if (generated.status !== 'success') throw new Error('Candidato generato atteso');
  const { size, regions } = generated.puzzle;
  const layout = { size, regions };
  const target = difficultyTarget(size, 'MASTER')!;
  const accepted = checkDifficultyCompatibility(layout, target);
  expect(accepted).toMatchObject({
    compatible: true,
    assessment: {
      category: 'MASTER',
      requiredGroup: 'T7',
      logic: { contradictions: 5, maxProofEffects: 4 },
    },
  });
  expect(checkDifficultyCompatibility(layout, { ...target, maxContradictions: 4 })).toMatchObject({
    compatible: false,
    reason: 'CONTRADICTION_LIMIT',
  });
  expect(checkDifficultyCompatibility(layout, { ...target, maxProofEffects: 3 })).toMatchObject({
    compatible: false,
    reason: 'CONTRADICTION_LIMIT',
  });
  const outsideLimits = generatePuzzle({ size: 7, seed: 421, ...generationLimits });
  if (outsideLimits.status !== 'success') throw new Error('Candidato generato atteso');
  expect(
    checkDifficultyCompatibility(outsideLimits.puzzle, {
      ...difficultyTarget(7, 'MASTER')!,
      maxContradictions: 100,
    }),
  ).toMatchObject({
    compatible: false,
    reason: 'CONTRADICTION_LIMIT',
    assessment: { category: 'MASTER', withinLimits: false, logic: { contradictions: 9 } },
  });
});

it('riproduce 10.000 profili e distribuisce categorie, dimensioni e pause', () => {
  const seed = 20261204;
  const profiles = Array.from({ length: 10000 }, (_, index) => profileForLevel(index + 1, seed)!);
  const categories = { EASY: 0, NORMAL: 0, HARD: 0, EXPERT: 0, MASTER: 0 };
  let highRun = 0;
  const recovery: number[] = [];
  let lateTen = 0;
  for (const profile of profiles) {
    expect(profileForLevel(profile.level, seed)).toEqual(profile);
    expect(profile.size).toBeGreaterThanOrEqual(6);
    expect(profile.size).toBeLessThanOrEqual(10);
    if (profile.level > 100) {
      categories[profile.category]++;
      if (profile.size === 10) lateTen++;
    }
    if (profile.recovery) {
      expect(['EASY', 'NORMAL']).toContain(profile.category);
      recovery.push(profile.level);
    }
    highRun = ['MASTER', 'EXPERT'].includes(profile.category) ? highRun + 1 : 0;
    expect(highRun).toBeLessThanOrEqual(2);
  }
  expect(categories).toEqual({ EASY: 990, NORMAL: 1485, HARD: 3861, EXPERT: 2574, MASTER: 990 });
  expect(lateTen).toBe(7920);
  expect(recovery).toHaveLength(2000);
  const gaps = recovery.slice(1).map((level, index) => level - recovery[index]);
  expect(Math.min(...gaps)).toBe(3);
  expect(Math.max(...gaps)).toBe(7);
  const otherSeed = Array.from({ length: 100 }, (_, index) =>
    profileForLevel(101 + index, seed + 1),
  );
  expect(otherSeed).not.toEqual(profiles.slice(100, 200));
});

it('valida una configurazione delle quote e rende i profili direttamente indirizzabili', () => {
  const config = { lateWeights: { EASY: 25, NORMAL: 0, HARD: 75, EXPERT: 0, MASTER: 0 } };
  const block = Array.from({ length: 100 }, (_, index) => profileForLevel(101 + index, 7, config));
  expect(block.filter((p) => p?.category === 'EASY')).toHaveLength(25);
  expect(block.filter((p) => p?.category === 'HARD')).toHaveLength(75);
  expect(
    profileForLevel(101, 7, { lateWeights: { ...DEFAULT_LATE_WEIGHTS, MASTER: 90 } }),
  ).toBeNull();
  expect(
    profileForLevel(101, 7, {
      lateWeights: { EASY: 0, NORMAL: 0, HARD: 100, EXPERT: 0, MASTER: 0 },
    }),
  ).toBeNull();
  expect(profileForLevel(0, 7)).toBeNull();
  expect(profileForLevel(1, -1)).toBeNull();
  expect(profileForLevel(Number.MAX_SAFE_INTEGER, 7)?.level).toBe(Number.MAX_SAFE_INTEGER);
});
