import { layoutFingerprint } from '../../src/domain/procedural-puzzle.ts';

export const PROGRESSION_V3 = 3;

const lateWeights = { EASY: 10, NORMAL: 15, HARD: 45, EXPERT: 24, MASTER: 6 };
const early = [
  [6, 'EASY'],
  [6, 'EASY'],
  [6, 'NORMAL'],
  [6, 'NORMAL'],
  [7, 'NORMAL'],
  [7, 'HARD'],
  [8, 'NORMAL'],
  [8, 'HARD'],
  [9, 'HARD'],
  [10, 'HARD'],
];

export function canonicalDifficultyLayout(layout) {
  return { size: layout.size, regions: [...layoutFingerprint(layout)].map(Number) };
}

export function progressionV3(level, seed, profileForLevel, difficultyTarget) {
  const ordinary = profileForLevel(level, seed, { lateWeights });
  if (!ordinary) return null;
  let { size, category, recovery } = ordinary;
  let state =
    (seed ^
      Math.imul(level, 0x9e3779b1) ^
      Math.imul(Math.floor(level / 0x100000000), 0x85ebca77)) >>>
    0;
  state = Math.imul(state ^ (state >>> 16), 0x7feb352d) >>> 0;
  if (level <= 10) {
    [size, category] = early[level - 1];
    recovery = false;
  } else if (!recovery && level > 20 && level <= 50 && category === 'NORMAL' && state % 3 === 0)
    category = 'HARD';
  else if (!recovery && level > 50 && size === 10 && state % 5 === 0) size = 9;
  return { ...difficultyTarget(size, category, recovery), level, version: PROGRESSION_V3 };
}

const distributions = {
  EASY: ['repair', 'repair', 'multi-front'],
  NORMAL: ['repair', 'multi-front', 'multi-front', 'less-compact-multi-front'],
  HARD: ['multi-front', 'less-compact-multi-front', 'multi-front'],
  EXPERT: ['less-compact-multi-front', 'multi-front', 'less-compact-multi-front', 'repair'],
  MASTER: ['less-compact-multi-front', 'less-compact-multi-front', 'multi-front'],
};

function strategyFor(category, seed, variant) {
  if (variant === 'exclusive') return 'less-compact-multi-front';
  if (variant !== 'mixed' && variant !== 'complete') return 'repair';
  const pool = distributions[category];
  return pool[seed % pool.length];
}

function candidateSeed(job, attempt) {
  let state =
    job.seed ^
    Math.imul(job.level, 0x9e3779b1) ^
    Math.imul(Math.floor(job.level / 0x100000000), 0x85ebca77) ^
    Math.imul(job.round, 0xc2b2ae3d);
  state = Math.imul(state ^ (state >>> 16), 0x7feb352d) + attempt;
  return state >>> 0;
}

export const generatorBudget = {
  maxCandidates: 256,
  maxSolverNodes: 50000,
  maxWork: 2000000,
  maxRepairs: 64,
};
export const difficultyBudget = { maxWork: 250000 };

export function selectExperimental({ job, variant, requested, dependencies, recentGeometry = [] }) {
  const {
    generatePuzzle,
    classifyDifficultyV2,
    fallbackTargets,
    boardGeometry,
    CANDIDATES_PER_TARGET,
    MAX_EASY_SELECTION_CANDIDATES,
    MAX_SELECTION_CANDIDATES,
  } = dependencies;
  const limit =
    requested.category === 'EASY' ? MAX_EASY_SELECTION_CANDIDATES : MAX_SELECTION_CANDIDATES;
  const targets = fallbackTargets(requested);
  const excluded = new Set(job.excluded);
  let attempts = 0;
  const rejected = {
    generation: 0,
    duplicate: 0,
    deduction: 0,
    proof: 0,
    category: 0,
    orientation: 0,
  };
  for (const [index, target] of targets.entries()) {
    const budget = index === targets.length - 1 ? limit - attempts : CANDIDATES_PER_TARGET;
    let preferred = null;
    let extra = 0;
    for (let i = 0; i < budget && attempts < limit; i++) {
      if (preferred && extra++ >= 2) break;
      const seed = candidateSeed(job, attempts++);
      const strategy = strategyFor(target.category, seed, variant);
      const generated = generatePuzzle({
        size: target.size,
        seed,
        strategy,
        geometryStrength: 2,
        ...generatorBudget,
      });
      if (generated.status !== 'success') {
        rejected.generation++;
        continue;
      }
      const { puzzle } = generated;
      const fingerprint = layoutFingerprint(puzzle);
      if (excluded.has(fingerprint)) {
        rejected.duplicate++;
        continue;
      }
      excluded.add(fingerprint);
      const usesCanonical = variant !== 'v2';
      const assess = classifyDifficultyV2(
        usesCanonical ? canonicalDifficultyLayout(puzzle) : puzzle,
        difficultyBudget,
      );
      if (assess.status !== 'CLASSIFIED') {
        rejected.deduction++;
        continue;
      }
      if (!assess.withinLimits) {
        rejected.proof++;
        continue;
      }
      if (assess.category !== target.category) {
        rejected.category++;
        continue;
      }
      // Protect the displayed orientation without requiring the same difficulty label.
      if (usesCanonical) {
        const original = classifyDifficultyV2(puzzle, difficultyBudget);
        if (original.status !== 'CLASSIFIED' || !original.withinLimits) {
          rejected.orientation++;
          continue;
        }
      }
      const geometry = boardGeometry(puzzle).metrics;
      const ready = {
        kind: 'ready',
        puzzle,
        fingerprint,
        assess,
        requested,
        effective: target,
        strategy,
        geometry,
      };
      const similar = recentGeometry.some(
        (previous) =>
          Math.abs(geometry.compactness - previous.compactness) < 0.025 &&
          Math.abs(geometry.articulationShare - previous.articulationShare) < 0.03 &&
          Math.abs(geometry.segments - previous.segments) < 0.02,
      );
      const preferWithoutProof =
        variant === 'complete' && target.category === 'EXPERT' && assess.requiredGroup === 'T7';
      if ((variant !== 'mixed' && variant !== 'complete') || (!similar && !preferWithoutProof))
        return { ...ready, attempts, rejected };
      preferred ??= ready;
    }
    if (preferred) return { ...preferred, attempts, rejected };
  }
  return { kind: 'exhausted', attempts, rejected, requested };
}
