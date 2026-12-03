import { isBoard } from './board';
import type { CellState } from './board';

export interface PuzzleLayout {
  size: number;
  regions: readonly number[];
}

export interface PuzzleDefinition extends PuzzleLayout {
  id: string;
  difficulty: 'BEGINNER' | 'EASY' | 'MEDIUM' | 'HARD';
  solution: readonly number[];
}

export function validateSolution({ size, regions }: PuzzleLayout, board: readonly CellState[]) {
  const violations = new Set<'board' | 'row' | 'column' | 'region' | 'adjacency'>();
  if (!isBoard(board, size)) {
    violations.add('board');
    return { valid: false, violations };
  }
  const rows = Array<number>(size).fill(0);
  const columns = Array<number>(size).fill(0);
  const regionCounts = Array<number>(size).fill(0);
  for (let index = 0; index < board.length; index++) {
    if (board[index] !== 'paw') continue;
    const row = Math.floor(index / size);
    const column = index % size;
    rows[row]++;
    columns[column]++;
    regionCounts[regions[index]]++;
    if (
      (column + 1 < size && board[index + 1] === 'paw') ||
      (row + 1 < size &&
        [-1, 0, 1].some(
          (offset) =>
            column + offset >= 0 &&
            column + offset < size &&
            board[index + size + offset] === 'paw',
        ))
    ) {
      violations.add('adjacency');
    }
  }
  if (rows.some((count) => count !== 1)) violations.add('row');
  if (columns.some((count) => count !== 1)) violations.add('column');
  if (regionCounts.some((count) => count !== 1)) violations.add('region');
  return { valid: violations.size === 0, violations };
}
