import { emptyBoard, isPaw, nextCell } from '../domain/board';
import type { CellState, Tap } from '../domain/board';
import { INITIAL_LIVES } from '../domain/puzzle';
import type { PuzzleDefinition } from '../domain/puzzle';

export interface GameState {
  board: CellState[];
  errors: number;
  lives: number;
  status: 'playing' | 'won' | 'lost';
}

export function newGame(size: number): GameState {
  return { board: emptyBoard(size), errors: 0, lives: INITIAL_LIVES, status: 'playing' };
}

export function countPaws(board: readonly CellState[]) {
  return board.filter(isPaw).length;
}

export function gameStatus(
  size: number,
  board: readonly CellState[],
  lives: number,
): GameState['status'] {
  if (lives === 0) return 'lost';
  return countPaws(board) === size ? 'won' : 'playing';
}

export function resolveMove(
  size: number,
  { board, lives, errors }: Omit<GameState, 'status'>,
): GameState {
  const status = gameStatus(size, board, lives);
  return {
    board: status === 'won' ? board.map((cell) => (cell === 'empty' ? 'cross' : cell)) : board,
    lives,
    errors,
    status,
  };
}

export function playTap(
  puzzle: PuzzleDefinition,
  state: GameState,
  index: number,
  tap: Tap,
): GameState {
  if (state.status !== 'playing') return state;
  const current = state.board[index];
  if (current === undefined) return state;
  const next = nextCell(current, tap);
  if (next === current) return state;

  const wrongPaw = next === 'paw' && !puzzle.solution.includes(index);
  const board = [...state.board];
  board[index] = wrongPaw ? 'error-cross' : next;
  const lives = state.lives - Number(wrongPaw);
  return resolveMove(puzzle.size, {
    board,
    lives,
    errors: state.errors + Number(wrongPaw),
  });
}
