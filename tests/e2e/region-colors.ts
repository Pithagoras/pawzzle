import { expect } from '@playwright/test';
import type { Locator } from '@playwright/test';

function oklab(color: string) {
  const [r, g, b] = color.match(/[0-9]+/g)!.map((component) => {
    const channel = Number(component) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export async function expectRegionColors(board: Locator, size: number) {
  const rendered = await board
    .locator('[data-region]')
    .evaluateAll((cells) =>
      cells.map(
        (cell) =>
          [
            cell.getAttribute('data-region'),
            getComputedStyle(cell, '::before').backgroundColor,
          ] as const,
      ),
    );
  const colors = new Map(rendered);
  expect(colors.size).toBe(size);
  expect(new Set(colors.values()).size).toBe(size);
  for (const [region, color] of rendered) expect(color).toBe(colors.get(region));
  const labs = [...colors.values()].map(oklab);
  for (const [index, lab] of labs.entries()) {
    for (const other of labs.slice(index + 1)) {
      expect(Math.hypot(...lab.map((value, axis) => value - other[axis]))).toBeGreaterThan(0.07);
    }
  }
  return rendered;
}
