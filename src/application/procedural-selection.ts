import { profileForLevel } from '../domain/difficulty-progression';
import type { ProgressionConfig } from '../domain/difficulty-progression';
import {
  assessCertifiedDifficulty,
  DIFFICULTIES,
  difficultyTarget,
} from '../domain/puzzle-difficulty';
import type { DifficultyTarget } from '../domain/puzzle-difficulty';
import { generatePuzzle } from '../domain/puzzle-generator';
import { layoutFingerprint, proceduralId } from '../domain/procedural-puzzle';
import { classifyProductionDifficulty } from '../domain/production-difficulty';
import {
  canonicalDifficultyLayout,
  CLASSIFIER_ID,
  MIN_ASSIGNABLE_SIZE,
  policyDProfile,
  productionProfile,
  GRID_11_GENERATION_ENABLED,
  productionStrategy,
  SELECTION_VERSION,
  shapeSignature,
} from '../domain/production-balance';
import type { ProceduralPuzzle } from '../domain/procedural-puzzle';

export interface PuzzleJob {
  id: number;
  level: number;
  seed: number;
  round: number;
  excluded: readonly string[];
  selectionVersion?: number;
  recentShapes?: readonly ReturnType<typeof shapeSignature>[];
}

export type PuzzleOutcome =
  | { kind: 'ready'; id: number; puzzle: ProceduralPuzzle; attempts: number }
  | { kind: 'exhausted' | 'error'; id: number; attempts: number };

type CompatibleAssessment = Extract<
  ReturnType<typeof classifyProductionDifficulty>,
  { status: 'CLASSIFIED' }
>;

export const CANDIDATES_PER_TARGET = 12;
export const MAX_SELECTION_CANDIDATES = 48;
export const MAX_EASY_SELECTION_CANDIDATES = 64;

export function fallbackTargets(
  requested: DifficultyTarget,
  production = false,
): DifficultyTarget[] {
  const targets: DifficultyTarget[] = [];
  const add = (size: number, category: DifficultyTarget['category']) => {
    if (targets.some((target) => target.size === size && target.category === category)) return;
    const target = difficultyTarget(size, category, requested.recovery);
    if (target) targets.push(target);
  };
  const { size, category } = requested;
  if (production) {
    if (size === 11) {
      const base = difficultyTarget(10, category, requested.recovery)!;
      return [
        difficultyTarget(11, category, requested.recovery)!,
        ...fallbackTargets(base, true).slice(0, 3),
      ];
    }
    if (size < MIN_ASSIGNABLE_SIZE) return targets;
    const smaller = Math.max(MIN_ASSIGNABLE_SIZE, size - 1);
    add(size, category);
    add(smaller, category);
    if (category === 'EASY') add(MIN_ASSIGNABLE_SIZE, category);
    const simpler = DIFFICULTIES[DIFFICULTIES.indexOf(category) - 1];
    if (simpler) {
      add(size, simpler);
      add(smaller, simpler);
    }
    return targets;
  }
  const firstSize = category === 'EASY' ? Math.min(size, 8) : size;
  add(firstSize, category);
  add(category === 'EASY' ? 6 : Math.max(6, firstSize - 1), category);
  const simpler = DIFFICULTIES[DIFFICULTIES.indexOf(category) - 1];
  if (simpler) {
    add(simpler === 'EASY' ? Math.min(firstSize, 8) : firstSize, simpler);
    add(
      simpler === 'EASY' ? Math.min(Math.max(6, firstSize - 1), 8) : Math.max(6, firstSize - 1),
      simpler,
    );
  }
  return targets;
}

function candidateSeed(job: PuzzleJob, attempt: number) {
  let state =
    job.seed ^
    Math.imul(job.level, 0x9e3779b1) ^
    Math.imul(Math.floor(job.level / 0x100000000), 0x85ebca77) ^
    Math.imul(job.round, 0xc2b2ae3d);
  state = Math.imul(state ^ (state >>> 16), 0x7feb352d) + attempt;
  return state >>> 0;
}

export function selectProceduralPuzzle(
  job: PuzzleJob,
  candidateLimit = MAX_EASY_SELECTION_CANDIDATES,
  progression?: ProgressionConfig,
  compareScore?: (
    assessment: CompatibleAssessment,
    target: DifficultyTarget,
    preferred: boolean,
  ) => number,
): PuzzleOutcome {
  const production = job.selectionVersion === SELECTION_VERSION;
  const requested = production
    ? (GRID_11_GENERATION_ENABLED ? policyDProfile : productionProfile)(job.level, job.seed)
    : profileForLevel(job.level, job.seed, progression);
  let attempts = 0;
  if (!requested) return { kind: 'error', id: job.id, attempts };
  const targets = fallbackTargets(requested, production);
  const limit = Math.min(
    candidateLimit,
    requested.category === 'EASY' ? MAX_EASY_SELECTION_CANDIDATES : MAX_SELECTION_CANDIDATES,
  );
  const excluded = new Set(job.excluded);
  for (const [index, target] of targets.entries()) {
    const budget = index === targets.length - 1 ? limit - attempts : CANDIDATES_PER_TARGET;
    let preference: PuzzleOutcome | undefined;
    let bestScore = -Infinity;
    let extra = 0;
    for (let candidate = 0; candidate < budget && attempts < limit; candidate++) {
      if (preference && extra++ >= 2) break;
      const seed = candidateSeed(job, attempts++);
      const generated = generatePuzzle({
        size: target.size,
        seed,
        maxCandidates: 256,
        maxSolverNodes: 50000,
        maxWork: 2000000,
        ...(production
          ? { strategy: productionStrategy(target.category, seed), geometryStrength: 2 as const }
          : {}),
      });
      if (generated.status !== 'success') continue;
      const { puzzle } = generated;
      const fingerprint = layoutFingerprint(puzzle);
      if (excluded.has(fingerprint)) continue;
      excluded.add(fingerprint);
      if (production) {
        const canonical = classifyProductionDifficulty(canonicalDifficultyLayout(puzzle));
        if (
          canonical.status !== 'CLASSIFIED' ||
          !canonical.withinLimits ||
          canonical.category !== target.category
        )
          continue;
        const played = classifyProductionDifficulty(puzzle);
        if (played.status !== 'CLASSIFIED' || !played.withinLimits) continue;
        const outcome: PuzzleOutcome = {
          kind: 'ready',
          id: job.id,
          attempts,
          puzzle: {
            ...puzzle,
            id: proceduralId(job.level),
            level: job.level,
            difficulty: canonical.category,
            difficultyVersion: canonical.version,
            classifierId: CLASSIFIER_ID,
            selectionVersion: SELECTION_VERSION,
            fingerprint,
            requested,
            effective: target,
          },
        };
        const shape = shapeSignature(puzzle);
        const similar = job.recentShapes?.some(
          (previous) =>
            Math.abs(previous.boundaries - shape.boundaries) < 0.025 &&
            Math.abs(previous.blocks - shape.blocks) < 0.025,
        );
        const preferred =
          !similar && (target.category !== 'EXPERT' || canonical.requiredGroup !== 'T7');
        if (compareScore && !target.recovery && target.category !== 'EASY') {
          const score = compareScore(played, target, preferred);
          if (score > bestScore) {
            preference = outcome;
            bestScore = score;
          }
          continue;
        }
        if (preferred) return outcome;
        preference ??= outcome;
        continue;
      }
      const result = assessCertifiedDifficulty(puzzle, target, { maxWork: 250000 });
      if (!result.compatible) continue;
      return {
        kind: 'ready',
        id: job.id,
        attempts,
        puzzle: {
          ...puzzle,
          id: proceduralId(job.level),
          level: job.level,
          difficulty: result.assessment.category,
          difficultyVersion: result.assessment.version,
          fingerprint,
          requested,
          effective: target,
        },
      };
    }
    if (preference) return { ...preference, attempts };
  }
  return { kind: 'exhausted', id: job.id, attempts };
}
