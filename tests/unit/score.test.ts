import { expect, test } from 'vitest';
import { initialScore, scoreResult } from '../../src/domain/score';
import {
  freshProfile,
  newSession,
  saveSession,
  type Profile,
} from '../../src/application/progression';
import { readProfile, writeProfile } from '../../src/infrastructure/profile-storage';
import { catalog } from '../../src/data/catalog';
import { revealHint } from '../../src/application/hints';
import { confirmTrial, startTrial, tapTrial } from '../../src/application/trial';
import { playTap } from '../../src/application/game';
import { recordResult } from '../../src/application/achievements';

for (const [lives, expected] of [
  [3, [3, 6, 9, 12, 15]],
  [2, [2, 4, 6, 8, 10]],
  [1, [1, 2, 3, 4, 5]],
] as const) {
  expected.forEach((points, i) =>
    test(lives + ' vite ×' + (i + 1), () => {
      expect(scoreResult('won', lives, i + 1)).toEqual({
        points,
        nextMultiplier: Math.min(i + 2, 5),
      });
    }),
  );
}
const first = catalog[0];
function reload(p: Profile) {
  let raw = '';
  writeProfile(p, {
    setItem: (_, v) => {
      raw = v;
    },
  });
  const restored = readProfile(catalog, { getItem: () => raw });
  expect(restored.kind).toBe('ready');
  return restored.profile;
}
test('sei vittorie, saldo permanente, massimo e replay anche dopo reload', () => {
  let p = freshProfile();
  for (const [index, total] of [3, 9, 18, 30, 45, 60].entries()) {
    const puzzle = catalog[index];
    const session = newSession(puzzle);
    p = saveSession(p, catalog, session);
    const game = puzzle.solution.reduce((g, i) => playTap(puzzle, g, i, 'double'), session.game);
    const won = { ...session, game };
    p = saveSession(p, catalog, won);
    expect(p.score).toEqual({ total, multiplier: Math.min(index + 2, 5) });
    p = reload(p);
    expect(saveSession(p, catalog, won)).toBe(p);
    expect(p.score?.total).toBe(total);
  }
});
test('profilo precedente anche con vittoria già salvata, nessuna attribuzione', () => {
  const session = newSession(first);
  session.game = first.solution.reduce((g, i) => playTap(first, g, i, 'double'), session.game);
  const old = reload({
    ...freshProfile(),
    completedLevelIds: [first.id],
    session,
    availableHints: 17,
  });
  expect(old.score ?? initialScore).toEqual({ total: 0, multiplier: 1 });
  expect(old.availableHints).toBe(17);
  expect(saveSession(old, catalog, session)).toBe(old);
});
test('Prova usa le vite dopo la conferma, il suggerimento conclusivo accredita una volta', () => {
  const session = newSession(first);
  const p = { ...freshProfile(), session, score: { total: 9, multiplier: 3 } };
  let trial = startTrial(session.game)!;
  for (const i of [...first.solution, 1]) trial = tapTrial(trial, i, 'double');
  const draft = saveSession(p, catalog, { ...session, trial });
  expect(draft.score).toEqual(p.score);
  const game = confirmTrial(first, session.game, trial);
  expect(game.lives).toBe(2);
  expect(reload(saveSession(draft, catalog, { ...session, game })).score).toEqual({
    total: 15,
    multiplier: 4,
  });
  const partial = first.solution
    .slice(0, -1)
    .reduce((g, i) => playTap(first, g, i, 'double'), session.game);
  const hinted = revealHint(
    saveSession(p, catalog, { ...session, game: partial }),
    catalog,
    () => 0,
  );
  expect(hinted.score).toEqual({ total: 18, multiplier: 4 });
  expect(revealHint(hinted, catalog, () => 0)).toBe(hinted);
});
test('ricomincia non registra sconfitte, perdere azzera solo il moltiplicatore', () => {
  const session = newSession(first);
  const p = { ...freshProfile(), session, score: { total: 70, multiplier: 5 } };
  const restart = saveSession(p, catalog, newSession(first));
  recordResult(p, restart, first);
  expect(restart.score).toEqual(p.score);
  expect(restart.achievements).toBeUndefined();
  const game = [1, 2, 3].reduce((g, i) => playTap(first, g, i, 'double'), session.game);
  const lost = saveSession(restart, catalog, { ...session, game });
  recordResult(restart, lost, first);
  expect(reload(lost).score).toEqual({ total: 70, multiplier: 1 });
  expect(lost.achievements?.failures).toBe(1);
  expect(saveSession(lost, catalog, newSession(first)).score).toEqual(lost.score);
});
