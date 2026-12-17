import { type Page } from '@playwright/test';
import { profileKey } from '../../src/infrastructure/profile-storage';

export async function observe(p: Page, label: string) {
  p.on('console', (msg) => {
    if (msg.text().startsWith('DIAG ')) console.log(label, msg.text());
  });
  await p.addInitScript((key) => {
    const info = (raw: string | null) => {
      const s = JSON.parse(raw ?? 'null');
      return [s?.session?.puzzleId, s?.availableHints, s?.session?.elapsedMs];
    };
    const log = (event: string, raw: string | null) =>
      console.log(
        'DIAG ' + JSON.stringify([performance.timeOrigin + performance.now(), event, ...info(raw)]),
      );
    const get = Storage.prototype.getItem,
      set = Storage.prototype.setItem;
    Storage.prototype.getItem = function (k) {
      const raw = get.call(this, k);
      if (k === key) log('read', raw);
      return raw;
    };
    Storage.prototype.setItem = function (k, v) {
      set.call(this, k, v);
      if (k === key) log('write', v);
    };
    for (const event of ['visibilitychange', 'pagehide'])
      window.addEventListener(event, () => log(event, get.call(localStorage, key)), true);
    window.addEventListener(
      'storage',
      (e) => {
        if (e.key === key) log('storage', e.newValue);
      },
      true,
    );
  }, profileKey);
}
