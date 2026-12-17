import { describe, it, expect } from 'vitest';
import { decide, hour, win, status, requestId } from '../../src/domain/streak';
import { registerWin, unlockAfterChoice, ownedBackgrounds } from '../../src/application/streak';
import { freshProfile } from '../../src/application/progression';
import { localStamp } from '../../src/infrastructure/streak-clock';
import { readProfile, writeProfile } from '../../src/infrastructure/profile-storage';
const base = Date.UTC(2026, 1, 1, 12);
const t = (h: number) => ({
  ...localStamp(base + h * hour),
  date: new Date(base + h * hour).toISOString().slice(0, 10),
});
const first = win(undefined, 1, t(0));
const active = win(win(undefined, 1, t(-18)), 2, t(0));
describe('Serie', () => {
  it('rinnovo, replay, cambio data, soglie esatte', () => {
    expect(first.run.count).toBe(1);
    expect(first.record).toBe(1);
    const b = win(first, 2, t(11));
    expect(b.run.count).toBe(1);
    expect(win(b, 2, t(20))).toBe(b);
    expect(b.record).toBe(1);
    const second = win(b, 3, t(12));
    expect(second.run.count).toBe(2);
    expect(second.record).toBe(2);
    expect([31, 32, 36, 60].map((h) => status(second.run, t(h).at).label)).toEqual([
      'Attivo',
      'In scadenza',
      'Recuperabile',
      'Interrotto',
    ]);
  });
  it('recupero unico e annullamento', () => {
    const key = requestId(active.run);
    expect(decide(active, key, 'rewarded', t(27), 'cancelled')).toBe(active);
    const s = decide(active, key, 'rewarded', t(27), 'completed');
    expect(s.run.count).toBe(2);
    expect(s.history.at(-1)?.kind).toBe('recovered');
    expect(decide(s, key, 'rewarded', t(27), 'completed')).toBe(s);
    expect(status(s.run, t(51).at).label).toBe('Interrotto');
    expect(win(s, 3, t(28)).run.count).toBe(3);
  });
  it('ora legale, fuso e ritorno indietro', () => {
    for (const [a, b] of [
      ['2026-03-28T12:00+01:00', '2026-03-29T12:00+02:00'],
      ['2026-10-24T12:00+02:00', '2026-10-25T12:00+01:00'],
    ]) {
      const s = win(
        win(undefined, 1, {
          date: new Date(Date.parse(a) - 18 * hour).toISOString().slice(0, 10),
          at: Date.parse(a) - 18 * hour,
        }),
        2,
        { date: a.slice(0, 10), at: Date.parse(a) },
      );
      expect(status(s.run, Date.parse(b)).label).toBe(
        a.includes('-03-') ? 'In scadenza' : 'Recuperabile',
      );
    }
    const b = win(first, 2, { ...t(1), date: t(24).date });
    expect(win(b, 3, t(2)).run.count).toBe(2);
    expect(win(b, 3, t(-24)).run.last).toEqual(b.run.last);
  });
  it('solo traguardi configurati, una volta per profilo, nessun aiuto di serie', () => {
    let s = first;
    for (let i = 1; i <= 545; i++) {
      s = win(s, s.level + 1, t((i - 1) * 24));
      s = win(s, s.level + 1, t((i - 1) * 24 + 6));
      expect(s.milestones.map((m) => m.target)).toEqual(
        [3, 7, 30, 45, 60, 90, 120, 180, 270, 365].filter((n) => n <= i),
      );
    }
    expect(s.milestones.every((m) => m.hints === undefined)).toBe(true);
  });
});
it('conferma tardiva conserva il termine assoluto e non permette un secondo recupero', () => {
  const key = requestId(active.run);
  const s = decide(active, key, 'rewarded', t(47), 'completed');
  expect(s.run.last).toEqual(t(0));
  expect(status(s.run, t(47).at)).toEqual({ label: 'In scadenza', left: hour });
  expect(decide(s, key, 'rewarded', t(47.5), 'completed')).toBe(s);
  expect(status(s.run, t(48).at).label).toBe('Interrotto');
  expect(win(s, 3, t(48)).run.count).toBe(1);
  const renewed = win(s, 3, t(47.5));
  expect(renewed.run.count).toBe(3);
  expect(status(renewed.run, t(48).at).left).toBe(23.5 * hour);
});

it('Freeze atomico, saldo zero, replay, scadenza e protezione senza rinnovo', () => {
  const key = requestId(active.run);
  expect(active.freezes).toBe(0);
  expect(decide(active, key, 'freeze', t(25))).toBe(active);
  expect(decide(active, key, 'rewarded', t(25), 'unavailable')).toBe(active);
  const s = { ...active, freezes: 2 };
  const a = decide(s, key, 'freeze', t(25));
  expect(a.freezes).toBe(1);
  expect(a.run.last).toEqual(active.run.last);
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
it('prima giornata visibile senza avviso, recupero o consumo, rinnovo e scadenza esatta', () => {
  const s = { ...first, freezes: 1 };
  for (const h of [0, 20, 23, 24, 30, 48]) {
    expect(status(s.run, t(h).at)).toEqual(
      h < 24 ? { label: 'Attivo', left: (24 - h) * hour } : { label: 'Interrotto', left: 0 },
    );
    expect(decide(s, requestId(s.run), 'freeze', t(h))).toBe(s);
    expect(decide(s, requestId(s.run), 'rewarded', t(h), 'completed')).toBe(s);
  }
  expect(win(s, 2, t(24)).run.count).toBe(1);
  expect(win(s, 2, t(24)).waitingWin).toBeUndefined();
  expect(win(win(s, 2, t(10)), 3, t(26)).run.count).toBe(2);
});
it('non ricostruisce il record alla lettura di un profilo precedente', () => {
  const raw = JSON.stringify({
    ...freshProfile(),
    schemaVersion: 2,
    streak: { ...first, record: 0 },
  });
  expect(readProfile([], { getItem: () => raw }).profile.streak?.record).toBe(0);
});
it('salvataggio precedente con record 1 e vittoria sospesa', () => {
  const raw = JSON.stringify({
    ...freshProfile(),
    schemaVersion: 2,
    streak: { ...first, record: 1, waitingWin: { ...t(25), level: 2 } },
  });
  const result = readProfile([], { getItem: () => raw });
  expect(result.kind).toBe('migrated');
  expect(result.profile.streak?.record).toBe(1);
  expect(result.profile.streak?.run.last).toEqual(t(25));
  expect(result.profile.streak?.waitingWin).toBeUndefined();
});
function play(before: ReturnType<typeof freshProfile>, hours: number) {
  const next = {
    ...before,
    completedLevelIds: [...before.completedLevelIds, String(before.completedLevelIds.length + 1)],
  };
  registerWin(before, next, t(hours));
  return next;
}
it('sette giornate consecutive, premi simultanei e replay senza doppio premio', () => {
  let p = freshProfile();
  for (let i = 0; i < 7; i++) {
    const before = p;
    p = play(p, i * 23);
    registerWin(before, p, t(i * 23));
    expect(p.availableHints).toBe(i === 6 ? 12 : 10);
    p = play(p, i * 23 + 1);
  }
  expect(p.participation?.days).toHaveLength(7);
  expect(p.unlockedBackgrounds).toEqual(['giardino-giapponese', 'orizzonte-orbitale']);
  expect(p.backgroundId).toBeUndefined();
  const original = p.streak?.milestones;
  for (let i = 0; i < 7; i++) p = play(p, 240 + i * 23);
  expect(p.availableHints).toBe(14);
  expect(p.streak?.milestones).toEqual(original);
  expect(p.unlockedBackgrounds).toEqual(['giardino-giapponese', 'orizzonte-orbitale']);
});
it('giornate sparse, ripetizioni, reload e perdita della serie', () => {
  let p = freshProfile();
  for (let i = 1; i <= 14; i++) {
    p = play(play(p, i * 72), i * 72 + 1);
    expect(p.streak?.record).toBe(1);
    expect(p.participation?.days).toHaveLength(i);
    expect(p.availableHints).toBe(10 + 2 * Math.floor(i / 7));
    expect(p.unlockedBackgrounds).toEqual([]);
    let raw = '';
    writeProfile(
      { ...p, completedLevelIds: [] },
      {
        setItem: (_, s) => {
          raw = s;
        },
      },
    );
    const restored = readProfile([], { getItem: () => raw }).profile;
    expect(restored.availableHints).toBe(p.availableHints);
    expect(restored.participation).toEqual(p.participation);
  }
});
it('la vittoria vale subito anche se la serie attende, Freeze e pubblicità non aggiungono date', () => {
  let p = freshProfile();
  for (let i = 0; i < 6; i++) p = play(p, i * 23);
  const s = { ...p.streak!, freezes: 1 };
  const key = requestId(s.run);
  for (const choice of ['freeze', 'rewarded'] as const) {
    const saved = unlockAfterChoice({ ...p, streak: decide(s, key, choice, t(140), 'completed') });
    expect(saved.participation?.days).toHaveLength(6);
    expect(saved.availableHints).toBe(10);
    const waiting = play({ ...p, streak: s }, 140);
    expect(waiting.availableHints).toBe(12);
    const done = unlockAfterChoice({
      ...waiting,
      streak: decide(waiting.streak!, key, choice, t(141), 'completed'),
    });
    expect(done.availableHints).toBe(12);
    expect(done.participation?.days).toHaveLength(7);
    expect(done.unlockedBackgrounds).toEqual(['giardino-giapponese', 'orizzonte-orbitale']);
  }
});
it('conserva i diritti precedenti alla prima vittoria ma non premia il nuovo livello 10', () => {
  const old = {
    ...freshProfile(),
    completedLevelIds: Array.from({ length: 10 }, (_, i) => String(i)),
    backgroundId: 'orizzonte-orbitale',
    availableHints: 42,
  };
  expect(ownedBackgrounds(old)).toEqual(['orizzonte-orbitale']);
  const firstNew = play(old, 0);
  expect(firstNew.unlockedBackgrounds).toEqual(['orizzonte-orbitale']);
  expect(firstNew.backgroundId).toBe(old.backgroundId);
  expect(firstNew.participation?.days.length).toBe(1);
  expect(firstNew.availableHints).toBe(42);
  const nine = {
    ...old,
    completedLevelIds: old.completedLevelIds.slice(0, 9),
    backgroundId: undefined,
  };
  const ten = play(nine, 0);
  expect(ten.completedLevelIds).toHaveLength(10);
  expect(ownedBackgrounds(ten)).toEqual([]);
});
