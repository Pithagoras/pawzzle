import { arch, cpus, platform, release } from 'node:os';
import { performance } from 'node:perf_hooks';
import { createServer } from 'vite';

const [count = 1000, requestedSize = 0, maxWork = 250000] = process.argv.slice(2).map(Number);
if (
  process.argv.length > 5 ||
  ![count, requestedSize, maxWork].every(Number.isSafeInteger) ||
  count < 1 ||
  count > 0x100000000 ||
  maxWork < 0 ||
  (requestedSize !== 0 && (requestedSize < 6 || requestedSize > 10))
) {
  console.error('Uso: node scripts/benchmark-deduction.js [richieste] [size: 0=6–10] [maxWork]');
  process.exit(1);
}

function distribution(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  return {
    mean: sorted.reduce((sum, value) => sum + value, 0) / n,
    median: (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2,
    p95: n >= 100 ? sorted[Math.ceil(n * 0.95) - 1] : null,
    p99: n >= 100 ? sorted[Math.ceil(n * 0.99) - 1] : null,
    max: sorted[n - 1],
  };
}

const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, ws: false },
});
try {
  const { analyzeDeduction, TECHNIQUES } = await server.ssrLoadModule(
    '/src/domain/puzzle-deduction.ts',
  );
  const { generatePuzzle, GENERATOR_VERSION } = await server.ssrLoadModule(
    '/src/domain/puzzle-generator.ts',
  );
  const { catalog } = await server.ssrLoadModule('/src/data/catalog.ts');
  const groups = [2, 5, 6, 7].map((last) => TECHNIQUES.slice(0, last));
  const generatorLimits = { maxCandidates: 1024, maxSolverNodes: 50000, maxWork: 5000000 };
  console.log(
    JSON.stringify({
      platform: platform(),
      release: release(),
      arch: arch(),
      cpu: cpus()[0]?.model,
      node: process.version,
      generatorVersion: GENERATOR_VERSION,
      generatorLimits,
      analysisWork: maxWork,
      firstSeed: 0,
    }),
  );
  console.log(
    JSON.stringify({
      catalog: catalog.map(({ id, size, regions }) => ({
        id,
        size,
        groups: groups.map(
          (techniques) => analyzeDeduction({ size, regions }, {}, { techniques, maxWork }).status,
        ),
      })),
    }),
  );
  for (const size of requestedSize ? [requestedSize] : [6, 7, 8, 9, 10]) {
    const layouts = [];
    let generationMs = 0;
    for (let seed = 0; seed < count; seed++) {
      const start = performance.now();
      const generated = generatePuzzle({ size, seed, ...generatorLimits });
      generationMs += performance.now() - start;
      if (generated.status === 'success') layouts.push({ size, regions: generated.puzzle.regions });
      if (
        generated.metrics.invalid ||
        generated.metrics.impossible ||
        generated.metrics.solutionMismatch
      ) {
        throw new Error(`Anomalia del Generator per ${size}/${seed}`);
      }
    }

    for (const techniques of groups) {
      const outcomes = { SOLVED: 0, STALLED: 0, INDETERMINATE: 0, CONTRADICTION: 0, INVALID: 0 };
      const byTechnique = Object.fromEntries(TECHNIQUES.map((technique) => [technique, 0]));
      const times = [];
      const steps = [];
      const solvedSteps = [];
      let totalMs = 0;
      let hypotheses = 0;
      let hypothesisWork = 0;
      let contradictionWork = 0;
      for (const layout of layouts) {
        const start = performance.now();
        const { status, metrics } = analyzeDeduction(layout, {}, { techniques, maxWork });
        const elapsed = performance.now() - start;
        outcomes[status]++;
        totalMs += elapsed;
        times.push(elapsed);
        steps.push(metrics.deductions);
        if (status === 'SOLVED') solvedSteps.push(metrics.deductions);
        hypotheses += metrics.hypotheses;
        hypothesisWork += metrics.hypothesisWork;
        contradictionWork += metrics.contradictionWork;
        for (const technique of TECHNIQUES)
          byTechnique[technique] += metrics.byTechnique[technique];
      }
      console.log(
        JSON.stringify({
          size,
          requested: count,
          generated: layouts.length,
          group: techniques.at(-1),
          generationMs,
          outcomes,
          byTechnique,
          hypotheses,
          hypothesisWork,
          contradictionWork,
          analysisMs: distribution(times),
          deductions: distribution(steps),
          solvedDeductions: distribution(solvedSteps),
          msPerAccepted: outcomes.SOLVED ? (generationMs + totalMs) / outcomes.SOLVED : null,
        }),
      );
      if (outcomes.CONTRADICTION || outcomes.INVALID) process.exitCode = 1;
    }
  }
} finally {
  await server.close();
}
