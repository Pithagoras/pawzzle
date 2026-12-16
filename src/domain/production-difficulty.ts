import { classifyDifficultyV2 } from './experimental-difficulty';
import { createDeductionState } from './deduction-state';
import { applyDeduction, findDirectDeduction } from './deduction-rules';
import type { DirectDeduction, Technique } from './deduction-rules';
import type { PuzzleLayout } from './puzzle';

const enabled = new Set<Technique>(['T1', 'T2', 'T3', 'T5']);
const saturationBudget = 250000;

export function isElementary(size: number, step: DirectDeduction) {
  if (step.technique === 'T1' || step.technique === 'T2') return true;
  if (
    (step.technique !== 'T3' && step.technique !== 'T5') ||
    step.units[0].kind !== 'region' ||
    step.premises.length !== 2
  )
    return false;
  // Premises describe the current candidates, including pairs formed during closure.
  const [a, b] = step.premises;
  return (
    Math.abs(Math.floor(a / size) - Math.floor(b / size)) + Math.abs((a % size) - (b % size)) === 1
  );
}

export function saturateElementary(layout: PuzzleLayout, budget = saturationBudget) {
  let state = createDeductionState(layout);
  if (!state) throw Error('Invalid classified layout');
  let work = 0;
  while (true) {
    let first: DirectDeduction | undefined;
    // Visit the entire enumeration to charge the same work as the frozen E closure.
    findDirectDeduction(
      state,
      enabled,
      () => ++work <= budget,
      (step) => {
        if (!first && isElementary(layout.size, step)) first = step;
      },
    );
    if (work > budget || !first) break;
    state = applyDeduction(state, first);
    if (!state) throw Error('Invalid elementary deduction');
  }
  const paws = state.cells.filter((cell) => cell === 'confirmed').length;
  const settled = paws + state.cells.filter((cell) => cell === 'excluded').length;
  const stop = paws === layout.size ? 'solved' : work > budget ? 'limit' : 'fixed';
  return { paws, settled, work, stop } as const;
}

export function applyElementaryCap(
  base: ReturnType<typeof classifyDifficultyV2>,
  layout: PuzzleLayout,
  saturate = saturateElementary,
) {
  if (
    base.status !== 'CLASSIFIED' ||
    !base.withinLimits ||
    (base.category !== 'HARD' && base.category !== 'EXPERT' && base.category !== 'MASTER')
  )
    return base;
  const result = saturate(layout);
  if (
    result.work > saturationBudget ||
    result.stop !== 'solved' ||
    result.settled !== layout.size ** 2 ||
    result.paws !== layout.size
  )
    return base;
  return { ...base, category: 'NORMAL', reason: 'SATURATION_CAP' } as const;
}

export function classifyProductionDifficulty(layout: PuzzleLayout) {
  return applyElementaryCap(classifyDifficultyV2(layout, { maxWork: 250000 }), layout);
}
