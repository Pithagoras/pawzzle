export const SIZE = 4;
export type CellState = 'empty' | 'cross' | 'paw' | 'error-cross' | 'revealed-paw';
export type Tap = 'single' | 'double';

export function nextCell(cell: CellState, tap: Tap): CellState {
  if (cell !== 'empty' && cell !== 'cross') return cell;
  if (tap === 'double') return 'paw';
  return cell === 'empty' ? 'cross' : 'empty';
}

export function emptyBoard(size = SIZE): CellState[] {
  return Array<CellState>(size ** 2).fill('empty');
}

export function isBoard(value: unknown, size: number): value is CellState[] {
  return (
    Array.isArray(value) &&
    value.length === size ** 2 &&
    value.every(
      (cell) =>
        cell === 'empty' ||
        cell === 'cross' ||
        cell === 'paw' ||
        cell === 'error-cross' ||
        cell === 'revealed-paw',
    )
  );
}

export function isPaw(cell: CellState) {
  return cell === 'paw' || cell === 'revealed-paw';
}
