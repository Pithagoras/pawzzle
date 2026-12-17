import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { achievementFamilies } from '../../src/data/achievements';

test('identificativi univoci e ripartizione delle medaglie', () => {
  const entries = achievementFamilies.flatMap((f) => f.entries);
  expect(achievementFamilies.map((f) => f.entries.length)).toEqual([6, 8, 3, 3, 5, 3]);
  expect(new Set(entries.map((entry) => entry.id)).size).toBe(28);
  expect(entries.every((entry) => /^[a-z0-9-]+$/.test(entry.id))).toBe(true);
  expect(entries.flatMap((entry) => (entry.target ? [entry.target] : []))).toEqual([
    10, 50, 100, 500, 1000, 3, 7, 14, 30, 60, 100, 180, 365, 10, 100,
  ]);
});

test('ordine, testi e barre corrispondono al catalogo ufficiale', () => {
  const catalog = readFileSync('docs/f612a/catalogo.md', 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.startsWith('## ') || /^\| [a-z]/.test(line));
  expect(
    achievementFamilies.flatMap((f) => [
      '## ' + f.name,
      ...f.entries.map(({ id, title, description, target }) =>
        ['', id, title, description, target ? '0/' + target : '—', ''].join(' | ').trim(),
      ),
    ]),
  ).toEqual(catalog);
});
