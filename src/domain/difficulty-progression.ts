import { DIFFICULTIES, DIFFICULTY_VERSION, difficultyTarget } from './puzzle-difficulty';
import type { DifficultyCategory, DifficultyTarget } from './puzzle-difficulty';

type Weights = Readonly<Record<DifficultyCategory, number>>;

export const LEGACY_CURVE_VERSION = 1;
export const CURVE_VERSION = 2;

export interface ProgressionConfig {
  lateWeights?: Weights;
  curveVersion?: typeof LEGACY_CURVE_VERSION | typeof CURVE_VERSION;
}

export interface LevelProfile extends DifficultyTarget {
  level: number;
  version: number;
}

export const DEFAULT_LATE_WEIGHTS: Weights = {
  EASY: 10,
  NORMAL: 15,
  HARD: 39,
  EXPERT: 26,
  MASTER: 10,
};

const INTRO_WEIGHTS = { EASY: 45, NORMAL: 43, HARD: 12, EXPERT: 0, MASTER: 0 };
const LEGACY_WEIGHTS: readonly Weights[] = [
  INTRO_WEIGHTS,
  { EASY: 18, NORMAL: 38, HARD: 38, EXPERT: 6, MASTER: 0 },
  { EASY: 10, NORMAL: 26, HARD: 45, EXPERT: 16, MASTER: 3 },
  { EASY: 7, NORMAL: 18, HARD: 42, EXPERT: 26, MASTER: 7 },
];
const EARLY_WEIGHTS: readonly Weights[] = [
  INTRO_WEIGHTS,
  { EASY: 0, NORMAL: 42, HARD: 58, EXPERT: 0, MASTER: 0 },
  { EASY: 0, NORMAL: 24, HARD: 52, EXPERT: 24, MASTER: 0 },
  { EASY: 0, NORMAL: 20, HARD: 48, EXPERT: 26, MASTER: 6 },
];

function randomFor(seed: number, index: number, stream: number) {
  let state =
    (seed ^
      Math.imul(index >>> 0, 0x9e3779b1) ^
      Math.imul(Math.floor(index / 0x100000000), 0x85ebca77) ^
      Math.imul(stream, 0xc2b2ae3d)) >>>
    0;
  state = Math.imul(state ^ (state >>> 16), 0x7feb352d) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function shuffled<T>(values: T[], random: () => number) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function recoveryOffset(seed: number, group: number) {
  return 1 + Math.floor(randomFor(seed, group, 1)() * 3);
}

function lateCategory(level: number, seed: number, weights: Weights, earlyLevels: number) {
  const index = level - earlyLevels - 1;
  const block = Math.floor(index / 100);
  const position = index % 100;
  const random = randomFor(seed, block, 2);
  const recovery = Array.from(
    { length: 20 },
    (_, group) => 5 * group + recoveryOffset(seed, earlyLevels / 5 + 20 * block + group),
  );
  const quotas = (categories: readonly DifficultyCategory[]) =>
    categories.flatMap((category) => Array<DifficultyCategory>(weights[category]).fill(category));
  const easy = shuffled(quotas(['EASY', 'NORMAL']), random);
  const recoveryIndex = recovery.indexOf(position);
  if (recoveryIndex !== -1) return easy[recoveryIndex];

  const high = shuffled(quotas(['EXPERT', 'MASTER']), random);
  const available = Array.from({ length: 100 }, (_, slot) => slot).filter(
    (slot) => !recovery.includes(slot),
  );
  const highSlots = shuffled(
    available.filter((slot) => slot % 3 !== 0),
    random,
  ).slice(0, high.length);
  const highIndex = highSlots.indexOf(position);
  if (highIndex !== -1) return high[highIndex];

  const remaining = shuffled([...easy.slice(recovery.length), ...quotas(['HARD'])], random);
  return remaining[available.filter((slot) => !highSlots.includes(slot)).indexOf(position)];
}

function validWeights(weights: Weights) {
  const values = DIFFICULTIES.map((category) => weights[category]);
  // There are 20 recovery slots and at least 46 slots available to EXPERT/MASTER.
  return (
    values.every((weight) => Number.isInteger(weight) && weight >= 0) &&
    values.reduce((total, weight) => total + weight, 0) === 100 &&
    weights.EASY + weights.NORMAL >= 20 &&
    weights.EXPERT + weights.MASTER <= 46
  );
}

function earlyCategory(
  weights: Weights,
  random: number,
  recovery: boolean,
  protectedSlot: boolean,
) {
  const allowed: readonly DifficultyCategory[] = recovery
    ? ['EASY', 'NORMAL']
    : protectedSlot
      ? ['EASY', 'NORMAL', 'HARD']
      : DIFFICULTIES;
  let remaining = random * allowed.reduce((sum, category) => sum + weights[category], 0);
  for (const category of allowed) {
    remaining -= weights[category];
    if (remaining < 0) return category;
  }
  return allowed[allowed.length - 1];
}

export function profileForLevel(
  level: number,
  seed: number,
  { lateWeights = DEFAULT_LATE_WEIGHTS, curveVersion = CURVE_VERSION }: ProgressionConfig = {},
): LevelProfile | null {
  if (
    !Number.isSafeInteger(level) ||
    level < 1 ||
    !Number.isInteger(seed) ||
    seed < 0 ||
    seed > 0xffffffff ||
    !validWeights(lateWeights)
  ) {
    return null;
  }
  const random = randomFor(seed, level, 3);
  const recovery = (level - 1) % 5 === recoveryOffset(seed, Math.floor((level - 1) / 5));
  const legacy = curveVersion === LEGACY_CURVE_VERSION;
  const earlyLevels = legacy ? 100 : 50;
  const phase =
    level <= 10 ? 0 : level <= (legacy ? 25 : 20) ? 1 : level <= (legacy ? 50 : 35) ? 2 : 3;
  const category =
    level > earlyLevels
      ? lateCategory(level, seed, lateWeights, earlyLevels)
      : earlyCategory(
          (legacy ? LEGACY_WEIGHTS : EARLY_WEIGHTS)[phase],
          random(),
          recovery,
          level % 3 === 1,
        );
  const dimensionDraw = random();
  let size: number;
  if (level > earlyLevels)
    size = recovery ? (category === 'EASY' || dimensionDraw < 0.5 ? 8 : 9) : 10;
  else {
    if (phase === 0) size = [6, 6, 6, 7, 7, 8, 8, 8, 9, 9][level - 1];
    else if (phase === 1) size = dimensionDraw < 0.6 ? 8 : 9;
    else if (phase === 2) size = dimensionDraw < 0.55 ? 9 : 10;
    else size = dimensionDraw < 0.2 ? 9 : 10;
    if (recovery) size = Math.max(6, size - 1);
  }
  const target = difficultyTarget(size, category, recovery);
  return target ? { ...target, level, version: DIFFICULTY_VERSION } : null;
}
