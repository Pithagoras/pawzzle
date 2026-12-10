import manifest from '../../public/backgrounds-manifest.json';

export const backgrounds = manifest.backgrounds;
export type Background = (typeof backgrounds)[number];

export function isAvailable(item: Background, completed: number) {
  return completed >= item.requiredCompleted;
}

export function collectionProgress(items: readonly Background[], completed: number) {
  let unlocked = 0;
  let next: Background | undefined;
  for (const item of items) {
    if (isAvailable(item, completed)) unlocked++;
    else if (!next || item.requiredCompleted < next.requiredCompleted) next = item;
  }
  return { unlocked, next };
}

export function activeBackground(id: string | undefined, completed: number) {
  return (
    backgrounds.find((item) => item.id === id && isAvailable(item, completed)) ??
    backgrounds.find((item) => item.id === manifest.defaultId)!
  );
}

export function backgroundUrl(path: string) {
  return import.meta.env.BASE_URL + path;
}
