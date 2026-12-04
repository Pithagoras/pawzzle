import { arch, cpus, platform, release } from 'node:os';
import { performance } from 'node:perf_hooks';
import { createServer } from 'vite';
import { connectedRegions, enumerateSolutions } from '../tests/fixtures/puzzle-reference.ts';

const [
  count = 1000,
  requestedSize = 0,
  maxCandidates = 1024,
  maxSolverNodes = 50000,
  maxWork = 5000000,
] = process.argv.slice(2, 7).map(Number);
const strategy = process.argv[7] ?? 'baseline';
const maxRepairs = Number(process.argv[8] ?? 64);
const firstSeed = Number(process.argv[9] ?? 0);
if (
  process.argv.length > 10 ||
  ![count, requestedSize, maxCandidates, maxSolverNodes, maxWork, maxRepairs, firstSeed].every(
    Number.isSafeInteger,
  ) ||
  count < 1 ||
  firstSeed < 0 ||
  firstSeed + count > 0x100000000 ||
  (requestedSize !== 0 && (requestedSize < 6 || requestedSize > 10)) ||
  Math.min(maxCandidates, maxSolverNodes, maxWork, maxRepairs) < 0
) {
  console.error(
    'Uso: node scripts/benchmark-generator.js [richieste] [size: 0=6–10] [maxCandidates] [maxSolverNodes] [maxWork] [strategia] [maxRepairs] [primoSeed]',
  );
  process.exit(1);
}

function distribution(values) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  return {
    min: sorted[0],
    mean: sorted.reduce((sum, value) => sum + value, 0) / n,
    median: (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2,
    p95: n >= 100 ? sorted[Math.ceil(n * 0.95) - 1] : null,
    p99: n >= 100 ? sorted[Math.ceil(n * 0.99) - 1] : null,
    max: sorted[n - 1],
  };
}

function summarize(measurements) {
  return {
    requests: measurements.length,
    attempts: distribution(measurements.map(({ result }) => result.metrics.candidatesProduced)),
    generationMs: distribution(measurements.map(({ elapsed }) => elapsed)),
    certificationMs: distribution(measurements.map(({ certificationMs }) => certificationMs)),
    solverNodes: distribution(measurements.map(({ result }) => result.metrics.solverNodes)),
  };
}

function layoutKey(regions) {
  const labels = new Map();
  return regions
    .map((region) => {
      if (!labels.has(region)) labels.set(region, labels.size);
      return labels.get(region);
    })
    .join(',');
}

function symmetryKey(regions, size) {
  let rotated = [...regions];
  const keys = [];
  for (let turn = 0; turn < 4; turn++) {
    keys.push(layoutKey(rotated));
    keys.push(
      layoutKey(
        rotated.map((_, index) => {
          const row = Math.floor(index / size);
          return rotated[row * size + size - 1 - (index % size)];
        }),
      ),
    );
    rotated = rotated.map(
      (_, index) => rotated[(size - 1 - (index % size)) * size + Math.floor(index / size)],
    );
  }
  return keys.sort()[0];
}

const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, ws: false },
});
try {
  const { GENERATOR_VERSIONS, generatePuzzle } = await server.ssrLoadModule(
    '/src/domain/puzzle-generator.ts',
  );
  if (!Object.hasOwn(GENERATOR_VERSIONS, strategy))
    throw new Error(`Strategia sconosciuta: ${strategy}`);
  console.log(
    JSON.stringify({
      platform: platform(),
      release: release(),
      arch: arch(),
      cpu: cpus()[0]?.model,
      node: process.version,
      strategy,
      generatorVersion: GENERATOR_VERSIONS[strategy],
      limits: { maxCandidates, maxSolverNodes, maxWork, maxRepairs },
      seeds: { first: firstSeed, last: firstSeed + count - 1 },
    }),
  );
  for (const size of requestedSize ? [requestedSize] : [6, 7, 8, 9, 10]) {
    const successes = [];
    const failures = [];
    const layouts = new Set();
    const symmetries = new Set();
    const regionSizes = {};
    const singletonCounts = {};
    let layoutsWithSingletons = 0;
    let symmetryDuplicates = 0;
    let solverCalls = 0;
    let solverNodes = 0;
    let repairsAttempted = 0;
    let repairsSucceeded = 0;
    let totalMs = 0;
    const independentlyCertifiedSeeds = [];
    const budgetExhausted = { candidates: 0, work: 0 };
    const candidates = {
      produced: 0,
      accepted: 0,
      ambiguous: 0,
      interrupted: 0,
      invalid: 0,
      impossible: 0,
      solutionMismatch: 0,
    };
    let duplicates = 0;
    for (let seed = firstSeed; seed < firstSeed + count; seed++) {
      let certificationStarted = 0;
      let certificationMs = 0;
      const start = performance.now();
      const result = generatePuzzle(
        { size, seed, maxCandidates, maxSolverNodes, maxWork, strategy, maxRepairs },
        (phase) => {
          if (phase === 'start') certificationStarted = performance.now();
          else certificationMs += performance.now() - certificationStarted;
        },
      );
      const measurement = { result, elapsed: performance.now() - start, certificationMs };
      const metrics = result.metrics;
      totalMs += measurement.elapsed;
      solverCalls += metrics.solverCalls;
      solverNodes += metrics.solverNodes;
      repairsAttempted += metrics.repairsAttempted;
      repairsSucceeded += metrics.repairsSucceeded;
      candidates.produced += metrics.candidatesProduced;
      for (const outcome of [
        'accepted',
        'ambiguous',
        'interrupted',
        'invalid',
        'impossible',
        'solutionMismatch',
      ]) {
        candidates[outcome] += metrics[outcome];
      }
      if (result.status === 'budget-exhausted') {
        budgetExhausted[result.reason]++;
        failures.push(measurement);
        continue;
      }
      if (result.status !== 'success')
        throw new Error(`Esito inatteso per ${size}/${seed}: ${result.status}`);
      successes.push(measurement);
      const { regions, solution } = result.puzzle;
      const key = layoutKey(regions);
      if (layouts.has(key)) duplicates++;
      layouts.add(key);
      const symmetry = symmetryKey(regions, size);
      if (symmetries.has(symmetry)) symmetryDuplicates++;
      symmetries.add(symmetry);
      for (const [regionSize, occurrences] of Object.entries(result.regionSizes.distribution)) {
        regionSizes[regionSize] = (regionSizes[regionSize] ?? 0) + occurrences;
      }
      const singletons = result.regionSizes.distribution[1] ?? 0;
      singletonCounts[singletons] = (singletonCounts[singletons] ?? 0) + 1;
      if (result.regionSizes.min === 1) layoutsWithSingletons++;
      if (independentlyCertifiedSeeds.length < 10) {
        const found = enumerateSolutions(size, regions);
        if (
          !connectedRegions(size, regions) ||
          found.length !== 1 ||
          found[0].some((cell, row) => cell !== solution[row])
        ) {
          throw new Error(`Certificazione indipendente fallita per ${size}/${seed}`);
        }
        independentlyCertifiedSeeds.push(seed);
      }
    }

    console.log(
      JSON.stringify({
        size,
        requested: count,
        successRate: successes.length / count,
        acceptanceRate: candidates.produced ? candidates.accepted / candidates.produced : null,
        candidates,
        solverCalls,
        solverNodes,
        repairsAttempted,
        repairsSucceeded,
        totalMs,
        msPerPuzzleObtained: successes.length ? totalMs / successes.length : null,
        generationMs: distribution([...successes, ...failures].map(({ elapsed }) => elapsed)),
        budgetExhausted,
        duplicates,
        symmetryDuplicates,
        regionSizes,
        singletonCounts,
        layoutsWithSingletons,
        independentlyCertifiedSeeds,
        successes: summarize(successes),
        failures: summarize(failures),
      }),
    );
    if (candidates.invalid || candidates.impossible || candidates.solutionMismatch)
      process.exitCode = 1;
  }
} finally {
  await server.close();
}
