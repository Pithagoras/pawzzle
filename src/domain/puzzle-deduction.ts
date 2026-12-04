import { applyDeduction, findDirectDeduction, TECHNIQUES } from './deduction-rules';
import type { DeductionStep, DirectDeduction, Technique } from './deduction-rules';
import { createDeductionState, findConflict } from './deduction-state';
import type {
  DeductionConflict,
  DeductionPremises,
  DeductionState,
  LogicalUnit,
} from './deduction-state';
import type { PuzzleLayout } from './puzzle';

export { applyDeduction, createDeductionState, TECHNIQUES };
export type {
  DeductionConflict,
  DeductionPremises,
  DeductionState,
  DeductionStep,
  LogicalUnit,
  Technique,
};

export interface DeductionOptions {
  techniques?: readonly Technique[];
  maxWork?: number;
  isCancelled?: () => boolean;
}

type Interruption = 'budget' | 'cancelled';
type Stop =
  | { status: 'SOLVED' | 'STALLED' }
  | { status: 'CONTRADICTION'; conflict: DeductionConflict }
  | { status: 'INDETERMINATE'; reason: Interruption }
  | { status: 'INVALID' };
type Next = Stop | { status: 'DEDUCTION'; deduction: DeductionStep };

export type NextDeductionResult = Next & { metrics: DeductionMetrics };
export type DeductionAnalysisResult = Stop & {
  state: DeductionState | null;
  trace: DeductionStep[];
  metrics: DeductionMetrics;
};

export interface DeductionMetrics {
  deductions: number;
  byTechnique: Record<Technique, number>;
  highestTechnique: Technique | null;
  confirmed: number;
  excluded: number;
  hypotheses: number;
  contradictionsProved: number;
  hypothesisWork: number;
  contradictionWork: number;
  work: number;
}

function newMetrics(): DeductionMetrics {
  return {
    deductions: 0,
    byTechnique: { T1: 0, T2: 0, T3: 0, T4: 0, T5: 0, T6: 0, T7: 0 },
    highestTechnique: null,
    confirmed: 0,
    excluded: 0,
    hypotheses: 0,
    contradictionsProved: 0,
    hypothesisWork: 0,
    contradictionWork: 0,
    work: 0,
  };
}

function searchContext(
  { techniques = TECHNIQUES, maxWork = 250000, isCancelled }: DeductionOptions,
  metrics: DeductionMetrics,
) {
  if (
    !Number.isSafeInteger(maxWork) ||
    maxWork < 0 ||
    !Array.isArray(techniques) ||
    [...techniques].some((technique) => !TECHNIQUES.includes(technique))
  ) {
    return null;
  }
  let interruption: Interruption | undefined;
  return {
    enabled: new Set(techniques),
    metrics,
    interruption: () => interruption,
    spend() {
      if (interruption) return false;
      if (isCancelled?.()) {
        interruption = 'cancelled';
        return false;
      }
      if (metrics.work >= maxWork) {
        interruption = 'budget';
        return false;
      }
      metrics.work++;
      return true;
    },
  };
}

type SearchContext = NonNullable<ReturnType<typeof searchContext>>;

function proofUnits(trace: readonly DirectDeduction[], conflict: DeductionConflict) {
  const units = new Map<string, LogicalUnit>();
  const all = trace.flatMap((deduction) => deduction.units);
  if ('unit' in conflict) all.push(conflict.unit);
  for (const unit of all) units.set(`${unit.kind}:${unit.index}`, unit);
  return [...units.values()];
}

function findHypothesis(state: DeductionState, context: SearchContext): DeductionStep | null {
  const { metrics, spend, enabled } = context;
  for (let cell = 0; cell < state.cells.length; cell++) {
    if (state.cells[cell] !== 'candidate') continue;
    for (const value of ['confirmed', 'excluded'] as const) {
      const start = metrics.work;
      if (!spend()) return null;
      metrics.hypotheses++;
      const cells = [...state.cells];
      cells[cell] = value;
      let hypothetical: DeductionState = { ...state, cells };
      const trace: DirectDeduction[] = [];
      let conflict: DeductionConflict | null = null;
      while (spend()) {
        conflict = findConflict(hypothetical);
        if (conflict) break;
        const deduction = findDirectDeduction(hypothetical, enabled, spend);
        if (!deduction) break;
        hypothetical = applyDeduction(hypothetical, deduction)!;
        trace.push(deduction);
      }
      const work = metrics.work - start;
      metrics.hypothesisWork += work;
      if (context.interruption()) return null;
      if (conflict) {
        metrics.contradictionsProved++;
        metrics.contradictionWork += work;
        return {
          technique: 'T7',
          premises: state.cells.flatMap((value, index) =>
            value !== 'candidate' || index === cell ? [index] : [],
          ),
          premiseExclusions: state.cells.flatMap((value, index) =>
            value === 'excluded' ? [index] : [],
          ),
          units: proofUnits(trace, conflict),
          confirmed: value === 'excluded' ? [cell] : [],
          excluded: value === 'confirmed' ? [cell] : [],
          proof: { assumption: { cell, value }, trace, conflict },
        };
      }
    }
  }
  return null;
}

function next(state: DeductionState, context: SearchContext): Next {
  if (context.spend()) {
    const conflict = findConflict(state);
    if (conflict) return { status: 'CONTRADICTION', conflict };
    if (state.cells.filter((cell) => cell === 'confirmed').length === state.size) {
      return { status: 'SOLVED' };
    }
    const direct = findDirectDeduction(state, context.enabled, context.spend);
    if (direct) return { status: 'DEDUCTION', deduction: direct };
    if (!context.interruption() && context.enabled.has('T7')) {
      const deduction = findHypothesis(state, context);
      if (deduction) return { status: 'DEDUCTION', deduction };
    }
  }
  const reason = context.interruption();
  return reason ? { status: 'INDETERMINATE', reason } : { status: 'STALLED' };
}

export function nextDeduction(
  state: DeductionState,
  options: DeductionOptions = {},
): NextDeductionResult {
  const metrics = newMetrics();
  const context = searchContext(options, metrics);
  const result: Next = context ? next(state, context) : { status: 'INVALID' };
  return { ...result, metrics };
}

export function analyzeDeduction(
  layout: PuzzleLayout,
  premises: DeductionPremises = {},
  options: DeductionOptions = {},
): DeductionAnalysisResult {
  let state = createDeductionState(layout, premises);
  const metrics = newMetrics();
  const context = searchContext(options, metrics);
  const trace: DeductionStep[] = [];
  if (!state || !context) return { status: 'INVALID', state, trace, metrics };
  for (;;) {
    const result = next(state, context);
    if (result.status !== 'DEDUCTION') return { ...result, state, trace, metrics };
    const { deduction } = result;
    state = applyDeduction(state, deduction)!;
    trace.push(deduction);
    metrics.deductions++;
    metrics.byTechnique[deduction.technique]++;
    if (!metrics.highestTechnique || deduction.technique > metrics.highestTechnique) {
      metrics.highestTechnique = deduction.technique;
    }
    metrics.confirmed += deduction.confirmed.length;
    metrics.excluded += deduction.excluded.length;
  }
}
