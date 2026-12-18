import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { registerWin, restoreStreak } from '../../src/application/streak';
import { freshProfile, type Profile } from '../../src/application/progression';
import { beforeReward } from '../fixtures/streak';
import { expect, test } from 'vitest';
import {
  backgrounds,
  activeBackground,
  collectionProgress,
  earnedBackgrounds,
  requiredPuzzles,
  backgroundMilestones,
} from '../../src/data/backgrounds';

test('configurazione di sfondi reali, distinti e presenti nel catalogo', () => {
  const ids = backgroundMilestones.map((m) => m.backgroundId);
  expect(new Set(ids).size).toBe(ids.length);
  expect(backgroundMilestones.map((m) => [m.target, m.backgroundId])).toEqual([
    [10, 'giardino-giapponese'],
    [25, 'orizzonte-orbitale'],
    [50, 'biblioteca-incantata'],
    [75, 'borgo-sul-mare'],
    [100, 'baita-sotto-la-neve'],
    [150, 'foresta-delle-lanterne'],
    [200, 'palazzo-tra-le-nuvole'],
    [300, 'citta-sommersa'],
    [400, 'santuario-dell-aurora'],
    [500, 'giardino-delle-stelle'],
  ]);
  expect(backgrounds.map((b) => b.id)).toEqual(['il-rifugio', ...ids]);
  const files = backgrounds.flatMap((b) => [b.scene, b.thumbnail]);
  expect(
    new Set(
      files.map((path) =>
        createHash('sha256')
          .update(readFileSync('public/' + path))
          .digest('hex'),
      ),
    ).size,
  ).toBe(22);
  const [free, , orbital] = backgrounds;
  expect(collectionProgress([orbital, free])).toEqual({ unlocked: 1, next: orbital });
  expect(requiredPuzzles(orbital)).toBe(25);
  expect(activeBackground(undefined, ids)).toBe(free);
  expect(activeBackground(orbital.id, ids)).toBe(orbital);
  expect(earnedBackgrounds(545, ids)).toBe(ids);
});

test.each(backgroundMilestones)(
  'sblocco solo alla vittoria $target',
  ({ target, backgroundId }) => {
    const profile = {
      ...freshProfile(42, true),
      completedLevelIds: Array.from({ length: Math.min(10, target - 1) }, (_, i) => String(i)),
      unlockedBackgrounds: [] as string[],
      backgroundId: 'il-rifugio',
    };
    const procedural = profile.procedural!;
    procedural.completed = target - 1 - profile.completedLevelIds.length;
    const next: Profile =
      target === 10
        ? { ...profile, completedLevelIds: [...profile.completedLevelIds, '9'] }
        : { ...profile, procedural: { ...procedural, completed: procedural.completed + 1 } };
    expect(earnedBackgrounds(target - 1)).toEqual([]);
    expect(earnedBackgrounds(target + 1)).toEqual([]);
    const stamp = { at: 1000, date: '1970-01-01' };
    registerWin(profile, next, stamp);
    expect(next.unlockedBackgrounds).toEqual([backgroundId]);
    expect(next.backgroundId).toBe('il-rifugio');
    expect(next.streak?.record).toBe(1);
    registerWin(profile, next, stamp);
    expect(next.unlockedBackgrounds).toEqual([backgroundId]);
    expect(earnedBackgrounds(target, next.unlockedBackgrounds)).toBe(next.unlockedBackgrounds);
  },
);
test('record e riapertura non assegnano arretrati, la barra salta soglie trascorse e premi posseduti', () => {
  const profile = {
    ...freshProfile(),
    ...beforeReward(2),
    backgroundId: 'orizzonte-orbitale',
    unlockedBackgrounds: ['orizzonte-orbitale'],
  };
  profile.streak!.record = 365;
  expect(restoreStreak(profile, Date.now())).toBe(profile);
  expect(collectionProgress(backgrounds, profile.unlockedBackgrounds, 10)).toEqual({
    unlocked: 2,
    next: backgrounds[3],
  });
  expect(collectionProgress(backgrounds, profile.unlockedBackgrounds, 500)).toEqual({
    unlocked: 2,
    next: undefined,
  });
  let owned: string[] = [];
  for (const m of backgroundMilestones) owned = earnedBackgrounds(m.target, owned);
  expect(collectionProgress(backgrounds, owned, 500)).toEqual({ unlocked: 11, next: undefined });
});

test('500 vittorie nella stessa giornata completano la collezione senza modificare la selezione', () => {
  let profile = freshProfile(42, true);
  profile.backgroundId = 'il-rifugio';
  const time = { at: 1000, date: '1970-01-01' };
  for (let total = 1; total <= 500; total++) {
    const next =
      total <= 10
        ? { ...profile, completedLevelIds: [...profile.completedLevelIds, String(total)] }
        : { ...profile, procedural: { ...profile.procedural!, completed: total - 10 } };
    registerWin(profile, next, time);
    profile = next;
    expect(profile.unlockedBackgrounds).toEqual(
      backgroundMilestones.filter((m) => m.target <= total).map((m) => m.backgroundId),
    );
  }
  expect(profile.backgroundId).toBe('il-rifugio');
  expect(profile.streak?.record).toBe(1);
  expect(profile.participation?.days).toHaveLength(1);
  expect(collectionProgress(backgrounds, profile.unlockedBackgrounds, 500)).toEqual({
    unlocked: 11,
    next: undefined,
  });
});
