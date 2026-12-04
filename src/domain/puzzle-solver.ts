import type { PuzzleLayout } from './puzzle';

export interface SolverOptions {
  maxNodes?: number;
  isCancelled?: () => boolean;
  includeWitnesses?: boolean;
}

export interface SolverMetrics {
  exploredNodes: number;
  solutionCount: number;
  prunedPlacements: number;
}

type Interruption = 'cancelled' | 'node-limit';
type InvalidInput = 'size' | 'regions' | 'max-nodes';

export type SolverResult = { metrics: SolverMetrics } & (
  | { status: 'invalid'; reason: InvalidInput }
  | { status: 'unsatisfiable' }
  | { status: 'unique'; solution: number[] }
  | { status: 'multiple'; witnesses?: readonly [number[], number[]] }
  | { status: 'interrupted'; reason: Interruption }
);

function validRegions(size: number, regions: readonly number[]) {
  if (!Array.isArray(regions) || regions.length !== size ** 2) return false;
  const counts = Array<number>(size).fill(0);
  const seeds = Array<number>(size).fill(-1);
  for (let index = 0; index < regions.length; index++) {
    const region = regions[index];
    if (!Number.isInteger(region) || region < 0 || region >= size) return false;
    counts[region]++;
    seeds[region] = index;
  }

  const visited = new Uint8Array(regions.length);
  for (let region = 0; region < size; region++) {
    const seed = seeds[region];
    if (seed === -1) return false;
    const queue = [seed];
    visited[seed] = 1;
    for (const index of queue) {
      const row = Math.floor(index / size);
      const column = index % size;
      const neighbors = [
        row > 0 ? index - size : -1,
        row + 1 < size ? index + size : -1,
        column > 0 ? index - 1 : -1,
        column + 1 < size ? index + 1 : -1,
      ];
      for (const neighbor of neighbors) {
        if (neighbor >= 0 && regions[neighbor] === region && !visited[neighbor]) {
          visited[neighbor] = 1;
          queue.push(neighbor);
        }
      }
    }
    if (queue.length !== counts[region]) return false;
  }
  return true;
}

export function solvePuzzle(layout: PuzzleLayout, options: SolverOptions = {}): SolverResult {
  const metrics: SolverMetrics = { exploredNodes: 0, solutionCount: 0, prunedPlacements: 0 };
  const size = layout?.size;
  if (!Number.isInteger(size) || size < 1 || size > 11) {
    return { status: 'invalid', reason: 'size', metrics };
  }
  const { regions } = layout;
  if (!validRegions(size, regions)) return { status: 'invalid', reason: 'regions', metrics };
  const { maxNodes, isCancelled, includeWitnesses } = options;
  if (maxNodes !== undefined && (!Number.isSafeInteger(maxNodes) || maxNodes < 0)) {
    return { status: 'invalid', reason: 'max-nodes', metrics };
  }
  const nodeLimit = maxNodes ?? Infinity;
  const paws = Array<number>(size);
  let firstSolution: number[] | undefined;
  let witnesses: [number[], number[]] | undefined;
  let interruption: Interruption | undefined;

  // Return true to stop the entire traversal after interruption or a second solution.
  function search(row: number, columns: number, usedRegions: number, previousColumn: number) {
    if (isCancelled?.()) {
      interruption = 'cancelled';
      return true;
    }
    if (metrics.exploredNodes >= nodeLimit) {
      interruption = 'node-limit';
      return true;
    }
    metrics.exploredNodes++;
    if (row === size) {
      metrics.solutionCount++;
      if (firstSolution) {
        if (includeWitnesses) witnesses = [firstSolution, paws.slice()];
        return true;
      }
      firstSolution = paws.slice();
      return false;
    }

    for (let column = 0; column < size; column++) {
      const index = row * size + column;
      const columnBit = 1 << column;
      const regionBit = 1 << regions[index];
      if (
        columns & columnBit ||
        usedRegions & regionBit ||
        (row > 0 && Math.abs(column - previousColumn) <= 1)
      ) {
        metrics.prunedPlacements++;
        continue;
      }
      paws[row] = index;
      if (search(row + 1, columns | columnBit, usedRegions | regionBit, column)) return true;
    }
    return false;
  }

  search(0, 0, 0, -1);
  if (interruption) return { status: 'interrupted', reason: interruption, metrics };
  if (metrics.solutionCount === 2) {
    return witnesses ? { status: 'multiple', witnesses, metrics } : { status: 'multiple', metrics };
  }
  if (firstSolution) return { status: 'unique', solution: firstSolution, metrics };
  return { status: 'unsatisfiable', metrics };
}
