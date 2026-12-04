import { describe, expect, it, vi } from 'vitest';
import type { PuzzleLayout } from '../../src/domain/puzzle';
import { validateSolution } from '../../src/domain/puzzle';
import { solvePuzzle } from '../../src/domain/puzzle-solver';

const unique: PuzzleLayout = {
  size: 4,
  regions: [0, 0, 1, 1, 2, 0, 1, 1, 2, 3, 3, 3, 2, 2, 3, 3],
};
const impossible: PuzzleLayout = {
  size: 4,
  regions: [0, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3],
};

function rowRegions(size: number): PuzzleLayout {
  return {
    size,
    regions: Array.from({ length: size ** 2 }, (_, index) => Math.floor(index / size)),
  };
}

function referenceSolutions({ size, regions }: PuzzleLayout) {
  function permutations(columns: number[]): number[][] {
    if (columns.length === 0) return [[]];
    return columns.flatMap((column) =>
      permutations(columns.filter((other) => other !== column)).map((tail) => [column, ...tail]),
    );
  }
  return permutations(Array.from({ length: size }, (_, column) => column))
    .filter((columns) =>
      columns.every((column, row) => row === 0 || Math.abs(column - columns[row - 1]) > 1),
    )
    .map((columns) => columns.map((column, row) => row * size + column))
    .filter((paws) => new Set(paws.map((index) => regions[index])).size === size);
}

describe('validazione del Solver', () => {
  it.each([0, -1, 4.5, 12, Infinity, NaN])('rifiuta la dimensione %s', (size) => {
    expect(solvePuzzle({ size, regions: [] })).toMatchObject({ status: 'invalid', reason: 'size' });
  });

  it.each([
    ['lunghezza errata', [0, 1, 1]],
    ['etichetta fuori intervallo', [0, 0, 1, 2]],
    ['etichetta negativa', [0, 0, 1, -1]],
    ['etichetta frazionaria', [0, 0, 1, 0.5]],
    ['regione mancante', [0, 0, 0, 0]],
    ['regione disconnessa', [0, 1, 1, 0]],
    ['celle mancanti', Array<number>(4)],
  ] as const)('rifiuta una mappa con %s', (_, regions) => {
    expect(solvePuzzle({ size: 2, regions })).toMatchObject({
      status: 'invalid',
      reason: 'regions',
    });
  });

  it.each([-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    'rifiuta il budget %s',
    (maxNodes) => {
      expect(solvePuzzle(unique, { maxNodes })).toMatchObject({
        status: 'invalid',
        reason: 'max-nodes',
      });
    },
  );
});

it('certifica una sola soluzione che rispetta ogni vincolo, ignorando quella dichiarata', () => {
  const layout = { ...unique, solution: [0, 1, 2, 3] };
  const result = solvePuzzle(layout);
  expect(referenceSolutions(layout)).toEqual([[1, 7, 8, 14]]);
  expect(result).toMatchObject({ status: 'unique', solution: [1, 7, 8, 14] });
  if (result.status !== 'unique') throw new Error('Certificazione attesa');
  const board = layout.regions.map((_, index) =>
    result.solution.includes(index) ? 'paw' : 'empty',
  );
  expect(validateSolution(layout, board).valid).toBe(true);
});

it('distingue un layout valido ma impossibile da un input non valido', () => {
  expect(referenceSolutions(impossible)).toEqual([]);
  expect(solvePuzzle(impossible)).toMatchObject({
    status: 'unsatisfiable',
    metrics: { solutionCount: 0 },
  });
});

it('si ferma alla seconda soluzione anche se ne esistono altre', () => {
  const ambiguous = rowRegions(5);
  expect(referenceSolutions(ambiguous).length).toBeGreaterThan(2);
  const isCancelled = vi.fn(() => false);
  const result = solvePuzzle(ambiguous, { isCancelled });
  expect(result).toMatchObject({ status: 'multiple', metrics: { solutionCount: 2 } });
  expect(isCancelled).toHaveBeenCalledTimes(result.metrics.exploredNodes);
  const beforeSecond = solvePuzzle(ambiguous, { maxNodes: result.metrics.exploredNodes - 1 });
  expect(beforeSecond).toMatchObject({
    status: 'interrupted',
    reason: 'node-limit',
    metrics: { solutionCount: 1 },
  });
  expect(solvePuzzle(ambiguous, { maxNodes: result.metrics.exploredNodes })).toEqual(result);
});

it('rispetta cancellazione e budget anche prima della radice', () => {
  expect(solvePuzzle(unique, { isCancelled: () => true })).toMatchObject({
    status: 'interrupted',
    reason: 'cancelled',
    metrics: { exploredNodes: 0, solutionCount: 0 },
  });
  expect(solvePuzzle(unique, { maxNodes: 0 })).toMatchObject({
    status: 'interrupted',
    reason: 'node-limit',
    metrics: { exploredNodes: 0, solutionCount: 0 },
  });
});

it('non certifica dopo la prima soluzione se restano rami da visitare', () => {
  const complete = solvePuzzle(unique);
  const maxNodes = complete.metrics.exploredNodes - 1;
  const partial = solvePuzzle(unique, { maxNodes });
  expect(partial).toMatchObject({
    status: 'interrupted',
    reason: 'node-limit',
    metrics: { exploredNodes: maxNodes, solutionCount: 1 },
  });
  expect(solvePuzzle(unique, { maxNodes })).toEqual(partial);
  let checks = 0;
  expect(solvePuzzle(unique, { isCancelled: () => checks++ === maxNodes })).toEqual({
    ...partial,
    reason: 'cancelled',
  });
  expect(solvePuzzle(unique, { maxNodes: maxNodes + 1 })).toEqual(complete);
});

it.each([6, 7, 8, 9, 10, 11])('risolve in modo deterministico una griglia di lato %i', (size) => {
  const layout = rowRegions(size);
  const result = solvePuzzle(layout);
  expect(result).toMatchObject({ status: 'multiple', metrics: { solutionCount: 2 } });
  expect(result.metrics.prunedPlacements).toBeGreaterThan(0);
  expect(solvePuzzle(layout)).toEqual(result);
});
