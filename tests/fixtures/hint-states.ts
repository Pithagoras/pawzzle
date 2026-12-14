import { catalogV2 } from '../../src/data/catalog-v2';
import { catalog } from '../../src/data/catalog';
import type { CellState } from '../../src/domain/board';
import { analyzeDeduction } from '../../src/domain/puzzle-deduction';
import { samples } from './grid11';

// F6.8a: request before each certified step, then transcribe its effects as player marks.
export function* hintStates(legacySix = false) {
  const layouts = legacySix
    ? catalog.filter((p) => p.size === 6).map((puzzle) => ({ name: 'legacy-' + puzzle.id, puzzle }))
    : [
        ...catalogV2.map((puzzle) => ({ name: puzzle.id, puzzle })),
        ...Object.entries(samples).map(([name, puzzle]) => ({ name, puzzle })),
      ];
  for (const { name, puzzle } of layouts) {
    const { size, regions } = puzzle;
    const layout = { size, regions };
    const board = Array<CellState>(size ** 2).fill('empty');
    for (const [index, step] of analyzeDeduction(layout).trace.entries()) {
      yield { id: name + '-' + index, layout, board: [...board], solution: puzzle.solution };
      for (const i of step.confirmed) board[i] = 'paw';
      for (const i of step.excluded) board[i] = 'cross';
    }
  }
}
