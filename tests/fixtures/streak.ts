import { win, type Streak } from '../../src/domain/streak';
import { localStamp } from '../../src/infrastructure/streak-clock';
import { participate, type Participation } from '../../src/domain/participation';

export function beforeReward(days = 6, at = Date.now()) {
  let streak: Streak | undefined;
  let participation: Participation | undefined;
  for (let level = 1; level <= days; level++) {
    const date = new Date(at);
    date.setDate(date.getDate() - (days - level + 1));
    const time = {
      date: localStamp(date.getTime()).date,
      at: at - (days - level + 1) * 23 * 3600000,
    };
    streak = win(streak, level, time);
    participation = participate(participation, level, time).participation;
  }
  return { streak, participation, unlockedBackgrounds: [] };
}
