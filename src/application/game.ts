import { emptyBoard } from '../domain/board';
import type { CellState } from '../domain/board';
import { validateSolution } from '../domain/puzzle';
import type { PuzzleLayout } from '../domain/puzzle';

export interface GameState {
  board: CellState[];
  errors: number;
  completed: boolean;
  lastFailedPawSignature: string | null;
}

export function newGame(size: number): GameState {
  return { board: emptyBoard(size), errors: 0, completed: false, lastFailedPawSignature: null };
}

export function pawIndices(board: readonly CellState[]) {
  return board.flatMap((cell, index) => (cell === 'paw' ? [index] : []));
}

export function verifyGame(puzzle: PuzzleLayout, state: GameState): GameState {
  const paws = pawIndices(state.board);
  if (state.completed || paws.length !== puzzle.size) return state;
  if (validateSolution(puzzle, state.board).valid) return { ...state, completed: true };
  const signature = paws.join(',');
  if (signature === state.lastFailedPawSignature) return state;
  return { ...state, errors: state.errors + 1, lastFailedPawSignature: signature };
}
