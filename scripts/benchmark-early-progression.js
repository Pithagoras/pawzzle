import { performance } from 'node:perf_hooks';
import { createServer } from 'vite';

const expanded = process.argv[2] === '--bands';
const bands = expanded
  ? [
      [11, 20],
      [21, 35],
      [36, 50],
      [51, 100],
      [101, 140],
    ]
  : [[11, 30]];
const seeds = [20261204, 20261205, 20261206, 20261207];
const count = (values) => {
  const counts = {};
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
  return counts;
};
function distribution(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  const n = sorted.length;
  return {
    mean: sorted.reduce((a, b) => a + b, 0) / n,
    median: (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2,
    p95: sorted[Math.ceil(n * 0.95) - 1],
    p99: sorted[Math.ceil(n * 0.99) - 1],
    max: sorted.at(-1),
  };
}
const server = await createServer({ server: { middlewareMode: true, ws: false } });
try {
  const { CURVE_VERSION, LEGACY_CURVE_VERSION, profileForLevel } = await server.ssrLoadModule(
    '/src/domain/difficulty-progression.ts',
  );
  const { selectProceduralPuzzle } = await server.ssrLoadModule(
    '/src/application/procedural-selection.ts',
  );
  const { classifyDifficulty } = await server.ssrLoadModule('/src/domain/puzzle-difficulty.ts');
  const { catalog } = await server.ssrLoadModule('/src/data/catalog.ts');
  const { layoutFingerprint, RECENT_CAPACITY } = await server.ssrLoadModule(
    '/src/domain/procedural-puzzle.ts',
  );
  const staticLayouts = expanded ? catalog.map(layoutFingerprint) : [];
  for (const curveVersion of [LEGACY_CURVE_VERSION, CURVE_VERSION]) {
    const config = { curveVersion };
    const profiles = Array.from({ length: 10000 }, (_, i) =>
      profileForLevel(i + 1, seeds[0], config),
    );
    console.log(
      JSON.stringify({
        curveVersion,
        profiles: profiles.length,
        recovery: profiles.filter((p) => p.recovery).length,
        late: count(
          profiles
            .filter((p) => p.level > (curveVersion === LEGACY_CURVE_VERSION ? 100 : 50))
            .map((p) => p.category),
        ),
      }),
    );
    for (const [first, last] of bands) {
      const blocks = seeds.map((seed, index) => {
        // Due finestre consecutive di cinque livelli, agli estremi della fascia.
        const levelStart = expanded && index >= 2 ? last - 4 : first;
        const levels = Array.from(
          { length: expanded ? 5 : last - first + 1 },
          (_, i) => i + levelStart,
        );
        const recent = [];
        return levels.map((level) => {
          const requested = profileForLevel(level, seed, config);
          const start = performance.now();
          const result = selectProceduralPuzzle(
            { id: level, seed, level, round: 0, excluded: [...staticLayouts, ...recent] },
            undefined,
            config,
          );
          const ms = performance.now() - start;
          if (result.kind !== 'ready') return { requested, ms };
          const { puzzle } = result;
          recent.push(puzzle.fingerprint);
          if (expanded && recent.length > RECENT_CAPACITY) recent.shift();
          const { requiredGroup, workload } = classifyDifficulty(puzzle, { maxWork: 250000 });
          return {
            requested,
            effective: puzzle.effective,
            requiredGroup,
            ms,
            t6: workload.stepsByTechnique.T6,
            t7: workload.stepsByTechnique.T7,
          };
        });
      });
      const rows = blocks.flat();
      const ready = rows.filter((row) => row.effective);
      const key = ({ category, size }) => category + '/' + size;
      console.log(
        JSON.stringify({
          curveVersion,
          band: [first, last],
          seeds,
          requests: rows.length,
          failures: rows.length - ready.length,
          requested: count(rows.map((r) => key(r.requested))),
          effective: count(ready.map((r) => key(r.effective))),
          groups: count(ready.map((r) => r.requiredGroup)),
          puzzlesT6: ready.filter((r) => r.t6).length,
          puzzlesT7: ready.filter((r) => r.t7).length,
          t6: ready.reduce((sum, r) => sum + r.t6, 0),
          t7: ready.reduce((sum, r) => sum + r.t7, 0),
          smaller: ready.filter((r) => r.effective.size < r.requested.size).length,
          easier: ready.filter((r) => r.effective.category !== r.requested.category).length,
          ms: distribution(rows.map((r) => r.ms)),
          firstFive: blocks.map((block) => {
            const start = block.slice(0, 5);
            return {
              ready: start.filter((row) => row.effective).length,
              ms: start.reduce((sum, row) => sum + row.ms, 0),
            };
          }),
        }),
      );
    }
  }
} finally {
  await server.close();
}
