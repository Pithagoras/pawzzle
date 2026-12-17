import type { Stamp } from './streak';

export const participationReward = { days: 7, hints: 2 };
export interface Participation {
  version: 1;
  // Local date is the unique day key. Keep the original instant and winning level.
  days: (Stamp & { level: number })[];
}
export function participate(previous: Participation | undefined, level: number, time: Stamp) {
  const days = previous?.days ?? [];
  if (previous && days.some((d) => d.date === time.date || d.level === level))
    return { participation: previous, hints: 0 };
  const participation: Participation = { version: 1, days: [...days, { ...time, level }] };
  const hints =
    participation.days.length % participationReward.days === 0 ? participationReward.hints : 0;
  return { participation, hints };
}
