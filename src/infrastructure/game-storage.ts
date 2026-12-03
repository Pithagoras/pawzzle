import { newGame } from '../application/game';
import type { GameState } from '../application/game';
import { isBoard } from '../domain/board';
import type { PuzzleDefinition } from '../domain/puzzle';

function key(id: string) {
  return `pawzzle.core.${id}`;
}

export function readGame(puzzle: PuzzleDefinition) {
  const fresh = newGame(puzzle.size);
  try {
    const raw = localStorage.getItem(key(puzzle.id));
    if (raw === null) return { state: fresh, readable: true };
    const data: unknown = JSON.parse(raw);
    if (
      typeof data === 'object' &&
      data !== null &&
      'schemaVersion' in data &&
      data.schemaVersion === 1 &&
      'board' in data &&
      isBoard(data.board, puzzle.size) &&
      'errors' in data &&
      typeof data.errors === 'number' &&
      Number.isSafeInteger(data.errors) &&
      data.errors >= 0 &&
      'completed' in data &&
      typeof data.completed === 'boolean' &&
      'lastFailedPawSignature' in data &&
      (data.lastFailedPawSignature === null || typeof data.lastFailedPawSignature === 'string')
    ) {
      const { board, errors, completed, lastFailedPawSignature } = data;
      return { state: { board, errors, completed, lastFailedPawSignature }, readable: true };
    }
  } catch {
    // Keep an unreadable save until the player explicitly resets it.
  }
  return { state: fresh, readable: false };
}

export function writeGame(id: string, state: GameState) {
  localStorage.setItem(key(id), JSON.stringify({ schemaVersion: 1, ...state }));
}
