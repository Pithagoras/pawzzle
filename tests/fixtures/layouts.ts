import type { PuzzleDefinition } from '../../src/domain/puzzle';

export const layouts = [6, 7, 8, 9, 10].map((size): PuzzleDefinition => {
  const columns = Array.from({ length: size }, (_, index) => index);
  const spacedColumns = [
    ...columns.filter((column) => column % 2 === 0),
    ...columns.filter((column) => column % 2 === 1),
  ];
  return {
    id: `FIXTURE_${size}`,
    level: size - 5,
    size,
    difficulty: 'EASY',
    regions: Array.from({ length: size ** 2 }, (_, index) => Math.floor(index / size)),
    solution: spacedColumns.map((column, row) => row * size + column),
  };
});
