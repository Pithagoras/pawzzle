import { describe, it, expect } from 'vitest';
import { decide, hour, win, status, requestId, type Streak } from '../../src/domain/streak';
import { claim } from '../../src/application/streak';
import { freshProfile } from '../../src/application/progression';
import { localStamp } from '../../src/infrastructure/streak-clock';
import { readProfile, writeProfile } from '../../src/infrastructure/profile-storage';
const base = Date.UTC(2026, 1, 1, 12);
const t = (h: number) => ({
  ...localStamp(base + h * hour),
  date: new Date(base + h * hour).toISOString().slice(0, 10),
});
const first = win(undefined, 1, t(0));
describe('Serie', () => {
  it('rinnovo, replay, cambio data, soglie esatte', () => {
    expect(first.run.count).toBe(1);
    const b = win(first, 2, t(11));
    expect(b.run.count).toBe(1);
    expect(win(b, 2, t(20))).toBe(b);
    expect(win(b, 3, t(12)).run.count).toBe(2);
    expect([30, 31, 35, 59].map((h) => status(b.run, t(h).at).label)).toEqual([
      'Attivo',
      'In scadenza',
      'Recuperabile',
      'Interrotto',
    ]);
  });
  it('recupero unico e annullamento', () => {
    const key = requestId(first.run);
    expect(decide(first, key, 'rewarded', t(27), 'cancelled')).toBe(first);
    const s = decide(first, key, 'rewarded', t(27), 'completed');
    expect(s.run.count).toBe(1);
    expect(s.history.at(-1)?.kind).toBe('recovered');
    expect(decide(s, key, 'rewarded', t(27), 'completed')).toBe(s);
    expect(status(s.run, t(51).at).label).toBe('Interrotto');
    expect(win(s, 2, t(28)).run.count).toBe(2);
  });
  it('ora legale, fuso e ritorno indietro', () => {
    for (const [a, b] of [
      ['2026-03-28T12:00+01:00', '2026-03-29T12:00+02:00'],
      ['2026-10-24T12:00+02:00', '2026-10-25T12:00+01:00'],
    ]) {
      const s = win(undefined, 1, { date: a.slice(0, 10), at: Date.parse(a) });
      expect(status(s.run, Date.parse(b)).label).toBe(
        a.includes('-03-') ? 'In scadenza' : 'Recuperabile',
      );
    }
    const b = win(first, 2, { ...t(1), date: t(24).date });
    expect(win(b, 3, t(2)).run.count).toBe(2);
    expect(win(b, 3, t(-24)).run.last).toEqual(b.run.last);
  });
  it('premi esatti, ripetibili, saldo atomico anche dopo riapertura', () => {
    const targets = [3, 7, 30, 45, 60, 90, 120, 180, 270, 365, 455, 545];
    const amounts = [1, 2, 12, 9, 10, 20, 22, 44, 72, 78, 90, 90];
    let s: Streak = first;
    function play(i: number, offset = 0) {
      s = win(s, s.level + 1, t((i - 1) * 24 + offset));
      s = win(s, s.level + 1, t((i - 1) * 24 + offset + 6));
    }
    for (let i = 1; i <= 545; i++) {
      play(i);
      expect(s.milestones.map((m) => m.target)).toEqual(targets.filter((n) => n <= i));
    }
    expect(s.milestones.map((m) => m.hints)).toEqual(amounts);
    for (let i = 1; i <= 3; i++) play(i, 548 * 24);
    expect(s.record).toBe(545);
    expect(s.milestones.at(-1)?.target).toBe(3);
    let p = freshProfile();
    p.streak = s;
    for (const m of s.milestones) {
      p = claim(p, m.id, t(600 * 24).at);
      let raw = '';
      writeProfile(p, {
        setItem: (_, v) => {
          raw = v;
        },
      });
      p = readProfile([], { getItem: () => raw }).profile;
      expect(claim(p, m.id, 0)).toBe(p);
    }
    expect(p.availableHints).toBe(461);
  });
  it('massimo su tutte le partizioni proprie', () => {
    let total = 0;
    const best = [0];
    const split: number[] = [];
    for (let i = 1; i <= 545; i++) {
      const award = (
        {
          3: 1,
          7: 2,
          30: 12,
          45: 9,
          60: 10,
          90: 20,
          120: 22,
          180: 44,
          270: 72,
          365: 78,
          455: 90,
          545: 90,
        } as Record<number, number>
      )[i];
      const other = Math.max(0, ...best.slice(1).map((v, j) => v + best[i - j - 1]));
      if (award) {
        total += award;
        split.push(other);
        expect(total).toBeGreaterThan(other);
      }
      best.push(Math.max(total, other));
    }
    expect(split).toEqual([0, 2, 12, 21, 30, 49, 69, 110, 174, 247, 324, 414]);
  });
});
it('conferma tardiva conserva il termine assoluto e non permette un secondo recupero', () => {
  const key = requestId(first.run);
  const s = decide(first, key, 'rewarded', t(47), 'completed');
  expect(s.run.last).toEqual(t(0));
  expect(status(s.run, t(47).at)).toEqual({ label: 'In scadenza', left: hour });
  expect(decide(s, key, 'rewarded', t(47.5), 'completed')).toBe(s);
  expect(status(s.run, t(48).at).label).toBe('Interrotto');
  expect(win(s, 2, t(48)).run.count).toBe(1);
  const renewed = win(s, 2, t(47.5));
  expect(renewed.run.count).toBe(2);
  expect(status(renewed.run, t(48).at).left).toBe(23.5 * hour);
});

it('Freeze atomico, saldo zero, replay, scadenza e protezione senza rinnovo', () => {
  const key = requestId(first.run);
  expect(first.freezes).toBe(0);
  expect(decide(first, key, 'freeze', t(25))).toBe(first);
  expect(decide(first, key, 'rewarded', t(25), 'unavailable')).toBe(first);
  const s = { ...first, freezes: 2 };
  const a = decide(s, key, 'freeze', t(25));
  expect(a.freezes).toBe(1);
  expect(a.run.last).toEqual(first.run.last);
  expect(a.history.at(-1)?.method).toBe('freeze');
  expect(decide(a, key, 'freeze', t(29))).toBe(a);
  expect(decide(a, key, 'decline', t(30))).toBe(a);
  expect(status(a.run, t(48).at).label).toBe('Interrotto');
  expect(decide(s, key, 'freeze', t(48)).freezes).toBe(2);
  expect(decide(s, 'stale', 'freeze', t(25))).toBe(s);
});
it('vittoria dopo le 24 ore attende la decisione e conserva data e soglia', () => {
  const b = win(first, 2, t(14));
  const key = requestId(b.run);
  const c = win(b, 3, t(39));
  expect(c.run.count).toBe(2);
  expect(c.milestones).toEqual([]);
  expect(win(c, 3, t(40))).toBe(c);
  const d = decide(c, key, 'rewarded', t(45), 'completed');
  expect(d.run.count).toBe(3);
  expect(d.run.last).toEqual(t(39));
  expect(d.milestones.map((m) => m.target)).toEqual([3]);
  expect(decide(d, key, 'rewarded', t(45), 'completed')).toBe(d);
  for (const x of [decide(c, key, 'decline', t(40)), decide(c, key, 'expired', t(62))]) {
    expect(x.run.count).toBe(1);
    expect(x.run.last).toEqual(t(39));
    expect(x.record).toBe(2);
    expect(x.waitingWin).toBeUndefined();
  }
});
it('rinuncia conserva premi, storico, record e saldo e riparte da uno', () => {
  const s = win(win(first, 2, t(14)), 3, t(37));
  const next = decide(s, requestId(s.run), 'decline', t(62));
  expect(next.run.count).toBe(0);
  expect(next.record).toBe(3);
  expect(next.milestones).toEqual(s.milestones);
  expect(next.history.slice(0, 3)).toEqual(s.history);
  expect(win(next, 4, t(63)).run.count).toBe(1);
});
it('legge v1 conservando la serie corrente senza ripristinare decisioni obsolete', () => {
  const raw = JSON.stringify({
    ...freshProfile(),
    schemaVersion: 2,
    availableHints: 15,
    streak: { ...first, version: 1, pending: first.run, record: 9 },
  });
  const { profile } = readProfile([], { getItem: () => raw });
  expect(profile.streak).toEqual({ ...first, record: 9 });
  expect(profile.availableHints).toBe(15);
});
