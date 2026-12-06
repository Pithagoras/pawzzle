import { gameStatus } from './game';
import type { GameState } from './game';
import { currentPuzzle, saveSession } from './progression';
import type { Profile } from './progression';
import type { PuzzleDefinition } from '../domain/puzzle';

export function findRevealableCells(puzzle: PuzzleDefinition, game: GameState) {
  return puzzle.solution.filter((index) => {
    const cell = game.board[index];
    return cell === 'empty' || cell === 'cross';
  });
}

export function revealHint(
  profile: Profile,
  catalog: readonly PuzzleDefinition[],
  sample: () => number,
): Profile {
  const { session, availableHints } = profile;
  const puzzle = currentPuzzle(profile, catalog);
  if (
    !session ||
    puzzle?.id !== session.puzzleId ||
    session.trial ||
    session.game.status !== 'playing' ||
    availableHints <= 0
  )
    return profile;

  const candidates = findRevealableCells(puzzle, session.game);
  if (!candidates.length) return profile;
  const index = candidates[Math.floor(sample() * candidates.length)];
  if (index === undefined) return profile;
  const board = [...session.game.board];
  board[index] = 'revealed-paw';
  const game = {
    ...session.game,
    board,
    status: gameStatus(puzzle.size, board, session.game.lives),
  };
  return saveSession({ ...profile, availableHints: availableHints - 1 }, catalog, {
    ...session,
    game,
    hintsUsed: session.hintsUsed + 1,
    logicalHint: undefined,
  });
}
