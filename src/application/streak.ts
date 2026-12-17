import type { Profile } from './progression';
import { completedCount } from './progression';
import { win, type Stamp } from '../domain/streak';

export function registerWin(before: Profile, next: Profile, time: Stamp) {
  if (completedCount(next) <= completedCount(before)) return;
  next.streak = win(next.streak ?? before.streak, completedCount(next), time);
  Object.assign(next, creditRewards(next, time.at));
}

// Balance and receipts are committed as one profile, including legacy awards.
export function creditRewards(profile: Profile, at: number): Profile {
  const s = profile.streak;
  if (!s || !s.milestones.some((m) => m.claimedAt === undefined)) return profile;
  const credited = new Set(s.milestones.filter((m) => m.claimedAt !== undefined).map((m) => m.id));
  let availableHints = profile.availableHints;
  const milestones = s.milestones.map((m) => {
    if (m.claimedAt !== undefined) return m;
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
  return creditRewards(current === s ? profile : { ...profile, streak: current }, at);
}
