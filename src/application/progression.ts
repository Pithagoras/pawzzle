import { newGame } from './game';
import type { GameState } from './game';
import type { TrialState } from './trial';
import type { PuzzleDefinition } from '../domain/puzzle';

export interface Session {
  puzzleId: string;
  game: GameState;
  trial: TrialState | null;
  elapsedMs: number;
  hasUnknownPriorTime: boolean;
  hintsUsed: number;
}

export interface Profile {
  completedLevelIds: string[];
  session: Session | null;
  availableHints: number;
}

export const INITIAL_HINTS = 10;

export function currentPuzzle(profile: Profile, catalog: readonly PuzzleDefinition[]) {
  return catalog[profile.completedLevelIds.length];
}

export function newSession(puzzle: PuzzleDefinition, previous?: Session): Session {
  const game = newGame(puzzle.size);
  if (previous?.puzzleId === puzzle.id) {
    previous.game.board.forEach((cell, index) => {
      if (cell === 'revealed-paw') game.board[index] = cell;
    });
  }
  return {
    puzzleId: puzzle.id,
    game,
    trial: null,
    elapsedMs: 0,
    hasUnknownPriorTime: false,
    hintsUsed: previous?.puzzleId === puzzle.id ? previous.hintsUsed : 0,
  };
}

export function saveSession(
  profile: Profile,
  catalog: readonly PuzzleDefinition[],
  session: Session,
): Profile {
  if (currentPuzzle(profile, catalog)?.id !== session.puzzleId) return profile;
  return {
    ...profile,
    session,
    completedLevelIds:
      session.game.status === 'won'
        ? [...profile.completedLevelIds, session.puzzleId]
        : profile.completedLevelIds,
  };
}

export function createClock(now: () => number) {
  let started: number | undefined;
  return {
    start() {
      started ??= now();
    },
    checkpoint(keepRunning: boolean) {
      if (started === undefined) return 0;
      const current = now();
      const elapsed = Math.floor(current) - Math.floor(started);
      started = keepRunning ? current : undefined;
      return elapsed;
    },
  };
}
