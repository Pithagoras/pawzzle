export const SIZE = 4;
export type CellState = 'empty' | 'cross' | 'paw';
export type Tap = 'single' | 'double';

export function nextCell(cell: CellState, tap: Tap): CellState {
  if (cell === 'paw') return cell;
  if (tap === 'double') return 'paw';
  return cell === 'empty' ? 'cross' : 'empty';
}

export function emptyBoard(): CellState[] {
  return Array<CellState>(SIZE ** 2).fill('empty');
}
