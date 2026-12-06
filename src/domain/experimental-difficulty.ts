import { analyzeDifficultyTrace, difficultyTarget } from './puzzle-difficulty';
import {
  analyzeDeduction,
  applyDeduction,
  createDeductionState,
  TECHNIQUES,
} from './puzzle-deduction';
import type { DeductionOptions, DeductionStep } from './puzzle-deduction';
import type { PuzzleLayout } from './puzzle';

export const EXPERIMENTAL_DIFFICULTY_VERSION = 2;
const GROUPS = ['T2', 'T5', 'T6', 'T7'] as const;
type Options = Omit<DeductionOptions, 'techniques'>;

export function profileDeductiveRhythm(layout: PuzzleLayout, trace: readonly DeductionStep[]) {
  let state = createDeductionState(layout);
  if (!state) return null;
  const regionUnits = state.units.filter((unit) => unit.kind === 'region');
  const openRegions = () =>
    regionUnits.map((unit) => {
      const occupancy = unit.cells.map((cell) => state!.cells[cell]);
      return occupancy.includes('confirmed')
        ? null
        : occupancy.filter((cell) => cell === 'candidate').length;
    });
  const snapshots = () => {
    const unresolved = openRegions().filter((count) => count !== null);
    const unitCounts = (kind: 'row' | 'column') =>
      state!.units
        .filter((unit) => unit.kind === kind)
        .map((unit) => unit.cells.filter((cell) => state!.cells[cell] === 'candidate').length);
    return {
      regions: unresolved,
      rows: unitCounts('row'),
      columns: unitCounts('column'),
      multi: unresolved.filter((count) => count >= 2).length,
      triple: unresolved.filter((count) => count >= 3).length,
      single: unresolved.filter((count) => count === 1).length,
      candidates: unresolved.reduce((sum, count) => sum + count, 0),
    };
  };
  type Episode = ReturnType<typeof snapshots> & {
    progress: number;
    steps: number;
    weight: number;
    cascadeEffects: number;
  };
  const episodes: Record<'T2' | 'T5', Episode[]> = { T2: [], T5: [] };
  const active = { T2: false, T5: false };
  const cascades: { start: number; paws: number; unlocked: boolean; final: boolean }[] = [];
  const beforeConfirmation: { at: number; steps: number; weight: number }[] = [];
  const singletons = {
    structural: regionUnits.filter((unit) => unit.cells.length === 1).length,
    elementary: 0,
    advanced: 0,
  };
  const singletonStages = Array.from({ length: 4 }, () => ({ elementary: 0, advanced: 0 }));
  let previousRegions = openRegions();
  let placed = 0,
    cascade = 0,
    cascadeStart = 0,
    encounteredAdvanced = false;
  let advancedSteps = 0,
    advancedWeight = 0;
  for (const step of trace) {
    const count = step.confirmed.length + step.excluded.length;
    const advanced = step.technique > 'T2';
    const weight = count * (step.technique === 'T7' ? 2 : step.technique === 'T6' ? 1.5 : 1);
    for (const limit of ['T2', 'T5'] as const) {
      if (step.technique > limit) {
        if (!active[limit])
          episodes[limit].push({
            ...snapshots(),
            progress: placed / layout.size,
            steps: 0,
            weight: 0,
            cascadeEffects: 0,
          });
        const episode = episodes[limit].at(-1)!;
        episode.steps++;
        episode.weight += weight;
        active[limit] = true;
      } else {
        const episode = episodes[limit].at(-1);
        if (episode) episode.cascadeEffects += count;
        active[limit] = false;
      }
    }
    if (advanced) {
      if (cascade)
        cascades.push({
          start: cascadeStart,
          paws: cascade,
          unlocked: encounteredAdvanced,
          final: false,
        });
      cascade = 0;
      encounteredAdvanced = true;
      advancedSteps++;
      advancedWeight += weight;
    } else if (step.confirmed.length) {
      if (cascade === 0) cascadeStart = placed;
      cascade += step.confirmed.length;
    }
    if (step.confirmed.length) {
      beforeConfirmation.push({
        at: placed / layout.size,
        steps: advancedSteps,
        weight: advancedWeight / layout.size,
      });
      advancedSteps = 0;
      advancedWeight = 0;
    }
    state = applyDeduction(state, step);
    if (!state) return null;
    const currentRegions = openRegions();
    const stage = singletonStages[Math.min(3, Math.floor((4 * placed) / layout.size))];
    for (const [index, count] of currentRegions.entries()) {
      if (count !== 1 || (previousRegions[index] ?? 0) <= 1) continue;
      const origin = advanced ? 'advanced' : 'elementary';
      singletons[origin]++;
      stage[origin]++;
    }
    previousRegions = currentRegions;
    placed += step.confirmed.length;
  }
  if (cascade)
    cascades.push({
      start: cascadeStart,
      paws: cascade,
      unlocked: encounteredAdvanced,
      final: placed === layout.size,
    });
  const peak = episodes.T2.reduce<Episode | undefined>(
    (best, episode) => (!best || episode.weight > best.weight ? episode : best),
    undefined,
  );
  return {
    episodes,
    cascades,
    beforeConfirmation,
    singletons,
    singletonStages,
    peakLoad: (peak?.weight ?? 0) / layout.size,
    peakAmbiguity: peak ? peak.triple / peak.regions.length : 0,
    peakDensity: peak ? peak.candidates / (peak.regions.length * layout.size) : 0,
    peakScope: peak ? peak.regions.length / layout.size : 0,
    maxBeforeConfirmation: Math.max(0, ...beforeConfirmation.map((step) => step.weight)),
  };
}

export const EXPERIMENTAL_THRESHOLDS = {
  intermediateLoad: 1.8,
  sustainedLoad: 3.2,
  exceptionalLoad: 6,
  ambiguity: 0.6,
  scope: 0.4,
} as const;

export function classifyDifficultyV2(layout: PuzzleLayout, options: Options = {}) {
  const size = layout?.size;
  if (!Number.isInteger(size) || size < 6 || size > 10)
    return { status: 'UNCLASSIFIED', reason: 'INVALID' } as const;
  for (const group of GROUPS) {
    const result = analyzeDeduction(
      layout,
      {},
      { ...options, techniques: TECHNIQUES.slice(0, TECHNIQUES.indexOf(group) + 1) },
    );
    if (result.status === 'STALLED') continue;
    if (result.status !== 'SOLVED')
      return { status: 'UNCLASSIFIED', reason: result.status } as const;
    const features = analyzeDifficultyTrace(size, result.trace);
    const { logic, workload } = features;
    const rhythm = profileDeductiveRhythm(layout, result.trace);
    if (!rhythm) return { status: 'UNCLASSIFIED', reason: 'INVALID' } as const;
    const master = difficultyTarget(size, 'MASTER')!;
    const expert = difficultyTarget(size, 'EXPERT')!;
    const withinLimits =
      logic.contradictions <= master.maxContradictions &&
      logic.maxProofEffects <= master.maxProofEffects;
    const limitsMaster =
      logic.contradictions > expert.maxContradictions ||
      logic.maxProofEffects > expert.maxProofEffects;
    const t = EXPERIMENTAL_THRESHOLDS;
    const diffuse = rhythm.peakAmbiguity >= t.ambiguity && rhythm.peakScope >= t.scope;
    const load = Math.max(rhythm.peakLoad, rhythm.maxBeforeConfirmation);
    const { category, reason } = categoryForExperimental(
      group,
      logic,
      load,
      diffuse,
      withinLimits,
      limitsMaster,
    );
    return {
      status: 'CLASSIFIED',
      version: EXPERIMENTAL_DIFFICULTY_VERSION,
      requiredGroup: group,
      category,
      reason,
      withinLimits,
      limitsMaster,
      logic,
      workload,
      rhythm,
      load,
      diffuse,
    } as const;
  }
  return { status: 'UNCLASSIFIED', reason: 'STALLED' } as const;
}

type Group = (typeof GROUPS)[number];
export function categoryForExperimental(
  group: Group,
  logic: ReturnType<typeof analyzeDifficultyTrace>['logic'],
  load: number,
  diffuse: boolean,
  withinLimits: boolean,
  limitsMaster: boolean,
) {
  const t = EXPERIMENTAL_THRESHOLDS;
  if (!withinLimits) return { category: null, reason: 'PROOF_LIMIT' } as const;
  if (group === 'T2') return { category: 'EASY', reason: 'ELEMENTARY_SUFFICIENT' } as const;
  if (limitsMaster) return { category: 'MASTER', reason: 'PROOF_COMPLEXITY' } as const;
  if ((group === 'T6' || group === 'T7') && diffuse && load >= t.exceptionalLoad)
    return { category: 'MASTER', reason: 'EXCEPTIONAL_SEQUENCE' } as const;
  if (group === 'T7') return { category: 'EXPERT', reason: 'CONTRADICTION_REQUIRED' } as const;
  if (group === 'T6') {
    return diffuse && (load >= t.sustainedLoad || (logic.groupShare >= 0.12 && load >= 2.4))
      ? ({ category: 'EXPERT', reason: 'SUSTAINED_SEQUENCE' } as const)
      : ({ category: 'HARD', reason: 'CONSTRAINED_GROUPS' } as const);
  }
  if (logic.intermediateShare >= 0.3)
    return { category: 'HARD', reason: 'INTERMEDIATE_DENSITY' } as const;
  if (diffuse && load >= t.intermediateLoad)
    return { category: 'HARD', reason: 'INTERMEDIATE_SEQUENCE' } as const;
  return { category: 'NORMAL', reason: 'SHORT_INTERMEDIATE' } as const;
}
