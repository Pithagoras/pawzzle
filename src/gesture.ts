export const DOUBLE_TAP_MS = 300;
export type Tap = 'single' | 'double';

export function createGesture(
  emit: (index: number, tap: Tap) => void,
  now: () => number = () => performance.now(),
) {
  let pending: { index: number; deadline: number; timer: ReturnType<typeof setTimeout> } | undefined;

  function cancel() {
    if (!pending) return;
    clearTimeout(pending.timer);
    pending = undefined;
  }

  function flush() {
    if (!pending) return;
    const { index } = pending;
    cancel();
    emit(index, 'single');
  }

  function tap(index: number) {
    const timestamp = now();
    if (pending?.index === index && timestamp <= pending.deadline) {
      cancel();
      emit(index, 'double');
      return;
    }

    flush();
    pending = {
      index,
      deadline: timestamp + DOUBLE_TAP_MS,
      timer: setTimeout(flush, DOUBLE_TAP_MS),
    };
  }

  return { tap, flush, cancel };
}
