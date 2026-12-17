import type { Stamp } from '../domain/streak';
export function localStamp(at = Date.now()): Stamp {
  const date = new Date(at);
  return { at, date: new Date(at - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10) };
}
