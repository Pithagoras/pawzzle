import { findLogicalHint } from '../../src/application/logical-hint';
import { HINT_CONSUMPTION_ENABLED as consumes } from '../../src/application/hints';
import { expect, it, vi } from 'vitest';
import { catalog } from '../../src/data/catalog';
import { INITIAL_HINTS, newSession } from '../../src/application/progression';
import type { Profile } from '../../src/application/progression';
import { revealHint } from '../../src/application/hints';
import { startTrial, tapTrial, undoTrial } from '../../src/application/trial';
import { profileKey, readProfile, writeProfile } from '../../src/infrastructure/profile-storage';
import { playTap } from '../../src/application/game';

const first = catalog[0];

function fresh(availableHints = INITIAL_HINTS): Profile {
  return { availableHints, completedLevelIds: [], session: newSession(first) };
}

it('inizializza la dotazione e rivela solo una candidata, anche sopra una croce', () => {
  const profile = fresh();
  const game = profile.session!.game;
  game.board[0] = 'paw';
  game.board[first.solution[1]] = 'cross';
  game.board[1] = 'error-cross';
  game.errors = 1;
  game.lives = 2;
  const next = revealHint(profile, catalog, () => 0);
  expect(next.availableHints).toBe(consumes ? 9 : 10);
  expect(next.session?.hintsUsed).toBe(1);
  expect(next.session?.game).toEqual({
    ...game,
    board: game.board.map((cell, i) => (i === first.solution[1] ? 'revealed-paw' : cell)),
  });
  expect(game.board[first.solution[1]]).toBe('cross');
});

it('ignora uso fuori partita, in Prova, o senza candidati', () => {
  const sample = vi.fn(() => 0);

  const inactive = { ...fresh(), session: null };
  const lost = fresh();
  lost.session!.game.status = 'lost';
  const trial = fresh();
  trial.session!.trial = startTrial(trial.session!.game);
  const noCandidates = fresh();
  first.solution.forEach((i) => {
    noCandidates.session!.game.board[i] = 'paw';
  });
  for (const profile of [inactive, lost, trial, noCandidates]) {
    expect(revealHint(profile, catalog, sample)).toBe(profile);
  }
  expect(sample).not.toHaveBeenCalled();
});

it('rispetta la configurazione a saldo zero', () => {
  const empty = fresh(0);
  const sample = vi.fn(() => 0);
  const result = revealHint(empty, catalog, sample);
  if (consumes) {
    expect(result).toBe(empty);
    expect(sample).not.toHaveBeenCalled();
  } else {
    expect(result).toMatchObject({ availableHints: 0, session: { hintsUsed: 1 } });
    expect(result.session?.game.board[first.solution[0]]).toBe('revealed-paw');
  }
});

it.each([6, 7, 8, 9, 10])('mantiene entrambi gli aiuti sulla griglia %i', (size) => {
  const puzzle = catalog.find((p) => p.size === size)!;
  const session = newSession(puzzle);
  expect(findLogicalHint(puzzle, session.game.board)).not.toBeNull();
  const result = revealHint({ ...fresh(1), session }, [puzzle], () => 0);
  expect(result.availableHints).toBe(consumes ? 0 : 1);
  expect(result.session?.hintsUsed).toBe(1);
  expect(result.session?.game.board[puzzle.solution[0]]).toBe('revealed-paw');
});

it('protegge le impronte rivelate in Normale, Prova e Undo', () => {
  const revealed = revealHint(fresh(), catalog, () => 0);
  const session = revealed.session!;
  for (const tap of ['single', 'double'] as const) {
    expect(playTap(first, session.game, 0, tap)).toBe(session.game);
  }
  const trial = startTrial(session.game)!;
  expect(tapTrial(trial, 0, 'single')).toBe(trial);
  expect(tapTrial(trial, 0, 'double')).toBe(trial);
  expect(undoTrial(tapTrial(trial, 1, 'single')).workingBoard[0]).toBe('revealed-paw');
});

it('l’ultima impronta vince in un’unica transizione e non consuma di nuovo', () => {
  const profile = fresh(1);
  first.solution.slice(0, -1).forEach((i) => {
    profile.session!.game.board[i] = 'paw';
  });
  profile.session!.elapsedMs = 4321;
  const won = revealHint(profile, catalog, () => 0);
  expect(won.session!.elapsedMs).toBe(4321);
  expect(won.session!.game.board).not.toContain('empty');
  expect(won.session!.game.board[first.solution.at(-1)!]).toBe('revealed-paw');
  expect(won.completedLevelIds).toEqual([first.id]);
  expect(won.availableHints).toBe(consumes ? 0 : 1);
  expect(won.session).toMatchObject({ hintsUsed: 1, game: { status: 'won', errors: 0, lives: 3 } });
  expect(revealHint(won, catalog, () => 0)).toBe(won);
});

it('migra una sola volta un profilo F3 con Prova, progressi e timer', () => {
  const session = newSession(catalog[1]);
  session.elapsedMs = 4150;
  session.trial = tapTrial(startTrial(session.game)!, 0, 'double');
  const { hintsUsed, ...legacySession } = session;
  let raw: string | null = null;
  const storage = {
    getItem: (key: string) => (key === profileKey ? raw : null),
    setItem: (key: string, value: string) => {
      if (key === profileKey) raw = value;
    },
  };
  expect(readProfile(catalog, storage).profile.availableHints).toBe(INITIAL_HINTS);
  raw = JSON.stringify({ schemaVersion: 1, completedLevelIds: [first.id], session: legacySession });
  const migrated = readProfile(catalog, storage);
  expect(migrated).toMatchObject({
    kind: 'migrated',
    profile: {
      availableHints: INITIAL_HINTS,
      completedLevelIds: [first.id],
      session: { ...session, hintsUsed },
    },
  });
  const profile = { ...migrated.profile, availableHints: 0 };
  writeProfile(profile, storage);
  expect(readProfile(catalog, storage)).toEqual({ kind: 'ready', profile });
});
