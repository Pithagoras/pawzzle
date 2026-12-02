import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextCell } from '../src/board';
import { createGesture } from '../src/gesture';

describe('gesture demo', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('emette il singolo una volta alla scadenza, senza evento iniziale', () => {
    const emit = vi.fn();
    const gesture = createGesture(emit);
    gesture.tap(0);
    expect(emit).not.toHaveBeenCalled();
    vi.advanceTimersByTime(299);
    expect(emit).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    vi.runAllTimers();
    expect(emit.mock.calls).toEqual([[0, 'single']]);
  });

  it('emette direttamente il doppio e tratta il terzo tap come nuovo singolo', () => {
    const emit = vi.fn();
    const gesture = createGesture(emit, () => Date.now());
    gesture.tap(0);
    vi.advanceTimersByTime(299);
    gesture.tap(0);
    expect(emit.mock.calls).toEqual([[0, 'double']]);
    gesture.tap(0);
    vi.runAllTimers();
    expect(emit.mock.calls).toEqual([[0, 'double'], [0, 'single']]);
  });

  it('risolve subito il tap precedente su una cella diversa', () => {
    const emit = vi.fn();
    const gesture = createGesture(emit);
    gesture.tap(0);
    gesture.tap(1);
    expect(emit.mock.calls).toEqual([[0, 'single']]);
    vi.runAllTimers();
    expect(emit.mock.calls).toEqual([[0, 'single'], [1, 'single']]);
  });

  it.each([
    [300, [['double']]],
    [301, [['single'], ['single']]],
  ] as const)('usa il timestamp a %i ms anche se il timer è in ritardo', (elapsed, expected) => {
    const emit = vi.fn();
    let timestamp = 0;
    const gesture = createGesture(emit, () => timestamp);
    gesture.tap(0);
    timestamp = elapsed;
    gesture.tap(0);
    vi.runAllTimers();
    expect(emit.mock.calls.map(([, tap]) => [tap])).toEqual(expected);
  });

  it('a 300 ms avvia una nuova attesa se il timer ha già emesso il singolo', () => {
    const emit = vi.fn();
    const gesture = createGesture(emit, () => Date.now());
    gesture.tap(0);
    vi.advanceTimersByTime(300);
    gesture.tap(0);
    vi.runAllTimers();
    expect(emit.mock.calls).toEqual([[0, 'single'], [0, 'single']]);
  });

  it('risolve il pending in background e può annullarlo senza callback tardivi', () => {
    const emit = vi.fn();
    const gesture = createGesture(emit);
    gesture.tap(0);
    gesture.flush();
    gesture.tap(1);
    gesture.cancel();
    vi.runAllTimers();
    expect(emit.mock.calls).toEqual([[0, 'single']]);
  });

  it.each([
    ['empty', 'single', 'cross'],
    ['cross', 'single', 'empty'],
    ['paw', 'single', 'empty'],
    ['empty', 'double', 'paw'],
    ['cross', 'double', 'paw'],
    ['paw', 'double', 'paw'],
  ] as const)('da %s, %s produce %s', (cell, tap, expected) => {
    expect(nextCell(cell, tap)).toBe(expected);
  });
});
