import { gameStatus, newGame } from '../application/game';
import type { GameState } from '../application/game';
import type { TrialState } from '../application/trial';
import { isBoard } from '../domain/board';
import type { CellState } from '../domain/board';
import { INITIAL_LIVES } from '../domain/puzzle';
import type { PuzzleDefinition } from '../domain/puzzle';

function legacyKey(id: string) {
  return `pawzzle.core.${id}`;
}

function key(id: string, version: 2 | 3) {
  return `${legacyKey(id)}.v${version}`;
}

type GameLoad =
  | { kind: 'ready' | 'unreadable'; state: GameState; trial: TrialState | null }
  | { kind: 'migrated'; state: GameState; trial: null; converted: number };

function record(raw: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid save');
  return parsed as Record<string, unknown>;
}

function validErrors(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function validTrial(value: unknown, board: CellState[], size: number): value is TrialState {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('workingBoard' in value) ||
    !('undoHistory' in value) ||
    !Array.isArray(value.undoHistory)
  ) {
    return false;
  }
  function validWorkingBoard(candidate: unknown) {
    return (
      isBoard(candidate, size) &&
      candidate.every((cell, index) => {
        const current = board[index];
        if (current === 'error-cross' || current === 'revealed-paw') return cell === current;
        return cell !== 'error-cross' && cell !== 'revealed-paw';
      })
    );
  }
  return validWorkingBoard(value.workingBoard) && value.undoHistory.every(validWorkingBoard);
}

export function parseGame(
  data: Record<string, unknown>,
  puzzle: PuzzleDefinition,
): { kind: 'ready'; state: GameState; trial: TrialState | null } | null {
  const { board, errors, lives, status, trial } = data;
  if (
    isBoard(board, puzzle.size) &&
    validErrors(errors) &&
    typeof lives === 'number' &&
    Number.isInteger(lives) &&
    lives >= 0 &&
    lives <= INITIAL_LIVES &&
    (status === 'playing' || status === 'won' || status === 'lost') &&
    status === gameStatus(puzzle.size, board, lives) &&
    // Migrated error crosses can outnumber the lives spent in this game.
    board.filter((cell) => cell === 'error-cross').length >= INITIAL_LIVES - lives &&
    errors >= INITIAL_LIVES - lives &&
    board.every((cell, index) => {
      if (cell === 'paw' || cell === 'revealed-paw') return puzzle.solution.includes(index);
      if (cell === 'error-cross') return !puzzle.solution.includes(index);
      return true;
    }) &&
    (trial === null || (status === 'playing' && validTrial(trial, board, puzzle.size)))
  ) {
    return { kind: 'ready' as const, state: { board, errors, lives, status }, trial };
  }
  return null;
}

export function hasLegacyGame(id: string, storage: Pick<Storage, 'getItem'>) {
  return [key(id, 3), key(id, 2), legacyKey(id)].some((name) => storage.getItem(name) !== null);
}

export function readGame(puzzle: PuzzleDefinition, storage?: Pick<Storage, 'getItem'>): GameLoad {
  const fresh = newGame(puzzle.size);
  const unreadable = { kind: 'unreadable', state: fresh, trial: null } as const;
  try {
    const source = storage ?? localStorage;
    const current = source.getItem(key(puzzle.id, 3));
    const raw = current ?? source.getItem(key(puzzle.id, 2));
    if (raw !== null) {
      const data = record(raw);
      if (data.schemaVersion !== (current === null ? 2 : 3)) return unreadable;
      return (
        parseGame({ ...data, trial: current === null ? null : data.trial }, puzzle) ?? unreadable
      );
    }

    const legacy = source.getItem(legacyKey(puzzle.id));
    if (legacy === null) return { kind: 'ready', state: fresh, trial: null };
    const { schemaVersion, board, errors, completed, lastFailedPawSignature } = record(legacy);
    if (
      schemaVersion === 1 &&
      isBoard(board, puzzle.size) &&
      validErrors(errors) &&
      typeof completed === 'boolean' &&
      (typeof lastFailedPawSignature === 'string' || lastFailedPawSignature === null) &&
      board.every((cell) => cell === 'empty' || cell === 'cross' || cell === 'paw')
    ) {
      let converted = 0;
      const migrated = board.map((cell, index) => {
        if (cell !== 'paw' || puzzle.solution.includes(index)) return cell;
        converted++;
        return 'error-cross';
      });
      return {
        kind: 'migrated',
        converted,
        trial: null,
        state: {
          ...fresh,
          board: migrated,
          errors,
          status: gameStatus(puzzle.size, migrated, fresh.lives),
        },
      };
    }
  } catch {
    // Keep an unreadable save until the player explicitly resets it.
  }
  return unreadable;
}

export function writeGame(
  id: string,
  state: GameState,
  trial: TrialState | null,
  storage?: Pick<Storage, 'setItem'>,
) {
  (storage ?? localStorage).setItem(
    key(id, 3),
    JSON.stringify({ schemaVersion: 3, ...state, trial }),
  );
}
