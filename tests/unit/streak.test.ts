import { describe, it, expect } from 'vitest';
import {
  decline,
  hour,
  win,
  status,
  recover,
  requestId,
  type Streak,
} from '../../src/domain/streak';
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
    expect(recover(first, key, 'cancelled', t(27))).toBe(first);
    const s = recover(first, key, 'completed', t(27));
    expect(s.run.count).toBe(1);
    expect(s.history.at(-1)?.kind).toBe('recovered');
    expect(recover(s, key, 'completed', t(27))).toBe(s);
    expect(status(s.run, t(51).at).label).toBe('Interrotto');
    expect(win(s, 2, t(28)).run.count).toBe(2);
  });
  it('vittorie in attesa, fusione o scadenza', () => {
    const b = win(win(first, 2, t(26)), 3, t(37));
    expect(b.run.count).toBe(2);
    const key = requestId(first.run);
    const c = recover(b, key, 'completed', t(38));
    expect(c.run.count).toBe(3);
    expect(c.milestones).toHaveLength(1);
    expect(c.run.last).toEqual(t(37));
    expect(recover(b, key, 'completed', t(48))).toBe(b);
    expect(win(b, 4, t(49)).run.count).toBe(2);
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
it('alla seconda interruzione offre solo la finestra della nuova serie', () => {
  const b = win(first, 2, t(25));
  const c = recover(b, requestId(b.run), 'completed', t(50));
  expect(c.run.recovered).toBe(true);
  expect(c.run.count).toBe(1);
  expect(status(c.run, t(74).at).label).toBe('Interrotto');
});

it('conferma tardiva conserva il termine assoluto e non permette un secondo recupero', () => {
  const key = requestId(first.run);
  const s = recover(first, key, 'completed', t(47));
  expect(s.run.last).toEqual(t(0));
  expect(status(s.run, t(47).at)).toEqual({ label: 'In scadenza', left: hour });
  expect(recover(s, key, 'completed', t(47.5))).toBe(s);
  expect(status(s.run, t(48).at).label).toBe('Interrotto');
  expect(win(s, 2, t(48)).run.count).toBe(1);
  const renewed = win(s, 2, t(47.5));
  expect(renewed.run.count).toBe(2);
  expect(status(renewed.run, t(48).at).left).toBe(23.5 * hour);
});
it('consolida una sola volta una soglia provvisoria già riscossa', () => {
  const b = win(win(win(first, 2, t(25)), 3, t(37)), 4, { ...t(46), date: '2026-02-04' });
  const p = claim({ ...freshProfile(), streak: b }, b.milestones[0].id, t(46).at);
  const key = requestId(first.run);
  const joined = recover(p.streak!, key, 'completed', t(47));
  expect(joined.run.count).toBe(4);
  expect(joined.milestones).toEqual([
    { ...b.milestones[0], id: 'win/1/3', series: 'win/1', claimedAt: t(46).at },
  ]);
  expect(recover(joined, key, 'completed', t(47))).toBe(joined);
  expect(claim({ ...p, streak: joined }, 'win/1/3', t(48).at).availableHints).toBe(11);
});
it('soglie sovrapposte dopo cambio fuso, rinuncia, scadenza o fusione', () => {
  const old = win(win(first, 2, t(16)), 3, t(37));
  const key = requestId(old.run);
  const b = win(win(win(old, 4, t(62)), 5, t(84)), 6, { ...t(84.5), date: '2026-02-06' });
  expect(b.run.count).toBe(3);
  const p = claim({ ...freshProfile(), streak: b }, old.milestones[0].id, t(84.5).at);
  const id = b.milestones[1].id;
  expect(claim(p, id, t(84.5).at)).toBe(p);
  const merged = recover(p.streak!, key, 'completed', t(84.5));
  expect(merged.run.count).toBe(6);
  expect(merged.milestones).toEqual(p.streak!.milestones.slice(0, 1));
  expect(merged.level).toBe(6);
  const separate = decline(p.streak!, key, t(84.5).at);
  expect(separate.run).toEqual(b.run);
  expect(recover(separate, key, 'completed', t(84.5))).toBe(separate);
  expect(claim({ ...p, streak: separate }, id, t(84.5).at).availableHints).toBe(12);
  expect(claim(p, id, t(85).at).availableHints).toBe(12);
});
