import { cpus } from 'node:os';
import { performance } from 'node:perf_hooks';
import { createServer } from 'vite';
import { boardGeometry, distribution } from './analysis/geometry.js';

const server = await createServer({
  server: { middlewareMode: true, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { selectProceduralPuzzle } = await server.ssrLoadModule(
    '/src/application/procedural-selection.ts',
  );
  const { profileForLevel } = await server.ssrLoadModule('/src/domain/difficulty-progression.ts');
  const { productionProfile, shapeSignature, SELECTION_VERSION, canonicalDifficultyLayout } =
    await server.ssrLoadModule('/src/domain/production-balance.ts');
  const { layoutFingerprint } = await server.ssrLoadModule('/src/domain/procedural-puzzle.ts');
  const { classifyDifficultyV2 } = await server.ssrLoadModule(
    '/src/domain/experimental-difficulty.ts',
  );
  const { catalog } = await server.ssrLoadModule('/src/data/catalog.ts');
  const { catalogV2 } = await server.ssrLoadModule('/src/data/catalog-v2.ts');
  const groups = [];
  const counts = (values) => values.reduce((o, v) => ({ ...o, [v]: (o[v] ?? 0) + 1 }), {});
  function profile(p) {
    const a = classifyDifficultyV2(canonicalDifficultyLayout(p));
    return {
      id: p.id,
      seed: p.seed,
      strategy:
        p.strategy ??
        { 2: 'repair', 5: 'multi-front', 6: 'less-compact-multi-front' }[p.generatorVersion],
      size: p.size,
      category: a.category,
      group: a.requiredGroup,
      proofs: a.logic?.contradictions,
      longest: Math.max(0, ...(a.rhythm?.episodes.T2 ?? []).map((e) => e.steps)),
      ambiguity: a.rhythm?.peakAmbiguity,
      geometry: boardGeometry(p).metrics,
    };
  }
  for (const production of [false, true]) {
    const rows = [],
      fills = [];
    for (const seed of [20261241, 20261242]) {
      for (const first of [11, 23, 38, 61, 106]) {
        const recent = [],
          shapes = [],
          block = [];
        for (let level = first; level < first + 5; level++) {
          const requested = (production ? productionProfile : profileForLevel)(level, seed);
          const start = performance.now();
          const result = selectProceduralPuzzle({
            id: level,
            level,
            seed,
            round: 0,
            excluded: [...catalog, ...(production ? catalogV2 : [])]
              .map(layoutFingerprint)
              .concat(recent),
            ...(production
              ? { selectionVersion: SELECTION_VERSION, recentShapes: shapes.slice(-2) }
              : {}),
          });
          const row = {
            level,
            seed,
            requested: requested.size + '/' + requested.category,
            requestedSize: requested.size,
            status: result.kind,
            attempts: result.attempts,
            ms: performance.now() - start,
          };
          if (result.kind === 'ready') {
            const p = result.puzzle;
            if (production && p.size < 7) throw Error('Nuova assegnazione 6×6');
            recent.push(p.fingerprint);
            shapes.push(shapeSignature(p));
            Object.assign(row, profile(p), {
              effective: p.size + '/' + p.difficulty,
              generatorVersion: p.generatorVersion,
              fallbackSize: p.size !== requested.size,
              fallbackCategory: p.difficulty !== requested.category,
            });
          }
          rows.push(row);
          block.push(row);
        }
        if (block.every((r) => r.status === 'ready'))
          fills.push(block.reduce((s, r) => s + r.ms, 0));
      }
    }
    function summary(subset) {
      const ms = subset.map((r) => r.ms).sort((a, b) => a - b);
      const ready = subset.filter((r) => r.status === 'ready');
      return {
        requests: subset.length,
        ready: ready.length,
        timing: { ...distribution(ms), p99: ms[Math.ceil(ms.length * 0.99) - 1] },
        cost: ready.length ? ms.reduce((a, b) => a + b, 0) / ready.length : null,
        requested: counts(subset.map((r) => r.requested)),
        effective: counts(ready.map((r) => r.effective)),
        strategies: counts(ready.map((r) => r.strategy)),
        small: ready.filter((r) => r.size < 9 && r.level > 20).length,
        fallbackSize: ready.filter((r) => r.fallbackSize).length,
        fallbackCategory: ready.filter((r) => r.fallbackCategory).length,
        elementary: ready.filter((r) => r.group === 'T2').length,
        prolonged: ready.filter((r) => r.longest >= 10).length,
        proofs: distribution(ready.map((r) => r.proofs)),
        ambiguity: distribution(ready.map((r) => r.ambiguity)),
        compactness: distribution(ready.map((r) => r.geometry.compactness)),
      };
    }
    groups.push({
      production,
      summary: summary(rows),
      nine: summary(rows.filter((r) => r.requestedSize === 9)),
      ten: summary(rows.filter((r) => r.requestedSize === 10)),
      bands: [11, 23, 38, 61, 106].map((first) => ({
        first,
        ...summary(rows.filter((r) => r.level >= first && r.level < first + 5)),
      })),
      fills: distribution(fills),
      rows,
    });
  }
  const qualitative = [
    [9, 82100002, 'repair'],
    [9, 82100015, 'repair'],
    [9, 82100025, 'less-compact-multi-front'],
    [10, 82200036, 'repair'],
  ];
  const { generatePuzzle } = await server.ssrLoadModule('/src/domain/puzzle-generator.ts');
  const references = qualitative.map(([size, seed, strategy]) => {
    const result = generatePuzzle({
      size,
      seed,
      strategy,
      geometryStrength: 2,
      maxCandidates: 256,
      maxSolverNodes: 50000,
      maxWork: 2000000,
    });
    if (result.status !== 'success') throw Error('Fixture qualitativa attesa');
    return profile({ ...result.puzzle, strategy });
  });
  console.log(
    JSON.stringify(
      {
        environment: { node: process.version, platform: process.platform, cpu: cpus()[0]?.model },
        simulation: Array.from({ length: 10_000 }, (_, i) =>
          productionProfile(i + 1, 20261241),
        ).reduce(
          (out, { size, category, recovery }) => {
            out.sizes[size] = (out.sizes[size] ?? 0) + 1;
            out.categories[category] = (out.categories[category] ?? 0) + 1;
            out.recovery += Number(recovery);
            return out;
          },
          { sizes: {}, categories: {}, recovery: 0 },
        ),
        groups,
        staticBaseline: catalog.map(profile),
        staticCandidate: catalogV2.map(profile),
        references,
      },
      null,
      2,
    ),
  );
} finally {
  await server.close();
}
