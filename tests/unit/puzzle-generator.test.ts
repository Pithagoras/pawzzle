import { describe, expect, it } from 'vitest';
import { generatePuzzle, GENERATOR_VERSIONS } from '../../src/domain/puzzle-generator';
import type { GeneratorOptions } from '../../src/domain/puzzle-generator';
import { validateSolution } from '../../src/domain/puzzle';
import { connectedRegions, enumerateSolutions } from '../fixtures/puzzle-reference';

const options: GeneratorOptions = {
  strategy: 'baseline',
  size: 6,
  seed: 0,
  maxCandidates: 1024,
  maxSolverNodes: 50000,
  maxWork: 5000000,
};

function assertCertified(result: ReturnType<typeof generatePuzzle>) {
  expect(result.status).toBe('success');
  if (result.status !== 'success') throw new Error('Generazione riuscita attesa');
  const { puzzle, regionSizes } = result;
  const { size, regions, solution } = puzzle;
  expect(regions).toHaveLength(size ** 2);
  expect([...new Set(regions)].sort((a, b) => a - b)).toEqual(
    Array.from({ length: size }, (_, region) => region),
  );
  expect(connectedRegions(size, regions)).toBe(true);
  expect(enumerateSolutions(size, regions)).toEqual([solution]);
  expect(
    validateSolution(
      puzzle,
      regions.map((_, cell) => (solution.includes(cell) ? 'paw' : 'empty')),
    ).valid,
  ).toBe(true);
  const sizes = Array.from(
    { length: size },
    (_, region) => regions.filter((value) => value === region).length,
  );
  const distribution = Object.fromEntries(
    [...new Set(sizes)].map((count) => [count, sizes.filter((value) => value === count).length]),
  );
  expect(regionSizes).toEqual({ min: Math.min(...sizes), max: Math.max(...sizes), distribution });
  expect(result.metrics).toMatchObject({
    accepted: 1,
    invalid: 0,
    impossible: 0,
    solutionMismatch: 0,
  });
  expect(puzzle.generatorVersion).toBe(GENERATOR_VERSIONS.baseline);
  return puzzle;
}

it.each([
  [6, 0],
  [6, 1],
  [7, 0],
  [8, 0],
  [9, 1],
])('certifica indipendentemente una griglia di lato %i con seed %i', (size, seed) => {
  expect(assertCertified(generatePuzzle({ ...options, size, seed }))).toMatchObject({ size, seed });
});

it('ripete soluzione, layout e metriche e usa seed diversi', () => {
  const result = generatePuzzle(options);
  expect(generatePuzzle(options)).toEqual(result);
  const first = assertCertified(result);
  const second = assertCertified(generatePuzzle({ ...options, seed: 1 }));
  expect(first.regions).not.toEqual(second.regions);
});

it('certifica una griglia 10×10 con un budget esplicito maggiore', () => {
  const result = generatePuzzle({
    ...options,
    size: 10,
    seed: 15,
    maxCandidates: 8192,
    maxWork: 20000000,
  });
  expect(assertCertified(result)).toMatchObject({ size: 10, seed: 15 });
});

describe('limiti del Generator', () => {
  it.each([
    [{ size: 5 }, 'size'],
    [{ size: 11 }, 'size'],
    [{ size: 6.5 }, 'size'],
    [{ seed: -1 }, 'seed'],
    [{ seed: 2 ** 32 }, 'seed'],
    [{ seed: NaN }, 'seed'],
    [{ maxCandidates: -1 }, 'budget'],
    [{ maxSolverNodes: 0.5 }, 'budget'],
    [{ maxWork: Infinity }, 'budget'],
  ] as const)('rifiuta %o', (overrides, reason) => {
    expect(generatePuzzle({ ...options, ...overrides })).toMatchObject({
      status: 'invalid',
      reason,
      metrics: { candidatesProduced: 0, work: 0 },
    });
  });

  it('scarta un candidato ambiguo e si ferma al limite dei candidati', () => {
    expect(generatePuzzle({ ...options, maxCandidates: 1 })).toMatchObject({
      status: 'budget-exhausted',
      reason: 'candidates',
      metrics: { candidatesProduced: 1, ambiguous: 1, accepted: 0 },
    });
  });

  it('scarta tutte le certificazioni parziali senza restituire un puzzle', () => {
    const result = generatePuzzle({ ...options, maxCandidates: 3, maxSolverNodes: 1 });
    expect(result).toMatchObject({
      status: 'budget-exhausted',
      reason: 'candidates',
      metrics: { candidatesProduced: 3, interrupted: 3, solverNodes: 3, accepted: 0 },
    });
    expect(result).not.toHaveProperty('puzzle');
  });

  it('rispetta il budget complessivo sia durante la crescita sia dentro il Solver', () => {
    const build = generatePuzzle({ ...options, maxCandidates: 1, maxSolverNodes: 0 });
    const constructionWork = build.metrics.work;
    for (const maxWork of [0, constructionWork - 1]) {
      expect(generatePuzzle({ ...options, maxWork })).toMatchObject({
        status: 'budget-exhausted',
        reason: 'work',
        metrics: { work: maxWork, candidatesProduced: 0 },
      });
    }
    const maxWork = constructionWork + 1;
    expect(generatePuzzle({ ...options, maxWork })).toMatchObject({
      status: 'budget-exhausted',
      reason: 'work',
      metrics: { work: maxWork, candidatesProduced: 1, solverNodes: 1, interrupted: 1 },
    });
  });

  it('propaga la cancellazione durante costruzione e certificazione', () => {
    let checks = 0;
    expect(generatePuzzle({ ...options, isCancelled: () => checks++ === 4 })).toMatchObject({
      status: 'cancelled',
      reason: 'cancelled',
      metrics: { work: 4, candidatesProduced: 0 },
    });
    let certifying = false;
    const phases: string[] = [];
    const result = generatePuzzle({ ...options, isCancelled: () => certifying }, (phase) => {
      phases.push(phase);
      certifying = phase === 'start';
    });
    expect(phases).toEqual(['start', 'end']);
    expect(result).toMatchObject({
      status: 'cancelled',
      metrics: { candidatesProduced: 1, accepted: 0, interrupted: 1, solverNodes: 0 },
    });
  });

  it('rifiuta il primo candidato ambiguo 10×10 quando il budget è di un tentativo', () => {
    expect(generatePuzzle({ ...options, size: 10, maxCandidates: 1 })).toMatchObject({
      status: 'budget-exhausted',
      reason: 'candidates',
      metrics: { candidatesProduced: 1, ambiguous: 1 },
    });
  });
});
