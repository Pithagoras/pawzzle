import { achievementFamilies } from '../data/achievements';
import type { PuzzleDefinition } from './puzzle';
import type { Streak } from './streak';

export const medals = achievementFamilies.flatMap((f) => f.entries);
export interface Album {
  wins: number;
  lastWin: number;
  failureLevel: number;
  dayLevel: number;
  failures: number;
  flawless: number;
  hard: number;
  series: string;
  days: number;
  dates: Record<string, string>;
}
export function emptyAlbum(): Album {
  return {
    wins: 0,
    lastWin: 0,
    failureLevel: 0,
    dayLevel: 0,
    failures: 0,
    flawless: 0,
    hard: 0,
    series: '',
    days: 0,
    dates: {},
  };
}

export function progress(id: string, a: Album) {
  if (id.startsWith('streak-')) return a.days;
  if (id.startsWith('puzzles-')) return a.wins;
  if (id === 'flawless-series-10') return a.flawless;
  if (id === 'unassisted-hard-plus-100') return a.hard;
  return 0;
}

// Only the new played event counts. Never import an existing run or record.
export function recordDay(a: Album, s: Streak): Album {
  const event = s.history.at(-1);
  if (
    a.dayLevel >= a.lastWin ||
    !event ||
    event.kind !== 'played' ||
    event.id !== 'win/' + a.lastWin ||
    s.level !== a.lastWin ||
    s.waitingWin
  )
    return a;
  const days = (a.series === s.run.id ? a.days : 0) + 1;
  const dates = { ...a.dates };
  for (const { id, target } of medals) {
    if (id.startsWith('streak-') && target && days >= target) dates[id] ??= event.date;
  }
  return { ...a, dayLevel: a.lastWin, days, series: s.run.id, dates };
}

interface Result extends Pick<PuzzleDefinition, 'size' | 'difficulty'> {
  level: number;
  errors: number;
  hintsUsed: number;
  elapsedMs: number;
  hasUnknownPriorTime: boolean;
}

export function recordVictory(a: Album, r: Result, s: Streak): Album {
  if (r.level <= a.lastWin) return a;
  const { size, difficulty, elapsedMs } = r;
  const hard = ['HARD', 'EXPERT', 'MASTER'].includes(difficulty);
  const solo = r.hintsUsed === 0;
  const clean = r.errors === 0;
  const fast = (seconds: number) => !r.hasUnknownPriorTime && elapsedMs < seconds * 1000;
  const next = {
    ...a,
    wins: a.wins + 1,
    lastWin: r.level,
    failures: 0,
    flawless: clean ? a.flawless + 1 : 0,
    hard: a.hard + Number(hard && solo),
    dates: { ...a.dates },
  };
  const met: Record<string, boolean> = {
    'first-puzzle': true,
    'speed-60': fast(60),
    'speed-9x9-90': size === 9 && fast(90),
    'speed-hard-plus-120': hard && fast(120),
    flawless: clean,
    'flawless-11x11-unassisted': size === 11 && clean && solo,
    'unassisted-hard': difficulty === 'HARD' && solo,
    'unassisted-expert': difficulty === 'EXPERT' && solo,
    'unassisted-master': difficulty === 'MASTER' && solo,
    'first-11x11': size === 11,
    'win-after-loss': a.failureLevel === r.level && a.failures > 0,
    'active-15-minutes': elapsedMs >= 900000,
    'win-after-three-losses': a.failureLevel === r.level && a.failures >= 3,
  };
  for (const { id, target } of medals) {
    if (met[id] || (target && !id.startsWith('streak-') && progress(id, next) >= target))
      next.dates[id] ??= (s.waitingWin ?? s.run.last).date;
  }
  return recordDay(next, s);
}
