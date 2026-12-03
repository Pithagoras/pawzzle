import { nextCell } from '../domain/board';
import type { CellState, Tap } from '../domain/board';
import type { PuzzleDefinition } from '../domain/puzzle';
import { gameStatus } from './game';
import type { GameState } from './game';

export interface TrialState {
  workingBoard: CellState[];
  undoHistory: CellState[][];
}

export function startTrial(game: GameState): TrialState | null {
  return game.status === 'playing' ? { workingBoard: [...game.board], undoHistory: [] } : null;
}

export function changeTrialBoard(trial: TrialState, workingBoard: CellState[], extendMove = false) {
  if (workingBoard.every((cell, index) => cell === trial.workingBoard[index])) return trial;
  const previous = extendMove ? trial.undoHistory.at(-1) : undefined;
  const undoHistory = previous
    ? workingBoard.every((cell, index) => cell === previous[index])
      ? trial.undoHistory.slice(0, -1)
      : trial.undoHistory
    : [...trial.undoHistory, trial.workingBoard];
  return { workingBoard, undoHistory };
}

export function tapTrial(trial: TrialState, index: number, tap: Tap, extendMove = false) {
  const current = trial.workingBoard[index];
  if (current === undefined) return trial;
  const next = current === 'paw' && tap === 'single' ? 'empty' : nextCell(current, tap);
  if (next === current) return trial;
  const workingBoard = [...trial.workingBoard];
  workingBoard[index] = next;
  return changeTrialBoard(trial, workingBoard, extendMove);
}

export function undoTrial(trial: TrialState) {
  const previous = trial.undoHistory.at(-1);
  if (!previous) return trial;
  return { workingBoard: previous, undoHistory: trial.undoHistory.slice(0, -1) };
}

export function confirmTrial(
  puzzle: PuzzleDefinition,
  game: GameState,
  trial: TrialState,
): GameState {
  if (game.status !== 'playing') return game;
  let errors = 0;
  const board = trial.workingBoard.map((cell, index) => {
    if (cell !== 'paw' || puzzle.solution.includes(index)) return cell;
    errors++;
    return 'error-cross';
  });
  const lives = Math.max(0, game.lives - errors);
  return {
    board,
    lives,
    errors: game.errors + errors,
    status: gameStatus(puzzle.size, board, lives),
  };
}
