import type { PuzzleDefinition } from '../domain/puzzle';

export const firstPuzzle: PuzzleDefinition = {
  id: 'LEVEL_001',
  level: 1,
  size: 6,
  difficulty: 'EASY',
  regions: [
    0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 1, 1, 2, 1, 1, 3, 2, 2, 2, 4, 3, 3, 2, 2, 4, 4, 3, 3, 2, 5,
    4, 4, 4, 3,
  ],
  solution: [0, 10, 14, 23, 27, 31],
};
