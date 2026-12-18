import { initialScore, scoreResult, type Score } from '../domain/score';
import { newGame } from './game';
import type { GameState } from './game';
import type { TrialState } from './trial';
import type { PuzzleDefinition } from '../domain/puzzle';
import { CURVE_VERSION } from '../domain/difficulty-progression';
import { RECENT_CAPACITY } from '../domain/procedural-puzzle';
import type { ProceduralProgress } from '../domain/procedural-puzzle';
import { catalog as legacyCatalog } from '../data/catalog';
import { PROGRESSION_VERSION, STATIC_CATALOG_VERSION } from '../domain/production-balance';

export interface Session {
  puzzleId: string;
  game: GameState;
  trial: TrialState | null;
  elapsedMs: number;
  hasUnknownPriorTime: boolean;
  hintsUsed: number;
  logicalHintsUsed?: number;
  logicalHint?: 1;
  legacyStatic?: true;
}

export interface Profile {
  score?: Score;
  achievements?: import('../domain/achievements').Album;
  streak?: import('../domain/streak').Streak;
  participation?: import('../domain/participation').Participation;
  unlockedBackgrounds?: string[];
  backgroundId?: string;
  microanimations?: boolean;
  soundEffects?: boolean;
  hapticFeedback?: boolean;
  completedLevelIds: string[];
  session: Session | null;
  availableHints: number;
  catalogVersion?: number;
  procedural?: ProceduralProgress;
}

export const INITIAL_HINTS = 10;

export function freshProfile(seed?: number, production = false): Profile {
  const profile: Profile = { completedLevelIds: [], session: null, availableHints: INITIAL_HINTS };
  if (production) profile.catalogVersion = STATIC_CATALOG_VERSION;
  if (seed !== undefined) {
    profile.procedural = {
      curveVersion: production ? PROGRESSION_VERSION : CURVE_VERSION,
      seed,
      completed: 0,
      active: null,
      reserve: [],
      recent: [],
      search: null,
    };
  }
  return profile;
}

export function completedCount(profile: Profile) {
  return profile.completedLevelIds.length + (profile.procedural?.completed ?? 0);
}

export function currentPuzzle(profile: Profile, catalog: readonly PuzzleDefinition[]) {
  const index = profile.completedLevelIds.length;
  if (index < catalog.length) {
    const next = catalog[index];
    return profile.session?.legacyStatic && profile.session.puzzleId === next.id
      ? legacyCatalog[index]
      : next;
  }
  const progress = profile.procedural;
  const level = completedCount(profile) + 1;
  if (progress?.active?.level === level) return progress.active;
  return progress?.reserve[0]?.level === level ? progress.reserve[0] : undefined;
}

export function sessionPuzzle(profile: Profile, catalog: readonly PuzzleDefinition[]) {
  const id = profile.session?.puzzleId;
  if (profile.session?.legacyStatic) return legacyCatalog.find((puzzle) => puzzle.id === id);
  return profile.procedural?.active?.id === id
    ? (profile.procedural?.active ?? undefined)
    : catalog.find((puzzle) => puzzle.id === id);
}

export function newSession(puzzle: PuzzleDefinition): Session {
  return {
    puzzleId: puzzle.id,
    game: newGame(puzzle.size),
    trial: null,
    elapsedMs: 0,
    hasUnknownPriorTime: false,
    hintsUsed: 0,
  };
}

export function saveSession(
  profile: Profile,
  catalog: readonly PuzzleDefinition[],
  session: Session,
): Profile {
  const puzzle = currentPuzzle(profile, catalog);
  if (puzzle?.id !== session.puzzleId) return profile;
  // Only a live attempt can settle. Loading a historical outcome never earns points.
  if (
    session.game.status !== 'playing' &&
    profile.session?.puzzleId === session.puzzleId &&
    profile.session.game.status === 'playing'
  ) {
    const { total, multiplier } = profile.score ?? initialScore;
    const { points, nextMultiplier } = scoreResult(
      session.game.status,
      session.game.lives,
      multiplier,
    );
    profile = { ...profile, score: { total: total + points, multiplier: nextMultiplier } };
  }
  const progress = profile.procedural;
  if (progress && (progress.active === puzzle || progress.reserve[0] === puzzle)) {
    const assigned = progress.active === puzzle ? null : progress.reserve[0];
    return {
      ...profile,
      session,
      procedural: {
        ...progress,
        completed: progress.completed + Number(session.game.status === 'won'),
        active: assigned ?? progress.active,
        reserve: assigned ? progress.reserve.slice(1) : progress.reserve,
        recent: assigned
          ? [...progress.recent, assigned.fingerprint].slice(-RECENT_CAPACITY)
          : progress.recent,
      },
    };
  }
  return {
    ...profile,
    session:
      profile.session?.legacyStatic && profile.session.puzzleId === session.puzzleId
        ? { ...session, legacyStatic: true }
        : session,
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
