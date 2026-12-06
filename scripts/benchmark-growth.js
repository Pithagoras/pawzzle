import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { arch, cpus, platform, release } from 'node:os';
import { createServer } from 'vite';
import { boardGeometry, distribution } from './analysis/geometry.js';
import { traceRhythm } from './analysis/rhythm.js';

const [mode = 'pilot', ...strengths] = process.argv.slice(2);
if (
  !['pilot', 'verify'].includes(mode) ||
  (mode === 'verify' && (strengths.length !== 3 || strengths.some((x) => !['1', '2'].includes(x))))
)
  throw new Error('Uso: node scripts/benchmark-growth.js pilot | verify <A 1/2> <B 1/2> <A+B 1/2>');

const variants = ['less-compact', 'multi-front', 'less-compact-multi-front'];
const configurations = [
  { strategy: 'repair', strength: 1 },
  ...variants.flatMap((strategy, index) =>
    (mode === 'pilot' ? [1, 2] : [Number(strengths[index])]).map((strength) => ({
      strategy,
      strength,
    })),
  ),
];
const sizes = mode === 'pilot' ? [8, 9, 10] : [6, 7, 8, 9, 10];
const budget = { maxCandidates: 256, maxSolverNodes: 50000, maxWork: 2000000, maxRepairs: 64 };
const ref = JSON.parse(readFileSync('docs/f57a-aggregates.json', 'utf8')).reference.geometry;
const comparable = ['compactness', 'articulationShare', 'squareDensity', 'segments'];
const nearReference = (g) =>
  comparable.every((k) => Math.abs(g[k] - ref[k]) <= 0.05) &&
  Math.abs(g.areaSd - ref.areaSd) <= 1.5;

function increment(counts, key, amount = 1) {
  counts[key] = (counts[key] ?? 0) + amount;
}
function rename(regions) {
  const keys = new Map();
  return regions
    .map((id) => {
      if (!keys.has(id)) keys.set(id, keys.size);
      return keys.get(id);
    })
    .join(',');
}
function series(values) {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return null;
  return { ...distribution(sorted), p99: sorted[Math.ceil(sorted.length * 0.99) - 1] };
}
function shape(layout) {
  const { metrics, perRegion } = boardGeometry(layout);
  const fraction = (test) => perRegion.filter(test).length / layout.size;
  return {
    ...metrics,
    linear: fraction((r) => r.area > 1 && (r.rows === 1 || r.columns === 1)),
    compact: fraction((r) => r.area > 1 && r.compactness >= 0.75 && r.fill >= 0.8),
    branched: fraction((r) => r.terminals >= 3 && r.articulations > 0),
    shapeSpread: distribution(perRegion.map((r) => r.compactness)).sd,
  };
}
function summarize(rows) {
  if (!rows.length) return {};
  return Object.fromEntries(
    Object.keys(rows[0]).map((key) => [key, series(rows.map((row) => row[key]))]),
  );
}

const server = await createServer({
  server: { middlewareMode: true, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { generatePuzzle, GENERATOR_VERSIONS } = await server.ssrLoadModule(
    '/src/domain/puzzle-generator.ts',
  );
  const { classifyDifficulty } = await server.ssrLoadModule('/src/domain/puzzle-difficulty.ts');
  const engine = await server.ssrLoadModule('/src/domain/puzzle-deduction.ts');
  const { layoutFingerprint } = await server.ssrLoadModule('/src/domain/procedural-puzzle.ts');
  const { connectedRegions, enumerateSolutions } = await server.ssrLoadModule(
    '/tests/fixtures/puzzle-reference.ts',
  );
  const { catalog } = await server.ssrLoadModule('/src/data/catalog.ts');

  function deduct(layout) {
    const start = performance.now();
    const analysis = engine.analyzeDeduction(layout, {}, { maxWork: 250000 });
    const assessment = classifyDifficulty(layout, { maxWork: 250000 });
    const certificationMs = performance.now() - start;
    const rhythm = traceRhythm(engine, layout, analysis);
    const total = Object.values(rhythm.effects).reduce((a, b) => a + b, 0);
    const proofs = analysis.trace
      .filter((step) => step.technique === 'T7')
      .map((step) =>
        step.proof.trace
          .filter((move) => move.technique !== 'T1')
          .reduce((n, move) => n + move.confirmed.length + move.excluded.length, 0),
      );
    const { episodes, effects, steps, stages } = rhythm;
    const values = {
      elementaryShare: total ? (effects.T1 + effects.T2) / total : 0,
      advancedShare: total ? (effects.T6 + effects.T7) / total : 0,
      stallsT2: episodes.T2.length,
      stallsT5: episodes.T5.length,
      longestAdvanced: Math.max(0, ...episodes.T2.map((e) => e.advanced)),
      longestCascade: Math.max(0, ...episodes.T2.map((e) => e.cascade)),
      openingSingletons: rhythm.openingSingletons,
      openingPawRun: layout.size - (episodes.T2[0]?.pawsRemaining ?? 0),
      maxElementaryPawCascade: Math.max(0, ...rhythm.elementaryCascades.map((e) => e.paws)),
      maxAdvancedBeforePaw: Math.max(0, ...stages.flatMap((stage) => stage.advancedBeforePaw)),
      totalElementaryPaws: stages.reduce((n, stage) => n + stage.elementaryPaws, 0),
      contradictions: proofs.length,
      maxProofEffects: Math.max(0, ...proofs),
      ...Object.fromEntries(Object.keys(steps).map((k) => ['steps' + k, steps[k]])),
    };
    return {
      analysis: analysis.status,
      certificationMs,
      assessment,
      rhythm,
      values,
      solved: analysis.status === 'SOLVED',
      accepted:
        analysis.status === 'SOLVED' &&
        assessment.status === 'CLASSIFIED' &&
        assessment.withinLimits,
    };
  }

  const catalogs = catalog.map((layout) => {
    const d = deduct(layout);
    return {
      id: layout.id,
      size: layout.size,
      ...d.values,
      cascades: d.rhythm.elementaryCascades,
      stages: d.rhythm.stages,
      multiCandidateAtT2: d.rhythm.episodes.T2.map((e) => e.multiCandidateRegions),
    };
  });
  const groups = [];
  for (const size of sizes) {
    const requests = mode === 'pilot' ? 24 : size >= 8 ? 300 : 60;
    const seedStart = (mode === 'pilot' ? 71000000 : 72000000) + size * 100000;
    for (const { strategy, strength } of configurations) {
      const status = {},
        classifications = {},
        required = {},
        solver = {},
        reasons = {},
        before = [],
        after = [],
        deltas = [],
        rhythm = [],
        timings = [],
        eligible = [];
      const exact = new Set(),
        relabeled = new Set(),
        symmetric = new Set();
      const stageTotals = Array.from({ length: 4 }, () => ({
        regionCandidates: {},
        derivedSingletons: 0,
        structuralSingletons: 0,
        observations: 0,
        elementaryPaws: 0,
        advancedBeforePaw: {},
      }));
      const episodes = { T2: [], T5: [] },
        runs = {},
        cascades = {};
      let accepted = 0,
        solved = 0,
        outsideLimits = 0,
        near = 0,
        nearAccepted = 0,
        independent = 0,
        certified = 0,
        geometricallyMeasuredAfterRepair = 0;
      for (let index = 0; index < requests; index++) {
        const seed = seedStart + index;
        let grown;
        const start = performance.now();
        const result = generatePuzzle({
          size,
          seed,
          strategy,
          geometryStrength: strength,
          ...budget,
          observeAcceptedGrowth: (layout) => {
            grown = layout;
          },
        });
        const generationMs = performance.now() - start;
        increment(status, result.status);
        for (const [k, v] of Object.entries(result.metrics)) increment(solver, k, v);
        if (result.status !== 'success') {
          increment(reasons, result.reason);
          timings.push({ generation: generationMs, total: generationMs });
          continue;
        }
        certified++;
        const { puzzle } = result;
        const d = deduct(puzzle);
        timings.push({ generation: generationMs, total: generationMs + d.certificationMs });
        if (d.solved) solved++;
        if (d.assessment.status === 'CLASSIFIED') {
          increment(classifications, d.assessment.category);
          increment(required, d.assessment.requiredGroup);
          if (!d.assessment.withinLimits) outsideLimits++;
        } else increment(classifications, 'UNCLASSIFIED/' + d.assessment.reason);
        const initial = shape(grown),
          final = shape(puzzle);
        before.push(initial);
        after.push(final);
        deltas.push(
          Object.fromEntries(Object.keys(initial).map((k) => [k, final[k] - initial[k]])),
        );
        if (result.metrics.repairsSucceeded) geometricallyMeasuredAfterRepair++;
        const close = nearReference(final);
        if (close) near++;
        if (d.accepted) {
          accepted++;
          if (close) nearAccepted++;
          eligible.push({
            seed,
            size,
            strategy,
            strength,
            regions: puzzle.regions,
            geometry: final,
            metrics: d.values,
            category: d.assessment.category,
          });
        }
        if (mode === 'verify' && independent < 3 && d.accepted) {
          const solutions = enumerateSolutions(size, puzzle.regions);
          if (
            !connectedRegions(size, puzzle.regions) ||
            solutions.length !== 1 ||
            !solutions[0].every((cell, row) => cell === puzzle.solution[row])
          )
            throw new Error('Certificazione indipendente discordante');
          independent++;
        }
        exact.add(puzzle.regions.join(','));
        relabeled.add(rename(puzzle.regions));
        symmetric.add(layoutFingerprint(puzzle));
        rhythm.push(d.values);
        increment(runs, d.values.longestAdvanced);
        for (const cascade of d.rhythm.elementaryCascades) increment(cascades, cascade.paws);
        for (const limit of ['T2', 'T5']) {
          for (const event of d.rhythm.episodes[limit])
            episodes[limit].push({
              pawsRemaining: event.pawsRemaining,
              candidates: event.candidates,
              multiCandidateRegions: event.multiCandidateRegions,
              progress: 1 - event.pawsRemaining / size,
              length: event.advanced,
              cascade: event.cascade,
            });
        }
        for (const [stage, source] of d.rhythm.stages.entries()) {
          const dest = stageTotals[stage];
          for (const [key, value] of Object.entries(source.regionCandidates))
            increment(dest.regionCandidates, key, value);
          for (const steps of source.advancedBeforePaw) increment(dest.advancedBeforePaw, steps);
          for (const key of [
            'derivedSingletons',
            'structuralSingletons',
            'observations',
            'elementaryPaws',
          ])
            dest[key] += source[key];
        }
      }
      const median = distribution(after.map((r) => r.compactness))?.median;
      const example =
        size >= 8 && mode === 'verify'
          ? eligible.sort(
              (a, b) =>
                Math.abs(a.geometry.compactness - median) -
                Math.abs(b.geometry.compactness - median),
            )[0]
          : undefined;
      const totalMs = timings.reduce((n, r) => n + r.total, 0);
      groups.push({
        size,
        strategy,
        strength,
        version: GENERATOR_VERSIONS[strategy],
        seedStart,
        requests,
        status,
        reasons,
        solver,
        certified,
        solved,
        accepted,
        outsideLimits,
        classifications,
        required,
        near,
        nearAccepted,
        independent,
        exactDuplicates: certified - exact.size,
        renamedDuplicates: certified - relabeled.size,
        symmetricDuplicates: certified - symmetric.size,
        geometry: {
          before: summarize(before),
          after: summarize(after),
          pairedDelta: summarize(deltas),
          repaired: geometricallyMeasuredAfterRepair,
        },
        rhythm: summarize(rhythm),
        runs,
        cascades,
        episodes: Object.fromEntries(Object.entries(episodes).map(([k, v]) => [k, summarize(v)])),
        stages: stageTotals,
        timing: summarize(timings),
        msPerAccepted: accepted ? totalMs / accepted : null,
        example,
      });
    }
  }
  console.log(
    JSON.stringify(
      {
        mode,
        budget,
        environment: {
          platform: platform(),
          release: release(),
          arch: arch(),
          cpu: cpus()[0]?.model,
          node: process.version,
        },
        catalogs,
        groups,
      },
      null,
      2,
    ),
  );
} finally {
  await server.close();
}
