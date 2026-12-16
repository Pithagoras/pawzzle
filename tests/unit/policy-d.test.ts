import { it, expect, vi } from 'vitest';
import { samples } from '../fixtures/grid11';
import {
  GRID_11_GENERATION_ENABLED,
  productionProfile,
  policyDProfile,
} from '../../src/domain/production-balance';
import { createPuzzleQueue } from '../../src/infrastructure/puzzle-queue';
import {
  selectProceduralPuzzle,
  fallbackTargets,
  CANDIDATES_PER_TARGET,
  MAX_SELECTION_CANDIDATES,
  MAX_EASY_SELECTION_CANDIDATES,
} from '../../src/application/procedural-selection';
const seed = 2026121301,
  p = samples.D58;
it('cadenza assoluta con recovery, nessuno slot EASY e fallback limitati', () => {
  let easy = 0,
    recovery = 0;
  for (let s = seed; s < seed + 4; s++) {
    let count = 0;
    for (let l = 1; l <= 250; l++) {
      const b = productionProfile(l, s)!;
      const due = l >= 51 && b.size === 10 && ++count % 7 === 0;
      if (due && b.category === 'EASY') easy++;
      if (due && b.recovery) recovery++;
      expect(policyDProfile(l, s)).toEqual({
        ...b,
        size: due && b.category !== 'EASY' ? 11 : b.size,
      });
    }
  }
  expect(easy).toBe(0);
  expect(recovery).toBeGreaterThan(0);
  expect(fallbackTargets(p.requested, true).map((x) => [x.size, x.category])).toEqual([
    [11, 'HARD'],
    [10, 'HARD'],
    [9, 'HARD'],
    [10, 'NORMAL'],
  ]);
  expect([CANDIDATES_PER_TARGET, MAX_SELECTION_CANDIDATES, MAX_EASY_SELECTION_CANDIDATES]).toEqual([
    12, 48, 64,
  ]);
});
it('timeout, retry e sospensione non spostano il target 66', () => {
  vi.useFakeTimers();
  try {
    let round = 0,
      blocked = false;
    const send = vi.fn(),
      stop = vi.fn(),
      accept = vi.fn(() => {
        blocked = true;
      });
    const queue = createPuzzleQueue(
      () => (blocked ? null : { level: 66, seed, round, excluded: [], selectionVersion: 2 }),
      accept,
      () => ({
        postMessage: send,
        terminate: stop,
        onmessage: null,
        onerror: null,
        onmessageerror: null,
      }),
    );
    queue.update(true);
    vi.advanceTimersByTime(12001);
    expect(accept).toHaveBeenCalledOnce();
    blocked = false;
    round++;
    queue.update(true);
    vi.advanceTimersByTime(1);
    queue.update(false);
    queue.update(true);
    vi.advanceTimersByTime(1);
    expect(send.mock.calls.map(([j]) => [j.round, policyDProfile(j.level, j.seed)?.size])).toEqual([
      [0, 11],
      [1, 11],
      [1, 11],
    ]);
    queue.update(false);
    expect(stop).toHaveBeenCalledTimes(3);
  } finally {
    vi.useRealTimers();
  }
});

it('retry L58 usa il flag della build, rispetta le esclusioni e il limite', () => {
  const request = {
    id: 1,
    level: 58,
    selectionVersion: 2,
    seed,
    round: 1,
    excluded: [p.fingerprint],
  };
  const result = selectProceduralPuzzle(request);
  expect(result.kind).toBe('ready');
  if (result.kind === 'ready') {
    expect(result.puzzle.requested.size).toBe(GRID_11_GENERATION_ENABLED ? 11 : 10);
    expect(result.puzzle.fingerprint).not.toBe(p.fingerprint);
    expect(result.attempts).toBeLessThanOrEqual(MAX_SELECTION_CANDIDATES);
  }
}, 15000);
