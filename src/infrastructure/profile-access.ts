import { profileKey } from './profile-storage';

export type SaveStop = 'busy' | 'stale' | 'unavailable';

// Keep the existing synchronous save contract, including the last checkpoint when
// leaving the page. Only the foreground owner can read a session for editing.
export function createProfileAccess(stop: (reason: SaveStop) => void) {
  let expected: string | null | undefined;
  let release: (() => void) | undefined;
  let stopped = false;
  let pending = false;
  let generation = 0;

  function pause() {
    generation++;
    pending = false;
    release?.();
    release = undefined;
  }
  function fail(reason: SaveStop) {
    if (stopped) return;
    stopped = true;
    pause();
    stop(reason);
  }
  function check() {
    if (stopped) return false;
    try {
      const raw = localStorage.getItem(profileKey);
      if (expected === undefined) expected = raw;
      if (raw !== expected) fail('stale');
    } catch {
      fail('unavailable');
    }
    return !stopped;
  }
  function resume(ready: () => void) {
    if (stopped || pending) return;
    if (release) {
      if (check()) ready();
      return;
    }
    pending = true;
    const token = ++generation;
    const unavailable = () => {
      if (token === generation) fail('unavailable');
    };
    try {
      if (!navigator.locks?.request) {
        unavailable();
        return;
      }
      void navigator.locks
        .request(profileKey, { mode: 'exclusive', ifAvailable: true }, (lock) => {
          if (token !== generation) return;
          pending = false;
          if (!lock) {
            fail('busy');
            return;
          }
          if (!check()) return;
          return new Promise<void>((resolve) => {
            release = resolve;
            ready();
          });
        })
        .catch(unavailable);
    } catch {
      unavailable();
    }
  }
  return {
    resume,
    pause,
    check,
    active: () => !!release && !stopped,
    // readProfile may consult other legacy keys, but parses exactly the guarded bytes.
    getItem(key: string) {
      return key === profileKey ? (expected ?? null) : localStorage.getItem(key);
    },
    setItem(key: string, value: string) {
      if (key !== profileKey || !release || !check()) throw Error('Profile not writable');
      localStorage.setItem(profileKey, value);
      expected = value;
    },
  };
}
export type ProfileAccess = ReturnType<typeof createProfileAccess>;
