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
  expect(ids).toEqual(['orizzonte-orbitale']);
  const [free, orbital] = backgrounds;
  expect(collectionProgress([orbital, free])).toEqual({ unlocked: 1, next: orbital });
  expect(requiredStreak(orbital)).toBe(7);
  expect(earnedBackgrounds(6)).toEqual([]);
  expect(earnedBackgrounds(7)).toEqual(ids);
  expect(earnedBackgrounds(545, ids)).toBe(ids);
  expect(collectionProgress(backgrounds, ids)).toEqual({ unlocked: 2, next: undefined });
  expect(activeBackground(undefined, ids)).toBe(free);
  expect(activeBackground(orbital.id, ids)).toBe(orbital);
});
