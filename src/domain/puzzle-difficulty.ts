import { analyzeDeduction, TECHNIQUES } from './puzzle-deduction';
import type { DeductionOptions, DeductionStep, Technique } from './puzzle-deduction';
import type { PuzzleLayout } from './puzzle';
import { solvePuzzle } from './puzzle-solver';

export const DIFFICULTY_VERSION = 1;
export const DIFFICULTIES = ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'MASTER'] as const;
export type DifficultyCategory = (typeof DIFFICULTIES)[number];
type TechniqueLimit = 'T2' | 'T5' | 'T6' | 'T7';

const GROUPS: readonly TechniqueLimit[] = ['T2', 'T5', 'T6', 'T7'];
const TARGET_RULES = {
  EASY: { limit: 'T2', maxContradictions: 0, maxProofEffects: 0 },
  NORMAL: { limit: 'T5', maxContradictions: 0, maxProofEffects: 0 },
  HARD: { limit: 'T6', maxContradictions: 0, maxProofEffects: 0 },
  EXPERT: { limit: 'T7', maxContradictions: 3, maxProofEffects: 8 },
  MASTER: { limit: 'T7', maxContradictions: 8, maxProofEffects: 20 },
} as const;

export interface DifficultyTarget {
  size: number;
  category: DifficultyCategory;
  techniques: readonly Technique[];
  maxContradictions: number;
  maxProofEffects: number;
  recovery: boolean;
}

function techniquesThrough(limit: TechniqueLimit) {
  return TECHNIQUES.slice(0, TECHNIQUES.indexOf(limit) + 1);
}

export function difficultyTarget(
  size: number,
  category: DifficultyCategory,
  recovery = false,
): DifficultyTarget | null {
  if (!Number.isInteger(size) || size < 6 || size > 10 || !DIFFICULTIES.includes(category)) {
    return null;
  }
  if (recovery && category !== 'EASY' && category !== 'NORMAL') return null;
  const { limit, maxContradictions, maxProofEffects } = TARGET_RULES[category];
  return {
    size,
    category,
    techniques: techniquesThrough(limit),
    maxContradictions,
    maxProofEffects,
    recovery,
  };
}

function countByTechnique(): Record<Technique, number> {
  return { T1: 0, T2: 0, T3: 0, T4: 0, T5: 0, T6: 0, T7: 0 };
}

export function analyzeDifficultyTrace(size: number, trace: readonly DeductionStep[]) {
  const stepsByTechnique = countByTechnique();
  const effectsByTechnique = countByTechnique();
  const used = new Set<Technique>();
  let confirmations = 0;
  let exclusions = 0;
  let opening = true;
  let simpleOpeningConfirmations = 0;
  let advancedRun = 0;
  let longestAdvancedRun = 0;
  let maxProofEffects = 0;
  let totalProofEffects = 0;
  for (const step of trace) {
    const technique = step.technique;
    const effects = step.confirmed.length + step.excluded.length;
    stepsByTechnique[technique]++;
    effectsByTechnique[technique] += effects;
    used.add(technique);
    confirmations += step.confirmed.length;
    exclusions += step.excluded.length;
    opening &&= technique === 'T1' || technique === 'T2';
    if (opening) simpleOpeningConfirmations += step.confirmed.length;
    advancedRun = technique === 'T6' || technique === 'T7' ? advancedRun + effects : 0;
    longestAdvancedRun = Math.max(longestAdvancedRun, advancedRun);
    if (technique === 'T7') {
      let proofEffects = 0;
      for (const deduction of step.proof.trace) {
        used.add(deduction.technique);
        if (deduction.technique !== 'T1')
          proofEffects += deduction.confirmed.length + deduction.excluded.length;
      }
      totalProofEffects += proofEffects;
      maxProofEffects = Math.max(maxProofEffects, proofEffects);
    }
  }
  const settled = confirmations + exclusions;
  return {
    workload: {
      size,
      area: size ** 2,
      deductions: trace.length,
      stepsByTechnique,
      confirmations,
      exclusions,
    },
    logic: {
      effectsByTechnique,
      techniquesUsed: TECHNIQUES.filter((technique) => used.has(technique)),
      highestTechnique: TECHNIQUES.reduce<Technique | null>(
        (highest, technique) => (stepsByTechnique[technique] > 0 ? technique : highest),
        null,
      ),
      intermediateShare: settled
        ? (effectsByTechnique.T3 + effectsByTechnique.T4 + effectsByTechnique.T5) / settled
        : 0,
      groupShare: settled ? effectsByTechnique.T6 / settled : 0,
      advancedShare: settled ? (effectsByTechnique.T6 + effectsByTechnique.T7) / settled : 0,
      simpleOpeningConfirmations,
      longestAdvancedRun,
      contradictions: stepsByTechnique.T7,
      maxProofEffects,
      totalProofEffects,
    },
  };
}

type Features = ReturnType<typeof analyzeDifficultyTrace>;
export interface DifficultyClassification extends Features {
  status: 'CLASSIFIED';
  version: number;
  category: DifficultyCategory;
  requiredGroup: TechniqueLimit;
  withinLimits: boolean;
}
type DifficultyAssessment =
  | DifficultyClassification
  | {
      status: 'UNCLASSIFIED';
      reason: 'STALLED' | 'CONTRADICTION' | 'INDETERMINATE' | 'INVALID';
    };
type ClassificationOptions = Omit<DeductionOptions, 'techniques'>;

function categoryFor(limit: TechniqueLimit, logic: Features['logic']): DifficultyCategory {
  switch (limit) {
    case 'T2':
      return 'EASY';
    case 'T5':
      return logic.intermediateShare >= 0.3 ? 'HARD' : 'NORMAL';
    case 'T6':
      return logic.groupShare >= 0.12 ? 'EXPERT' : 'HARD';
    case 'T7':
      return logic.contradictions >= 4 || logic.maxProofEffects > 8 ? 'MASTER' : 'EXPERT';
  }
}

export function classifyDifficulty(
  layout: PuzzleLayout,
  options: ClassificationOptions = {},
): DifficultyAssessment {
  if (!Number.isInteger(layout?.size) || layout.size < 6 || layout.size > 10) {
    return { status: 'UNCLASSIFIED', reason: 'INVALID' };
  }
  for (const limit of GROUPS) {
    const result = analyzeDeduction(
      layout,
      {},
      { ...options, techniques: techniquesThrough(limit) },
    );
    if (result.status === 'STALLED') continue;
    if (result.status !== 'SOLVED') return { status: 'UNCLASSIFIED', reason: result.status };
    const features = analyzeDifficultyTrace(layout.size, result.trace);
    const category = categoryFor(limit, features.logic);
    const { maxContradictions, maxProofEffects } = TARGET_RULES[category];
    return {
      status: 'CLASSIFIED',
      version: DIFFICULTY_VERSION,
      category,
      requiredGroup: limit,
      withinLimits:
        features.logic.contradictions <= maxContradictions &&
        features.logic.maxProofEffects <= maxProofEffects,
      ...features,
    };
  }
  return { status: 'UNCLASSIFIED', reason: 'STALLED' };
}

type Compatibility =
  | { compatible: true; assessment: DifficultyClassification }
  | {
      compatible: false;
      reason:
        'SIZE' | 'UNCERTIFIED' | 'DEDUCTION' | 'CATEGORY' | 'TECHNIQUES' | 'CONTRADICTION_LIMIT';
      assessment?: DifficultyAssessment;
    };

export function checkDifficultyCompatibility(
  layout: PuzzleLayout,
  target: DifficultyTarget,
  { maxSolverNodes = 50000, ...options }: ClassificationOptions & { maxSolverNodes?: number } = {},
): Compatibility {
  if (
    layout.size !== target.size ||
    !Number.isInteger(target.size) ||
    target.size < 6 ||
    target.size > 10
  ) {
    return { compatible: false, reason: 'SIZE' };
  }
  const mathematical = solvePuzzle(layout, {
    maxNodes: maxSolverNodes,
    isCancelled: options.isCancelled,
  });
  if (mathematical.status !== 'unique') return { compatible: false, reason: 'UNCERTIFIED' };
  return assessCertifiedDifficulty(layout, target, options);
}

/** Call only with a layout certified by the Solver or a successful Generator result. */
export function assessCertifiedDifficulty(
  layout: PuzzleLayout,
  target: DifficultyTarget,
  options: ClassificationOptions = {},
): Compatibility {
  if (layout.size !== target.size) return { compatible: false, reason: 'SIZE' };
  const assessment = classifyDifficulty(layout, options);
  if (assessment.status !== 'CLASSIFIED')
    return { compatible: false, reason: 'DEDUCTION', assessment };
  if (
    !assessment.withinLimits ||
    !(assessment.logic.contradictions <= target.maxContradictions) ||
    !(assessment.logic.maxProofEffects <= target.maxProofEffects)
  ) {
    return { compatible: false, reason: 'CONTRADICTION_LIMIT', assessment };
  }
  if (assessment.category !== target.category)
    return { compatible: false, reason: 'CATEGORY', assessment };
  if (
    !assessment.logic.techniquesUsed.every((technique) => target.techniques.includes(technique))
  ) {
    return { compatible: false, reason: 'TECHNIQUES', assessment };
  }
  return { compatible: true, assessment };
}
