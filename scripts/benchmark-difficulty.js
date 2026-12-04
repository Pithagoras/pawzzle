import { arch, cpus, platform, release } from 'node:os';
import { performance } from 'node:perf_hooks';
import { createServer } from 'vite';

const [mode, rawCount, rawAttempts, rawSize] = process.argv.slice(2);
const count = Number(rawCount ?? (mode === 'classify' ? 1000 : mode === 'select' ? 12 : 10000));
const maxAttempts = Number(rawAttempts ?? 24);
const requestedSize = Number(rawSize ?? 0);
if (
  !['classify', 'select', 'profiles'].includes(mode) ||
  ![count, maxAttempts, requestedSize].every(Number.isSafeInteger) ||
  count < 1 ||
  maxAttempts < 1 ||
  (mode === 'select' && count * maxAttempts > 1000000) ||
  (requestedSize !== 0 && (requestedSize < 6 || requestedSize > 10)) ||
  process.argv.length > (mode === 'select' ? 6 : 4)
) {
  console.error(
    'Uso: node scripts/benchmark-difficulty.js classify|profiles [numero] oppure select [richieste] [tentativi] [size: 0=6–10]',
  );
  process.exit(1);
}

function distribution(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  return {
    mean: sorted.reduce((sum, value) => sum + value, 0) / n,
    median: (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2,
    p95: sorted[Math.ceil(n * 0.95) - 1],
    p99: sorted[Math.ceil(n * 0.99) - 1],
    max: sorted[n - 1],
  };
}

function increment(counts, key) {
  counts[key] = (counts[key] ?? 0) + 1;
}

function classifySample(size, generate, classifyDifficulty, categories) {
  const categoryCounts = Object.fromEntries(categories.map((category) => [category, 0]));
  const candidateCounts = { ...categoryCounts };
  const unclassified = {};
  const classified = [];
  const examples = {};
  const millis = [];
  let generationFailures = 0;
  let outsideLimits = 0;
  for (let seed = 0; seed < count; seed++) {
    const layout = generate(size, seed);
    if (!layout) {
      generationFailures++;
      continue;
    }
    const start = performance.now();
    const result = classifyDifficulty(layout);
    millis.push(performance.now() - start);
    if (result.status === 'UNCLASSIFIED') {
      increment(unclassified, result.reason);
      continue;
    }
    classified.push(result);
    categoryCounts[result.category]++;
    if (result.withinLimits) {
      candidateCounts[result.category]++;
      examples[result.category] ??= {
        seed,
        group: result.requiredGroup,
        deductions: result.workload.deductions,
        intermediateShare: result.logic.intermediateShare,
        groupShare: result.logic.groupShare,
        contradictions: result.logic.contradictions,
        maxProofEffects: result.logic.maxProofEffects,
      };
    } else outsideLimits++;
  }
  const metrics = {
    deductions: distribution(classified.map(({ workload }) => workload.deductions)),
    initialConfirmations: distribution(
      classified.map(({ logic }) => logic.simpleOpeningConfirmations),
    ),
    intermediateShare: distribution(classified.map(({ logic }) => logic.intermediateShare)),
    groupShare: distribution(classified.map(({ logic }) => logic.groupShare)),
    advancedShare: distribution(classified.map(({ logic }) => logic.advancedShare)),
    advancedRun: distribution(classified.map(({ logic }) => logic.longestAdvancedRun)),
    contradictions: distribution(classified.map(({ logic }) => logic.contradictions)),
    maxProofEffects: distribution(classified.map(({ logic }) => logic.maxProofEffects)),
  };
  const needed = {};
  const techniquesUsed = {};
  const techniqueSteps = {};
  for (const result of classified) {
    increment(needed, result.requiredGroup);
    for (const technique of result.logic.techniquesUsed) increment(techniquesUsed, technique);
    for (const [technique, steps] of Object.entries(result.workload.stepsByTechnique)) {
      techniqueSteps[technique] = (techniqueSteps[technique] ?? 0) + steps;
    }
  }
  return {
    size,
    requested: count,
    generationFailures,
    categoryCounts,
    candidateCounts,
    unclassified,
    outsideLimits,
    needed,
    techniquesUsed,
    techniqueSteps,
    metrics,
    examples,
    classificationMs: distribution(millis),
  };
}

function selectionSample(size, categoryIndex, generate, difficulty) {
  const category = difficulty.DIFFICULTIES[categoryIndex];
  const target = difficulty.difficultyTarget(size, category);
  const actual = {};
  const accepted = {};
  const rejected = {};
  const times = [];
  const successfulTimes = [];
  const failedTimes = [];
  const attempts = [];
  let successes = 0;
  let generationFailures = 0;
  let checked = 0;
  for (let request = 0; request < count; request++) {
    const start = performance.now();
    let success = false;
    let usedAttempts = 0;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      usedAttempts++;
      const seed =
        100000 + ((size - 6) * 5 + categoryIndex) * 1000000 + request * maxAttempts + attempt;
      const layout = generate(size, seed);
      if (!layout) {
        generationFailures++;
        continue;
      }
      checked++;
      const result = difficulty.checkDifficultyCompatibility(layout, target);
      if (result.assessment?.status === 'CLASSIFIED') {
        increment(actual, `${size}:${result.assessment.category}`);
      }
      if (result.compatible) {
        increment(accepted, `${size}:${result.assessment.category}`);
        successes++;
        success = true;
        break;
      }
      increment(rejected, result.reason);
    }
    const elapsed = performance.now() - start;
    times.push(elapsed);
    attempts.push(usedAttempts);
    (success ? successfulTimes : failedTimes).push(elapsed);
  }
  return {
    size,
    category,
    requested: count,
    maxAttempts,
    successes,
    generationFailures,
    checked,
    compatibleShare: checked ? successes / checked : null,
    failureShare: (count - successes) / count,
    attempts: distribution(attempts),
    times: distribution(times),
    successfulTimes: distribution(successfulTimes),
    failedTimes: distribution(failedTimes),
    msPerAccepted: successes ? times.reduce((sum, ms) => sum + ms, 0) / successes : null,
    actual,
    accepted,
    rejected,
  };
}

function simulate(profileForLevel, seed) {
  const definitions = [
    [1, 10],
    [11, 25],
    [26, 50],
    [51, 100],
    [101, count],
  ];
  const summary = definitions
    .filter(([first, last]) => last >= first)
    .map(([first, last]) => ({
      first,
      last: Math.min(last, count),
      sizes: {},
      categories: {},
      recovery: 0,
    }));
  const gaps = [];
  let lastRecovery = 0;
  let highRun = 0;
  let maxHighRun = 0;
  for (let level = 1; level <= count; level++) {
    const p = profileForLevel(level, seed);
    if (
      !p ||
      p.size < 6 ||
      p.size > 10 ||
      JSON.stringify(p) !== JSON.stringify(profileForLevel(level, seed))
    ) {
      throw new Error(`Profilo non valido o non riproducibile al livello ${level}`);
    }
    const band = summary.find(({ last }) => level <= last);
    increment(band.sizes, p.size);
    increment(band.categories, p.category);
    if (p.recovery) {
      if (p.category !== 'EASY' && p.category !== 'NORMAL')
        throw new Error('Profilo defaticante incompatibile');
      band.recovery++;
      if (lastRecovery) gaps.push(level - lastRecovery);
      lastRecovery = level;
    }
    highRun = p.category === 'EXPERT' || p.category === 'MASTER' ? highRun + 1 : 0;
    maxHighRun = Math.max(maxHighRun, highRun);
  }
  return {
    seed,
    profiles: count,
    summary,
    gaps: distribution(gaps),
    minGap: gaps.length ? Math.min(...gaps) : null,
    maxHighRun,
  };
}

const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, ws: false },
});
try {
  const difficulty = await server.ssrLoadModule('/src/domain/puzzle-difficulty.ts');
  const { profileForLevel } = await server.ssrLoadModule('/src/domain/difficulty-progression.ts');
  const { generatePuzzle, GENERATOR_VERSION } = await server.ssrLoadModule(
    '/src/domain/puzzle-generator.ts',
  );
  const limits = { maxCandidates: 1024, maxSolverNodes: 50000, maxWork: 5000000 };
  const generate = (size, seed) => {
    const result = generatePuzzle({ size, seed, ...limits });
    if (result.metrics.invalid || result.metrics.impossible || result.metrics.solutionMismatch) {
      throw new Error(`Anomalia del Generator per ${size}/${seed}`);
    }
    return result.status === 'success' ? { size, regions: result.puzzle.regions } : null;
  };
  console.log(
    JSON.stringify({
      mode,
      platform: platform(),
      release: release(),
      arch: arch(),
      cpu: cpus()[0]?.model,
      node: process.version,
      generatorVersion: GENERATOR_VERSION,
      difficultyVersion: difficulty.DIFFICULTY_VERSION,
      limits,
    }),
  );
  if (mode === 'profiles') {
    console.log(JSON.stringify(simulate(profileForLevel, 20261204)));
  } else {
    const sizes = requestedSize ? [requestedSize] : [6, 7, 8, 9, 10];
    if (mode === 'classify') {
      const { catalog } = await server.ssrLoadModule('/src/data/catalog.ts');
      console.log(
        JSON.stringify({
          catalog: catalog.map(({ id, size, regions }) => ({
            id,
            size,
            result: difficulty.classifyDifficulty({ size, regions }),
          })),
        }),
      );
      for (const size of sizes) {
        console.log(
          JSON.stringify(
            classifySample(size, generate, difficulty.classifyDifficulty, difficulty.DIFFICULTIES),
          ),
        );
      }
    } else {
      for (const size of sizes) {
        for (let category = 0; category < difficulty.DIFFICULTIES.length; category++) {
          console.log(JSON.stringify(selectionSample(size, category, generate, difficulty)));
        }
      }
    }
  }
} finally {
  await server.close();
}
