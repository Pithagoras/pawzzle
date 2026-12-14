import { afterEach, expect, it, vi } from 'vitest';
import { createProfileAccess } from '../../src/infrastructure/profile-access';
import { profileKey } from '../../src/infrastructure/profile-storage';
afterEach(() => vi.unstubAllGlobals());

function setup() {
  const values = new Map([[profileKey, 'initial']]);
  const setItem = vi.fn((key: string, value: string) => {
    values.set(key, value);
  });
  const getItem = vi.fn((key: string) => values.get(key) ?? null);
  vi.stubGlobal('localStorage', { setItem, getItem });
  const requests: ((lock: object | null) => Promise<void> | undefined)[] = [];
  vi.stubGlobal('navigator', {
    locks: {
      request: (name: string, opts: LockOptions, callback: (typeof requests)[number]) => {
        expect(name).toBe(profileKey);
        expect(opts).toEqual({ mode: 'exclusive', ifAvailable: true });
        requests.push(callback);
        return Promise.resolve();
      },
    },
  });
  const stop = vi.fn(),
    ready = vi.fn();
  const access = createProfileAccess(stop);
  access.resume(ready);
  return { access, values, requests, setItem, getItem, stop, ready };
}

it('ignora concessioni tardive e non scrive dopo il rilascio', async () => {
  const { access, requests, ready } = setup();
  access.pause();
  access.resume(ready);
  requests[0]({});
  expect(ready).not.toHaveBeenCalled();
  const held = requests[1]({});
  expect(ready).toHaveBeenCalledOnce();
  access.pause();
  await held;
  expect(() => access.setItem(profileKey, 'after')).toThrow();
});
it('snapshot aggiornato solo dopo setItem riuscito', () => {
  const { access, requests, setItem, stop } = setup();
  requests[0]({});
  setItem.mockImplementationOnce(() => {
    throw Error('quota');
  });
  expect(() => access.setItem(profileKey, 'lost')).toThrow('quota');
  expect(access.getItem(profileKey)).toBe('initial');
  access.setItem(profileKey, 'saved');
  expect(access.getItem(profileKey)).toBe('saved');
  expect(access.check()).toBe(true);
  expect(stop).not.toHaveBeenCalled();
  access.pause();
});
it.each(['delete', 'change', 'read-error'])('arresto definitivo per %s', (scenario) => {
  const { access, requests, values, getItem, setItem, ready, stop } = setup();
  requests[0]({});
  if (scenario === 'delete') values.delete(profileKey);
  else if (scenario === 'change') values.set(profileKey, 'external');
  else
    getItem.mockImplementationOnce(() => {
      throw Error('denied');
    });
  expect(() => access.setItem(profileKey, 'stale')).toThrow();
  expect(stop).toHaveBeenCalledWith(scenario === 'read-error' ? 'unavailable' : 'stale');
  access.resume(ready);
  expect(requests).toHaveLength(1);
  expect(() => access.setItem(profileKey, 'after')).toThrow();
  expect(setItem).not.toHaveBeenCalled();
  expect(stop).toHaveBeenCalledOnce();
});
