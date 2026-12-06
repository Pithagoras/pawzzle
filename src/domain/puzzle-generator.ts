import type { PuzzleLayout } from './puzzle';
import { orthogonalNeighbors, repairRegions } from './puzzle-repair';
import { solvePuzzle } from './puzzle-solver';
import { experimentalGrowth } from './experimental-growth';
import type { GeometryStrength } from './experimental-growth';

export const GENERATOR_VERSION = 2;
export const GENERATOR_VERSIONS = {
  baseline: 1,
  repair: GENERATOR_VERSION,
  'weighted-growth': 3,
  'less-compact': 4,
  'multi-front': 5,
  'less-compact-multi-front': 6,
} as const;
export type GeneratorStrategy = keyof typeof GENERATOR_VERSIONS;

export interface GeneratorOptions {
  size: number;
  seed: number;
  maxCandidates: number;
  maxSolverNodes: number;
  maxWork: number;
  strategy?: GeneratorStrategy;
  maxRepairs?: number;
  geometryStrength?: GeometryStrength;
  observeAcceptedGrowth?: (layout: PuzzleLayout) => void;
  isCancelled?: () => boolean;
}

export interface GeneratorMetrics {
  candidatesProduced: number;
  accepted: number;
  ambiguous: number;
  interrupted: number;
  invalid: number;
  impossible: number;
  solutionMismatch: number;
  solverCalls: number;
  solverNodes: number;
  repairsAttempted: number;
  repairsSucceeded: number;
  work: number;
}

export interface GeneratedPuzzle extends PuzzleLayout {
  seed: number;
  generatorVersion: number;
  solution: number[];
}

export type GeneratorResult = { metrics: GeneratorMetrics } & (
  | {
      status: 'success';
      puzzle: GeneratedPuzzle;
      regionSizes: { min: number; max: number; distribution: Record<number, number> };
    }
  | { status: 'invalid'; reason: 'size' | 'seed' | 'budget' | 'strategy' }
  | { status: 'budget-exhausted'; reason: 'candidates' | 'work' }
  | { status: 'cancelled'; reason: 'cancelled' }
);

function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };
}

function placePaws(size: number, random: () => number, spend: () => boolean) {
  const solution = Array<number>(size);
  let stopped = false;
  function search(row: number, occupied: number, previous: number): boolean {
    if (!spend()) {
      stopped = true;
      return false;
    }
    if (row === size) return true;
    const order = Array.from({ length: size }, (_, column) => column);
    for (let index = size - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1));
      [order[index], order[other]] = [order[other], order[index]];
    }
    for (const column of order) {
      const bit = 1 << column;
      if (occupied & bit || (row > 0 && Math.abs(column - previous) <= 1)) continue;
      solution[row] = row * size + column;
      if (search(row + 1, occupied | bit, column)) return true;
      if (stopped) return false;
    }
    return false;
  }
  return search(0, 0, -1) ? solution : undefined;
}

function growRegions(
  size: number,
  solution: number[],
  random: () => number,
  spend: () => boolean,
  weighted: boolean,
  strategy: GeneratorStrategy,
  strength: GeometryStrength,
) {
  const regions = Array<number>(size ** 2).fill(-1);
  const sizes = Array<number>(size).fill(1);
  const frontier: { cell: number; region: number }[] = [];
  const rates = weighted ? solution.map(() => (1 + Math.floor(random() * 4)) / 4) : undefined;
  const suppressBlocks = strategy === 'less-compact' || strategy === 'less-compact-multi-front';
  const multipleFronts = strategy === 'multi-front' || strategy === 'less-compact-multi-front';
  const geometry =
    suppressBlocks || multipleFronts
      ? experimentalGrowth(size, regions, solution, suppressBlocks, multipleFronts, strength)
      : undefined;
  function addNeighbors(cell: number, region: number) {
    const column = cell % size;
    for (const neighbor of [
      cell - size,
      cell + size,
      column > 0 ? cell - 1 : -1,
      column + 1 < size ? cell + 1 : -1,
    ]) {
      if (regions[neighbor] === -1) frontier.push({ cell: neighbor, region });
    }
  }
  solution.forEach((cell, region) => (regions[cell] = region));
  solution.forEach((cell, region) => addNeighbors(cell, region));
  for (let unassigned = regions.length - size; unassigned > 0;) {
    if (!spend()) return;
    const index = Math.floor(random() * frontier.length);
    const { cell, region } = frontier[index];
    if (rates && regions[cell] === -1 && random() >= rates[region]) continue;
    if (geometry && regions[cell] === -1 && random() >= geometry.probability(cell, region))
      continue;
    frontier[index] = frontier[frontier.length - 1];
    frontier.pop();
    if (regions[cell] !== -1) continue;
    regions[cell] = region;
    geometry?.placed(cell, region);
    sizes[region]++;
    unassigned--;
    addNeighbors(cell, region);
  }
  return { regions, sizes };
}

export function generatePuzzle(
  {
    size,
    seed,
    maxCandidates,
    maxSolverNodes,
    maxWork,
    strategy = 'repair',
    maxRepairs = 64,
    geometryStrength = 1,
    observeAcceptedGrowth,
    isCancelled,
  }: GeneratorOptions,
  observeCertification?: (phase: 'start' | 'end') => void,
): GeneratorResult {
  const metrics: GeneratorMetrics = {
    candidatesProduced: 0,
    accepted: 0,
    ambiguous: 0,
    interrupted: 0,
    invalid: 0,
    impossible: 0,
    solutionMismatch: 0,
    solverCalls: 0,
    solverNodes: 0,
    repairsAttempted: 0,
    repairsSucceeded: 0,
    work: 0,
  };
  if (!Number.isInteger(size) || size < 6 || size > 10) {
    return { status: 'invalid', reason: 'size', metrics };
  }
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    return { status: 'invalid', reason: 'seed', metrics };
  }
  if (
    ![maxCandidates, maxSolverNodes, maxWork, maxRepairs].every(
      (limit) => Number.isSafeInteger(limit) && limit >= 0,
    )
  ) {
    return { status: 'invalid', reason: 'budget', metrics };
  }
  if (
    !Object.hasOwn(GENERATOR_VERSIONS, strategy) ||
    (geometryStrength !== 1 && geometryStrength !== 2)
  ) {
    return { status: 'invalid', reason: 'strategy', metrics };
  }
  const neighbors =
    strategy !== 'baseline' && strategy !== 'weighted-growth' && maxRepairs > 0
      ? orthogonalNeighbors(size)
      : undefined;
  const random = mulberry32(seed);
  let cancelled = false;
  function checkCancellation() {
    cancelled ||= isCancelled?.() ?? false;
    return cancelled;
  }
  function spend() {
    if (checkCancellation() || metrics.work >= maxWork) return false;
    metrics.work++;
    return true;
  }
  function stop(): GeneratorResult {
    if (cancelled) return { status: 'cancelled', reason: 'cancelled', metrics };
    return {
      status: 'budget-exhausted',
      reason: metrics.work >= maxWork ? 'work' : 'candidates',
      metrics,
    };
  }

  for (let attempt = 0; attempt < maxCandidates; attempt++) {
    const solution = placePaws(size, random, spend);
    if (!solution) return stop();
    const grown = growRegions(
      size,
      solution,
      random,
      spend,
      strategy === 'weighted-growth',
      strategy,
      geometryStrength,
    );
    if (!grown) return stop();
    const { regions, sizes } = grown;
    const beforeRepair = observeAcceptedGrowth && [...regions];
    metrics.candidatesProduced++;
    const seen = neighbors ? new Set([regions.join(',')]) : undefined;

    for (let repairs = 0; repairs <= maxRepairs; repairs++) {
      metrics.solverCalls++;
      observeCertification?.('start');
      const result = solvePuzzle(
        { size, regions },
        {
          maxNodes: Math.min(maxSolverNodes, maxWork - metrics.work),
          isCancelled: checkCancellation,
          includeWitnesses: neighbors !== undefined,
        },
      );
      observeCertification?.('end');
      metrics.solverNodes += result.metrics.exploredNodes;
      metrics.work += result.metrics.exploredNodes;
      switch (result.status) {
        case 'multiple':
          metrics.ambiguous++;
          if (
            repairs < maxRepairs &&
            neighbors &&
            seen &&
            result.witnesses &&
            repairRegions(
              regions,
              sizes,
              solution,
              result.witnesses,
              neighbors,
              seen,
              random,
              spend,
            )
          ) {
            metrics.repairsAttempted++;
            continue;
          }
          if (cancelled || metrics.work === maxWork) return stop();
          break;
        case 'interrupted':
          metrics.interrupted++;
          if (cancelled || metrics.work === maxWork) return stop();
          break;
        case 'invalid':
          metrics.invalid++;
          break;
        case 'unsatisfiable':
          metrics.impossible++;
          break;
        case 'unique': {
          if (!result.solution.every((cell, row) => cell === solution[row])) {
            metrics.solutionMismatch++;
            break;
          }
          const distribution: Record<number, number> = {};
          for (const count of sizes) distribution[count] = (distribution[count] ?? 0) + 1;
          metrics.accepted++;
          if (repairs > 0) metrics.repairsSucceeded++;
          if (beforeRepair) observeAcceptedGrowth?.({ size, regions: beforeRepair });
          return {
            status: 'success',
            puzzle: {
              size,
              regions,
              solution,
              seed,
              generatorVersion: GENERATOR_VERSIONS[strategy],
            },
            regionSizes: { min: Math.min(...sizes), max: Math.max(...sizes), distribution },
            metrics,
          };
        }
      }
      break;
    }
  }
  checkCancellation();
  return stop();
}
