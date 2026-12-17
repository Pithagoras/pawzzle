export const hour = 3600000;
const day = 24 * hour;
export const rewards = {
  thresholds: [
    [3, 1],
    [7, 2],
    [30, 12],
    [45, 9],
    [60, 10],
    [90, 20],
    [120, 22],
    [180, 44],
    [270, 72],
    [365, 78],
  ] as [number, number][],
  interval: 90,
  amount: 90,
};
export function nextReward(count: number): [number, number] {
  const end = rewards.thresholds.at(-1)![0];
  return (
    rewards.thresholds.find(([n]) => n > count) ?? [
      end + (Math.floor((count - end) / rewards.interval) + 1) * rewards.interval,
      rewards.amount,
    ]
  );
}
export interface Stamp {
  at: number;
  date: string;
}
interface Run {
  id: string;
  count: number;
  last: Stamp;
  recovered: boolean;
}
export interface Milestone extends Stamp {
  id: string;
  series: string;
  target: number;
  hints: number;
  claimedAt?: number;
}
interface Entry extends Stamp {
  id: string;
  kind: 'played' | 'recovered' | 'declined' | 'expired';
  method?: 'freeze' | 'rewarded';
  series: string;
}
export interface Streak {
  version: 2;
  freezes: number;
  record: number;
  level: number;
  run: Run;
  waitingWin?: Stamp & { level: number };
  history: Entry[];
  milestones: Milestone[];
}
export interface RewardedService {
  recover(requestId: string): Promise<'completed' | 'cancelled' | 'unavailable'>;
}
export function status(run: Run | undefined, now: number) {
  // Recovery consumes the grace period without moving its original deadline.
  const elapsed =
    run && run.count >= 2 ? Math.max(0, now - run.last.at - (run.recovered ? day : 0)) : Infinity;
  if (elapsed >= day && (elapsed >= 2 * day || run?.recovered))
    return { label: 'Interrotto', left: 0 };
  return elapsed >= day
    ? { label: 'Recuperabile', left: 2 * day - elapsed }
    : { label: elapsed >= 20 * hour ? 'In scadenza' : 'Attivo', left: day - elapsed };
}
export function requestId(run: Run) {
  return run.id + '/' + run.last.at;
}

function earn(s: Streak, from: number) {
  const { run } = s;
  if (run.count >= 2) s.record = Math.max(s.record, run.count);
  for (
    let [target, hints] = nextReward(from);
    target <= run.count;
    [target, hints] = nextReward(target)
  ) {
    const id = run.id + '/' + target;
    if (!s.milestones.some((m) => m.id === id))
      s.milestones.push({ ...run.last, series: run.id, id, target, hints });
  }
}

export function win(prev: Streak | undefined, level: number, time: Stamp): Streak {
  if (prev && (prev.waitingWin || level <= prev.level)) return prev;
  const id = 'win/' + level;
  const prior = prev?.run;
  const last = prior && time.at < prior.last.at ? prior.last : time;
  const state = status(prior, last.at).label;
  const origin = prior?.count === 1 && last.at - prior.last.at < day;
  const continuing =
    prior && (origin || state === 'Attivo' || state === 'In scadenza') ? prior : undefined;
  if (prev && state === 'Recuperabile') return { ...prev, waitingWin: { ...last, level } };
  const history = prev?.history ?? [];
  const counted = history.some((e) => e.kind === 'played' && e.date === last.date);
  const from = continuing?.count ?? 0;
  const run = { id: continuing?.id ?? id, last, count: from + Number(!counted), recovered: false };
  const s: Streak = {
    version: 2,
    freezes: prev?.freezes ?? 0,
    level,
    run,
    record: prev?.record ?? 0,
    history: counted ? history : [...history, { ...last, id, series: run.id, kind: 'played' }],
    milestones: [...(prev?.milestones ?? [])],
  };
  earn(s, from);
  return s;
}

export type Decision = 'decline' | 'freeze' | 'rewarded' | 'expired';
export function decide(
  s: Streak,
  key: string,
  choice: Decision,
  time: Stamp,
  ad?: Awaited<ReturnType<RewardedService['recover']>>,
): Streak {
  const { run, waitingWin } = s;
  if (requestId(run) !== key || run.recovered || run.count < 2) return s;
  const state = status(run, Math.max(time.at, waitingWin?.at ?? 0)).label;
  const expired = state === 'Interrotto';
  if (!expired && (state !== 'Recuperabile' || choice === 'expired')) return s;
  const protect = !expired && choice !== 'decline';
  if (
    protect &&
    ((choice === 'freeze' && !s.freezes) || (choice === 'rewarded' && ad !== 'completed'))
  )
    return s;
  const next: Streak = {
    ...s,
    waitingWin: undefined,
    freezes: s.freezes - Number(protect && choice === 'freeze'),
    run: protect ? { ...run, recovered: true } : { ...run, count: 0 },
    history: [
      ...s.history,
      {
        ...time,
        id: 'decision/' + key,
        series: run.id,
        kind: protect ? 'recovered' : expired ? 'expired' : 'declined',
        ...(protect
          ? { method: choice === 'freeze' ? ('freeze' as const) : ('rewarded' as const) }
          : {}),
      },
    ],
  };
  // The level and the game result are already saved. Only credit the original win.
  return waitingWin
    ? win(next, waitingWin.level, { at: waitingWin.at, date: waitingWin.date })
    : next;
}
