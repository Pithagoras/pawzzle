import { describe, expect, it, vi } from 'vitest';
import { nextCell } from '../../src/domain/board';
import { createGesture } from '../../src/application/gesture-handler';

describe('gesture demo', () => {
  it.each([
    [249, 'double'],
    [250, 'double'],
    [251, 'single'],
  ] as const)('applica il singolo subito e riconosce a %i ms: %s', (elapsed, expected) => {
    const emit = vi.fn();
    let timestamp = 0;
    const gesture = createGesture(emit, () => timestamp);
    gesture.tap(0);
    expect(emit.mock.calls).toEqual([[0, 'single']]);
    timestamp = elapsed;
    gesture.tap(0);
    expect(emit.mock.calls).toEqual([
      [0, 'single'],
      [0, expected],
    ]);
  });

  it('tratta il terzo tap come nuovo singolo', () => {
    const emit = vi.fn();
    const gesture = createGesture(emit, () => 0);
    gesture.tap(0);
    gesture.tap(0);
    gesture.tap(0);
    expect(emit.mock.calls).toEqual([
      [0, 'single'],
      [0, 'double'],
      [0, 'single'],
    ]);
  });

  it('emette subito ogni singolo nelle sequenze rapide su celle diverse', () => {
    const emit = vi.fn();
    const gesture = createGesture(emit, () => 0);
    for (const [position, index] of [0, 1, 2, 0].entries()) {
      gesture.press(index);
      expect(emit).toHaveBeenCalledTimes(position);
      gesture.tap(index);
      expect(emit.mock.lastCall).toEqual([index, 'single']);
      expect(emit).toHaveBeenCalledTimes(position + 1);
    }
  });

  it('interrompe la coppia già alla pressione di una cella diversa', () => {
    const emit = vi.fn();
    const gesture = createGesture(emit, () => 0);
    gesture.tap(0);
    gesture.press(1);
    gesture.tap(0);
    expect(emit.mock.calls).toEqual([
      [0, 'single'],
      [0, 'single'],
    ]);
  });

  it('il reset interrompe la coppia senza emettere un altro evento', () => {
    const emit = vi.fn();
    const gesture = createGesture(emit, () => 0);
    gesture.tap(0);
    gesture.press(0);
    gesture.reset();
    gesture.tap(0);
    expect(emit.mock.calls).toEqual([
      [0, 'single'],
      [0, 'single'],
    ]);
  });

  it.each([
    ['empty', 'single', 'cross'],
    ['cross', 'single', 'empty'],
    ['paw', 'single', 'paw'],
    ['empty', 'double', 'paw'],
    ['cross', 'double', 'paw'],
    ['paw', 'double', 'paw'],
  ] as const)('da %s, %s produce %s', (cell, tap, expected) => {
    expect(nextCell(cell, tap)).toBe(expected);
  });
});
