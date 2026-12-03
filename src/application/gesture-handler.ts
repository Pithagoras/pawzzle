import type { Tap } from '../domain/board';

export const DOUBLE_TAP_MS = 250;

export function createGesture(
  emit: (index: number, tap: Tap) => void,
  now: () => number = () => performance.now(),
) {
  let previous: { index: number; timestamp: number } | undefined;

  function reset() {
    previous = undefined;
  }

  function tap(index: number) {
    const timestamp = now();
    if (previous?.index === index && timestamp - previous.timestamp <= DOUBLE_TAP_MS) {
      reset();
      emit(index, 'double');
      return;
    }

    previous = { index, timestamp };
    emit(index, 'single');
  }

  function press(index: number) {
    if (previous && previous.index !== index) reset();
  }

  return { press, tap, reset };
}
