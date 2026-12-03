import { saveSession } from '../application/progression';
import type { Profile, Session } from '../application/progression';
import type { PuzzleDefinition } from '../domain/puzzle';
import { hasLegacyGame, parseGame, readGame } from './game-storage';

export const profileKey = 'pawzzle.savegame';

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseProfile(value: unknown, catalog: readonly PuzzleDefinition[]): Profile | null {
  if (!object(value) || value.schemaVersion !== 1) return null;
  const { completedLevelIds, session } = value;
  if (
    !Array.isArray(completedLevelIds) ||
    !completedLevelIds.every((id, index) => id === catalog[index]?.id)
  )
    return null;
  if (session === null) return { completedLevelIds, session };
  if (!object(session) || !object(session.game)) return null;
  const { puzzleId, game, trial, elapsedMs, hasUnknownPriorTime } = session;
  const expectedIndex = completedLevelIds.length - Number(game.status === 'won');
  const puzzle = catalog[expectedIndex];
  if (
    !puzzle ||
    puzzle.id !== puzzleId ||
    typeof elapsedMs !== 'number' ||
    !Number.isSafeInteger(elapsedMs) ||
    elapsedMs < 0 ||
    typeof hasUnknownPriorTime !== 'boolean'
  )
    return null;
  const parsed = parseGame({ ...game, trial }, puzzle);
  if (!parsed) return null;
  return {
    completedLevelIds,
    session: {
      puzzleId: puzzle.id,
      game: parsed.state,
      trial: parsed.trial,
      elapsedMs,
      hasUnknownPriorTime,
    },
  };
}

export function readProfile(
  catalog: readonly PuzzleDefinition[],
  storage?: Pick<Storage, 'getItem'>,
) {
  const empty: Profile = { completedLevelIds: [], session: null };
  const unreadable = { profile: empty, kind: 'unreadable' } as const;
  try {
    const source = storage ?? localStorage;
    const raw = source.getItem(profileKey);
    if (raw !== null) {
      const profile = parseProfile(JSON.parse(raw), catalog);
      return profile ? { profile, kind: 'ready' as const } : unreadable;
    }

    const first = catalog[0];
    if (first?.id !== 'LEVEL_001' || !hasLegacyGame(first.id, source)) {
      return { profile: empty, kind: 'ready' as const };
    }
    const previous = readGame(first, source);
    if (previous.kind === 'unreadable') return unreadable;
    const session: Session = {
      puzzleId: first.id,
      game: previous.state,
      trial: previous.trial,
      elapsedMs: 0,
      hasUnknownPriorTime: true,
    };
    return {
      profile: saveSession(empty, catalog, session),
      kind: 'migrated' as const,
      converted: previous.kind === 'migrated' ? previous.converted : 0,
    };
  } catch {
    return unreadable;
  }
}

export function writeProfile(profile: Profile, storage?: Pick<Storage, 'setItem'>) {
  (storage ?? localStorage).setItem(profileKey, JSON.stringify({ schemaVersion: 1, ...profile }));
}
