import { cpus } from 'node:os';
import { performance } from 'node:perf_hooks';
import { createServer } from 'vite';
import { boardGeometry, distribution } from './analysis/geometry.js';
import { metrics, policies } from './analysis/cascade-preference.js';

const seeds = process.argv.slice(2).map(Number);
if (!seeds.length) seeds.push(20261301, 20261302);
const starts = [11, 24, 40, 65, 123];
const server = await createServer({ server: { middlewareMode: true, ws: false } });

try {
  const { selectProceduralPuzzle } = await server.ssrLoadModule(
    '/src/application/procedural-selection.ts',
  );
  const { catalog } = await server.ssrLoadModule('/src/data/catalog.ts');
  const { catalogV2 } = await server.ssrLoadModule('/src/data/catalog-v2.ts');
  const { layoutFingerprint } = await server.ssrLoadModule('/src/domain/procedural-puzzle.ts');
  const { productionProfile, SELECTION_VERSION, shapeSignature } = await server.ssrLoadModule(
    '/src/domain/production-balance.ts',
  );
  const { classifyDifficultyV2 } = await server.ssrLoadModule(
    '/src/domain/experimental-difficulty.ts',
  );
  const engine = await server.ssrLoadModule('/src/domain/puzzle-deduction.ts');
  const { generatePuzzle } = await server.ssrLoadModule('/src/domain/puzzle-generator.ts');

  function uniqueUnitReasons(puzzle, group) {
    const techniques = engine.TECHNIQUES.slice(0, engine.TECHNIQUES.indexOf(group) + 1);
    const analysis = engine.analyzeDeduction(puzzle, {}, { techniques, maxWork: 250000 });
    if (analysis.status !== 'SOLVED') throw Error('Traccia attesa per puzzle accettato');
    let state = engine.createDeductionState(puzzle);
    const counts = {};
    for (const step of analysis.trace) {
      if (step.technique === 'T2') {
        for (const cell of step.confirmed) {
          const key = state.units
            .filter(
              (unit) =>
                unit.cells.includes(cell) &&
                !unit.cells.some((index) => state.cells[index] === 'confirmed') &&
                unit.cells.filter((index) => state.cells[index] === 'candidate').length === 1,
            )
            .map((unit) => unit.kind)
            .join('+');
          if (!key) throw Error('T2 senza unità con candidato unico');
          counts[key] = (counts[key] ?? 0) + 1;
        }
      }
      state = engine.applyDeduction(state, step);
    }
    return counts;
  }

  function describe(puzzle) {
    const assessment = classifyDifficultyV2(puzzle, { maxWork: 250000 });
    if (assessment.status !== 'CLASSIFIED' || !assessment.withinLimits)
      throw Error('Puzzle non ammissibile');
    const data = metrics(puzzle.size, assessment);
    return {
      id: puzzle.id,
      size: puzzle.size,
      seed: puzzle.seed,
      category: puzzle.difficulty,
      strategy:
        puzzle.strategy ??
        { 2: 'repair', 5: 'multi-front', 6: 'less-compact-multi-front' }[puzzle.generatorVersion],
      ...data,
      t2: uniqueUnitReasons(puzzle, data.requiredGroup),
      compactness: boardGeometry(puzzle).metrics.compactness,
    };
  }

  const counts = (values) => {
    const result = {};
    for (const v of values) result[v] = (result[v] ?? 0) + 1;
    return result;
  };
  function summarize(rows) {
    const ready = rows.filter((row) => row.result);
    const timings = rows.map((row) => row.ms).sort((a, b) => a - b);
    const metric = (key) => distribution(ready.map((r) => r.result[key]));
    return {
      requested: rows.length,
      ready: ready.length,
      exhausted: rows.length - ready.length,
      timings: { ...distribution(timings), p99: timings[Math.ceil(timings.length * 0.99) - 1] },
      cost: ready.length ? timings.reduce((sum, ms) => sum + ms, 0) / ready.length : null,
      candidates: rows.reduce((sum, row) => sum + row.attempts, 0),
      unassignedCandidates: rows.reduce((sum, row) => sum + row.attempts, 0) - ready.length,
      fallbackSize: ready.filter((r) => r.requested.size !== r.result.size).length,
      fallbackCategory: ready.filter((r) => r.requested.category !== r.result.category).length,
      sizes: counts(ready.map((r) => r.result.size)),
      categories: counts(ready.map((r) => r.result.category)),
      strategies: counts(ready.map((r) => r.result.strategy)),
      groups: counts(ready.map((r) => r.result.requiredGroup)),
      mechanical: ready.filter((r) => r.result.mechanical).length,
      significant: ready.filter((r) => r.result.significant).length,
      coverage: metric('coverage'),
      longest: metric('longest'),
      longestShare: metric('longestShare'),
      intervalSteps: distribution(
        ready.flatMap((r) => r.result.intervals.map(({ steps }) => steps)),
      ),
      intervals: metric('significant'),
      proofs: metric('proofs'),
      compactness: metric('compactness'),
    };
  }

  const groups = {};
  const staticKeys = [...catalog, ...catalogV2].map(layoutFingerprint);
  for (const [policy, score] of Object.entries(policies)) {
    const rows = [],
      fills = [];
    for (const seed of seeds) {
      for (const first of starts) {
        const excluded = [...staticKeys],
          recentShapes = [],
          block = [];
        for (let level = first; level < first + 5; level++) {
          const requested = productionProfile(level, seed);
          const started = performance.now();
          const selection = selectProceduralPuzzle(
            {
              id: level,
              level,
              seed,
              round: 0,
              excluded,
              recentShapes: recentShapes.slice(-2),
              selectionVersion: SELECTION_VERSION,
            },
            undefined,
            undefined,
            score,
          );
          const ms = performance.now() - started;
          let result;
          if (selection.kind === 'ready') {
            const { puzzle } = selection;
            excluded.push(puzzle.fingerprint);
            recentShapes.push(shapeSignature(puzzle));
            result = describe(puzzle);
          }
          const row = {
            seed,
            level,
            first,
            requested,
            ms,
            status: selection.kind,
            attempts: selection.attempts,
            result,
          };
          block.push(row);
          rows.push(row);
        }
        if (block.every((r) => r.result)) fills.push(block.reduce((sum, { ms }) => sum + ms, 0));
      }
    }
    groups[policy] = {
      summary: summarize(rows),
      nine: summarize(rows.filter((r) => r.requested.size === 9)),
      ten: summarize(rows.filter((r) => r.requested.size === 10)),
      stages: Object.fromEntries(
        starts.map((first) => [first, summarize(rows.filter((r) => r.first === first))]),
      ),
      fills: distribution(fills),
      blockedFills: seeds.length * starts.length - fills.length,
      rows,
    };
  }
  const references = [
    ['P03', 9, 82100002, 'repair'],
    ['P05', 9, 82100015, 'repair'],
    ['P08', 9, 82100025, 'less-compact-multi-front'],
    ['P10', 10, 82200036, 'repair'],
  ].map(([id, size, seed, strategy]) => {
    const result = generatePuzzle({
      size,
      seed,
      strategy,
      geometryStrength: 2,
      maxCandidates: 256,
      maxSolverNodes: 50000,
      maxWork: 2000000,
    });
    if (result.status !== 'success') throw Error(id);
    return describe({ ...result.puzzle, id, strategy });
  });
  console.log(
    JSON.stringify(
      {
        environment: { node: process.version, platform: process.platform, cpu: cpus()[0]?.model },
        seeds,
        starts,
        static: catalogV2.map(describe),
        references,
        groups,
      },
      null,
      2,
    ),
  );
} finally {
  await server.close();
}
