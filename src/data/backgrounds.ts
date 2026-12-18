import manifest from '../../public/backgrounds-manifest.json' with { type: 'json' };

export const backgrounds = manifest.backgrounds;
export type Background = (typeof backgrounds)[number];

export const backgroundMilestones = [
  { target: 10, backgroundId: 'giardino-giapponese' },
  { target: 25, backgroundId: 'orizzonte-orbitale' },
  { target: 50, backgroundId: 'biblioteca-incantata' },
  { target: 75, backgroundId: 'borgo-sul-mare' },
  { target: 100, backgroundId: 'baita-sotto-la-neve' },
  { target: 150, backgroundId: 'foresta-delle-lanterne' },
  { target: 200, backgroundId: 'palazzo-tra-le-nuvole' },
  { target: 300, backgroundId: 'citta-sommersa' },
  { target: 400, backgroundId: 'santuario-dell-aurora' },
  { target: 500, backgroundId: 'giardino-delle-stelle' },
] as const;
export function requiredPuzzles(item: Background) {
  return backgroundMilestones.find((m) => m.backgroundId === item.id)?.target;
}
export function isAvailable(item: Background, owned: readonly string[] = []) {
  return item.id === manifest.defaultId || owned.includes(item.id);
}
export function collectionProgress(
  items: readonly Background[],
  owned: readonly string[] = [],
  completed = 0,
) {
  const unlocked = items.filter((item) => isAvailable(item, owned)).length;
  const next = backgroundMilestones
    .filter((m) => m.target > completed)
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
// Only a new victory at the exact threshold grants a background.
export function earnedBackgrounds(completed: number, owned: string[] = []) {
  const prize = backgroundMilestones.find((m) => m.target === completed);
  return prize && !owned.includes(prize.backgroundId) ? [...owned, prize.backgroundId] : owned;
}
export function backgroundUrl(path: string) {
  return import.meta.env.BASE_URL + path;
}
