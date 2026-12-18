import { test, expect } from 'vitest';
import { emptyAlbum, recordVictory, medals, recordDay } from '../../src/domain/achievements';
import { recordResult, resolveDay } from '../../src/application/achievements';
import { win, decide, requestId, hour, type Streak } from '../../src/domain/streak';
import { newSession, freshProfile, type Profile } from '../../src/application/progression';
import { catalog } from '../../src/data/catalog';
import { readProfile, writeProfile } from '../../src/infrastructure/profile-storage';

const result = {
  size: 9,
  difficulty: 'HARD' as const,
  errors: 0,
  level: 1,
  hintsUsed: 0,
  elapsedMs: 59999,
  hasUnknownPriorTime: false,
};
const stamp = (day: number) => ({
  date: new Date(Date.UTC(2026, 0, day)).toISOString().slice(0, 10),
  at: day * 23 * hour,
});
const first = win(undefined, 1, stamp(1));
test('tutte le soglie, date permanenti e ripetizione del risultato', () => {
  let a = emptyAlbum();
  let s: Streak | undefined;
  for (let level = 1; level <= 1000; level++) {
    s = win(s, level, stamp(level));
    const r = {
      ...result,
      level,
      size: level === 2 ? 11 : 9,
      difficulty:
        level === 2 ? ('MASTER' as const) : level === 3 ? ('EXPERT' as const) : result.difficulty,
      elapsedMs: level === 4 ? 900000 : 59999,
    };
    a = recordVictory(a, r, s);
    expect(recordVictory(a, r, s)).toBe(a);
    for (const { id, target } of medals)
      if (target) expect(a.dates[id]).toBe(level >= target ? stamp(target).date : undefined);
  }
  expect(Object.keys(a.dates).sort()).toEqual(
    medals
      .filter((m) => !m.id.startsWith('win-after'))
      .map((m) => m.id)
      .sort(),
  );
  expect(a.dates['first-puzzle']).toBe(stamp(1).date);
});
test('limiti stretti, tempo ignoto, aiuti, errori e difficoltà effettiva', () => {
  for (const [ms, id] of [
    [60000, 'speed-60'],
    [90000, 'speed-9x9-90'],
    [120000, 'speed-hard-plus-120'],
  ] as const) {
    expect(
      recordVictory(emptyAlbum(), { ...result, elapsedMs: ms }, first).dates[id],
    ).toBeUndefined();
    expect(
      recordVictory(emptyAlbum(), { ...result, elapsedMs: ms - 1 }, first).dates[id],
    ).toBeTruthy();
  }
  const a = recordVictory(
    { ...emptyAlbum(), flawless: 9 },
    { ...result, hintsUsed: 1, errors: 1, hasUnknownPriorTime: true, elapsedMs: 899999 },
    first,
  );
  expect(a.flawless).toBe(0);
  expect(a.hard).toBe(0);
  expect(Object.keys(a.dates)).toEqual(['first-puzzle']);
  expect(
    Object.keys(
      recordVictory(
        emptyAlbum(),
        { ...result, difficulty: 'NORMAL', size: 8, hasUnknownPriorTime: true },
        first,
      ).dates,
    ),
  ).toEqual(['first-puzzle', 'flawless']);
  expect(
    recordVictory(emptyAlbum(), { ...result, size: 11, hintsUsed: 1 }, first).dates[
      'flawless-11x11-unassisted'
    ],
  ).toBeUndefined();
});
test('tentativi distinti, stesso livello, persistenza e saldo invariato', () => {
  const p = catalog[0];
  const before: Profile = { ...freshProfile(), session: newSession(p) };
  const loss = { ...before, session: newSession(p) };
  loss.session.game.status = 'lost';
  for (let i = 1; i <= 3; i++) {
    recordResult(before, loss, p);
    recordResult(loss, loss, p);
    expect(loss.achievements?.failures).toBe(i);
    before.achievements = loss.achievements;
    const dates = recordVictory(before.achievements!, result, first).dates;
    expect(dates['win-after-loss']).toBeTruthy();
    expect(Boolean(dates['win-after-three-losses'])).toBe(i === 3);
  }
  expect(
    recordVictory(before.achievements!, { ...result, level: 2 }, first).dates['win-after-loss'],
  ).toBeUndefined();
  const a = recordVictory(before.achievements!, result, first);
  let raw = '';
  writeProfile(
    { ...freshProfile(), achievements: a },
    {
      setItem: (_, v) => {
        raw = v;
      },
    },
  );
  const restored = readProfile(catalog, { getItem: () => raw }).profile;
  expect(restored.achievements).toEqual(a);
  expect(restored.availableHints).toBe(freshProfile().availableHints);
  expect(recordVictory(restored.achievements!, result, first)).toEqual(a);
});
test('nessun arretrato, stessa data, recupero, azzeramento e nessuna duplicazione', () => {
  const two = win(first, 2, stamp(2));
  const three = win(two, 3, stamp(3));
  const fresh = recordVictory(emptyAlbum(), { ...result, level: 3 }, three);
  expect([fresh.days, fresh.wins]).toEqual([1, 1]);
  expect(fresh.dates['streak-3']).toBeUndefined();
  expect(recordVictory(fresh, { ...result, level: 4 }, win(three, 4, stamp(3))).days).toBe(1);
  const a = recordVictory(recordVictory(emptyAlbum(), result, first), { ...result, level: 2 }, two);
  const pending = win({ ...two, freezes: 1 }, 3, stamp(4));
  const waiting = recordVictory(a, { ...result, level: 3 }, pending);
  expect(waiting.days).toBe(2);
  for (const choice of ['freeze', 'decline'] as const) {
    const streak = decide(pending, requestId(two.run), choice, stamp(4));
    const before = { ...freshProfile(), achievements: waiting, streak: pending };
    const next = { ...before, streak };
    resolveDay(before, next);
    expect(next.achievements.days).toBe(choice === 'freeze' ? 3 : 1);
    expect(recordDay(next.achievements, streak)).toBe(next.achievements);
    const restarted = recordVictory(
      next.achievements,
      { ...result, level: 4 },
      win(streak, 4, stamp(8)),
    );
    expect(restarted.days).toBe(1);
    expect(restarted.dates['streak-3']).toBe(choice === 'freeze' ? stamp(4).date : undefined);
  }
});
