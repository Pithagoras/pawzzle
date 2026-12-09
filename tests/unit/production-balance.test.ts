import { expect, test } from 'vitest';
import { catalog } from '../../src/data/catalog';
import { catalogV2 } from '../../src/data/catalog-v2';
import {
  fallbackTargets,
  selectProceduralPuzzle,
} from '../../src/application/procedural-selection';
import { currentPuzzle, newSession } from '../../src/application/progression';
import { classifyDifficultyV2 } from '../../src/domain/experimental-difficulty';
import { layoutFingerprint } from '../../src/domain/procedural-puzzle';
import {
  canonicalDifficultyLayout,
  introductoryTargets,
  productionProfile,
  SELECTION_VERSION,
} from '../../src/domain/production-balance';
import { readProfile, writeProfile } from '../../src/infrastructure/profile-storage';
import { connectedRegions, enumerateSolutions } from '../fixtures/puzzle-reference';

test('il catalogo v2 conserva gli ID, certifica entrambi gli orientamenti e usa layout originali', () => {
  const layouts = [...catalog, ...catalogV2].map(layoutFingerprint);
  expect(new Set(layouts).size).toBe(layouts.length);
  for (const [index, puzzle] of catalogV2.entries()) {
    expect(puzzle.id).toBe(catalog[index].id);
    expect([puzzle.size, puzzle.difficulty]).toEqual(introductoryTargets[index]);
    expect(connectedRegions(puzzle.size, puzzle.regions)).toBe(true);
    expect(enumerateSolutions(puzzle.size, puzzle.regions)).toEqual([puzzle.solution]);
    expect(classifyDifficultyV2(canonicalDifficultyLayout(puzzle))).toMatchObject({
      status: 'CLASSIFIED',
      category: puzzle.difficulty,
      withinLimits: true,
    });
    expect(classifyDifficultyV2(puzzle).withinLimits).toBe(true);
  }
});

test('la curva è deterministica, mantiene i defaticanti e limita le dimensioni anche nel fallback', () => {
  let streak = 0;
  let previousRecovery = 0;
  for (let level = 1; level <= 10000; level++) {
    const target = productionProfile(level, 20261241)!;
    expect(target).toEqual(productionProfile(level, 20261241));
    expect(target.size).toBeGreaterThanOrEqual(7);
    expect(target.size).toBeLessThanOrEqual(10);
    expect(fallbackTargets(target, true).every(({ size }) => size >= 7 && size <= 10)).toBe(true);
    streak = ['EXPERT', 'MASTER'].includes(target.category) ? streak + 1 : 0;
    expect(streak).toBeLessThanOrEqual(2);
    if (level > 50 && target.recovery) {
      if (previousRecovery) expect(level - previousRecovery).toBeGreaterThanOrEqual(3);
      if (previousRecovery) expect(level - previousRecovery).toBeLessThanOrEqual(7);
      previousRecovery = level;
    }
  }
});

test('la selezione v2 è ripetibile e il risultato è certificato anche nel layout mostrato', () => {
  const job = {
    id: 1,
    level: 11,
    seed: 20261241,
    round: 0,
    excluded: [],
    selectionVersion: SELECTION_VERSION,
  };
  const result = selectProceduralPuzzle(job);
  expect(result.kind).toBe('ready');
  expect(selectProceduralPuzzle(job)).toEqual(result);
  if (result.kind !== 'ready') return;
  const { puzzle } = result;
  expect(puzzle.selectionVersion).toBe(SELECTION_VERSION);
  expect(puzzle.size).toBeGreaterThanOrEqual(7);
  expect(enumerateSolutions(puzzle.size, puzzle.regions)).toEqual([puzzle.solution]);
  expect(classifyDifficultyV2(puzzle).withinLimits).toBe(true);
});

test.each(['playing', 'won', 'lost'] as const)(
  'migra e mantiene la partita statica %s assegnata',
  (status) => {
    const puzzle = catalog[0];
    const session = newSession(puzzle);
    const completedLevelIds = status === 'won' ? [puzzle.id] : [];
    session.game.status = status;
    if (status === 'won') puzzle.solution.forEach((cell) => (session.game.board[cell] = 'paw'));
    if (status === 'lost') {
      session.game.lives = 0;
      session.game.errors = 3;
      puzzle.regions
        .map((_, cell) => cell)
        .filter((cell) => !puzzle.solution.includes(cell))
        .slice(0, 3)
        .forEach((cell) => (session.game.board[cell] = 'error-cross'));
    }
    let raw = JSON.stringify({ schemaVersion: 2, completedLevelIds, availableHints: 7, session });
    const storage = {
      getItem: () => raw,
      setItem: (_key: string, value: string) => {
        raw = value;
      },
    };
    const migrated = readProfile(catalogV2, storage, true);
    expect(migrated.kind).toBe('migrated');
    expect(migrated.profile.session).toEqual({ ...session, legacyStatic: true });
    expect(migrated.profile.availableHints).toBe(7);
    expect(currentPuzzle(migrated.profile, catalogV2)).toEqual(
      status === 'won' ? catalogV2[1] : puzzle,
    );
    writeProfile(migrated.profile, storage);
    expect(readProfile(catalogV2, storage, true)).toEqual({
      kind: 'ready',
      profile: migrated.profile,
    });
  },
);

test.each([false, true])(
  'preserva Undo o il suggerimento in un profilo procedurale con riserva vecchia (%s)',
  (hint) => {
    const seed = 20261241;
    function oldPuzzle(level: number) {
      const result = selectProceduralPuzzle({ id: level, level, seed, round: 0, excluded: [] });
      if (result.kind !== 'ready') throw Error('Fixture procedurale non disponibile');
      return result.puzzle;
    }
    const active = oldPuzzle(11);
    const session = newSession(active);
    session.game.board[active.solution[0]] = 'revealed-paw';
    const wrong = active.regions.findIndex((_, cell) => !active.solution.includes(cell));
    session.game.board[wrong] = 'error-cross';
    session.game.lives = 2;
    session.game.errors = 1;
    session.hintsUsed = 1;
    session.elapsedMs = 4321;
    if (hint) {
      session.hintsUsed++;
      session.logicalHintsUsed = 1;
      session.logicalHint = 1;
    } else {
      const workingBoard = [...session.game.board];
      workingBoard[active.solution[1]] = 'paw';
      session.trial = { workingBoard, undoHistory: [[...session.game.board]] };
    }
    const recent = [layoutFingerprint(catalog[0])];
    const procedural = {
      curveVersion: 2,
      seed,
      completed: 0,
      active,
      reserve: [oldPuzzle(12)],
      recent,
      search: null,
    };
    const raw = JSON.stringify({
      schemaVersion: 3,
      completedLevelIds: catalog.map(({ id }) => id),
      availableHints: 8,
      session,
      procedural,
    });
    const result = readProfile(catalogV2, { getItem: () => raw }, true);
    expect(result.kind).toBe('migrated');
    expect(result.profile.session).toEqual(session);
    expect(result.profile.availableHints).toBe(8);
    expect(result.profile.procedural).toEqual({ ...procedural, curveVersion: 3, reserve: [] });
  },
);
