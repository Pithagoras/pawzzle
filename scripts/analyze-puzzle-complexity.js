import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import { boardGeometry, distribution } from './analysis/geometry.js';
import { traceRhythm } from './analysis/rhythm.js';

const [mode = 'sample', rawCount = '1000'] = process.argv.slice(2);
const count = Number(rawCount);
if (!['sample', 'reference'].includes(mode) || !Number.isSafeInteger(count) || count < 1)
  throw new Error(
    'Uso: node scripts/analyze-puzzle-complexity.js sample [numero per dimensione] oppure reference con JSON su stdin',
  );

function increment(counts, key) {
  counts[key] = (counts[key] ?? 0) + 1;
}

function correlate(rows, a, b) {
  const mx = rows.reduce((sum, r) => sum + r[a], 0) / rows.length;
  const my = rows.reduce((sum, r) => sum + r[b], 0) / rows.length;
  let cross = 0,
    xx = 0,
    yy = 0;
  for (const row of rows) {
    const x = row[a] - mx,
      y = row[b] - my;
    cross += x * y;
    xx += x * x;
    yy += y * y;
  }
  return xx && yy ? cross / Math.sqrt(xx * yy) : null;
}

const server = await createServer({
  server: { middlewareMode: true, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const engine = await server.ssrLoadModule('/src/domain/puzzle-deduction.ts');
  const { solvePuzzle } = await server.ssrLoadModule('/src/domain/puzzle-solver.ts');
  const { classifyDifficulty, DIFFICULTY_VERSION } = await server.ssrLoadModule(
    '/src/domain/puzzle-difficulty.ts',
  );
  const { generatePuzzle, GENERATOR_VERSION } = await server.ssrLoadModule(
    '/src/domain/puzzle-generator.ts',
  );
  const { profileForLevel, CURVE_VERSION } = await server.ssrLoadModule(
    '/src/domain/difficulty-progression.ts',
  );
  const { selectProceduralPuzzle } = await server.ssrLoadModule(
    '/src/application/procedural-selection.ts',
  );
  const { layoutFingerprint, RECENT_CAPACITY } = await server.ssrLoadModule(
    '/src/domain/procedural-puzzle.ts',
  );
  const { catalog } = await server.ssrLoadModule('/src/data/catalog.ts');

  function analyze(layout, premises) {
    const { size } = layout;
    const analysis = engine.analyzeDeduction(layout, premises, { maxWork: 250000 });
    const rhythm = traceRhythm(engine, layout, analysis, premises);
    if (!rhythm) throw new Error('Stato deduttivo invalido');
    const { effects, steps, episodes, longestElementary } = rhythm;
    const countEffects = Object.values(effects).reduce((a, b) => a + b, 0);
    const proofs = analysis.trace
      .filter((step) => step.technique === 'T7')
      .map((step) =>
        step.proof.trace
          .filter((move) => move.technique !== 'T1')
          .reduce((sum, move) => sum + move.confirmed.length + move.excluded.length, 0),
      );
    return {
      status: analysis.status,
      ...(premises ? { reconstructedManual: analysis.trace.flatMap((step) => step.excluded) } : {}),
      rhythm,
      proofs,
      metrics: {
        elementary: countEffects ? (effects.T1 + effects.T2) / countEffects : 0,
        intermediate: countEffects ? (effects.T3 + effects.T4 + effects.T5) / countEffects : 0,
        groupEffects: countEffects ? effects.T6 / countEffects : 0,
        contradictionEffects: countEffects ? effects.T7 / countEffects : 0,
        stallsT2: episodes.T2.length,
        stallsT5: episodes.T5.length,
        longestElementary,
        steps: Object.values(steps).reduce((a, b) => a + b, 0),
        contradictions: proofs.length,
        maxProof: Math.max(0, ...proofs),
        candidatesAtFirstT2: (episodes.T2[0]?.candidates ?? 0) / size ** 2,
        maxAdvancedRun: Math.max(0, ...episodes.T2.map((e) => e.advanced)),
        maxCascade: Math.max(0, ...episodes.T2.map((e) => e.cascade)),
        firstStallProgress: episodes.T2.length ? 1 - episodes.T2[0].pawsRemaining / size : 1,
        lastStallCandidates:
          (Math.max(episodes.T2.at(-1)?.index ?? -1, episodes.T5.at(-1)?.index ?? -1) ===
          episodes.T5.at(-1)?.index
            ? (episodes.T5.at(-1)?.candidates ?? 0)
            : (episodes.T2.at(-1)?.candidates ?? 0)) /
          size ** 2,
      },
    };
  }

  if (mode === 'reference') {
    const { classifyDifficultyV2 } = await server.ssrLoadModule(
      '/src/domain/experimental-difficulty.ts',
    );
    const { size, regions, confirmed = [], manual = [] } = JSON.parse(readFileSync(0, 'utf8'));
    const layout = { size, regions };
    const solver = solvePuzzle(layout);
    const { connectedRegions, enumerateSolutions } = await server.ssrLoadModule(
      '/tests/fixtures/puzzle-reference.ts',
    );
    const independent = solver.status === 'invalid' ? [] : enumerateSolutions(size, regions);
    const full = analyze(layout);
    const partial = analyze(layout, { confirmed });
    const { reconstructedManual, ...partialSummary } = partial;
    const certifiedExclusions = manual.filter((cell) => reconstructedManual.includes(cell));
    console.log(
      JSON.stringify({
        size,
        connected: connectedRegions(size, regions),
        solver: solver.status,
        nodes: solver.metrics.exploredNodes,
        independent: independent.length,
        matches:
          solver.status === 'unique' &&
          JSON.stringify(solver.solution) === JSON.stringify(independent[0]),
        geometry: boardGeometry(layout),
        classification: classifyDifficulty(layout),
        experimentalClassification: classifyDifficultyV2(layout),
        full,
        partial: partialSummary,
        marked: {
          confirmed: confirmed.length,
          manual: manual.length,
          certifiedInput: 0,
          provedAfterward: certifiedExclusions.length,
          confirmedMatch:
            solver.status === 'unique' && confirmed.every((cell) => solver.solution.includes(cell)),
        },
      }),
    );
  } else {
    const results = [];
    const tally = [];
    const symmetry = [];
    function record(puzzle, cohort, label, key) {
      const geometry = boardGeometry(puzzle);
      const deduction = analyze(puzzle);
      const classification = classifyDifficulty(puzzle);
      const category =
        classification.status === 'CLASSIFIED' ? classification.category : classification.reason;
      const row = {
        cohort,
        label,
        size: puzzle.size,
        category,
        group: classification.requiredGroup ?? deduction.status,
        accepted: classification.status === 'CLASSIFIED' && classification.withinLimits,
        ...geometry.metrics,
        ...deduction.metrics,
      };
      results.push(row);
      if (cohort === 'direct' && puzzle.size === 10 && key < 32) {
        const { size, regions } = puzzle;
        const rotated = {
          size,
          regions: regions.map(
            (_, cell) => regions[(size - 1 - (cell % size)) * size + Math.floor(cell / size)],
          ),
        };
        const alternate = analyze(rotated);
        symmetry.push({
          stallsT2: alternate.metrics.stallsT2 - row.stallsT2,
          stallsT5: alternate.metrics.stallsT5 - row.stallsT5,
          elementary: alternate.metrics.elementary - row.elementary,
          changedGroup: classifyDifficulty(rotated).requiredGroup !== classification.requiredGroup,
        });
      }
    }
    for (let size = 6; size <= 10; size++) {
      const outcome = { cohort: 'direct', size, requests: count, status: {} };
      for (let index = 0; index < count; index++) {
        const seed = 57000000 + size * 100000 + index;
        const result = generatePuzzle({
          size,
          seed,
          maxCandidates: 256,
          maxSolverNodes: 50000,
          maxWork: 2000000,
        });
        increment(outcome.status, result.status);
        if (result.status === 'success') record(result.puzzle, 'direct', '' + seed, index);
      }
      tally.push(outcome);
    }
    const staticKeys = catalog.map(layoutFingerprint);
    for (const [first, last] of [
      [11, 50],
      [51, 100],
      [101, 150],
    ]) {
      const outcome = {
        cohort: 'selected',
        band: [first, last],
        requests: 0,
        status: {},
        fallbackSize: 0,
        fallbackCategory: 0,
        requested: {},
        effective: {},
      };
      for (const seed of [20261204, 20261205, 20261206, 20261207]) {
        const recent = [];
        for (let level = first; level <= last; level++) {
          const requested = profileForLevel(level, seed);
          increment(outcome.requested, requested.size + '/' + requested.category);
          outcome.requests++;
          const result = selectProceduralPuzzle({
            id: level,
            level,
            seed,
            round: 0,
            excluded: [...staticKeys, ...recent],
          });
          increment(outcome.status, result.kind);
          if (result.kind !== 'ready') continue;
          const { puzzle } = result;
          recent.push(puzzle.fingerprint);
          if (recent.length > RECENT_CAPACITY) recent.shift();
          outcome.fallbackSize += Number(puzzle.size !== requested.size);
          outcome.fallbackCategory += Number(puzzle.difficulty !== requested.category);
          increment(outcome.effective, puzzle.size + '/' + puzzle.difficulty);
          record(puzzle, 'selected', seed + '/' + level, level);
        }
      }
      tally.push(outcome);
    }
    const numeric = Object.keys(results[0]).filter(
      (key) => typeof results[0][key] === 'number' && key !== 'size',
    );
    function summarize(rows) {
      const categories = {},
        groups = {};
      for (const row of rows) {
        increment(categories, row.category);
        increment(groups, row.group);
      }
      return {
        n: rows.length,
        categories,
        groups,
        nonCandidabili: rows.filter((r) => !r.accepted).length,
        ...Object.fromEntries(
          numeric.map((metric) => [metric, distribution(rows.map((row) => row[metric]))]),
        ),
      };
    }
    const strata = {};
    for (const cohort of ['direct', 'selected']) {
      for (let size = 6; size <= 10; size++) {
        const rows = results.filter((r) => r.cohort === cohort && r.size === size);
        strata[cohort + '/' + size] = summarize(rows);
        if (size === 10)
          for (const category of ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'MASTER'])
            strata[cohort + '/' + size + '/' + category] = summarize(
              rows.filter((r) => r.category === category),
            );
      }
    }
    const correlations = {};
    const pairs = [
      ['compactness', 'stallsT2'],
      ['articulationShare', 'stallsT2'],
      ['areaSd', 'stallsT2'],
      ['segments', 'stallsT2'],
      ['boundaryShare', 'stallsT2'],
      ['squareDensity', 'elementary'],
      ['compactness', 'elementary'],
      ['articulationShare', 'elementary'],
    ];
    for (let size = 6; size <= 10; size++) {
      const rows = results.filter((r) => r.cohort === 'direct' && r.size === size);
      correlations[size] = Object.fromEntries(
        pairs.map(([a, b]) => [a + '/' + b, correlate(rows, a, b)]),
      );
    }
    const direct = results.filter((r) => r.cohort === 'direct');
    correlations.size = Object.fromEntries(
      ['compactness', 'articulationShare', 'segments', 'boundaryShare'].map((metric) => [
        metric,
        correlate(direct, 'size', metric),
      ]),
    );
    console.log(
      JSON.stringify(
        {
          version: {
            generator: GENERATOR_VERSION,
            classifier: DIFFICULTY_VERSION,
            curve: CURVE_VERSION,
          },
          tally,
          strata,
          correlations,
          symmetry,
          rows: results,
        },
        null,
        2,
      ),
    );
  }
} finally {
  await server.close();
}
