import { afterEach, expect, it, vi } from 'vitest';
import {
  selectProceduralPuzzle,
  fallbackTargets,
} from '../../src/application/procedural-selection';
import type { PuzzleJob, PuzzleOutcome } from '../../src/application/procedural-selection';
import {
  completedCount,
  currentPuzzle,
  freshProfile,
  newSession,
  saveSession,
} from '../../src/application/progression';
import type { Profile } from '../../src/application/progression';
import { catalog } from '../../src/data/catalog';
import { CURVE_VERSION, LEGACY_CURVE_VERSION } from '../../src/domain/difficulty-progression';
import { difficultyTarget } from '../../src/domain/puzzle-difficulty';
import { layoutFingerprint, nextGenerationLevel } from '../../src/domain/procedural-puzzle';
import { createPuzzleQueue } from '../../src/infrastructure/puzzle-queue';
import { profileKey, readProfile, writeProfile } from '../../src/infrastructure/profile-storage';
import { enumerateSolutions } from '../fixtures/puzzle-reference';

const request: PuzzleJob = { id: 1, level: 11, seed: 20261204, round: 0, excluded: [] };
function generated(job = request) {
  const result = selectProceduralPuzzle(job);
  if (result.kind !== 'ready') throw new Error('Puzzle certificato atteso');
  return result.puzzle;
}

afterEach(() => vi.useRealTimers());

it('sostituisce solo il profilo e impedisce una nuova migrazione legacy', () => {
  const legacy = 'pawzzle.core.LEVEL_001.v3';
  const game = newSession(catalog[0]).game;
  game.board[0] = 'paw';
  const items = new Map([
    [legacy, JSON.stringify({ schemaVersion: 3, ...game, trial: null })],
    ['unrelated', 'preservato'],
  ]);
  const storage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      items.set(key, value);
    },
  };
  expect(readProfile(catalog, storage).kind).toBe('migrated');
  const empty = freshProfile(123);
  writeProfile(empty, storage);
  const loaded = readProfile(catalog, storage);
  expect(loaded).toEqual({ kind: 'ready', profile: empty });
  expect(currentPuzzle(loaded.profile, catalog)).toBe(catalog[0]);
  expect(items.has(legacy)).toBe(true);
  expect(items.has(profileKey)).toBe(true);
  expect(items.get('unrelated')).toBe('preservato');
});

it('genera un livello riproducibile, ricertificato indipendentemente, ed evita i duplicati', () => {
  const first = generated();
  expect(generated()).toEqual(first);
  expect(first).toMatchObject({ id: 'PROC_11', generatorVersion: 2, difficultyVersion: 1 });
  expect(enumerateSolutions(first.size, first.regions)).toEqual([first.solution]);
  const reflected = first.regions.map((_, cell) => {
    const row = Math.floor(cell / first.size);
    return first.regions[row * first.size + first.size - 1 - (cell % first.size)] + 100;
  });
  expect(layoutFingerprint({ size: first.size, regions: reflected })).toBe(first.fingerprint);
  expect(generated({ ...request, excluded: [first.fingerprint] }).fingerprint).not.toBe(
    first.fingerprint,
  );
  expect(selectProceduralPuzzle(request, 0)).toEqual({ kind: 'exhausted', id: 1, attempts: 0 });
});

it('applica fallback solo verso dimensioni o categorie inferiori e conserva i defaticanti', () => {
  expect(
    fallbackTargets(difficultyTarget(10, 'MASTER')!).map(({ size, category }) => [size, category]),
  ).toEqual([
    [10, 'MASTER'],
    [9, 'MASTER'],
    [10, 'EXPERT'],
    [9, 'EXPERT'],
  ]);
  const easy = fallbackTargets(difficultyTarget(10, 'EASY', true)!);
  expect(easy.map(({ size }) => size)).toEqual([8, 6]);
  expect(easy.every(({ recovery, category }) => recovery && category === 'EASY')).toBe(true);
  const legacy = { curveVersion: LEGACY_CURVE_VERSION } as const;
  expect(selectProceduralPuzzle({ ...request, seed: 20261207 }, undefined, legacy)).toMatchObject({
    kind: 'ready',
    attempts: 15,
    puzzle: {
      requested: { size: 8, category: 'EASY' },
      effective: { size: 6, category: 'EASY' },
    },
  });
  expect(
    selectProceduralPuzzle({ ...request, level: 13, seed: 20261207 }, undefined, legacy),
  ).toMatchObject({
    kind: 'ready',
    attempts: 62,
    puzzle: { effective: { size: 6, category: 'EASY' } },
  });
});

it('assegna e consuma atomicamente la riserva, salva lo stesso puzzle e avanza una volta', () => {
  const first = generated();
  const second = generated({ ...request, level: 12, excluded: [first.fingerprint] });
  const profile: Profile = {
    completedLevelIds: catalog.map(({ id }) => id),
    availableHints: 4,
    session: null,
    procedural: {
      curveVersion: CURVE_VERSION,
      seed: request.seed,
      completed: 0,
      active: null,
      reserve: [first, second],
      recent: [],
      search: null,
    },
  };
  expect(nextGenerationLevel(profile.procedural!, catalog.length)).toBe(13);
  const assigned = saveSession(profile, catalog, newSession(first));
  expect(assigned.procedural).toMatchObject({
    active: first,
    reserve: [second],
    recent: [first.fingerprint],
  });
  expect(currentPuzzle(assigned, catalog)).toEqual(first);
  const storage = {
    raw: null as string | null,
    getItem() {
      return this.raw;
    },
    setItem(_key: string, value: string) {
      this.raw = value;
    },
  };
  writeProfile(assigned, storage);
  expect(readProfile(catalog, storage)).toEqual({ kind: 'ready', profile: assigned });
  const won = newSession(first);
  won.game.status = 'won';
  first.solution.forEach((cell) => (won.game.board[cell] = 'paw'));
  const completed = saveSession(assigned, catalog, won);
  expect(completedCount(completed)).toBe(11);
  expect(saveSession(completed, catalog, won)).toBe(completed);
  expect(currentPuzzle(completed, catalog)).toEqual(second);
  expect(completed.availableHints).toBe(4);
  writeProfile(completed, storage);
  expect(readProfile(catalog, storage).profile).toEqual(completed);
  const damaged = JSON.parse(storage.raw!);
  damaged.procedural.reserve[0].fingerprint = first.fingerprint;
  storage.raw = JSON.stringify(damaged);
  expect(readProfile(catalog, storage).kind).toBe('unreadable');
});

it.each(['playing', 'won'] as const)(
  'migra la riserva con sessione %s senza toccare la partita',
  (status) => {
    const legacy = { curveVersion: LEGACY_CURVE_VERSION } as const;
    const previous = selectProceduralPuzzle(request, undefined, legacy);
    if (previous.kind !== 'ready') throw new Error('Fixture della curva 1 attesa');
    const active = previous.puzzle;
    const next = selectProceduralPuzzle(
      { ...request, level: 12, excluded: [active.fingerprint] },
      undefined,
      legacy,
    );
    if (next.kind !== 'ready') throw new Error('Riserva della curva 1 attesa');
    const session = newSession(active);
    session.game.status = status;
    session.elapsedMs = 7654;
    session.hintsUsed = 1;
    const mark = active.regions.findIndex((_, cell) => !active.solution.includes(cell));
    session.game.board[mark] = 'error-cross';
    session.game.errors = 1;
    session.game.lives = 2;
    session.game.board[active.solution[0]] = 'revealed-paw';
    if (status === 'won') {
      for (const cell of active.solution.slice(1)) session.game.board[cell] = 'paw';
    } else {
      session.trial = {
        workingBoard: [...session.game.board],
        undoHistory: [[...session.game.board]],
      };
    }
    const previousProfile = {
      completedLevelIds: catalog.map(({ id }) => id),
      availableHints: 4,
      session,
      procedural: {
        seed: request.seed,
        completed: Number(status === 'won'),
        active,
        reserve: [next.puzzle],
        recent: [active.fingerprint],
        search: { level: 13, round: 1, blocked: true },
      },
    };
    const legacyProfile = { schemaVersion: 3, ...previousProfile };
    let raw = JSON.stringify(legacyProfile);
    const migrated = readProfile(catalog, { getItem: () => raw });
    expect(migrated).toEqual({
      kind: 'migrated',
      converted: 0,
      profile: {
        ...previousProfile,
        procedural: {
          ...previousProfile.procedural,
          curveVersion: CURVE_VERSION,
          reserve: [],
          search: null,
        },
      },
    });
    expect(JSON.parse(raw)).toEqual(legacyProfile);
    expect(nextGenerationLevel(migrated.profile.procedural!, catalog.length)).toBe(12);
    writeProfile(migrated.profile, { setItem: (_, value) => (raw = value) });
    expect(readProfile(catalog, { getItem: () => raw })).toEqual({
      kind: 'ready',
      profile: migrated.profile,
    });
  },
);

it('termina le ricerche sospese, ignora risposte obsolete e segnala il timeout', () => {
  vi.useFakeTimers();
  const ports: Pick<
    Worker,
    'onmessage' | 'onerror' | 'onmessageerror' | 'postMessage' | 'terminate'
  >[] = [];
  const accept = vi.fn();
  const queue = createPuzzleQueue(
    () => request,
    accept,
    () => {
      const port = {
        onmessage: null,
        onerror: null,
        onmessageerror: null,
        postMessage: vi.fn(),
        terminate: vi.fn(),
      };
      ports.push(port);
      return port;
    },
    20,
  );
  queue.update(true);
  queue.update(true);
  vi.advanceTimersByTime(1);
  expect(ports).toHaveLength(1);
  expect(ports[0].postMessage).toHaveBeenCalledTimes(1);
  queue.update(false);
  expect(ports[0].terminate).toHaveBeenCalledOnce();
  const signal = (id: number) =>
    ({ data: { kind: 'exhausted', id, attempts: 1 } satisfies PuzzleOutcome }) as MessageEvent;
  ports[0].onmessage?.call({} as Worker, signal(1));
  expect(accept).not.toHaveBeenCalled();
  queue.update(true);
  vi.advanceTimersByTime(1);
  ports[1].onmessage?.call({} as Worker, signal(1));
  expect(accept).not.toHaveBeenCalled();
  vi.advanceTimersByTime(20);
  expect(accept).toHaveBeenCalledWith({ ...request, id: 2 }, { kind: 'error', id: 2, attempts: 0 });
  expect(ports[1].terminate).toHaveBeenCalledOnce();
  queue.update(false);
});
