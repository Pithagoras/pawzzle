import type { PuzzleLayout } from './puzzle';

export type DeductionCell = 'candidate' | 'excluded' | 'confirmed';
export type UnitKind = 'row' | 'column' | 'region';

export interface LogicalUnit {
  kind: UnitKind;
  index: number;
}

interface Unit extends LogicalUnit {
  cells: readonly number[];
}

export interface DeductionPremises {
  confirmed?: readonly number[];
  certifiedExclusions?: readonly number[];
}

export interface DeductionState {
  readonly cells: readonly DeductionCell[];
  readonly units: readonly Unit[];
  readonly unitIds: readonly (readonly number[])[];
  readonly adjacent: readonly (readonly number[])[];
  readonly size: number;
}

export function createDeductionState(
  layout: PuzzleLayout,
  { confirmed = [], certifiedExclusions = [] }: DeductionPremises = {},
): DeductionState | null {
  const size = layout?.size;
  if (!Number.isInteger(size) || size < 1 || size > 10) return null;
  const { regions } = layout;
  if (!Array.isArray(regions) || regions.length !== size ** 2) return null;

  const kinds: UnitKind[] = ['row', 'column', 'region'];
  const units = kinds.flatMap((kind) =>
    Array.from({ length: size }, (_, index) => ({ kind, index, cells: [] as number[] })),
  );
  const unitIds: number[][] = [];
  const adjacent: number[][] = [];
  const orthogonal: number[][] = [];
  for (let cell = 0; cell < regions.length; cell++) {
    const region = regions[cell];
    if (!Number.isInteger(region) || region < 0 || region >= size) return null;
    const row = Math.floor(cell / size);
    const column = cell % size;
    const memberships = [row, size + column, 2 * size + region];
    unitIds.push(memberships);
    for (const id of memberships) units[id].cells.push(cell);
    const nearby: number[] = [];
    const edges: number[] = [];
    for (let y = Math.max(0, row - 1); y <= Math.min(size - 1, row + 1); y++) {
      for (let x = Math.max(0, column - 1); x <= Math.min(size - 1, column + 1); x++) {
        if (x === column && y === row) continue;
        const neighbor = y * size + x;
        nearby.push(neighbor);
        if (x === column || y === row) edges.push(neighbor);
      }
    }
    adjacent.push(nearby);
    orthogonal.push(edges);
  }
  for (const { index, cells } of units.slice(2 * size)) {
    if (!cells.length) return null;
    const visited = new Set([cells[0]]);
    for (const cell of visited) {
      for (const neighbor of orthogonal[cell]) {
        if (regions[neighbor] === index) visited.add(neighbor);
      }
    }
    if (visited.size !== cells.length) return null;
  }

  const cells = Array<DeductionCell>(regions.length).fill('candidate');
  for (const [indices, value] of [
    [confirmed, 'confirmed'],
    [certifiedExclusions, 'excluded'],
  ] as const) {
    if (!Array.isArray(indices)) return null;
    for (const index of indices) {
      if (!Number.isInteger(index) || cells[index] !== 'candidate') return null;
      cells[index] = value;
    }
  }
  return { size, units, unitIds, adjacent, cells };
}

export type DeductionConflict =
  | { kind: 'empty-unit'; unit: LogicalUnit; cells: readonly number[] }
  | { kind: 'multiple-in-unit'; unit: LogicalUnit; cells: readonly number[] }
  | { kind: 'adjacent-paws'; cells: readonly number[] };

export function findConflict(state: DeductionState): DeductionConflict | null {
  for (const { kind, index, cells } of state.units) {
    let first = -1;
    let candidate = false;
    for (const cell of cells) {
      if (state.cells[cell] === 'candidate') candidate = true;
      if (state.cells[cell] === 'confirmed') {
        if (first !== -1)
          return { kind: 'multiple-in-unit', unit: { kind, index }, cells: [first, cell] };
        first = cell;
      }
    }
    if (first === -1 && !candidate) return { kind: 'empty-unit', unit: { kind, index }, cells };
  }
  for (let cell = 0; cell < state.cells.length; cell++) {
    if (state.cells[cell] !== 'confirmed') continue;
    const neighbor = state.adjacent[cell].find(
      (other) => other > cell && state.cells[other] === 'confirmed',
    );
    if (neighbor !== undefined) return { kind: 'adjacent-paws', cells: [cell, neighbor] };
  }
  return null;
}
