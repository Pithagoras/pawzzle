import { describe, expect, it } from 'vitest';
import { firstPuzzle } from '../../src/data/first-puzzle';
import { catalog } from '../../src/data/catalog';
import { puzzle as proceduralPuzzle } from '../fixtures/production-difficulty';
import { newGame, playTap } from '../../src/application/game';
import type { CellState } from '../../src/domain/board';
import { INITIAL_LIVES, validateSolution } from '../../src/domain/puzzle';
import { solvePuzzle } from '../../src/domain/puzzle-solver';
import { layouts } from '../fixtures/layouts';
import { connectedRegions, enumerateSolutions } from '../fixtures/puzzle-reference';

function permutations(values: number[]): number[][] {
  if (!values.length) return [[]];
  return values.flatMap((column) =>
    permutations(values.filter((value) => value !== column)).map((tail) => [column, ...tail]),
  );
}

function boardWith(size: number, paws: readonly number[]): CellState[] {
  return newGame(size).board.map((cell, index) => (paws.includes(index) ? 'paw' : cell));
}

describe('puzzle giocabile', () => {
  it.each([...catalog, proceduralPuzzle(58)])(
    'completa le X solo alla vittoria su $size×$size',
    (puzzle) => {
      const { size, solution } = puzzle;
      const partial = solution
        .slice(0, -1)
        .reduce((state, index) => playTap(puzzle, state, index, 'double'), newGame(size));
      const others = partial.board.flatMap((_, i) => (solution.includes(i) ? [] : [i]));
      const error = playTap(puzzle, partial, others[0], 'double');
      const marked = playTap(puzzle, error, others[1], 'single');
      expect(marked.board.filter((c) => c === 'empty')).toHaveLength(others.length - 1);
      const won = playTap(puzzle, marked, solution.at(-1)!, 'double');
      expect(won).toEqual({
        status: 'won',
        board: marked.board.map((_, i) =>
          solution.includes(i) ? 'paw' : i === others[0] ? 'error-cross' : 'cross',
        ),
        errors: 1,
        lives: 2,
      });
      expect(marked.board[others[2]]).toBe('empty');
    },
  );

  it.each([0, 1])('vince con %i celle da completare', (remaining) => {
    const { size, solution } = firstPuzzle;
    const game = newGame(size);
    const last = solution.at(-1)!;
    game.board = game.board.map((_, i) => (solution.includes(i) ? 'paw' : 'cross'));
    if (remaining) game.board[game.board.indexOf('cross')] = 'empty';
    game.board[last] = 'cross';
    const won = playTap(firstPuzzle, game, last, 'double');
    expect(won.status).toBe('won');
    expect(won.board.filter((cell) => cell === 'cross')).toHaveLength(size ** 2 - size);
  });

  it('distribuisce dieci livelli numerati e con identificativi stabili', () => {
    expect(catalog.map(({ size }) => size)).toEqual([6, 6, 6, 6, 7, 7, 8, 8, 9, 10]);
    expect(catalog[0]).toBe(firstPuzzle);
    catalog.forEach(({ id, level }, index) => {
      expect(level).toBe(index + 1);
      expect(id).toBe(`LEVEL_${String(level).padStart(3, '0')}`);
    });
  });

  it.each(catalog)('certifica struttura e unicità di $id', ({ size, regions, solution }) => {
    expect(regions).toHaveLength(size ** 2);
    expect([...new Set(regions)].sort((a, b) => a - b)).toEqual(
      Array.from({ length: size }, (_, index) => index),
    );
    expect(connectedRegions(size, regions)).toBe(true);

    const found = enumerateSolutions(size, regions);
    expect(found).toEqual([solution]);
    expect(solvePuzzle({ size, regions })).toMatchObject({
      status: 'unique',
      solution: found[0],
      metrics: { solutionCount: 1 },
    });
    expect(validateSolution({ size, regions }, boardWith(size, solution)).valid).toBe(true);
  });

  it('ha regioni connesse e una sola soluzione che coincide con quella dichiarata', () => {
    const { size, regions, solution } = firstPuzzle;
    expect(size).toBe(6);
    expect(regions).toHaveLength(size ** 2);
    expect([...new Set(regions)].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(connectedRegions(size, regions)).toBe(true);
    const candidates = permutations(Array.from({ length: size }, (_, index) => index))
      .filter((columns) =>
        columns.every((column, row) => row === 0 || Math.abs(column - columns[row - 1]) > 1),
      )
      .map((columns) => columns.map((column, row) => row * size + column))
      .filter((paws) => new Set(paws.map((index) => regions[index])).size === size);
    expect(candidates).toEqual([solution]);
    expect(validateSolution(firstPuzzle, boardWith(size, solution)).valid).toBe(true);
  });

  it('LEVEL_010 accetta l’ultima impronta r4c3 in una regione diversa da r10c1', () => {
    const puzzle = catalog[9];
    expect(puzzle.regions[32]).toBe(3);
    expect(puzzle.regions[90]).toBe(9);
    const partial = puzzle.solution
      .filter((cell) => cell !== 32)
      .reduce((game, cell) => playTap(puzzle, game, cell, 'double'), newGame(puzzle.size));
    expect(partial.status).toBe('playing');
    expect(playTap(puzzle, partial, 33, 'double')).toMatchObject({ status: 'playing', errors: 1 });
    const won = playTap(puzzle, partial, 32, 'double');
    expect(won.status).toBe('won');
    expect(validateSolution(puzzle, won.board).valid).toBe(true);
  });

  it.each(layouts)('valida una fixture $size per $size, senza richiedere croci', (layout) => {
    expect(connectedRegions(layout.size, layout.regions)).toBe(true);
    expect(validateSolution(layout, boardWith(layout.size, layout.solution)).valid).toBe(true);
  });

  it('riconosce violazioni senza usare la soluzione dichiarata', () => {
    const bad = boardWith(6, [0, 1, 8, 15, 22, 29]);
    expect(validateSolution(firstPuzzle, bad).violations).toEqual(
      new Set(['adjacency', 'row', 'region']),
    );
    expect(validateSolution(firstPuzzle, []).violations).toEqual(new Set(['board']));
    const duplicateColumn = boardWith(6, [0, 10, 14, 23, 27, 30]);
    expect(validateSolution(firstPuzzle, duplicateColumn).violations.has('column')).toBe(true);
  });

  it('valida solo il doppio tap e modifica atomicamente vite, errori e cella', () => {
    const fresh = newGame(6);
    const crossed = playTap(firstPuzzle, fresh, 1, 'single');
    expect(crossed).toMatchObject({ errors: 0, lives: INITIAL_LIVES, status: 'playing' });
    expect(crossed.board[1]).toBe('cross');
    const failed = playTap(firstPuzzle, crossed, 1, 'double');
    expect(failed).toMatchObject({ errors: 1, lives: INITIAL_LIVES - 1, status: 'playing' });
    expect(failed.board[1]).toBe('error-cross');
    expect(playTap(firstPuzzle, failed, 1, 'single')).toBe(failed);
    expect(playTap(firstPuzzle, failed, 1, 'double')).toBe(failed);
    expect(fresh.board[1]).toBe('empty');
    const correct = playTap(firstPuzzle, failed, 0, 'double');
    expect(correct.board[0]).toBe('paw');
    expect(correct.lives).toBe(failed.lives);
    expect(playTap(firstPuzzle, correct, 0, 'single')).toBe(correct);
  });

  it('perde alla terza impronta errata e vince automaticamente con l’ultima corretta', () => {
    const lost = [1, 2, 3].reduce(
      (state, index) => playTap(firstPuzzle, state, index, 'double'),
      newGame(6),
    );
    expect(lost).toMatchObject({ lives: 0, errors: INITIAL_LIVES, status: 'lost' });
    expect(playTap(firstPuzzle, lost, 4, 'double')).toBe(lost);
    expect(playTap(firstPuzzle, lost, 0, 'single')).toBe(lost);
    const won = firstPuzzle.solution.reduce(
      (state, index) => playTap(firstPuzzle, state, index, 'double'),
      newGame(6),
    );
    expect(won).toMatchObject({ lives: INITIAL_LIVES, errors: 0, status: 'won' });
    expect(playTap(firstPuzzle, won, 1, 'single')).toBe(won);
  });
});
