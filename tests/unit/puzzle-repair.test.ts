import { expect, it } from 'vitest';
import { generatePuzzle } from '../../src/domain/puzzle-generator';
import { orthogonalNeighbors, repairRegions } from '../../src/domain/puzzle-repair';
import { solvePuzzle } from '../../src/domain/puzzle-solver';
import { connectedRegions, enumerateSolutions } from '../fixtures/puzzle-reference';

const ambiguous = {
  size: 4,
  regions: Array.from({ length: 16 }, (_, index) => Math.floor(index / 4)),
};

it('espone due testimoni distinti su richiesta e li omette in una ricerca interrotta', () => {
  const normal = solvePuzzle(ambiguous);
  expect(normal).toMatchObject({ status: 'multiple' });
  expect(normal).not.toHaveProperty('witnesses');
  const result = solvePuzzle(ambiguous, { includeWitnesses: true });
  expect(result.metrics).toEqual(normal.metrics);
  if (result.status !== 'multiple' || !result.witnesses) throw new Error('Testimoni attesi');
  expect(result.witnesses[0]).not.toEqual(result.witnesses[1]);
  const reference = enumerateSolutions(ambiguous.size, ambiguous.regions);
  expect(reference).toEqual(expect.arrayContaining([...result.witnesses]));
  const interrupted = solvePuzzle(ambiguous, {
    includeWitnesses: true,
    maxNodes: result.metrics.exploredNodes - 1,
  });
  expect(interrupted.status).toBe('interrupted');
  expect(interrupted).not.toHaveProperty('witnesses');
});

it('esclude un testimone preservando ancore e connettività, senza rivisitare una mappa', () => {
  const anchors = [1, 7, 8, 14];
  const alternative = [2, 4, 11, 13];
  const seen = new Set([ambiguous.regions.join(',')]);
  let first = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    const regions = [...ambiguous.regions];
    expect(
      repairRegions(
        regions,
        [4, 4, 4, 4],
        anchors,
        [anchors, alternative],
        orthogonalNeighbors(4),
        seen,
        () => 0,
        () => true,
      ),
    ).toBe(true);
    expect(anchors.map((cell) => regions[cell])).toEqual([0, 1, 2, 3]);
    expect(connectedRegions(4, regions)).toBe(true);
    const remaining = enumerateSolutions(4, regions);
    expect(remaining).toContainEqual(anchors);
    expect(remaining).not.toContainEqual(alternative);
    const key = regions.join(',');
    expect(key).not.toBe(first);
    first = key;
  }
  expect(seen.size).toBe(3);
});

const options = {
  size: 10,
  seed: 2000,
  maxCandidates: 1024,
  maxSolverNodes: 50000,
  maxWork: 5000000,
  strategy: 'repair' as const,
};

it('ricertifica indipendentemente un candidato 10×10 riparato e ripete le stesse scelte', () => {
  const result = generatePuzzle(options);
  expect(generatePuzzle({ ...options, strategy: undefined })).toEqual(result);
  expect(result).toMatchObject({
    status: 'success',
    puzzle: { generatorVersion: 2 },
    metrics: { repairsSucceeded: 1, invalid: 0, impossible: 0, solutionMismatch: 0 },
  });
  if (result.status !== 'success') throw new Error('Certificazione attesa');
  const { size, regions, solution } = result.puzzle;
  expect(connectedRegions(size, regions)).toBe(true);
  expect(enumerateSolutions(size, regions)).toEqual([solution]);
  expect(result.metrics.solverCalls).toBe(
    result.metrics.candidatesProduced + result.metrics.repairsAttempted,
  );
});

it('rispetta il limite di riparazioni senza accettare il candidato ambiguo', () => {
  const result = generatePuzzle({ ...options, maxCandidates: 1, maxRepairs: 1 });
  expect(result).toMatchObject({
    status: 'budget-exhausted',
    reason: 'candidates',
    metrics: { solverCalls: 2, repairsAttempted: 1, repairsSucceeded: 0 },
  });
  expect(result).not.toHaveProperty('puzzle');
});

it('mantiene la crescita pesata riproducibile e indipendentemente certificabile', () => {
  const weighted = { ...options, strategy: 'weighted-growth' as const, seed: 2003 };
  const result = generatePuzzle(weighted);
  expect(generatePuzzle(weighted)).toEqual(result);
  expect(result).toMatchObject({
    status: 'success',
    puzzle: { generatorVersion: 3 },
    metrics: { repairsAttempted: 0 },
  });
  if (result.status !== 'success') throw new Error('Certificazione attesa');
  const { size, regions, solution } = result.puzzle;
  expect(connectedRegions(size, regions)).toBe(true);
  expect(enumerateSolutions(size, regions)).toEqual([solution]);
});

it.each([
  ['less-compact', 4],
  ['multi-front', 5],
  ['less-compact-multi-front', 6],
] as const)('certifica e osserva la riparazione della crescita %s', (strategy, version) => {
  const config = { ...options, strategy, size: 8, maxWork: 2000000, maxCandidates: 256 };
  const observed: number[][] = [];
  const result = generatePuzzle({
    ...config,
    observeAcceptedGrowth: (layout) => observed.push([...layout.regions]),
  });
  expect(result).toEqual(generatePuzzle(config));
  if (result.status !== 'success') throw new Error('Certificazione attesa');
  const { size, regions, solution } = result.puzzle;
  expect(result.puzzle.generatorVersion).toBe(version);
  expect(observed).toHaveLength(1);
  expect(connectedRegions(size, observed[0])).toBe(true);
  expect(new Set(solution.map((cell) => observed[0][cell])).size).toBe(size);
  expect(solution.map((cell) => regions[cell])).toEqual(solution.map((cell) => observed[0][cell]));
  expect(enumerateSolutions(size, regions)).toEqual([solution]);
  expect(result.metrics.solverCalls).toBe(
    result.metrics.candidatesProduced + result.metrics.repairsAttempted,
  );
  expect(result.metrics.work).toBeLessThanOrEqual(config.maxWork);
  expect(generatePuzzle({ ...config, maxWork: 1 })).toMatchObject({
    status: 'budget-exhausted',
    reason: 'work',
    metrics: { work: 1 },
  });
  let checks = 0;
  expect(generatePuzzle({ ...config, isCancelled: () => ++checks > 45 })).toMatchObject({
    status: 'cancelled',
    metrics: { accepted: 0 },
  });
});

it('propaga il budget e la cancellazione mentre tenta una riparazione', () => {
  const first = generatePuzzle({ ...options, maxRepairs: 0, maxCandidates: 1 });
  const maxWork = first.metrics.work;
  expect(generatePuzzle({ ...options, maxWork })).toMatchObject({
    status: 'budget-exhausted',
    reason: 'work',
    metrics: { work: maxWork, repairsAttempted: 0 },
  });
  let cancellationRequested = false;
  expect(
    generatePuzzle({ ...options, isCancelled: () => cancellationRequested }, (phase) => {
      if (phase === 'end') cancellationRequested = true;
    }),
  ).toMatchObject({ status: 'cancelled', metrics: { solverCalls: 1, repairsAttempted: 0 } });
});
