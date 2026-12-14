import { performance } from 'node:perf_hooks';
import { arch, cpus, platform } from 'node:os';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false } });
try {
  const { analyzeLogicalHint } = await server.ssrLoadModule('/src/application/logical-hint.ts');
  const { generatePuzzle } = await server.ssrLoadModule('/src/domain/puzzle-generator.ts');
  const { analyzeDeduction } = await server.ssrLoadModule('/src/domain/puzzle-deduction.ts');
  const rows = [];
  for (let seed = 20261204; seed < 20261244; seed++) {
    const generated = generatePuzzle({
      size: 10,
      seed,
      maxCandidates: 256,
      maxSolverNodes: 50000,
      maxWork: 2000000,
    });
    if (generated.status !== 'success') continue;
    const { puzzle } = generated;
    const { size, regions } = puzzle;
    const layout = { size, regions };
    const analysis = analyzeDeduction(layout);
    const board = Array(size ** 2).fill('empty');
    function record(state, stage) {
      const start = performance.now();
      const { hint, reconstructed } = analyzeLogicalHint(layout, state);
      rows.push({
        stage,
        ms: performance.now() - start,
        technique: hint?.step.technique ?? 'none',
        reconstructed: reconstructed.length,
      });
    }
    record(board, 'inizio');
    for (const [index, step] of analysis.trace.entries()) {
      if (step.technique === 'T7') record(board, 'contraddizione');
      for (const cell of step.confirmed) board[cell] = 'paw';
      for (const cell of step.excluded) board[cell] = 'cross';
      if (index === Math.floor(analysis.trace.length / 2)) record(board, 'meta');
    }
    const crowded = Array(size ** 2).fill('cross');
    for (const [index, cell] of puzzle.solution.slice(0, -1).entries())
      crowded[cell] = index === 0 ? 'revealed-paw' : 'paw';
    record(crowded, 'quasi risolto');
  }
  console.log({
    platform: platform(),
    arch: arch(),
    cpu: cpus()[0]?.model,
    node: process.version,
    seeds: '20261204–20261243',
  });
  for (const stage of [...new Set(rows.map((row) => row.stage)), 'totale']) {
    const sample = stage === 'totale' ? rows : rows.filter((row) => row.stage === stage);
    const ms = sample.map((row) => row.ms).sort((a, b) => a - b);
    const quantile = (p) => ms[Math.ceil(p * ms.length) - 1];
    const techniques = {};
    for (const row of sample) techniques[row.technique] = (techniques[row.technique] ?? 0) + 1;
    console.log(
      JSON.stringify({
        stage,
        samples: sample.length,
        techniques,
        mean: ms.reduce((a, b) => a + b, 0) / ms.length,
        median: quantile(0.5),
        p95: quantile(0.95),
        p99: quantile(0.99),
        max: ms.at(-1),
        maxReconstructed: Math.max(...sample.map((row) => row.reconstructed)),
      }),
    );
  }
} finally {
  await server.close();
}
