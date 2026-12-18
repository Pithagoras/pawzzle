import { emptyAlbum, recordVictory, recordDay } from '../domain/achievements';
import type { PuzzleDefinition } from '../domain/puzzle';
import { completedCount, type Profile } from './progression';

export function recordResult(before: Profile, next: Profile, puzzle: PuzzleDefinition | undefined) {
  const session = next.session;
  if (!puzzle || !session || before.session?.game.status !== 'playing') return;
  const a = before.achievements ?? emptyAlbum();
  if (session.game.status === 'lost') {
    const failureLevel = completedCount(before) + 1;
    next.achievements = {
      ...a,
      flawless: 0,
      failureLevel,
      failures: a.failureLevel === failureLevel ? a.failures + 1 : 1,
    };
  } else if (
    session.game.status === 'won' &&
    next.streak &&
    completedCount(next) > completedCount(before)
  ) {
    next.achievements = recordVictory(
      a,
      { ...session, ...puzzle, errors: session.game.errors, level: completedCount(next) },
      next.streak,
    );
  }
}

export function resolveDay(before: Profile, next: Profile) {
  const a = before.achievements;
  if (a && before.streak?.waitingWin?.level === a.lastWin && next.streak && !next.streak.waitingWin)
    next.achievements = recordDay(a, next.streak);
}
