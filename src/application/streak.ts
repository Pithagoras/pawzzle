import { participate } from '../domain/participation';
import { earnedBackgrounds } from '../data/backgrounds';
import type { Profile } from './progression';
import { completedCount } from './progression';
import { win, type Stamp } from '../domain/streak';

// Read the legacy entitlement without rewriting a save just for opening it.
// The first new victory snapshots ownership from BEFORE the level advances.
export function ownedBackgrounds(profile: Profile): string[] {
  return (
    profile.unlockedBackgrounds ??
    (!profile.participation && profile.completedLevelIds.length >= 10 ? ['orizzonte-orbitale'] : [])
  );
}

export function registerWin(before: Profile, next: Profile, time: Stamp) {
  const level = completedCount(next);
  if (
    level <= completedCount(before) ||
    level <= (next.streak?.level ?? 0) ||
    next.streak?.waitingWin
  )
    return;
  const prior = next.streak ?? before.streak;
  const stamp = prior && time.at < prior.run.last.at ? prior.run.last : time;
  next.streak = win(prior, level, stamp);
  const { participation, hints } = participate(next.participation, level, stamp);
  next.participation = participation;
  next.availableHints += hints;
  next.unlockedBackgrounds = earnedBackgrounds(next.streak.record, ownedBackgrounds(before));
}

export function unlockAfterChoice(profile: Profile): Profile {
  return {
    ...profile,
    unlockedBackgrounds: earnedBackgrounds(profile.streak?.record ?? 0, ownedBackgrounds(profile)),
  };
}

// Balance and receipts are committed as one profile, including legacy awards.
function creditLegacyHints(profile: Profile, at: number): Profile {
  const s = profile.streak;
  if (!s || !s.milestones.some((m) => m.hints !== undefined && m.claimedAt === undefined))
    return profile;
  const credited = new Set(s.milestones.filter((m) => m.claimedAt !== undefined).map((m) => m.id));
  let availableHints = profile.availableHints;
  const milestones = s.milestones.map((m) => {
    if (m.claimedAt !== undefined || m.hints === undefined) return m;
    if (!credited.has(m.id)) availableHints += m.hints;
    credited.add(m.id);
    return { ...m, claimedAt: at };
  });
  return { ...profile, availableHints, streak: { ...s, milestones } };
}

export function restoreStreak(profile: Profile, at: number) {
  const s = profile.streak;
  if (!s) return profile;
  let current = s;
  if (s.record === 1) current = { ...s, record: 0 };
  // A v2 save may have stopped on the recovery dialog for a single day.
  if (current.run.count === 1) {
    const event = current.waitingWin;
    if (event)
      current = win({ ...current, waitingWin: undefined }, event.level, {
        at: event.at,
        date: event.date,
      });
    else if (current.run.recovered)
      current = { ...current, run: { ...current.run, recovered: false } };
  }
  const owned = earnedBackgrounds(current.record, ownedBackgrounds(profile));
  const restored =
    current === s && owned.length === ownedBackgrounds(profile).length
      ? profile
      : { ...profile, streak: current, unlockedBackgrounds: owned };
  return creditLegacyHints(restored, at);
}
