import { applyDeduction, createDeductionState, nextDeduction } from '../domain/puzzle-deduction';
import type { DeductionOptions, DeductionStep } from '../domain/puzzle-deduction';
import type { CellState } from '../domain/board';
import type { PuzzleLayout } from '../domain/puzzle';

export interface LogicalHint {
  step: DeductionStep;
  reconstructed: readonly DeductionStep[];
  crossedConfirmations: readonly number[];
}

export function findLogicalHint(
  layout: PuzzleLayout,
  board: readonly CellState[],
  { maxWork = 50000, isCancelled }: Pick<DeductionOptions, 'maxWork' | 'isCancelled'> = {},
): LogicalHint | null {
  if (board.length !== layout.size ** 2) return null;
  let state = createDeductionState(layout, {
    confirmed: board.flatMap((cell, index) =>
      cell === 'paw' || cell === 'revealed-paw' ? [index] : [],
    ),
    certifiedExclusions: board.flatMap((cell, index) => (cell === 'error-cross' ? [index] : [])),
  });
  const reconstructed: DeductionStep[] = [];
  while (state) {
    const result = nextDeduction(state, { maxWork, isCancelled });
    if (result.status !== 'DEDUCTION') return null;
    const step = result.deduction;
    if (step.confirmed.length || step.excluded.some((index) => board[index] === 'empty')) {
      return {
        step,
        reconstructed,
        crossedConfirmations: step.confirmed.filter((index) => board[index] === 'cross'),
      };
    }
    // Only skip exclusions already shown as manual crosses. Prove each before using it.
    state = applyDeduction(state, step);
    reconstructed.push(step);
    maxWork -= result.metrics.work;
  }
  return null;
}
