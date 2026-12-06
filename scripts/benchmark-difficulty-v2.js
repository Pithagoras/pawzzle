import { readFileSync } from 'node:fs';
import { arch, cpus, platform, release } from 'node:os';
import { performance } from 'node:perf_hooks';
import { createServer } from 'vite';
import { boardGeometry, distribution } from './analysis/geometry.js';

const [phase, rawCount] = process.argv.slice(2);
const count = Number(rawCount ?? (phase === 'calibrate' ? 32 : 80));
if (!['calibrate', 'verify'].includes(phase) || !Number.isSafeInteger(count) || count < 1)
  throw new Error(
    'Uso: node scripts/benchmark-difficulty-v2.js calibrate|verify [richieste per strato]',
  );
const previous = JSON.parse(readFileSync('docs/f57b-aggregates.json', 'utf8')).verify;
const configurations = [
  ['repair', 1],
  ['less-compact', 1],
  ['multi-front', 2],
  ['less-compact-multi-front', 2],
];
const budget = { maxCandidates: 256, maxSolverNodes: 50000, maxWork: 2000000, maxRepairs: 64 };
const options = { maxWork: 250000 };
const labels = ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'MASTER'];
const seedBlock = phase === 'calibrate' ? 74000000 : 75000000;
function increment(counts, key) {
  counts[key] = (counts[key] ?? 0) + 1;
}
function summary(values) {
  const standard = distribution(values);
  const sorted = [...values].sort((a, b) => a - b);
  return standard && { ...standard, p99: sorted[Math.ceil(0.99 * sorted.length) - 1] };
}
function matrix(rows, key) {
  const pairs = {};
  for (const row of rows) increment(pairs, row.v1 + ' → ' + row[key]);
  return pairs;
}
function pearson(rows, a, b) {
  const mx = rows.reduce((n, r) => n + r[a], 0) / rows.length,
    my = rows.reduce((n, r) => n + r[b], 0) / rows.length;
  let xx = 0,
    yy = 0,
    xy = 0;
  for (const r of rows) {
    const x = r[a] - mx,
      y = r[b] - my;
    xx += x * x;
    yy += y * y;
    xy += x * y;
  }
  return xx && yy ? xy / Math.sqrt(xx * yy) : null;
}
function transform({ size, regions }, kind) {
  return {
    size,
    regions: regions.map((region, cell) => {
      const x = cell % size,
        y = Math.floor(cell / size);
      if (kind === 'rotation') return regions[(size - 1 - x) * size + y];
      if (kind === 'reflection') return regions[y * size + size - 1 - x];
      return size - 1 - region;
    }),
  };
}
const server = await createServer({
  server: { middlewareMode: true, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { classifyDifficulty } = await server.ssrLoadModule('/src/domain/puzzle-difficulty.ts');
  const { classifyDifficultyV2, categoryForExperimental, EXPERIMENTAL_THRESHOLDS } =
    await server.ssrLoadModule('/src/domain/experimental-difficulty.ts');
  const { generatePuzzle } = await server.ssrLoadModule('/src/domain/puzzle-generator.ts');
  const { catalog } = await server.ssrLoadModule('/src/data/catalog.ts');
  function profile(layout, v1, v2) {
    const size = layout.size;
    const geometry = boardGeometry(layout).metrics;
    const baseline = previous.find((g) => g.strategy === 'repair' && g.size === size).geometry
      .after;
    const surface =
      Number(geometry.squareDensity < baseline.squareDensity.p05) +
      Number(geometry.articulationShare > baseline.articulationShare.p95);
    const withGeometry =
      v2.status === 'CLASSIFIED'
        ? (categoryForExperimental(
            v2.requiredGroup,
            v2.logic,
            v2.load + 0.25 * surface,
            v2.diffuse,
            v2.withinLimits,
            v2.limitsMaster,
          ).category ?? 'EXCLUDED')
        : v2.reason;
    return {
      size,
      geometry,
      v1: v1.status === 'CLASSIFIED' ? v1.category : v1.reason,
      v1Eligible: v1.status === 'CLASSIFIED' && v1.withinLimits,
      v2: v2.status === 'CLASSIFIED' ? (v2.category ?? 'EXCLUDED') : v2.reason,
      withGeometry,
      reason: v2.reason,
      model: v2,
    };
  }
  const staticCatalog = catalog.map((layout) => ({
    level: layout.level,
    ...profile(layout, classifyDifficulty(layout, options), classifyDifficultyV2(layout, options)),
  }));
  const strata = [],
    rows = [],
    related = [],
    examples = [];
  const comparisons = {};
  const globalTiming = [];
  let totalCost = 0;
  for (const size of [6, 7, 8, 9, 10]) {
    for (const [strategy, geometryStrength] of configurations) {
      const statuses = {},
        local = [],
        timing = [],
        accepted = [];
      let elapsed = 0,
        symmetric = 0;
      const seedStart = seedBlock + size * 100000;
      for (let index = 0; index < count; index++) {
        const seed = seedStart + index;
        const start = performance.now();
        const generated = generatePuzzle({ size, strategy, geometryStrength, seed, ...budget });
        const generation = performance.now() - start;
        increment(statuses, generated.status);
        if (generated.status !== 'success') {
          elapsed += generation;
          globalTiming.push({ combined: generation });
          continue;
        }
        const { puzzle } = generated;
        let v1, v2, ms1, ms2;
        for (const tag of index % 2 === 0 ? [1, 2] : [2, 1]) {
          const timestamp = performance.now();
          if (tag === 1) {
            v1 = classifyDifficulty(puzzle, options);
            ms1 = performance.now() - timestamp;
          } else {
            v2 = classifyDifficultyV2(puzzle, options);
            ms2 = performance.now() - timestamp;
          }
        }
        elapsed += generation + ms2;
        timing.push({ v1: ms1, v2: ms2, overhead: ms2 - ms1, combined: generation + ms2 });
        globalTiming.push(timing.at(-1));
        const full = profile(puzzle, v1, v2);
        const { model, ...entry } = full;
        const row = {
          ...entry,
          seed,
          strategy,
          required: model.requiredGroup,
          load: model.load,
          ambiguity: model.rhythm?.peakAmbiguity,
          scope: model.rhythm?.peakScope,
          density: model.rhythm?.peakDensity,
          rawRun: model.rhythm ? Math.max(0, ...model.rhythm.episodes.T2.map((e) => e.steps)) : 0,
          maxCascade: model.rhythm ? Math.max(0, ...model.rhythm.cascades.map((e) => e.paws)) : 0,
          elementaryShare:
            model.status === 'CLASSIFIED'
              ? 1 - model.logic.intermediateShare - model.logic.advancedShare
              : null,
          proofs: model.logic?.contradictions,
          maxProof: model.logic?.maxProofEffects,
        };
        rows.push(row);
        local.push(row);
        if (labels.includes(row.v2) && row.v1Eligible) {
          accepted.push(row);
          if (phase === 'verify') examples.push({ ...row, regions: puzzle.regions });
        }
        if (phase === 'verify' && symmetric < 5 && labels.includes(row.v2)) {
          symmetric++;
          for (const kind of ['rotation', 'reflection', 'renaming']) {
            const transformed = transform(puzzle, kind);
            const vAlt = classifyDifficultyV2(transformed, options);
            const oldAlt = classifyDifficulty(transformed, options);
            const candidate = profile(transformed, oldAlt, vAlt);
            const summary = (comparisons[kind] ??= {
              n: 0,
              v1Changes: 0,
              v2Changes: 0,
              geometryChanges: 0,
              v2Exclusions: 0,
              largestJump: 0,
              maxLoadShift: 0,
            });
            summary.n++;
            summary.v1Changes += Number(candidate.v1 !== row.v1);
            summary.v2Changes += Number(candidate.v2 !== row.v2);
            summary.geometryChanges += Number(candidate.withGeometry !== row.withGeometry);
            summary.v2Exclusions += Number(candidate.v2 === 'EXCLUDED');
            if (labels.includes(candidate.v2))
              summary.largestJump = Math.max(
                summary.largestJump,
                Math.abs(labels.indexOf(candidate.v2) - labels.indexOf(row.v2)),
              );
            if (vAlt.status === 'CLASSIFIED')
              summary.maxLoadShift = Math.max(summary.maxLoadShift, Math.abs(vAlt.load - v2.load));
          }
        }
      }
      strata.push({
        size,
        strategy,
        geometryStrength,
        seedStart,
        requests: count,
        statuses,
        accepted: accepted.length,
        transitions: matrix(local, 'v2'),
        eligibleTransitions: matrix(accepted, 'v2'),
        timings: Object.fromEntries(
          ['v1', 'v2', 'overhead', 'combined'].map((k) => [k, summary(timing.map((r) => r[k]))]),
        ),
        costPerAccepted: accepted.length ? elapsed / accepted.length : null,
      });
      totalCost += elapsed;
    }
    const group = rows.filter((r) => r.size === size && r.load !== undefined);
    related.push({
      size,
      geometry: Object.fromEntries(
        [
          'compactness',
          'articulationShare',
          'terminalShare',
          'segments',
          'span',
          'neighbors',
          'boundaryShare',
          'squareDensity',
          'areaSd',
        ].map((k) => [
          k,
          pearson(
            group.map((r) => ({ ...r, geo: r.geometry[k] })),
            'geo',
            'load',
          ),
        ]),
      ),
    });
  }
  const comparable = rows.filter((row) => row.v1Eligible && labels.includes(row.v2));
  const calibration = Object.fromEntries(
    ['T2', 'T5', 'T6', 'T7'].map((group) => [
      group,
      Object.fromEntries(
        ['load', 'ambiguity', 'scope', 'density', 'rawRun', 'maxCascade'].map((metric) => [
          metric,
          summary(comparable.filter((r) => r.required === group).map((r) => r[metric])),
        ]),
      ),
    ]),
  );
  console.log(
    JSON.stringify(
      {
        phase,
        count,
        thresholds: EXPERIMENTAL_THRESHOLDS,
        budget,
        options,
        environment: {
          platform: platform(),
          release: release(),
          arch: arch(),
          cpu: cpus()[0]?.model,
          node: process.version,
        },
        strata,
        comparisons,
        related,
        calibration,
        timings: Object.fromEntries(
          ['v1', 'v2', 'overhead', 'combined'].map((key) => [
            key,
            summary(globalTiming.flatMap((row) => (row[key] === undefined ? [] : [row[key]]))),
          ]),
        ),
        costPerEligible: comparable.length ? totalCost / comparable.length : null,
        staticCatalog,
        transitions: matrix(comparable, 'v2'),
        reasons: comparable.reduce((acc, row) => {
          increment(acc, row.reason);
          return acc;
        }, {}),
        geometryTransitions: Object.fromEntries(
          ['changed', 'up', 'down'].map((key) => [
            key,
            comparable.filter((row) =>
              key === 'changed'
                ? row.withGeometry !== row.v2
                : key === 'up'
                  ? labels.indexOf(row.withGeometry) > labels.indexOf(row.v2)
                  : labels.indexOf(row.withGeometry) < labels.indexOf(row.v2),
            ).length,
          ]),
        ),
        rows,
        examples,
      },
      null,
      2,
    ),
  );
} finally {
  await server.close();
}
