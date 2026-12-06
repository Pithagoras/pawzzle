import { expect, it } from 'vitest';
import { boardGeometry, regionGeometry } from '../../scripts/analysis/geometry.js';
import { traceRhythm } from '../../scripts/analysis/rhythm.js';
import * as engine from '../../src/domain/puzzle-deduction.ts';
import { catalog } from '../../src/data/catalog.ts';

const fixtures = [
  ['singoletta', [[0, 0]], { area: 1, perimeter: 4, rectangle: 1, terminals: 0, diameter: 0 }],
  [
    'rettangolo',
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
    { area: 6, perimeter: 10, squares: 2, rectangle: 6, articulations: 0 },
  ],
  [
    'linea',
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
    ],
    { area: 4, perimeter: 10, corridors: 2, articulations: 2, terminals: 2, diameter: 3 },
  ],
  [
    'L',
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    { area: 3, perimeter: 8, rectangle: 2, articulations: 1, corridors: 0 },
  ],
  [
    'croce ramificata',
    [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [1, 2],
    ],
    { junctions: 1, articulations: 1, appendages: 4, terminals: 4 },
  ],
  [
    'anello con cavità',
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [0, 1],
      [2, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ],
    { area: 8, perimeter: 16, rectangle: 3, articulations: 0, squares: 0, diameter: 4 },
  ],
];

it.each(fixtures)('misura %s e rispetta simmetrie', (_, points, expected) => {
  const metrics = regionGeometry(points);
  expect(metrics).toMatchObject(expected);
  expect(regionGeometry(points.map(([x, y]) => [-x, y]))).toEqual(metrics);
  expect(regionGeometry(points.map(([x, y]) => [-y, x]))).toEqual({
    ...metrics,
    rows: metrics.columns,
    columns: metrics.rows,
    rowSegments: metrics.columnSegments,
    columnSegments: metrics.rowSegments,
  });
});

it('misura ogni interfaccia una volta e traccia gli stalli senza contare i singoli passi avanzati', () => {
  const geometry = boardGeometry({ size: 2, regions: [0, 1, 0, 1] });
  expect(geometry.interfaceLengths).toEqual([2]);
  expect(geometry.metrics.boundaryShare).toBe(0.5);
  const layout = catalog.at(-1);
  const analysis = engine.analyzeDeduction(layout);
  const rhythm = traceRhythm(engine, layout, analysis);
  expect(traceRhythm(engine, layout, engine.analyzeDeduction(layout))).toEqual(rhythm);
  expect(Object.values(rhythm.effects).reduce((a, b) => a + b, 0)).toBe(layout.size ** 2);
  expect(rhythm.openingSingletons).toBe(
    boardGeometry(layout).perRegion.filter((region) => region.area === 1).length,
  );
  const elementaryPaws = rhythm.elementaryCascades.reduce((sum, episode) => sum + episode.paws, 0);
  expect(elementaryPaws).toBe(rhythm.stages.reduce((sum, stage) => sum + stage.elementaryPaws, 0));
  expect(rhythm.stages.flatMap((stage) => stage.advancedBeforePaw)).toHaveLength(layout.size);
  for (const [limit, episodes] of Object.entries(rhythm.episodes)) {
    for (const episode of episodes) {
      expect(analysis.trace[episode.index].technique > limit).toBe(true);
      expect(episode.index === 0 || analysis.trace[episode.index - 1].technique <= limit).toBe(
        true,
      );
      expect(episode.units.map((group) => group.reduce((a, b) => a + b, 0))).toEqual(
        Array(3).fill(episode.candidates),
      );
      expect(episode.multiCandidateRegions).toBe(
        episode.units[2].filter((candidates) => candidates > 1).length,
      );
    }
  }
});
