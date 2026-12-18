import { maxMultiplier, type Score } from '../domain/score';
import { medals, type Album } from '../domain/achievements';
import { restoreStreak } from '../application/streak';
import { localStamp } from './streak-clock';
import { INITIAL_HINTS, saveSession } from '../application/progression';
import type { Profile, Session } from '../application/progression';
import type { PuzzleDefinition } from '../domain/puzzle';
import { CURVE_VERSION } from '../domain/difficulty-progression';
import { hasLegacyGame, parseGame, readGame } from './game-storage';
import { nonnegativeInteger, object, parseProcedural } from './procedural-storage';
import { catalog as legacyCatalog } from '../data/catalog';
import {
  MIN_ASSIGNABLE_SIZE,
  PROGRESSION_VERSION,
  SELECTION_VERSION,
  STATIC_CATALOG_VERSION,
  productionProfile,
} from '../domain/production-balance';

export const profileKey = 'pawzzle.savegame';

function parseProfile(
  value: unknown,
  catalog: readonly PuzzleDefinition[],
  production: boolean,
): Profile | null {
  if (
    !object(value) ||
    (value.schemaVersion !== 1 &&
      value.schemaVersion !== 2 &&
      value.schemaVersion !== 3 &&
      !(production && value.schemaVersion === 4 && value.catalogVersion === STATIC_CATALOG_VERSION))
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
    value.schemaVersion === 3 || (value.schemaVersion === 4 && value.procedural !== undefined)
      ? parseProcedural(value.procedural, catalog.length, completedLevelIds.length, session)
      : null;
  if ((value.schemaVersion === 3 || value.procedural !== undefined) && !procedural) return null;
  if (value.streak !== undefined && !validStreak(value.streak)) return null;
  const { participation, unlockedBackgrounds } = value;
  if (participation !== undefined && !validParticipation(participation)) return null;
  if (
    unlockedBackgrounds !== undefined &&
    (!Array.isArray(unlockedBackgrounds) ||
      !unlockedBackgrounds.every((id) => typeof id === 'string'))
  )
    return null;
  const { achievements } = value;
  if (achievements !== undefined && !validAlbum(achievements)) return null;
  let score: Score | undefined;
  if (value.score !== undefined) {
    if (!object(value.score)) return null;
    const { total, multiplier } = value.score;
    if (
      !nonnegativeInteger(total) ||
      !nonnegativeInteger(multiplier) ||
      multiplier < 1 ||
      multiplier > maxMultiplier
    )
      return null;
    score = { total, multiplier };
  }
  const base = {
    ...(score ? { score } : {}),
    ...(achievements ? { achievements } : {}),
    ...(participation ? { participation } : {}),
    ...(unlockedBackgrounds ? { unlockedBackgrounds } : {}),
    ...(value.streak ? { streak: migrateStreak(value.streak) } : {}),
    ...(typeof value.backgroundId === 'string' && value.backgroundId
      ? { backgroundId: value.backgroundId }
      : {}),
    ...(typeof value.microanimations === 'boolean'
      ? { microanimations: value.microanimations }
      : {}),
    ...(typeof value.soundEffects === 'boolean' ? { soundEffects: value.soundEffects } : {}),
    ...(typeof value.hapticFeedback === 'boolean' ? { hapticFeedback: value.hapticFeedback } : {}),
    completedLevelIds,
    availableHints,
    ...(procedural ? { procedural } : {}),
    ...(production ? { catalogVersion: STATIC_CATALOG_VERSION } : {}),
  };
  if (session === null) return { ...base, session };
  if (!object(session) || !object(session.game)) return null;
  const { puzzleId, game, trial, elapsedMs, hasUnknownPriorTime } = session;
  const expectedIndex = completedLevelIds.length - Number(game.status === 'won');
  const legacyStatic =
    production &&
    !procedural?.active &&
    (value.schemaVersion !== 4 || session.legacyStatic === true);
  const puzzle = procedural?.active ?? (legacyStatic ? legacyCatalog : catalog)[expectedIndex];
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
      ...(legacyStatic ? { legacyStatic: true as const } : {}),
      ...(logicalHintsUsed ? { logicalHintsUsed } : {}),
      ...(logicalHint ? { logicalHint } : {}),
    },
  };
}

export function readProfile(
  catalog: readonly PuzzleDefinition[],
  storage?: Pick<Storage, 'getItem'>,
  production = false,
) {
  const empty = { ...newEmpty(production) };
  const unreadable = { profile: empty, kind: 'unreadable' } as const;
  try {
    const source = storage ?? localStorage;
    const raw = source.getItem(profileKey);
    if (raw !== null) {
      const data: unknown = JSON.parse(raw);
      // Protect pre-release saves before any legacy conversion or reserve refill.
      if (
        production &&
        object(data) &&
        object(data.procedural) &&
        data.procedural.curveVersion === 3
      )
        return { profile: empty, kind: 'previous-build' } as const;
      const parsed = parseProfile(data, catalog, production);
      if (!parsed || !object(data)) return unreadable;
      const profile = restoreStreak(parsed, localStamp().at);
      const progress = profile.procedural;
      if (
        production &&
        (data.schemaVersion !== 4 || (progress && progress.curveVersion !== PROGRESSION_VERSION))
      ) {
        if (progress) {
          // A reserve is sequential. Retain the compatible prefix, then regenerate at the first gap.
          const firstIncompatible = progress.reserve.findIndex((puzzle) => {
            const target = productionProfile(puzzle.level, progress.seed);
            return (
              puzzle.selectionVersion !== SELECTION_VERSION ||
              puzzle.difficultyVersion !== 2 ||
              puzzle.size < MIN_ASSIGNABLE_SIZE ||
              !target ||
              target.category !== puzzle.requested.category ||
              target.size !== puzzle.requested.size ||
              target.recovery !== puzzle.requested.recovery
            );
          });
          profile.procedural = {
            ...progress,
            curveVersion: PROGRESSION_VERSION,
            reserve:
              firstIncompatible < 0
                ? progress.reserve
                : progress.reserve.slice(0, firstIncompatible),
            search: null,
          };
        }
        return { profile, kind: 'migrated' as const, converted: 0 };
      }
      if (!production && progress && progress.curveVersion !== CURVE_VERSION) {
        return {
          profile: {
            ...profile,
            procedural: { ...progress, curveVersion: CURVE_VERSION, reserve: [], search: null },
          },
          kind: 'migrated' as const,
          converted: 0,
        };
      }
      return profile !== parsed || data.schemaVersion === 1
        ? { profile, kind: 'migrated' as const, converted: 0 }
        : { profile, kind: 'ready' as const };
    }

    const first = (production ? legacyCatalog : catalog)[0];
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
      ...(production ? { legacyStatic: true as const } : {}),
    };
    return {
      profile: saveSession(empty, production ? legacyCatalog : catalog, session),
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
    JSON.stringify({
      schemaVersion:
        profile.catalogVersion === STATIC_CATALOG_VERSION ? 4 : profile.procedural ? 3 : 2,
      ...profile,
    }),
  );
}

function newEmpty(production: boolean): Profile {
  return {
    completedLevelIds: [],
    session: null,
    availableHints: INITIAL_HINTS,
    ...(production ? { catalogVersion: STATIC_CATALOG_VERSION } : {}),
  };
}

function stamp(x: unknown) {
  return (
    object(x) &&
    nonnegativeInteger(x.at) &&
    typeof x.date === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(x.date)
  );
}
function run(x: unknown) {
  return (
    object(x) &&
    typeof x.id === 'string' &&
    nonnegativeInteger(x.count) &&
    stamp(x.last) &&
    typeof x.recovered === 'boolean'
  );
}
type Streak = import('../domain/streak').Streak;
type SavedStreak = Streak | (Omit<Streak, 'version' | 'freezes' | 'waitingWin'> & { version: 1 });
function migrateStreak(s: SavedStreak): Streak {
  if (s.version === 2) return s;
  const { record, level, run, history, milestones } = s;
  return { version: 2, freezes: 0, record, level, run, history, milestones };
}
function validStreak(s: unknown): s is SavedStreak {
  return (
    object(s) &&
    (s.version === 1 ||
      (s.version === 2 &&
        nonnegativeInteger(s.freezes) &&
        (s.waitingWin === undefined ||
          (object(s.waitingWin) &&
            stamp(s.waitingWin) &&
            nonnegativeInteger(s.waitingWin.level) &&
            nonnegativeInteger(s.level) &&
            s.waitingWin.level > s.level &&
            object(s.run) &&
            s.run.recovered === false &&
            s.run.count !== 0)))) &&
    nonnegativeInteger(s.record) &&
    nonnegativeInteger(s.level) &&
    run(s.run) &&
    Array.isArray(s.history) &&
    s.history.every(
      (e: unknown) =>
        object(e) &&
        stamp(e) &&
        typeof e.id === 'string' &&
        typeof e.series === 'string' &&
        (e.kind === 'played' ||
          e.kind === 'recovered' ||
          e.kind === 'declined' ||
          e.kind === 'expired'),
    ) &&
    Array.isArray(s.milestones) &&
    s.milestones.every(
      (m: unknown) =>
        object(m) &&
        stamp(m) &&
        typeof m.series === 'string' &&
        nonnegativeInteger(m.target) &&
        m.id === m.series + '/' + m.target &&
        (m.hints === undefined || nonnegativeInteger(m.hints)) &&
        (m.claimedAt === undefined || nonnegativeInteger(m.claimedAt)),
    )
  );
}
function validParticipation(p: unknown): p is import('../domain/participation').Participation {
  if (!object(p) || p.version !== 1 || !Array.isArray(p.days)) return false;
  const dates = new Set<string>();
  return p.days.every((entry: unknown) => {
    if (
      !object(entry) ||
      !stamp(entry) ||
      typeof entry.date !== 'string' ||
      !nonnegativeInteger(entry.level) ||
      dates.has(entry.date)
    )
      return false;
    dates.add(entry.date);
    return true;
  });
}

function validAlbum(a: unknown): a is Album {
  return (
    object(a) &&
    [a.wins, a.lastWin, a.failures, a.failureLevel, a.dayLevel, a.flawless, a.hard, a.days].every(
      nonnegativeInteger,
    ) &&
    typeof a.series === 'string' &&
    object(a.dates) &&
    !Array.isArray(a.dates) &&
    Object.entries(a.dates).every(
      ([id, date]) =>
        medals.some((m) => m.id === id) &&
        typeof date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(date),
    )
  );
}
