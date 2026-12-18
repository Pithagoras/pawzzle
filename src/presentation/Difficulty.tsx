import type { PuzzleDefinition } from '../domain/puzzle';

export function Difficulty({ puzzle, id }: { puzzle: PuzzleDefinition; id?: string }) {
  const difficulty =
    puzzle.difficulty === 'BEGINNER'
      ? 'EASY'
      : puzzle.difficulty === 'MEDIUM'
        ? 'NORMAL'
        : puzzle.difficulty;
  return (
    <span id={id} className="difficulty" data-difficulty={difficulty}>
      {difficulty}
    </span>
  );
}
