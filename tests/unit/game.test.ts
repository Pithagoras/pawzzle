import { describe, expect, it } from 'vitest';
import { firstPuzzle } from '../../src/data/first-puzzle';
import { newGame, verifyGame } from '../../src/application/game';
import type { CellState } from '../../src/domain/board';
import { validateSolution } from '../../src/domain/puzzle';
import { layouts } from '../fixtures/layouts';

function connectedRegions(size: number, regions: readonly number[]) {
  for (let region = 0; region < size; region++) {
    const seed = regions.indexOf(region);
    if (seed === -1) return false;
    const visited = new Set([seed]);
    for (const index of visited) {
      const row = Math.floor(index / size);
      const col = index % size;
      for (const neighbor of [
        row > 0 ? index - size : -1,
        row + 1 < size ? index + size : -1,
        col > 0 ? index - 1 : -1,
        col + 1 < size ? index + 1 : -1,
      ]) {
        if (regions[neighbor] === region) visited.add(neighbor);
      }
    }
    if (visited.size !== regions.filter((value) => value === region).length) return false;
  }
  return true;
}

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

  it('verifica solo con N impronte, conta un errore per disposizione e completa senza mutazioni', () => {
    const fresh = newGame(6);
    expect(verifyGame(firstPuzzle, fresh)).toBe(fresh);
    const bad = { ...fresh, board: boardWith(6, [0, 1, 2, 3, 4, 5]) };
    const failed = verifyGame(firstPuzzle, bad);
    expect(failed.errors).toBe(1);
    expect(verifyGame(firstPuzzle, failed)).toBe(failed);
    const crossed = { ...failed, board: [...failed.board] };
    crossed.board[6] = 'cross';
    expect(verifyGame(firstPuzzle, crossed)).toBe(crossed);
    expect(bad.errors).toBe(0);
    const completed = verifyGame(firstPuzzle, {
      ...fresh,
      board: boardWith(6, firstPuzzle.solution),
    });
    expect(completed.completed).toBe(true);
    expect(verifyGame(firstPuzzle, completed)).toBe(completed);
  });
});
