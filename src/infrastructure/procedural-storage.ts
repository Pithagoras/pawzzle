import { createDeductionState } from '../domain/deduction-state';
import { CURVE_VERSION, LEGACY_CURVE_VERSION } from '../domain/difficulty-progression';
import { validateSolution } from '../domain/puzzle';
import { DIFFICULTIES } from '../domain/puzzle-difficulty';
import type { DifficultyTarget } from '../domain/puzzle-difficulty';
import {
  validRecentKey,
  expectedReserveLevel,
  layoutFingerprint,
  nextGenerationLevel,
  proceduralId,
  RECENT_CAPACITY,
  RESERVE_CAPACITY,
} from '../domain/procedural-puzzle';
import type { ProceduralProgress, ProceduralPuzzle } from '../domain/procedural-puzzle';
import {
  MIN_ASSIGNABLE_SIZE,
  CLASSIFIER_ID,
  PROGRESSION_VERSION,
  SELECTION_VERSION,
} from '../domain/production-balance';

export function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function nonnegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function seedValue(value: unknown): value is number {
  return nonnegativeInteger(value) && value <= 0xffffffff;
}

function target(value: unknown): value is DifficultyTarget {
  if (!object(value)) return false;
  const { size, category, recovery, maxContradictions, maxProofEffects, techniques } = value;
  return (
    nonnegativeInteger(size) &&
    size >= 6 &&
    size <= 11 &&
    DIFFICULTIES.some((entry) => entry === category) &&
    typeof recovery === 'boolean' &&
    (!recovery || category === 'EASY' || category === 'NORMAL') &&
    nonnegativeInteger(maxContradictions) &&
    nonnegativeInteger(maxProofEffects) &&
    Array.isArray(techniques) &&
    techniques.length > 0 &&
    techniques.length <= 7 &&
    techniques.every((technique, index) => technique === `T${index + 1}`)
  );
}

function parsePuzzle(value: unknown, level: number): ProceduralPuzzle | null {
  if (!object(value)) return null;
  const { requested, effective, size, regions, solution, fingerprint } = value;
  if (
    value.id !== proceduralId(level) ||
    value.level !== level ||
    !seedValue(value.seed) ||
    !nonnegativeInteger(value.generatorVersion) ||
    !value.generatorVersion ||
    !nonnegativeInteger(value.difficultyVersion) ||
    !value.difficultyVersion ||
    (value.classifierId !== undefined && value.classifierId !== CLASSIFIER_ID) ||
    !target(requested) ||
    ('version' in requested &&
      requested.version === PROGRESSION_VERSION &&
      value.classifierId !== CLASSIFIER_ID) ||
    !target(effective) ||
    size !== effective.size ||
    size > requested.size ||
    value.difficulty !== effective.category ||
    requested.recovery !== effective.recovery ||
    DIFFICULTIES.indexOf(effective.category) > DIFFICULTIES.indexOf(requested.category) ||
    !Array.isArray(regions) ||
    !Array.isArray(solution) ||
    solution.length !== size ||
    !solution.every((cell) => nonnegativeInteger(cell) && cell < size ** 2)
  )
    return null;
  const layout = { size, regions };
  if (
    !createDeductionState(layout) ||
    !validateSolution(
      layout,
      regions.map((_, cell) => (solution.includes(cell) ? 'paw' : 'empty')),
    ).valid ||
    fingerprint !== layoutFingerprint(layout)
  )
    return null;
  return {
    ...layout,
    level,
    id: proceduralId(level),
    difficulty: effective.category,
    solution,
    seed: value.seed,
    generatorVersion: value.generatorVersion,
    difficultyVersion: value.difficultyVersion,
    ...(value.classifierId === CLASSIFIER_ID ? { classifierId: CLASSIFIER_ID } : {}),
    ...(value.selectionVersion === SELECTION_VERSION
      ? { selectionVersion: SELECTION_VERSION }
      : {}),
    requested,
    effective,
    fingerprint,
  };
}

export function parseProcedural(
  value: unknown,
  staticCount: number,
  staticCompleted: number,
  session: unknown,
): ProceduralProgress | null {
  if (!object(value)) return null;
  const { seed, completed, recent, curveVersion = LEGACY_CURVE_VERSION } = value;
  if (
    (curveVersion !== LEGACY_CURVE_VERSION &&
      curveVersion !== CURVE_VERSION &&
      curveVersion !== PROGRESSION_VERSION) ||
    !seedValue(seed) ||
    !nonnegativeInteger(completed) ||
    !Number.isSafeInteger(staticCount + completed + 1) ||
    !Array.isArray(recent) ||
    recent.length > RECENT_CAPACITY ||
    !recent.every((key) => typeof key === 'string' && validRecentKey(key)) ||
    !Array.isArray(value.reserve) ||
    value.reserve.length > RESERVE_CAPACITY
  )
    return null;
  const won = object(session) && object(session.game) && session.game.status === 'won';
  const active =
    value.active === null
      ? null
      : parsePuzzle(value.active, staticCount + completed + Number(!won));
  if (
    (!active && (value.active !== null || completed !== 0)) ||
    (active && won && completed === 0) ||
    (active &&
      (staticCompleted !== staticCount || !object(session) || session.puzzleId !== active.id))
  )
    return null;
  const progress: ProceduralProgress = {
    curveVersion,
    seed,
    completed,
    recent,
    active,
    reserve: [],
    search: null,
  };
  const next = expectedReserveLevel(progress, staticCount);
  const keys = new Set(recent);
  if (active) keys.add(active.fingerprint);
  for (const [index, raw] of value.reserve.entries()) {
    const puzzle = parsePuzzle(raw, next + index);
    if (!puzzle || keys.has(puzzle.fingerprint)) return null;
    if (
      curveVersion === PROGRESSION_VERSION &&
      (puzzle.size < MIN_ASSIGNABLE_SIZE ||
        puzzle.requested.size < MIN_ASSIGNABLE_SIZE ||
        puzzle.selectionVersion !== SELECTION_VERSION ||
        puzzle.difficultyVersion !== 2)
    )
      return null;
    keys.add(puzzle.fingerprint);
    progress.reserve.push(puzzle);
  }
  if (value.search !== null) {
    if (!object(value.search)) return null;
    const { level, round, blocked } = value.search;
    if (
      level !== nextGenerationLevel(progress, staticCount) ||
      !nonnegativeInteger(round) ||
      typeof blocked !== 'boolean'
    )
      return null;
    progress.search = { level, round, blocked };
  }
  return progress;
}
