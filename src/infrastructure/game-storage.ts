import { gameStatus, newGame } from '../application/game';
import type { GameState } from '../application/game';
import { isBoard } from '../domain/board';
import { INITIAL_LIVES } from '../domain/puzzle';
import type { PuzzleDefinition } from '../domain/puzzle';

function legacyKey(id: string) {
  return `pawzzle.core.${id}`;
}

function key(id: string) {
  return `${legacyKey(id)}.v2`;
}

type GameLoad =
  | { kind: 'ready' | 'unreadable'; state: GameState }
  | { kind: 'migrated'; state: GameState; converted: number };

function record(raw: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid save');
  return parsed as Record<string, unknown>;
}

function validErrors(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function readGame(puzzle: PuzzleDefinition, storage?: Pick<Storage, 'getItem'>): GameLoad {
  const fresh = newGame(puzzle.size);
  try {
    const source = storage ?? localStorage;
    const raw = source.getItem(key(puzzle.id));
    if (raw !== null) {
      const { schemaVersion, board, errors, lives, status } = record(raw);
      if (
        schemaVersion === 2 &&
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
          if (cell === 'paw') return puzzle.solution.includes(index);
          if (cell === 'error-cross') return !puzzle.solution.includes(index);
          return cell !== 'revealed-paw';
        })
      ) {
        return { kind: 'ready', state: { board, errors, lives, status } };
      }
      return { kind: 'unreadable', state: fresh };
    }

    const legacy = source.getItem(legacyKey(puzzle.id));
    if (legacy === null) return { kind: 'ready', state: fresh };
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
  return { kind: 'unreadable', state: fresh };
}

export function writeGame(id: string, state: GameState, storage?: Pick<Storage, 'setItem'>) {
  (storage ?? localStorage).setItem(key(id), JSON.stringify({ schemaVersion: 2, ...state }));
}
