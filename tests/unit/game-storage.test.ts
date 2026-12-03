import { describe, expect, it } from 'vitest';
import { newGame, playTap } from '../../src/application/game';
import { firstPuzzle } from '../../src/data/first-puzzle';
import { INITIAL_LIVES } from '../../src/domain/puzzle';
import { readGame, writeGame } from '../../src/infrastructure/game-storage';
import { startTrial, tapTrial } from '../../src/application/trial';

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
  it('legge v2 con precedenza su v1 e ripristina lo stato ipotetico in v3', () => {
    const game = playTap(firstPuzzle, newGame(6), 1, 'double');
    const raw = JSON.stringify({ schemaVersion: 2, ...game });
    const storage = memory([
      [legacyKey, '{}'],
      [`${legacyKey}.v2`, raw],
    ]);
    expect(readGame(firstPuzzle, storage)).toEqual({ kind: 'ready', state: game, trial: null });
    const trial = tapTrial(startTrial(game)!, 2, 'double');
    writeGame(firstPuzzle.id, game, trial, storage);
    expect(readGame(firstPuzzle, storage)).toEqual({ kind: 'ready', state: game, trial });
    expect(storage.getItem(`${legacyKey}.v2`)).toBe(raw);
  });

  it('rifiuta una cronologia incompatibile che modificherebbe una croce di errore', () => {
    const game = playTap(firstPuzzle, newGame(6), 1, 'double');
    const trial = startTrial(game)!;
    trial.undoHistory.push(newGame(6).board);
    const storage = memory();
    writeGame(firstPuzzle.id, game, trial, storage);
    expect(readGame(firstPuzzle, storage).kind).toBe('unreadable');
  });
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
    writeGame(firstPuzzle.id, migrated.state, null, storage);
    expect(storage.getItem(legacyKey)).toBe(raw);
    const restored = readGame(firstPuzzle, storage);
    expect(restored).toEqual({ kind: 'ready', state: migrated.state, trial: null });
    expect(playTap(firstPuzzle, restored.state, 1, 'single')).toBe(restored.state);
    expect(playTap(firstPuzzle, restored.state, 1, 'double')).toBe(restored.state);
    const next = playTap(firstPuzzle, restored.state, 3, 'double');
    expect(next).toMatchObject({ lives: INITIAL_LIVES - 1, errors: 6 });
    writeGame(firstPuzzle.id, next, null, storage);
    expect(readGame(firstPuzzle, storage)).toEqual({ kind: 'ready', state: next, trial: null });
    writeGame(firstPuzzle.id, newGame(6), null, storage);
    expect(readGame(firstPuzzle, storage).state).toEqual(newGame(6));
  });

  it('ripristina v2 senza applicare di nuovo gli errori', () => {
    const storage = memory();
    const state = playTap(firstPuzzle, playTap(firstPuzzle, newGame(6), 0, 'double'), 1, 'double');
    writeGame(firstPuzzle.id, state, null, storage);
    const restored = readGame(firstPuzzle, storage);
    expect(restored).toEqual({ kind: 'ready', state, trial: null });
    expect(playTap(firstPuzzle, restored.state, 1, 'double')).toBe(restored.state);
  });

  it('preserva un formato v2 incompatibile senza tornare al salvataggio legacy', () => {
    const raw = JSON.stringify({ schemaVersion: 3 });
    const storage = memory([[`${legacyKey}.v2`, raw]]);
    expect(readGame(firstPuzzle, storage)).toEqual({
      kind: 'unreadable',
      state: newGame(6),
      trial: null,
    });
    expect(storage.getItem(`${legacyKey}.v2`)).toBe(raw);
  });
});
