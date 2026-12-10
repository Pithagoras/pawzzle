import { expect, test } from 'vitest';
import { backgrounds, collectionProgress } from '../../src/data/backgrounds';

test('la prossima ricompensa usa la prima soglia mancante anche con un manifesto non ordinato', () => {
  const featured = backgrounds[0];
  const later = { ...featured, id: 'later', requiredCompleted: 30 };
  const nearer = { ...featured, id: 'nearer', requiredCompleted: 14 };
  expect(collectionProgress(backgrounds, 11)).toEqual({ unlocked: 2, next: undefined });
  const extended = [later, ...backgrounds, nearer];
  expect(collectionProgress(extended, 11)).toEqual({ unlocked: 2, next: nearer });
  expect(collectionProgress(extended, 14)).toEqual({ unlocked: 3, next: later });
  expect(collectionProgress(extended, 30)).toEqual({ unlocked: 4, next: undefined });
});
