import { expect, it } from 'vitest';
import {
  canonicalDifficultyLayout,
  progressionV3,
} from '../../scripts/analysis/balance-candidate.js';
import { catalog } from '../../src/data/catalog.ts';
import { profileForLevel } from '../../src/domain/difficulty-progression.ts';
import { difficultyTarget } from '../../src/domain/puzzle-difficulty.ts';
import { solvePuzzle } from '../../src/domain/puzzle-solver.ts';

it('canonicalizza simmetrie e rinominazioni e conserva una soluzione unica', () => {
  const { size, regions } = catalog.at(-1);
  const layout = { size, regions };
  const canonical = canonicalDifficultyLayout(layout);
  expect(canonicalDifficultyLayout(canonical)).toEqual(canonical);
  for (const transformed of [
    regions.map((r) => size - 1 - r),
    regions.map((_, i) => regions[(size - 1 - (i % size)) * size + Math.floor(i / size)]),
    regions.map((_, i) => regions[Math.floor(i / size) * size + size - 1 - (i % size)]),
  ])
    expect(canonicalDifficultyLayout({ size, regions: transformed })).toEqual(canonical);
  expect(solvePuzzle(canonical).status).toBe('unique');
  expect(solvePuzzle(layout).status).toBe('unique');
});

it('mantiene dimensioni, frequenza di recupero e serie avanzate nella progressione proposta', () => {
  const seed = 20261224;
  const profiles = Array.from({ length: 10000 }, (_, i) =>
    progressionV3(i + 1, seed, profileForLevel, difficultyTarget),
  );
  expect(profiles.slice(0, 10).map((p) => p.category)).toEqual([
    'EASY',
    'EASY',
    'NORMAL',
    'NORMAL',
    'NORMAL',
    'HARD',
    'NORMAL',
    'HARD',
    'HARD',
    'HARD',
  ]);
  expect(profiles.slice(10).filter((p) => p.recovery)).toHaveLength(1998);
  expect(profiles[100]).toEqual(progressionV3(101, seed, profileForLevel, difficultyTarget));
  const streaks = profiles
    .map((p) => (['EXPERT', 'MASTER'].includes(p.category) ? '1' : '0'))
    .join('');
  expect(streaks).not.toContain('111');
  expect(profiles.every((p) => p.size >= 6 && p.size <= 10)).toBe(true);
  expect(progressionV3(0, seed, profileForLevel, difficultyTarget)).toBeNull();
});
