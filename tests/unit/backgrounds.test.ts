import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { restoreStreak } from '../../src/application/streak';
import { freshProfile } from '../../src/application/progression';
import { beforeReward } from '../fixtures/streak';
import { expect, test } from 'vitest';
import {
  backgrounds,
  activeBackground,
  collectionProgress,
  earnedBackgrounds,
  requiredStreak,
} from '../../src/data/backgrounds';
import { streakMilestones } from '../../src/domain/streak';
test('configurazione di sfondi reali, distinti e presenti nel catalogo', () => {
  const ids = streakMilestones.flatMap((m) => (m.backgroundId ? [m.backgroundId] : []));
  expect(new Set(ids).size).toBe(ids.length);
  expect(streakMilestones.map((m) => [m.target, m.backgroundId])).toEqual([
    [3, 'giardino-giapponese'],
    [7, 'orizzonte-orbitale'],
    [30, 'biblioteca-incantata'],
    [45, 'borgo-sul-mare'],
    [60, 'baita-sotto-la-neve'],
    [90, 'foresta-delle-lanterne'],
    [120, 'palazzo-tra-le-nuvole'],
    [180, 'citta-sommersa'],
    [270, 'santuario-dell-aurora'],
    [365, 'giardino-delle-stelle'],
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
  expect(requiredStreak(orbital)).toBe(7);
  expect(activeBackground(undefined, ids)).toBe(free);
  expect(activeBackground(orbital.id, ids)).toBe(orbital);
  expect(earnedBackgrounds(545, ids)).toBe(ids);
});
test.each(streakMilestones)('diritto permanente a $target giorni', ({ target }) => {
  const prior = earnedBackgrounds(target - 1);
  const earned = earnedBackgrounds(target, prior);
  expect(earned).toEqual(
    backgrounds
      .slice(1, 1 + streakMilestones.filter((m) => m.target <= target).length)
      .map((b) => b.id),
  );
  expect(earned.length).toBe(prior.length + 1);
  expect(earnedBackgrounds(target, earnedBackgrounds(0, earned))).toBe(earned);
  const profile = { ...freshProfile(), ...beforeReward(2), backgroundId: 'il-rifugio' };
  profile.streak!.record = target;
  const restored = restoreStreak(profile, Date.now());
  expect(restored).toEqual({ ...profile, unlockedBackgrounds: earned });
  expect(restoreStreak(restored, Date.now())).toBe(restored);
});
