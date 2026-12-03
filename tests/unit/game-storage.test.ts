import { describe, expect, it } from 'vitest';
import { newGame, playTap } from '../../src/application/game';
import { firstPuzzle } from '../../src/data/first-puzzle';
import { INITIAL_LIVES } from '../../src/domain/puzzle';
import { readGame, writeGame } from '../../src/infrastructure/game-storage';

const legacyKey = `pawzzle.core.${firstPuzzle.id}`;

function memory(initial: [string, string][] = []) {
  const items = new Map(initial);
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      items.set(key, value);
    },
  };
}

describe('compatibilità del salvataggio F1', () => {
  it('migra senza penalità, conserva l’originale e dà precedenza a v2', () => {
    const board = newGame(6).board;
    board[0] = 'paw';
    board[1] = 'paw';
    board[2] = 'cross';
    const raw = JSON.stringify({
      schemaVersion: 1,
      board,
      errors: 5,
      completed: false,
      lastFailedPawSignature: '0,1',
    });
    const storage = memory([[legacyKey, raw]]);
    const migrated = readGame(firstPuzzle, storage);
    expect(migrated).toMatchObject({
      kind: 'migrated',
      converted: 1,
      state: { lives: INITIAL_LIVES, errors: 5, status: 'playing' },
    });
    expect(migrated.state.board.slice(0, 3)).toEqual(['paw', 'error-cross', 'cross']);
    writeGame(firstPuzzle.id, migrated.state, storage);
    expect(storage.getItem(legacyKey)).toBe(raw);
    const restored = readGame(firstPuzzle, storage);
    expect(restored).toEqual({ kind: 'ready', state: migrated.state });
    expect(playTap(firstPuzzle, restored.state, 1, 'single')).toBe(restored.state);
    expect(playTap(firstPuzzle, restored.state, 1, 'double')).toBe(restored.state);
    const next = playTap(firstPuzzle, restored.state, 3, 'double');
    expect(next).toMatchObject({ lives: INITIAL_LIVES - 1, errors: 6 });
    writeGame(firstPuzzle.id, next, storage);
    expect(readGame(firstPuzzle, storage)).toEqual({ kind: 'ready', state: next });
    writeGame(firstPuzzle.id, newGame(6), storage);
    expect(readGame(firstPuzzle, storage).state).toEqual(newGame(6));
  });

  it('ripristina v2 senza applicare di nuovo gli errori', () => {
    const storage = memory();
    const state = playTap(firstPuzzle, playTap(firstPuzzle, newGame(6), 0, 'double'), 1, 'double');
    writeGame(firstPuzzle.id, state, storage);
    const restored = readGame(firstPuzzle, storage);
    expect(restored).toEqual({ kind: 'ready', state });
    expect(playTap(firstPuzzle, restored.state, 1, 'double')).toBe(restored.state);
  });

  it('preserva un formato v2 incompatibile senza tornare al salvataggio legacy', () => {
    const raw = JSON.stringify({ schemaVersion: 3 });
    const storage = memory([[`${legacyKey}.v2`, raw]]);
    expect(readGame(firstPuzzle, storage)).toEqual({ kind: 'unreadable', state: newGame(6) });
    expect(storage.getItem(`${legacyKey}.v2`)).toBe(raw);
  });
});
