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
  kind: 'played' | 'recovered';
  series: string;
}
export interface Streak {
  version: 1;
  record: number;
  level: number;
  run: Run;
  pending?: Run;
  history: Entry[];
  milestones: Milestone[];
}
export interface RewardedService {
  recover(requestId: string): Promise<'completed' | 'cancelled' | 'unavailable'>;
}
export function status(run: Run | undefined, now: number) {
  // Recovery consumes the grace period without moving its original deadline.
  const elapsed = run ? Math.max(0, now - run.last.at - (run.recovered ? day : 0)) : Infinity;
  if (elapsed >= day && (elapsed >= 2 * day || run?.recovered))
    return { label: 'Interrotto', left: 0 };
  return elapsed >= day
    ? { label: 'Recuperabile', left: 2 * day - elapsed }
    : { label: elapsed >= 20 * hour ? 'In scadenza' : 'Attivo', left: day - elapsed };
}
export function recoverable(s: Streak, now: number) {
  if (s.pending && status(s.pending, now).label === 'Recuperabile') return s.pending;
  const run = s.run;
  return status(run, now).label === 'Recuperabile' ? run : undefined;
}
export function requestId(run: Run) {
  return run.id + '/' + run.last.at;
}

function earn(s: Streak, from: number) {
  const { run } = s;
  s.record = Math.max(s.record, run.count);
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
  if (prev && level <= prev.level) return prev;
  const id = 'win/' + level;
  const prior = prev?.run;
  const last = prior && time.at < prior.last.at ? prior.last : time;
  const state = status(prior, last.at).label;
  const continuing = prior && (state === 'Attivo' || state === 'In scadenza') ? prior : undefined;
  const pending = prev ? recoverable(prev, last.at) : undefined;
  const history = prev?.history ?? [];
  const counted = history.some((e) => e.kind === 'played' && e.date === last.date);
  const from = continuing?.count ?? 0;
  const run = { id: continuing?.id ?? id, last, count: from + Number(!counted), recovered: false };
  const s: Streak = {
    version: 1,
    level,
    run,
    pending,
    record: prev?.record ?? 0,
    history: counted ? history : [...history, { ...last, id, series: run.id, kind: 'played' }],
    milestones: [...(prev?.milestones ?? [])],
  };
  earn(s, from);
  return s;
}

// A provisional threshold already earned by the old series is payable only
// when the two runs are final and distinct.
export function claimable(s: Streak, m: Milestone, at: number) {
  return (
    m.claimedAt === undefined &&
    !(
      s.pending &&
      status(s.pending, at).label === 'Recuperabile' &&
      m.series === s.run.id &&
      m.target <= s.pending.count
    )
  );
}

export function decline(s: Streak, key: string, at: number): Streak {
  if (!s.pending || requestId(s.pending) !== key || recoverable(s, at) !== s.pending) return s;
  return { ...s, pending: undefined };
}

export function recover(
  s: Streak,
  key: string,
  result: Awaited<ReturnType<RewardedService['recover']>>,
  time: Stamp,
) {
  const old = recoverable(s, time.at);
  if (!old || requestId(old) !== key || result !== 'completed') return s;
  const merging = old === s.pending;
  const added = merging ? s.run.count : 0;
  const run = {
    ...old,
    count: old.count + added,
    last: merging ? s.run.last : old.last,
    recovered: !merging,
  };
  const next: Streak = {
    ...s,
    run,
    pending: undefined,
    milestones: merging
      ? s.milestones.flatMap((m) => {
          if (m.series !== s.run.id) return [m];
          if (m.target <= old.count) return [];
          return [{ ...m, id: old.id + '/' + m.target, series: old.id }];
        })
      : [...s.milestones],
    history: [
      ...s.history.map((e) => (merging && e.series === s.run.id ? { ...e, series: old.id } : e)),
      { ...time, id: 'recovery/' + key, kind: 'recovered', series: old.id },
    ],
  };
  earn(next, old.count);
  return next;
}
