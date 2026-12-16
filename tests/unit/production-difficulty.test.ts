import { createHash } from 'node:crypto';
import { profiles, puzzle } from '../fixtures/production-difficulty';
import { test, expect, vi } from 'vitest';
import { catalogV2 } from '../../src/data/catalog-v2';
import { classifyDifficultyV2 } from '../../src/domain/experimental-difficulty';
import {
  canonicalDifficultyLayout,
  policyDProfile,
  productionProfile,
} from '../../src/domain/production-balance';
import {
  applyElementaryCap,
  classifyProductionDifficulty,
  isElementary,
  saturateElementary,
} from '../../src/domain/production-difficulty';
import { fallbackTargets } from '../../src/application/procedural-selection';
import { difficultyTarget } from '../../src/domain/puzzle-difficulty';
import type { DirectDeduction } from '../../src/domain/deduction-rules';
import { createDeductionState } from '../../src/domain/deduction-state';
import { applyDeduction, findDirectDeduction } from '../../src/domain/deduction-rules';

const seed = 1288149701;
const capped = canonicalDifficultyLayout(puzzle(58));
const hard = canonicalDifficultyLayout(puzzle(51));

test('B-E conserva ogni componente di A salvo categoria e motivo del cap', () => {
  const base = classifyDifficultyV2(capped);
  expect(base.category).toBe('HARD');
  expect(saturateElementary(capped)).toEqual({
    stop: 'solved',
    settled: 121,
    paws: 11,
    work: 1251,
  });
  expect(classifyProductionDifficulty(capped)).toEqual({
    ...base,
    category: 'NORMAL',
    reason: 'SATURATION_CAP',
  });
  expect(saturateElementary(hard)).toMatchObject({ stop: 'fixed', settled: 67, work: 712 });
  expect(classifyProductionDifficulty(hard)).toEqual(classifyDifficultyV2(hard));
  expect(classifyProductionDifficulty(hard).category).toBe('HARD');
  expect(classifyProductionDifficulty(canonicalDifficultyLayout(puzzle(63))).category).toBe('HARD');
  expect(classifyProductionDifficulty(puzzle(63)).category).toBe('NORMAL');
});

test('salta E su EASY, NORMAL, fuori limite e indeterminato', () => {
  const spy = vi.fn(saturateElementary);
  const base = classifyDifficultyV2(capped);
  if (base.status !== 'CLASSIFIED') throw Error('fixture');
  const easy = classifyDifficultyV2(canonicalDifficultyLayout(catalogV2[0]));
  const normal = classifyDifficultyV2(canonicalDifficultyLayout(catalogV2[1]));
  expect([easy.category, normal.category]).toEqual(['EASY', 'NORMAL']);
  const interrupted = classifyDifficultyV2(capped, { maxWork: 1 });
  expect(interrupted.status).toBe('UNCLASSIFIED');
  for (const d of [easy, normal, interrupted, { ...base, withinLimits: false }]) {
    expect(applyElementaryCap(d, capped, spy)).toBe(d);
  }
  expect(spy).not.toHaveBeenCalled();
});

test('nessuna applicazione parziale dopo interruzione, nessun cap con conteggi incompleti', () => {
  const base = classifyDifficultyV2(capped);
  // After the first denial other enabled rules can also call spend in this enumeration.
  expect(saturateElementary(capped, 1)).toEqual({ work: 4, stop: 'limit', paws: 0, settled: 0 });
  const full = saturateElementary(capped);
  for (const result of [
    saturateElementary(capped, 1),
    { ...full, paws: 10 },
    { ...full, settled: 120 },
    { ...full, stop: 'limit' as const },
    { ...full, work: 250001 },
  ]) {
    expect(applyElementaryCap(base, capped, () => result)).toBe(base);
  }
});

test('E accetta soltanto coppie ortogonali di regione per T3 e T5', () => {
  for (const technique of ['T3', 'T5'] as const) {
    const step: DirectDeduction = {
      technique,
      units: [{ kind: 'region', index: 0 }],
      premises: [1, 2],
      premiseExclusions: [],
      confirmed: [],
      excluded: [3],
    };
    expect(isElementary(10, step)).toBe(true);
    expect(isElementary(10, { ...step, premises: [1, 11] })).toBe(true);
    for (const premises of [
      [1, 12],
      [9, 10],
      [1, 3],
      [1, 2, 3],
    ])
      expect(isElementary(10, { ...step, premises })).toBe(false);
    expect(isElementary(10, { ...step, units: [{ kind: 'row', index: 0 }] })).toBe(false);
    expect(isElementary(10, { ...step, technique: 'T4' })).toBe(false);
  }
});
test.each([
  [58, 2, 55, 56],
  [51, 4, 96, 97],
])('coppie originarie o emerse al livello %i', (level, area, a, b) => {
  let state = createDeductionState(canonicalDifficultyLayout(puzzle(level)))!;
  const pairs: number[][] = [];
  while (true) {
    const options: DirectDeduction[] = [];
    findDirectDeduction(
      state,
      new Set(['T1', 'T2', 'T3', 'T5']),
      () => true,
      (d) => {
        if (isElementary(state.size, d)) options.push(d);
      },
    );
    const d = options[0];
    if (!d) break;
    if (d.technique === 'T3' || d.technique === 'T5')
      pairs.push([state.units[2 * state.size + d.units[0].index].cells.length, ...d.premises]);
    state = applyDeduction(state, d)!;
  }
  expect(pairs).toContainEqual([area, a, b]);
});

test('profili iniziali congelati, due blocchi completi, D e fallback NORMAL', () => {
  const digest = (targets: unknown[]) =>
    createHash('sha256').update(JSON.stringify(targets)).digest('hex');
  expect(profiles).toHaveLength(4);
  for (const reference of profiles) {
    expect(
      digest(Array.from({ length: 50 }, (_, i) => productionProfile(1 + i, reference.seed))),
    ).toBe(reference.early);
    expect(
      digest(Array.from({ length: 100 }, (_, i) => policyDProfile(51 + i, reference.seed))),
    ).toBe(reference.requests);
  }
  for (const start of [51, 151]) {
    const block = Array.from({ length: 100 }, (_, i) => policyDProfile(i + start, seed)!);
    expect(
      ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'MASTER'].map(
        (c) => block.filter((x) => x.category === c).length,
      ),
    ).toEqual([0, 25, 45, 24, 6]);
    expect(block.filter((x) => x.recovery).map((x) => x.category)).toEqual(
      Array(20).fill('NORMAL'),
    );
    expect(block.filter((x) => !x.recovery && x.category === 'NORMAL')).toHaveLength(5);
  }
  for (const n of [9, 10, 11]) {
    const targets = fallbackTargets(difficultyTarget(n, 'NORMAL', true)!, true);
    expect(targets.filter((x) => x.category === 'EASY' && x.recovery).map((x) => x.size)).toEqual(
      n === 11 ? [10] : [n, n - 1],
    );
  }
});
