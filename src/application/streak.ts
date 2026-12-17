import type { Profile } from './progression';
import { completedCount } from './progression';
import { claimable, win, type Stamp } from '../domain/streak';
export function registerWin(before: Profile, next: Profile, time: Stamp) {
  if (completedCount(next) > completedCount(before))
    next.streak = win(before.streak, completedCount(next), time);
}
export function claim(profile: Profile, id: string, at: number): Profile {
  const s = profile.streak;
  const reward = s?.milestones.find((m) => m.id === id);
  if (!s || !reward || !claimable(s, reward, at)) return profile;
  return {
    ...profile,
    availableHints: profile.availableHints + reward.hints,
    streak: {
      ...s,
      milestones: s.milestones.map((m) => (m === reward ? { ...m, claimedAt: at } : m)),
    },
  };
}
