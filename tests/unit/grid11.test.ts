import { createHash } from 'node:crypto';
import { catalog } from '../../src/data/catalog';
import { it, expect } from 'vitest';
import { assigned, samples } from '../fixtures/grid11';
import { catalogV2 } from '../../src/data/catalog-v2';
import {
  validRecentKey,
  layoutFingerprint,
  canonicalRegions,
} from '../../src/domain/procedural-puzzle';
import { canonicalDifficultyLayout } from '../../src/domain/production-balance';
import { classifyDifficultyV2 } from '../../src/domain/experimental-difficulty';
import { solvePuzzle } from '../../src/domain/puzzle-solver';

import { readProfile, writeProfile, profileKey } from '../../src/infrastructure/profile-storage';
import { freshProfile, newSession, saveSession } from '../../src/application/progression';
import { startTrial, undoTrial, changeTrialBoard, confirmTrial } from '../../src/application/trial';
import { completedRegions } from '../../src/presentation/RegionMedals';
const p = samples.D58,
  references = Object.values(samples);
it('round trip D, otto viste, certificazione, v2 e medaglioni', () => {
  expect(new Set(references.map(layoutFingerprint)).size).toBe(15);
  for (const x of references) {
    expect(solvePuzzle(x, { maxNodes: 50000 }).status).toBe('unique');
    expect(layoutFingerprint(x)).toBe(x.fingerprint);
    expect(classifyDifficultyV2(canonicalDifficultyLayout(x), { maxWork: 250000 })).toMatchObject({
      category: x.difficulty,
      withinLimits: true,
    });
    expect(
      completedRegions(
        x.regions.map((_, i) => (x.solution.includes(i) ? 'paw' : 'empty')),
        x.regions,
      ),
    ).toBe(2 ** x.size - 1);
  }
  expect(canonicalRegions(p)).toContain(10);
  for (let t = 0; t < 8; t++) {
    const regions = p.regions.map((_, i) => {
      let r = Math.floor(i / 11),
        c = i % 11;
      if (t & 1) [r, c] = [c, r];
      return (p.regions[(t & 2 ? 10 - r : r) * 11 + (t & 4 ? 10 - c : c)] + 4) % 11;
    });
    expect(layoutFingerprint({ size: 11, regions })).toBe(p.fingerprint);
  }
  expect(validRecentKey(p.fingerprint.replace('10', '1,0'))).toBe(false);
});
it('consumo misto, Prova e Undo, corruzione e scrittura negata', () => {
  const a = assigned('D57', ['D58', 'D59']);
  a.procedural!.completed++;
  a.session!.game.status = 'won';
  const s = newSession(p);
  const trial = startTrial(s.game)!;
  s.trial = changeTrialBoard(
    trial,
    p.regions.map((_, i) => (p.solution.includes(i) ? 'paw' : 'empty')),
  );
  expect(undoTrial(s.trial)).toEqual(trial);
  expect(confirmTrial(p, s.game, s.trial).status).toBe('won');
  const next = saveSession(a, catalogV2, s);
  expect(next.procedural?.reserve).toEqual([samples.D59]);
  const map = new Map<string, string>();
  const store = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => map.set(k, v),
  };
  writeProfile(next, store);
  expect(readProfile(catalogV2, store, true).profile).toEqual(next);
  for (const broken of [
    '{',
    '{"schemaVersion":999}',
    map.get(profileKey)!.replace('exp1:11:', 'exp1:11:10,'),
  ]) {
    map.set(profileKey, broken);
    expect(readProfile(catalogV2, store, true).kind).toBe('unreadable');
  }
  expect(() =>
    writeProfile(next, {
      setItem() {
        throw Error('quota');
      },
    }),
  ).toThrow('quota');
  expect(profileKey).toBe('pawzzle.savegame');
});

it('schema 4 conserva assegnazioni, cronologia, ricerca e saldo zero', () => {
  const early = freshProfile(2026121301, true);
  early.completedLevelIds = catalogV2.slice(0, 3).map((x) => x.id);
  early.session = newSession(catalogV2[3]);
  for (const a of [
    early,
    assigned('A51'),
    assigned('A54', ['A55', 'A56', 'A57', 'A58', 'A59'], ['A51', 'A52', 'A53', 'A54']),
    assigned('A62', ['A63', 'A64'], ['A62'], { level: 65, round: 1, blocked: true }),
    assigned('D57', ['D58']),
    assigned('D58'),
    assigned('D59', [], ['D58', 'D59']),
    assigned('D65', ['D66']),
    ...[true, false].map((blocked) =>
      assigned('D57', [], ['D57'], { level: 58, round: 1, blocked }),
    ),
  ]) {
    if (a.procedural!.active?.size === 11)
      Object.assign(a.session!, { logicalHint: 1, logicalHintsUsed: 1, hintsUsed: 1 });
    let data = '';
    writeProfile(a, {
      setItem: (_, v) => {
        data = v;
      },
    });
    expect(JSON.parse(data).schemaVersion).toBe(4);
    expect(readProfile(catalogV2, { getItem: () => data }, true).profile).toEqual(a);
  }
});

it('impronte dei due cataloghi 6–10 identiche a 532b9ae', () => {
  const keys = [...catalog, ...catalogV2].map(layoutFingerprint);
  expect(createHash('sha256').update(JSON.stringify(keys)).digest('hex')).toBe(
    '7317e84c26ef3394f0efc816896e6ac6e888a6b6519b97ea5c11dc4ae1256fd3',
  );
});
