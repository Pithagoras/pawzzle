import { applyDeduction, findDirectDeduction } from '../domain/deduction-rules';
import type { DirectDeduction, Technique } from '../domain/deduction-rules';
import { createDeductionState, findConflict } from '../domain/deduction-state';
import { nextDeduction } from '../domain/puzzle-deduction';
import type {
  DeductionOptions,
  DeductionStep,
  DeductionState,
  LogicalUnit,
} from '../domain/puzzle-deduction';
import type { CellState } from '../domain/board';
import type { PuzzleLayout } from '../domain/puzzle';

type Proof = Extract<DeductionStep, { technique: 'T7' }>['proof'];
type Options = Pick<DeductionOptions, 'maxWork' | 'isCancelled'>;

// Only this projection is needed by the contextual UI. No proof transcript or board marks.
export interface HintSuggestion {
  technique: Technique;
  action: 'place' | 'exclude';
  premises: readonly number[];
  candidates: readonly number[];
  units: readonly LogicalUnit[];
  sourceUnitCount: number;
  actions: readonly number[];
  represented: readonly number[];
  directSupport?: { paw: number; excluded: readonly number[] };
  contradiction?: Pick<Proof, 'assumption' | 'conflict'> & { indirect: boolean };
}

export interface LogicalHint {
  suggestion: HintSuggestion;
  // Compatibility with the current viewer. Never label a manual mark as an error.
  step: DeductionStep;
  reconstructed: readonly DeductionStep[];
  crossedConfirmations: readonly [];
}

function project(
  step: DeductionStep,
  represented: readonly number[],
  support?: HintSuggestion['directSupport'],
): HintSuggestion {
  const placing = step.confirmed.length > 0;
  const base = {
    technique: step.technique,
    action: placing ? ('place' as const) : ('exclude' as const),
    actions: placing ? step.confirmed : step.excluded,
    represented,
  };
  if (step.technique === 'T7') {
    const { assumption, conflict, trace } = step.proof;
    return {
      ...base,
      premises: conflict.cells,
      candidates: [assumption.cell],
      units: 'unit' in conflict ? [conflict.unit] : [],
      sourceUnitCount: 0,
      contradiction: { assumption, conflict, indirect: trace.length > 0 },
    };
  }
  return {
    ...base,
    premises: step.technique === 'T1' ? step.premises : step.premiseExclusions,
    directSupport: support,
    candidates: step.technique === 'T1' ? [] : step.premises,
    units: step.units,
    sourceUnitCount: step.sourceUnitCount ?? Math.min(1, step.units.length),
  };
}

// A peer can share several units. Assign it once, in row/column/region/adjacency order.
function groups(state: DeductionState, step: DirectDeduction) {
  const ids = state.unitIds[step.premises[0]];
  const cells: number[][] = [[], [], [], []];
  for (const cell of step.excluded) {
    const shared = ids.findIndex((id) => state.unitIds[cell].includes(id));
    cells[shared < 0 ? 3 : shared].push(cell);
  }
  return cells.flatMap((excluded, i) =>
    excluded.length ? [{ ...step, excluded, units: step.units.slice(i, i + 1) }] : [],
  );
}

function runs(cells: readonly number[], size: number) {
  const set = new Set(cells);
  return cells.filter((i) => i % size === 0 || !set.has(i - 1)).length;
}

function simpler(a: HintSuggestion, b: HintSuggestion, size: number) {
  // A T1 always has one reason, including adjacency (no named unit).
  const facts = (s: HintSuggestion) =>
    s.premises.length +
    s.candidates.length +
    (s.directSupport ? 1 : 0) +
    (s.technique === 'T1' ? 1 : s.units.length);
  return (
    facts(a) - facts(b) ||
    b.actions.length - a.actions.length ||
    runs(a.actions, size) - runs(b.actions, size)
  );
}

const tiers: readonly Technique[][] = [['T3', 'T4'], ['T5'], ['T6']];

export function analyzeLogicalHint(
  layout: PuzzleLayout,
  board: readonly CellState[],
  { maxWork = 50000, isCancelled }: Options = {},
) {
  let work = 0;
  const reconstructed: DeductionStep[] = [];
  let interrupted = false;
  function spend() {
    if (interrupted || work >= maxWork || isCancelled?.()) {
      interrupted = true;
      return false;
    }
    work++;
    return true;
  }
  function scan(state: DeductionState, techniques: readonly Technique[]) {
    const steps: DirectDeduction[] = [];
    findDirectDeduction(state, new Set(techniques), spend, (step) => steps.push(step));
    return steps;
  }
  function select(): LogicalHint | null {
    if (!Number.isSafeInteger(maxWork) || maxWork < 0 || board.length !== layout.size ** 2)
      return null;
    const confirmed = board.flatMap((v, i) => (v === 'paw' || v === 'revealed-paw' ? [i] : []));
    const initial = createDeductionState(layout, {
      confirmed,
      certifiedExclusions: board.flatMap((v, i) => (v === 'error-cross' ? [i] : [])),
    });
    if (!initial || !spend() || findConflict(initial) || confirmed.length === layout.size)
      return null;
    let state: DeductionState = initial;
    const marked = (i: number) => board[i] === 'cross';
    const empty = (i: number) => board[i] === 'empty';

    function result(
      step: DeductionStep,
      represented: readonly number[] = [],
      support?: HintSuggestion['directSupport'],
    ): LogicalHint {
      const source = support && direct.find((d) => d.premises[0] === support.paw);
      return {
        // The F5.6 viewer describes the original three units of a confirmed paw.
        step:
          step.technique === 'T1'
            ? { ...step, units: direct.find((d) => d.premises[0] === step.premises[0])!.units }
            : step,
        suggestion: project(step, represented, support),
        reconstructed: source && support ? [{ ...source, excluded: support.excluded }] : [],
        crossedConfirmations: [],
      };
    }
    function best(choices: LogicalHint[]) {
      // Equal keys retain the engine's deterministic traversal order.
      return choices.reduce<LogicalHint | null>(
        (winner, hint) =>
          !winner || simpler(hint.suggestion, winner.suggestion, layout.size) < 0 ? hint : winner,
        null,
      );
    }
    function record(step: DeductionStep) {
      const excluded = step.excluded.filter((i) => state.cells[i] === 'candidate');
      if (!excluded.length) return;
      const proven = { ...step, excluded };
      state = applyDeduction(state, proven)!;
      reconstructed.push(proven);
    }

    // Only the T2 probe may look through unmarked direct peers. Every such
    // exclusion must be explained by ONE already visible paw in the same hint.
    const direct = scan(state, ['T1']);
    if (interrupted) return null;
    for (const step of direct) record({ ...step, excluded: step.excluded.filter(marked) });
    let probe = state;
    for (const step of direct) {
      const excluded = step.excluded.filter((i) => probe.cells[i] === 'candidate');
      if (excluded.length) probe = applyDeduction(probe, { ...step, excluded })!;
    }
    if (!spend() || findConflict(probe)) return null;
    const singles: LogicalHint[] = [];
    for (const step of scan(probe, ['T2'])) {
      const missing = step.premiseExclusions.filter(empty);
      const source = missing.length
        ? direct.find((d) => missing.every((i) => d.excluded.includes(i)))
        : undefined;
      if (!missing.length) singles.push(result(step));
      else if (source)
        singles.push(result(step, [], { paw: source.premises[0], excluded: missing }));
    }
    if (interrupted) return null;
    if (singles.length) return best(singles);
    if (probe !== state) {
      const choices = direct
        .flatMap((step) => groups(initial, step))
        .flatMap((step) => {
          const excluded = step.excluded.filter(empty);
          return excluded.length
            ? [result({ ...step, excluded }, step.excluded.filter(marked))]
            : [];
        });
      return best(choices);
    }

    // From here every reconstructed exclusion is both proved and visible.
    // Carry covered effects forward even when a partial rule is revisited.
    const covered = new Map<string, Set<number>>();
    for (;;) {
      let advanced = false;
      for (const tier of tiers) {
        const steps = scan(state, tier);
        if (interrupted) return null;
        const choices: LogicalHint[] = [];
        for (const step of steps) {
          const key = step.technique + step.units.map((u) => u.kind + u.index).join('/');
          const represented = covered.get(key) ?? new Set<number>();
          const known = step.excluded.filter(marked);
          if (known.length) {
            for (const i of known) represented.add(i);
            covered.set(key, represented);
            record({ ...step, excluded: known });
            advanced = true;
          }
          const excluded = step.excluded.filter(empty);
          if (excluded.length) choices.push(result({ ...step, excluded }, [...represented]));
        }
        if (advanced) break;
        if (choices.length) return best(choices);
      }
      if (!advanced) {
        // Keep T1–T6 enabled inside the hypothesis. No recursive T7 or extra budget.
        const next = nextDeduction(state, { maxWork: maxWork - work, isCancelled });
        work += next.metrics.work;
        if (next.status !== 'DEDUCTION' || next.deduction.technique !== 'T7') return null;
        const step = next.deduction;
        if (step.confirmed.length || step.excluded.some(empty)) return result(step);
        record(step);
      }
      if (!spend() || findConflict(state)) return null;
      const placements = scan(state, ['T2']);
      if (interrupted) return null;
      if (placements.length) return best(placements.map((step) => result(step)));
    }
  }
  const hint = select();
  return { hint, work, reconstructed };
}

export function findLogicalHint(
  layout: PuzzleLayout,
  board: readonly CellState[],
  options?: Options,
) {
  return analyzeLogicalHint(layout, board, options).hint;
}
