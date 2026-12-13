import { gameStatus } from './game';
import type { GameState } from './game';
import { currentPuzzle, saveSession } from './progression';
import type { Profile } from './progression';
import type { PuzzleDefinition } from '../domain/puzzle';

// Playtest temporaneo: riportare a true prima della release definitiva.
export const HINT_CONSUMPTION_ENABLED = false;

export function canUseHint(balance: number) {
  return !HINT_CONSUMPTION_ENABLED || balance > 0;
}

export function balanceAfterHint(balance: number) {
  return HINT_CONSUMPTION_ENABLED ? balance - 1 : balance;
}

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
    !canUseHint(availableHints)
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
  return saveSession({ ...profile, availableHints: balanceAfterHint(availableHints) }, catalog, {
    ...session,
    game,
    hintsUsed: session.hintsUsed + 1,
    logicalHint: undefined,
  });
}
