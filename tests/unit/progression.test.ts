import { expect, it } from 'vitest';
import { catalog } from '../../src/data/catalog';
import {
  createClock,
  currentPuzzle,
  newSession,
  saveSession,
} from '../../src/application/progression';
import type { Profile } from '../../src/application/progression';
import { profileKey, readProfile, writeProfile } from '../../src/infrastructure/profile-storage';
import { startTrial, tapTrial } from '../../src/application/trial';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}

it('salva la vittoria una sola volta e rifiuta salti e replay', () => {
  const empty: Profile = { completedLevelIds: [], session: null, availableHints: 10 };
  const first = catalog[0];
  const session = newSession(first);
  const won = { ...session, game: { ...session.game, status: 'won' as const } };
  expect(saveSession(empty, catalog, newSession(catalog[1]))).toBe(empty);
  const next = saveSession(empty, catalog, won);
  expect(next.completedLevelIds).toEqual([first.id]);
  expect(currentPuzzle(next, catalog)).toBe(catalog[1]);
  expect(saveSession(next, catalog, won)).toBe(next);
  expect(saveSession(next, catalog, session)).toBe(next);
});

it('salva un nuovo tentativo dello stesso puzzle con stato iniziale e saldo invariato', () => {
  const puzzle = catalog[0];
  const attempt = newSession(puzzle);
  attempt.game.board[puzzle.solution[0]] = 'revealed-paw';
  attempt.game.board[puzzle.solution[1]] = 'paw';
  attempt.game.board[1] = 'error-cross';
  attempt.game.board[2] = 'cross';
  attempt.game.errors = 1;
  attempt.game.lives = 2;
  attempt.trial = tapTrial(startTrial(attempt.game)!, 3, 'single');
  attempt.elapsedMs = 1200;
  attempt.hasUnknownPriorTime = true;
  attempt.hintsUsed = 1;
  const profile: Profile = { completedLevelIds: [], session: attempt, availableHints: 0 };
  expect(saveSession(profile, catalog, newSession(puzzle))).toEqual({
    completedLevelIds: [],
    availableHints: 0,
    session: {
      puzzleId: puzzle.id,
      game: {
        board: Array(puzzle.size ** 2).fill('empty'),
        status: 'playing',
        errors: 0,
        lives: 3,
      },
      trial: null,
      elapsedMs: 0,
      hasUnknownPriorTime: false,
      hintsUsed: 0,
    },
  });
});

it('il clock non riconta intervalli e ignora checkpoint ripetuti in pausa', () => {
  let now = 0;
  const clock = createClock(() => now);
  clock.start();
  now = 5000;
  expect(clock.checkpoint(true)).toBe(5000);
  now = 6200;
  expect(clock.checkpoint(false)).toBe(1200);
  expect(clock.checkpoint(false)).toBe(0);
  now = 50000;
  expect(clock.checkpoint(true)).toBe(0);
  clock.start();
  now = 50300;
  expect(clock.checkpoint(false)).toBe(300);
});

it('migra una Prova v3 senza ripetere mosse o penalità', () => {
  const storage = memoryStorage();
  const puzzle = catalog[0];
  const { game } = newSession(puzzle);
  game.board[1] = 'error-cross';
  game.errors = 1;
  game.lives = 2;
  const trial = tapTrial(startTrial(game)!, 2, 'double');
  const key = `pawzzle.core.${puzzle.id}.v3`;
  const raw = JSON.stringify({ schemaVersion: 3, ...game, trial });
  storage.setItem(key, raw);
  const loaded = readProfile(catalog, storage);
  expect(loaded.kind).toBe('migrated');
  expect(loaded.profile.session).toEqual({
    puzzleId: puzzle.id,
    game,
    trial,
    elapsedMs: 0,
    hasUnknownPriorTime: true,
    hintsUsed: 0,
  });
  writeProfile(loaded.profile, storage);
  expect(readProfile(catalog, storage)).toEqual({ kind: 'ready', profile: loaded.profile });
  expect(storage.getItem(key)).toBe(raw);
});

it('riconosce una vittoria F2 e rende disponibile il livello 2', () => {
  const storage = memoryStorage();
  const puzzle = catalog[0];
  const { game } = newSession(puzzle);
  puzzle.solution.forEach((index) => {
    game.board[index] = 'paw';
  });
  game.status = 'won';
  storage.setItem(
    `pawzzle.core.${puzzle.id}.v3`,
    JSON.stringify({ schemaVersion: 3, ...game, trial: null }),
  );
  const { profile } = readProfile(catalog, storage);
  expect(profile.completedLevelIds).toEqual([puzzle.id]);
  expect(profile.session?.hasUnknownPriorTime).toBe(true);
  expect(currentPuzzle(profile, catalog)).toBe(catalog[1]);
  writeProfile(profile, storage);
  expect(readProfile(catalog, storage).profile).toEqual(profile);
});

it('apre un profilo completo con il catalogo esteso e respinge progressi incoerenti', () => {
  const storage = memoryStorage();
  const last = catalog.at(-1)!;
  const next = { ...last, id: 'LEVEL_011', level: 11 };
  const session = newSession(last);
  last.solution.forEach((index) => {
    session.game.board[index] = 'paw';
  });
  session.game.status = 'won';
  const complete = { completedLevelIds: catalog.map(({ id }) => id), session, availableHints: 10 };
  writeProfile(complete, storage);
  expect(currentPuzzle(readProfile(catalog, storage).profile, catalog)).toBeUndefined();
  const extended = [...catalog, next];
  expect(currentPuzzle(readProfile(extended, storage).profile, extended)).toBe(next);
  storage.setItem(
    profileKey,
    JSON.stringify({ schemaVersion: 1, ...complete, completedLevelIds: [last.id] }),
  );
  expect(readProfile(catalog, storage).kind).toBe('unreadable');
});
