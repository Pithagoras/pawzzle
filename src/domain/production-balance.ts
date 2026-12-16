import { profileForLevel } from './difficulty-progression';
import { difficultyTarget } from './puzzle-difficulty';
import type { DifficultyCategory } from './puzzle-difficulty';
import { canonicalRegions } from './procedural-puzzle';
import type { PuzzleLayout } from './puzzle';
import type { GeneratorStrategy } from './puzzle-generator';

// Build switch for new assignments only. Saved puzzles always remain readable.
export const GRID_11_GENERATION_ENABLED = true;
export const STATIC_CATALOG_VERSION = 2;
export const SELECTION_VERSION = 2;
export const PROGRESSION_VERSION = 4;
export const CLASSIFIER_ID = 'B-E';
export const MIN_ASSIGNABLE_SIZE = 7;

const lateWeights = { EASY: 0, NORMAL: 25, HARD: 45, EXPERT: 24, MASTER: 6 };
export const introductoryTargets = [
  [7, 'EASY'],
  [7, 'NORMAL'],
  [8, 'EASY'],
  [8, 'NORMAL'],
  [8, 'HARD'],
  [9, 'NORMAL'],
  [9, 'HARD'],
  [9, 'HARD'],
  [10, 'NORMAL'],
  [10, 'HARD'],
] as const;

export function productionProfile(level: number, seed: number) {
  const ordinary = profileForLevel(level, seed, { lateWeights });
  if (!ordinary) return null;
  let { category, recovery } = ordinary;
  const draw = dimensionDraw(level, seed);

  const fraction = (draw % 1000) / 1000;
  let size: number;
  if (level <= 10) {
    [size, category] = introductoryTargets[level - 1];
    recovery = false;
  } else if (level <= 20) {
    size = fraction < 0.2 ? 8 : fraction < 0.7 ? 9 : 10;
    if (!recovery && category === 'HARD' && level % 3 !== 1 && draw % 8 === 0) category = 'EXPERT';
  } else if (level <= 35) {
    size = fraction < 0.1 ? 8 : fraction < 0.5 ? 9 : 10;
    if (!recovery && category === 'NORMAL')
      category = level % 3 !== 1 && draw % 3 === 0 ? 'EXPERT' : 'HARD';
    if (!recovery && category === 'EXPERT' && level >= 30 && draw % 9 === 0) category = 'MASTER';
  } else if (level <= 50) {
    size = fraction < 0.3 ? 9 : 10;
    if (!recovery && category === 'NORMAL') category = 'HARD';
  } else {
    size = lateSize(draw);
  }
  return { ...difficultyTarget(size, category, recovery)!, level, version: PROGRESSION_VERSION };
}

function dimensionDraw(level: number, seed: number) {
  let state =
    (seed ^
      Math.imul(level, 0x9e3779b1) ^
      Math.imul(Math.floor(level / 0x100000000), 0x85ebca77)) >>>
    0;
  state = Math.imul(state ^ (state >>> 16), 0x7feb352d) >>> 0;
  return (state ^ (state >>> 13)) >>> 0;
}

function lateSize(draw: number) {
  return draw % 1000 < 200 ? 9 : 10;
}
export function policyDProfile(level: number, seed: number) {
  const base = productionProfile(level, seed);
  if (!base || level < 51 || base.size !== 10 || base.category === 'EASY') return base;
  // Each late ordinary profile uses this same draw, even during recovery.
  let count = 0;
  for (let i = 51; i <= level; i++) if (lateSize(dimensionDraw(i, seed)) === 10) count++;
  return count % 7 === 0 ? { ...base, size: 11 } : base;
}
export function canonicalDifficultyLayout(layout: PuzzleLayout): PuzzleLayout {
  return { size: layout.size, regions: canonicalRegions(layout) };
}

const strategyPools: Record<DifficultyCategory, readonly GeneratorStrategy[]> = {
  EASY: ['repair', 'repair', 'multi-front'],
  NORMAL: ['repair', 'multi-front', 'multi-front', 'less-compact-multi-front'],
  HARD: ['repair', 'multi-front', 'less-compact-multi-front', 'less-compact-multi-front'],
  EXPERT: ['less-compact-multi-front', 'multi-front', 'less-compact-multi-front', 'repair'],
  MASTER: ['less-compact-multi-front', 'repair', 'less-compact-multi-front', 'multi-front'],
};

export function productionStrategy(category: DifficultyCategory, seed: number) {
  const pool = strategyPools[category];
  return pool[seed % pool.length];
}

export function shapeSignature({ size, regions }: PuzzleLayout) {
  let boundaries = 0;
  let blocks = 0;
  for (let cell = 0; cell < regions.length; cell++) {
    const right = cell % size < size - 1;
    const below = cell + size < regions.length;
    const id = regions[cell];
    if (right) boundaries += Number(regions[cell + 1] !== id);
    if (below) boundaries += Number(regions[cell + size] !== id);
    if (
      right &&
      below &&
      regions[cell + 1] === id &&
      regions[cell + size] === id &&
      regions[cell + size + 1] === id
    )
      blocks++;
  }
  return { boundaries: boundaries / (2 * size * (size - 1)), blocks: blocks / (size - 1) ** 2 };
}
