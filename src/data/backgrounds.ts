import { streakMilestones } from '../domain/streak';
import manifest from '../../public/backgrounds-manifest.json' with { type: 'json' };

export const backgrounds = manifest.backgrounds;
export type Background = (typeof backgrounds)[number];

export function requiredStreak(item: Background) {
  return streakMilestones.find((m) => m.backgroundId === item.id)?.target;
}
export function isAvailable(item: Background, owned: readonly string[] = []) {
  return item.id === manifest.defaultId || owned.includes(item.id);
}
export function collectionProgress(items: readonly Background[], owned: readonly string[] = []) {
  const unlocked = items.filter((item) => isAvailable(item, owned)).length;
  const next = streakMilestones
    .map((m) => items.find((item) => item.id === m.backgroundId))
    .find((item) => item && !isAvailable(item, owned));
  return { unlocked, next };
}
export function activeBackground(id: string | undefined, owned?: readonly string[]) {
  return (
    backgrounds.find((item) => item.id === id && isAvailable(item, owned)) ??
    backgrounds.find((item) => item.id === manifest.defaultId)!
  );
}
export function earnedBackgrounds(record: number, owned: string[] = []) {
  const added = backgrounds.filter(
    (item) => !isAvailable(item, owned) && (requiredStreak(item) ?? Infinity) <= record,
  );
  return added.length ? [...owned, ...added.map((item) => item.id)] : owned;
}
export function backgroundUrl(path: string) {
  return import.meta.env.BASE_URL + path;
}
