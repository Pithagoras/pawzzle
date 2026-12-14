import type { DeductionConflict, DeductionState, LogicalUnit } from './deduction-state';

export const TECHNIQUES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;
export type Technique = (typeof TECHNIQUES)[number];
export type DirectTechnique = Exclude<Technique, 'T7'>;

interface Effects {
  premises: readonly number[];
  premiseExclusions: readonly number[];
  units: readonly LogicalUnit[];
  confirmed: readonly number[];
  excluded: readonly number[];
}

export type DirectDeduction = Effects & { technique: DirectTechnique; sourceUnitCount?: number };
export type DeductionStep =
  | DirectDeduction
  | (Effects & {
      technique: 'T7';
      proof: {
        assumption: { cell: number; value: 'confirmed' | 'excluded' };
        trace: readonly DirectDeduction[];
        conflict: DeductionConflict;
      };
    });

// Without a visitor the engine still returns the first deduction immediately.
type Visit = (step: DirectDeduction) => void;
type Spend = () => boolean;
type OpenUnit = { id: number; candidates: readonly number[] };

function step(
  state: DeductionState,
  technique: DirectTechnique,
  premises: readonly number[],
  ids: readonly number[],
  excluded: readonly number[],
  confirmed: readonly number[] = [],
  sourceUnitCount = 1,
): DirectDeduction {
  return {
    technique,
    premises,
    premiseExclusions:
      technique === 'T1'
        ? []
        : ids
            .slice(0, sourceUnitCount)
            .flatMap((id) =>
              state.units[id].cells.filter((cell) => state.cells[cell] === 'excluded'),
            ),
    units: ids.map((id) => {
      const { kind, index } = state.units[id];
      return { kind, index };
    }),
    confirmed,
    excluded,
  };
}

function directExclusion(state: DeductionState, spend: Spend, visit?: Visit) {
  for (let cell = 0; cell < state.cells.length; cell++) {
    if (state.cells[cell] !== 'confirmed') continue;
    if (!spend()) return null;
    const ids = state.unitIds[cell];
    const peers = new Set([...ids.flatMap((id) => state.units[id].cells), ...state.adjacent[cell]]);
    const excluded = [...peers].filter((peer) => state.cells[peer] === 'candidate');
    if (excluded.length) {
      const result = step(state, 'T1', [cell], ids, excluded);
      if (!visit) return result;
      visit(result);
    }
  }
  return null;
}

function soleCandidate(
  state: DeductionState,
  open: readonly OpenUnit[],
  spend: Spend,
  visit?: Visit,
) {
  for (const { id, candidates } of open) {
    if (!spend()) return null;
    if (candidates.length === 1) {
      const result = step(state, 'T2', candidates, [id], [], candidates);
      if (!visit) return result;
      visit(result);
    }
  }
  return null;
}

function confinement(
  state: DeductionState,
  open: readonly OpenUnit[],
  technique: 'T3' | 'T4',
  spend: Spend,
  visit?: Visit,
) {
  const regionStart = 2 * state.size;
  for (const { id, candidates } of open) {
    if (technique === 'T3' ? id < regionStart : id >= regionStart) continue;
    for (const type of technique === 'T3' ? [0, 1] : [2]) {
      if (!spend()) return null;
      const target = state.unitIds[candidates[0]][type];
      if (!candidates.every((cell) => state.unitIds[cell][type] === target)) continue;
      const excluded = state.units[target].cells.filter(
        (cell) => state.cells[cell] === 'candidate' && !state.unitIds[cell].includes(id),
      );
      if (excluded.length) {
        const result = step(state, technique, candidates, [id, target], excluded);
        if (!visit) return result;
        visit(result);
      }
    }
  }
  return null;
}

function inevitableAdjacency(
  state: DeductionState,
  open: readonly OpenUnit[],
  spend: Spend,
  visit?: Visit,
) {
  for (const { id, candidates } of open) {
    if (!spend()) return null;
    const excluded = state.adjacent[candidates[0]].filter(
      (cell) =>
        state.cells[cell] === 'candidate' &&
        !state.unitIds[cell].includes(id) &&
        candidates.every((source) => state.adjacent[source].includes(cell)),
    );
    if (excluded.length) {
      const result = step(state, 'T5', candidates, [id], excluded);
      if (!visit) return result;
      visit(result);
    }
  }
  return null;
}

function bitCount(mask: number) {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
}

function constrainedGroups(
  state: DeductionState,
  open: readonly OpenUnit[],
  spend: Spend,
  visit?: Visit,
) {
  const { size } = state;
  for (const count of [2, 3]) {
    for (let source = 0; source < 3; source++) {
      const sourceUnits = open.filter(({ id }) => Math.floor(id / size) === source);
      for (let target = 0; target < 3; target++) {
        if (target === source) continue;
        const projections = sourceUnits
          .map(({ id, candidates }) => ({
            id,
            candidates,
            mask: candidates.reduce(
              (mask, cell) => mask | (1 << (state.unitIds[cell][target] % size)),
              0,
            ),
          }))
          .filter(({ mask }) => bitCount(mask) <= count);
        for (let first = 0; first < projections.length; first++) {
          for (let second = first + 1; second < projections.length; second++) {
            if (!spend()) return null;
            const pair = projections[first].mask | projections[second].mask;
            if (bitCount(pair) > count) continue;
            const start = count === 2 ? second : second + 1;
            const end = count === 2 ? second + 1 : projections.length;
            for (let last = start; last < end; last++) {
              if (!spend()) return null;
              const indices = count === 2 ? [first, second] : [first, second, last];
              const mask = pair | projections[last].mask;
              if (bitCount(mask) !== count) continue;
              const sources = indices.map((index) => projections[index].id);
              const premises = indices.flatMap((index) => projections[index].candidates);
              const targets = Array.from({ length: size }, (_, index) => index)
                .filter((index) => (mask & (1 << index)) !== 0)
                .map((index) => target * size + index);
              const excluded = targets.flatMap((id) =>
                state.units[id].cells.filter(
                  (cell) =>
                    state.cells[cell] === 'candidate' &&
                    !sources.includes(state.unitIds[cell][source]),
                ),
              );
              if (excluded.length) {
                const result = {
                  ...step(state, 'T6', premises, [...sources, ...targets], excluded, [], count),
                  sourceUnitCount: count,
                };
                if (!visit) return result;
                visit(result);
              }
            }
          }
        }
      }
    }
  }
  return null;
}

export function findDirectDeduction(
  state: DeductionState,
  enabled: ReadonlySet<Technique>,
  spend: Spend,
  visit?: Visit,
): DirectDeduction | null {
  if (enabled.has('T1')) {
    const exclusion = directExclusion(state, spend, visit);
    if (exclusion) return exclusion;
  }
  const open = state.units.flatMap(({ cells }, id) => {
    if (cells.some((cell) => state.cells[cell] === 'confirmed')) return [];
    return [{ id, candidates: cells.filter((cell) => state.cells[cell] === 'candidate') }];
  });
  if (enabled.has('T2')) {
    const deduction = soleCandidate(state, open, spend, visit);
    if (deduction) return deduction;
  }
  for (const technique of ['T3', 'T4'] as const) {
    if (!enabled.has(technique)) continue;
    const deduction = confinement(state, open, technique, spend, visit);
    if (deduction) return deduction;
  }
  if (enabled.has('T5')) {
    const deduction = inevitableAdjacency(state, open, spend, visit);
    if (deduction) return deduction;
  }
  return enabled.has('T6') ? constrainedGroups(state, open, spend, visit) : null;
}

export function applyDeduction(
  state: DeductionState,
  deduction: DeductionStep,
): DeductionState | null {
  if (!deduction.confirmed.length && !deduction.excluded.length) return null;
  const cells = [...state.cells];
  for (const [indices, value] of [
    [deduction.confirmed, 'confirmed'],
    [deduction.excluded, 'excluded'],
  ] as const) {
    for (const cell of indices) {
      if (!Number.isInteger(cell) || cells[cell] !== 'candidate') return null;
      cells[cell] = value;
    }
  }
  return { ...state, cells };
}
