import type { Tap } from './gesture';

export const SIZE = 4;
export const STORAGE_KEY = 'pawzzle.spike.board';
export type Cell = 'empty' | 'cross' | 'paw';

export function nextCell(cell: Cell, tap: Tap): Cell {
  if (cell === 'paw') return cell;
  if (tap === 'double') return 'paw';
  return cell === 'empty' ? 'cross' : 'empty';
}

export function loadBoard(raw: string | null): Cell[] {
  const empty: Cell[] = Array(SIZE ** 2).fill('empty');
  if (raw === null) return empty;
  const cells: unknown = JSON.parse(raw);
  if (!Array.isArray(cells) || cells.length !== empty.length ||
    !cells.every((cell) => cell === 'empty' || cell === 'cross' || cell === 'paw')) {
    throw new Error('Invalid demo board');
  }
  return cells;
}
