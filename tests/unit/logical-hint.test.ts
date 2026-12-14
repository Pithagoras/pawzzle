import { expect, it } from 'vitest';
import { analyzeLogicalHint, findLogicalHint } from '../../src/application/logical-hint';
import { catalog } from '../../src/data/catalog';
import type { CellState } from '../../src/domain/board';
import {
  analyzeDeduction,
  createDeductionState,
  nextDeduction,
  TECHNIQUES,
} from '../../src/domain/puzzle-deduction';
import { generatePuzzle } from '../../src/domain/puzzle-generator';

it.each([6, 7, 8, 9, 10])('calcola deduzioni utili senza leggere la soluzione su %s×%s', (size) => {
  const puzzle = catalog.find((entry) => entry.size === size)!;
  const layout = {
    size,
    regions: puzzle.regions,
    get solution(): never {
      throw new Error('Soluzione consultata');
    },
  };
  const board = Array<CellState>(size ** 2).fill('empty');
  board[puzzle.solution[0]] = 'revealed-paw';
  const first = nextDeduction(createDeductionState(layout, { confirmed: [puzzle.solution[0]] })!);
  if (first.status !== 'DEDUCTION') throw Error('T1 attesa');
  expect(first.deduction.technique).toBe('T1');
  expect(first.deduction.excluded.length).toBeGreaterThan(0);
  expect(first.deduction.excluded.every((cell) => !puzzle.solution.includes(cell))).toBe(true);
  const hint = findLogicalHint(layout, board)!;
  const unique = new Map([
    [6, 31],
    [7, 42],
    [10, 19],
  ]).get(size);
  if (unique !== undefined) {
    expect(hint.step.technique).toBe('T2');
    expect(hint.step.confirmed).toEqual([unique]);
    expect(puzzle.solution).toContain(unique);
  } else {
    expect(hint.step.technique).toBe('T1');
    expect(hint.step.excluded.length).toBeGreaterThan(0);
    expect(hint.step.excluded.every((i) => first.deduction.excluded.includes(i))).toBe(true);
  }
  expect(board.filter((cell) => cell === 'revealed-paw')).toHaveLength(1);
});

it('ricostruisce le esclusioni e tratta una conferma su X come una su vuoto', () => {
  const puzzle = catalog[0];
  const board = Array<CellState>(puzzle.size ** 2).fill('cross');
  for (const cell of puzzle.solution.slice(0, -1)) board[cell] = 'paw';
  const last = puzzle.solution.at(-1)!;
  const { hint, reconstructed } = analyzeLogicalHint(puzzle, board);
  if (!hint) throw Error('Conferma attesa');
  expect(reconstructed.length).toBeGreaterThan(0);
  expect(hint.step.confirmed).toEqual([last]);
  expect(hint.crossedConfirmations).toEqual([]);
  expect(hint.suggestion.actions).toEqual([last]);
  expect(hint.suggestion).toEqual(
    findLogicalHint(
      puzzle,
      board.map((v, i) => (i === last ? 'empty' : v)),
    )!.suggestion,
  );
  expect(board[last]).toBe('cross');
});

it('gestisce budget, cancellazione e assenza di una deduzione utile', () => {
  const puzzle = catalog[0];
  const board = Array<CellState>(puzzle.size ** 2).fill('empty');
  board[puzzle.solution[0]] = 'paw';
  expect(findLogicalHint(puzzle, board, { maxWork: 0 })).toBeNull();
  expect(findLogicalHint(puzzle, board, { isCancelled: () => true })).toBeNull();
  for (const cell of puzzle.solution) board[cell] = 'paw';
  expect(findLogicalHint(puzzle, board)).toBeNull();
});

it('propone mosse giustificate da T1 a T7 in stati parziali procedurali', () => {
  const seen = new Set<string>();
  for (let seed = 20261204; seed < 20261244 && seen.size < TECHNIQUES.length; seed++) {
    const result = generatePuzzle({
      size: 10,
      seed,
      maxCandidates: 256,
      maxSolverNodes: 50000,
      maxWork: 2000000,
    });
    if (result.status !== 'success') continue;
    const puzzle = result.puzzle;
    const board = Array<CellState>(100).fill('empty');
    let firstExclusion = true;
    for (const step of analyzeDeduction(puzzle).trace) {
      const hint = findLogicalHint(puzzle, board);
      if (hint) {
        expect(hint.step.confirmed.every((cell) => puzzle.solution.includes(cell))).toBe(true);
        expect(hint.step.excluded.every((cell) => !puzzle.solution.includes(cell))).toBe(true);
        expect(
          hint.step.confirmed.length || hint.step.excluded.some((cell) => board[cell] === 'empty'),
        ).toBeTruthy();
        seen.add(hint.step.technique);
      }
      for (const cell of step.confirmed) board[cell] = 'paw';
      for (const cell of step.excluded) {
        board[cell] = firstExclusion ? 'error-cross' : 'cross';
        firstExclusion = false;
      }
    }
  }
  expect([...seen].sort()).toEqual(TECHNIQUES);
});
