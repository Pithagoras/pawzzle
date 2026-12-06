import { INITIAL_HINTS, saveSession } from '../application/progression';
import type { Profile, Session } from '../application/progression';
import type { PuzzleDefinition } from '../domain/puzzle';
import { CURVE_VERSION } from '../domain/difficulty-progression';
import { hasLegacyGame, parseGame, readGame } from './game-storage';
import { nonnegativeInteger, object, parseProcedural } from './procedural-storage';

export const profileKey = 'pawzzle.savegame';

function parseProfile(value: unknown, catalog: readonly PuzzleDefinition[]): Profile | null {
  if (
    !object(value) ||
    (value.schemaVersion !== 1 && value.schemaVersion !== 2 && value.schemaVersion !== 3)
  )
    return null;
  const legacy = value.schemaVersion === 1;
  const availableHints = legacy ? INITIAL_HINTS : value.availableHints;
  if (!nonnegativeInteger(availableHints)) return null;
  const { completedLevelIds, session } = value;
  if (
    !Array.isArray(completedLevelIds) ||
    !completedLevelIds.every((id, index) => id === catalog[index]?.id)
  )
    return null;
  const procedural =
    value.schemaVersion === 3
      ? parseProcedural(value.procedural, catalog.length, completedLevelIds.length, session)
      : null;
  if (value.schemaVersion === 3 && !procedural) return null;
  const base = { completedLevelIds, availableHints, ...(procedural ? { procedural } : {}) };
  if (session === null) return { ...base, session };
  if (!object(session) || !object(session.game)) return null;
  const { puzzleId, game, trial, elapsedMs, hasUnknownPriorTime } = session;
  const expectedIndex = completedLevelIds.length - Number(game.status === 'won');
  const puzzle = procedural?.active ?? catalog[expectedIndex];
  if (
    !puzzle ||
    puzzle.id !== puzzleId ||
    !nonnegativeInteger(elapsedMs) ||
    typeof hasUnknownPriorTime !== 'boolean'
  )
    return null;
  const parsed = parseGame({ ...game, trial }, puzzle);
  if (!parsed) return null;
  const revealed = parsed.state.board.filter((cell) => cell === 'revealed-paw').length;
  const logicalHintsUsed = legacy ? 0 : (session.logicalHintsUsed ?? 0);
  const hintsUsed = legacy ? revealed : session.hintsUsed;
  const logicalHint = legacy ? undefined : session.logicalHint;
  if (
    !nonnegativeInteger(logicalHintsUsed) ||
    !nonnegativeInteger(hintsUsed) ||
    hintsUsed !== revealed + logicalHintsUsed ||
    (logicalHint !== undefined &&
      (logicalHint !== 1 || !logicalHintsUsed || parsed.state.status !== 'playing' || parsed.trial))
  )
    return null;
  return {
    ...base,
    session: {
      puzzleId: puzzle.id,
      game: parsed.state,
      trial: parsed.trial,
      elapsedMs,
      hasUnknownPriorTime,
      hintsUsed,
      ...(logicalHintsUsed ? { logicalHintsUsed } : {}),
      ...(logicalHint ? { logicalHint } : {}),
    },
  };
}

export function readProfile(
  catalog: readonly PuzzleDefinition[],
  storage?: Pick<Storage, 'getItem'>,
) {
  const empty: Profile = { completedLevelIds: [], session: null, availableHints: INITIAL_HINTS };
  const unreadable = { profile: empty, kind: 'unreadable' } as const;
  try {
    const source = storage ?? localStorage;
    const raw = source.getItem(profileKey);
    if (raw !== null) {
      const data: unknown = JSON.parse(raw);
      const profile = parseProfile(data, catalog);
      if (!profile || !object(data)) return unreadable;
      const progress = profile.procedural;
      if (progress && progress.curveVersion !== CURVE_VERSION) {
        return {
          profile: {
            ...profile,
            procedural: { ...progress, curveVersion: CURVE_VERSION, reserve: [], search: null },
          },
          kind: 'migrated' as const,
          converted: 0,
        };
      }
      return data.schemaVersion === 1
        ? { profile, kind: 'migrated' as const, converted: 0 }
        : { profile, kind: 'ready' as const };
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
      hintsUsed: previous.state.board.filter((cell) => cell === 'revealed-paw').length,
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
  (storage ?? localStorage).setItem(
    profileKey,
    JSON.stringify({ schemaVersion: profile.procedural ? 3 : 2, ...profile }),
  );
}
