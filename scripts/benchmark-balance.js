import { performance } from 'node:perf_hooks';
import { arch, cpus, platform, release } from 'node:os';
import { createServer } from 'vite';
import { boardGeometry, distribution } from './analysis/geometry.js';
import {
  canonicalDifficultyLayout,
  difficultyBudget,
  generatorBudget,
  progressionV3,
  selectExperimental,
} from './analysis/balance-candidate.js';

const [phase = 'verify'] = process.argv.slice(2);
if (!['calibrate', 'verify', 'pool'].includes(phase))
  throw new Error('Uso: node scripts/benchmark-balance.js calibrate|verify|pool');
const server = await createServer({
  server: { middlewareMode: true, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
const strategies = ['repair', 'multi-front', 'less-compact-multi-front', 'less-compact'];
const variants = ['distributed', 'v2', 'mixed', 'exclusive', 'complete'];
function increment(o, key, count = 1) {
  o[key] = (o[key] ?? 0) + count;
}
function times(xs) {
  const summary = distribution(xs);
  return (
    summary && { ...summary, p99: [...xs].sort((a, b) => a - b)[Math.ceil(0.99 * xs.length) - 1] }
  );
}
function rotate({ size, regions }, kind) {
  return {
    size,
    regions: regions.map((r, i) => {
      const x = i % size,
        y = Math.floor(i / size);
      if (kind === 'rotation') return regions[(size - 1 - x) * size + y];
      if (kind === 'reflection') return regions[y * size + size - 1 - x];
      return size - 1 - r;
    }),
  };
}
function sequence(result) {
  return result.status === 'CLASSIFIED'
    ? {
        load: result.load,
        group: result.requiredGroup,
        ambiguity: result.rhythm.peakAmbiguity,
        longest: Math.max(0, ...result.rhythm.episodes.T2.map((e) => e.steps)),
        maxCascade: Math.max(0, ...result.rhythm.cascades.map((e) => e.paws)),
        proofs: result.logic.contradictions,
      }
    : {};
}
function reserveSimulation(rows) {
  const count = rows.findIndex((r) => r.status !== 'ready');
  const usable = count < 0 ? rows.length : count;
  const initial = Math.min(5, rows.length);
  if (usable < initial) return { initialFill: null, exhaustions: 0, blocked: true };
  const initialFill = rows.slice(0, initial).reduce((sum, row) => sum + row.ms, 0);
  function run(pace) {
    const consumed = [];
    let workerFree = initialFill;
    let exhaustions = 0;
    for (let i = 0; i < usable; i++) {
      const due = i === 0 ? initialFill : consumed[i - 1] + pace;
      if (i < initial) {
        consumed.push(due);
      } else {
        workerFree = Math.max(workerFree, consumed[i - initial]) + rows[i].ms;
        if (workerFree > due) exhaustions++;
        consumed.push(Math.max(workerFree, due));
      }
    }
    return exhaustions;
  }
  return {
    initialFill,
    exhaustions: run(100),
    ordinaryExhaustions: run(10000),
    blocked: usable < rows.length,
  };
}
try {
  const procedures = await server.ssrLoadModule('/src/application/procedural-selection.ts');
  const { profileForLevel } = await server.ssrLoadModule('/src/domain/difficulty-progression.ts');
  const { classifyDifficulty, difficultyTarget } = await server.ssrLoadModule(
    '/src/domain/puzzle-difficulty.ts',
  );
  const { classifyDifficultyV2, EXPERIMENTAL_THRESHOLDS: thresholds } = await server.ssrLoadModule(
    '/src/domain/experimental-difficulty.ts',
  );
  const { generatePuzzle } = await server.ssrLoadModule('/src/domain/puzzle-generator.ts');
  const { solvePuzzle } = await server.ssrLoadModule('/src/domain/puzzle-solver.ts');
  const { catalog } = await server.ssrLoadModule('/src/data/catalog.ts');
  const { layoutFingerprint } = await server.ssrLoadModule('/src/domain/procedural-puzzle.ts');
  const { enumerateSolutions } = await server.ssrLoadModule('/tests/fixtures/puzzle-reference.ts');
  const dependencies = { ...procedures, generatePuzzle, classifyDifficultyV2, boardGeometry };
  const proposed = (level, seed) => progressionV3(level, seed, profileForLevel, difficultyTarget);
  const oldKeys = catalog.map(layoutFingerprint);
  if (phase === 'pool') {
    const pool = [],
      symmetry = {},
      costs = { natural: [], canonical: [], mapping: [] };
    for (let size = 6; size <= 10; size++) {
      for (const strategy of strategies) {
        for (let index = 0; index < 48; index++) {
          const seed = 81200000 + size * 100000 + index;
          const generated = generatePuzzle({
            size,
            strategy,
            seed,
            geometryStrength: strategy === 'less-compact' ? 1 : 2,
            ...generatorBudget,
          });
          if (generated.status !== 'success') continue;
          const { puzzle } = generated;
          const begin = performance.now();
          const canon = canonicalDifficultyLayout(puzzle);
          const mapped = performance.now() - begin;
          costs.mapping.push(mapped);
          const assessments = {};
          for (const kind of index % 2 ? ['canonical', 'natural'] : ['natural', 'canonical']) {
            const start = performance.now();
            assessments[kind] = classifyDifficultyV2(
              kind === 'natural' ? puzzle : canon,
              difficultyBudget,
            );
            costs[kind].push(performance.now() - start + (kind === 'canonical' ? mapped : 0));
          }
          const { natural, canonical } = assessments;
          if (natural.status === 'CLASSIFIED' && canonical.status === 'CLASSIFIED') {
            increment(symmetry, natural.category + ' → ' + canonical.category);
            const near =
              natural.requiredGroup !== 'T2' &&
              ([
                thresholds.intermediateLoad,
                thresholds.sustainedLoad,
                thresholds.exceptionalLoad,
                2.4,
              ].some((limit) => Math.abs(natural.load - limit) <= 0.25) ||
                Math.abs(natural.rhythm.peakAmbiguity - thresholds.ambiguity) <= 0.1 ||
                Math.abs(natural.rhythm.peakScope - thresholds.scope) <= 0.1);
            if (near) increment(symmetry, 'near/n');
            if (natural.category !== canonical.category)
              increment(symmetry, near ? 'near/changed' : 'far/changed');
            if (index < 5) {
              const original = solvePuzzle(puzzle),
                copy = solvePuzzle(canon);
              if (original.status !== 'unique' || copy.status !== 'unique')
                throw new Error('Unicità sotto simmetria persa');
              // Compare the orbit of the occupied cells together with the region partition.
              const tagged = (p, s) => p.regions.map((r, i) => r * 2 + Number(s.includes(i)));
              const orbit = (layout, solution) => {
                const marked = { size: layout.size, regions: tagged(layout, solution) };
                return layoutFingerprint(marked);
              };
              if (orbit(puzzle, original.solution) !== orbit(canon, copy.solution))
                throw new Error('Corrispondenza soluzione canonica fallita');
              for (const kind of ['rotation', 'reflection', 'renaming']) {
                const alt = rotate(puzzle, kind);
                const altCanon = canonicalDifficultyLayout(alt);
                if (altCanon.regions.join('') !== canon.regions.join(''))
                  throw new Error('Canonicalizzazione incoerente');
                const result = classifyDifficultyV2(alt, difficultyBudget);
                if (result.status === 'CLASSIFIED') {
                  increment(symmetry, kind + '/n');
                  if (result.category !== natural.category) increment(symmetry, kind + '/category');
                  if (result.withinLimits !== natural.withinLimits)
                    increment(symmetry, kind + '/eligibility');
                }
              }
            }
          }
          if (!natural.withinLimits || !canonical.withinLimits) continue;
          const v1 = classifyDifficulty(puzzle, difficultyBudget);
          if (v1.status !== 'CLASSIFIED' || !v1.withinLimits) continue;
          pool.push({
            ...puzzle,
            strategy,
            v1: v1.category,
            v2: natural.category,
            canonical: canonical.category,
            ...sequence(canonical),
            geometry: boardGeometry(puzzle).metrics,
          });
        }
      }
    }
    const selected = [],
      used = new Set();
    for (let level = 1; level <= 10; level++) {
      const target = proposed(level, 20261204);
      const old = catalog[level - 1];
      const retain =
        old.size === target.size &&
        classifyDifficultyV2(old, difficultyBudget).category === target.category &&
        classifyDifficultyV2(canonicalDifficultyLayout(old), difficultyBudget).category ===
          target.category;
      const candidates = pool.filter(
        (p) =>
          p.size === target.size &&
          p.canonical === target.category &&
          p.v2 === p.canonical &&
          !used.has(layoutFingerprint(p)),
      );
      candidates.sort(
        (a, b) =>
          Number(b.group === 'T6') - Number(a.group === 'T6') ||
          a.proofs - b.proofs ||
          (level >= 6 ? Number(a.strategy === 'repair') - Number(b.strategy === 'repair') : 0),
      );
      const puzzle = retain
        ? {
            ...old,
            strategy: 'catalog',
            v1: classifyDifficulty(old).category,
            v2: target.category,
            canonical: target.category,
            ...sequence(classifyDifficultyV2(canonicalDifficultyLayout(old))),
            geometry: boardGeometry(old).metrics,
          }
        : candidates.find((p) => !oldKeys.includes(layoutFingerprint(p)));
      if (!puzzle) throw new Error('Candidato mancante al livello ' + level);
      used.add(layoutFingerprint(puzzle));
      selected.push({
        level,
        retained: retain,
        target,
        puzzle,
        alternate: candidates.find(
          (p) => !used.has(layoutFingerprint(p)) && !oldKeys.includes(layoutFingerprint(p)),
        ),
      });
    }
    const samples = [],
      sampleKeys = new Set();
    function pick(name, filter) {
      const p = pool.find(
        (candidate) => filter(candidate) && !sampleKeys.has(layoutFingerprint(candidate)),
      );
      if (!p) throw new Error('Caso cieco mancante: ' + name);
      sampleKeys.add(layoutFingerprint(p));
      samples.push({ name, puzzle: p });
    }
    pick('introduttivo EASY', (p) => p.size === 6 && p.v2 === 'EASY' && p.strategy === 'repair');
    pick('introduttivo NORMAL', (p) => p.size === 6 && p.v2 === 'NORMAL');
    pick('invariato B', (p) => p.size >= 7 && p.v1 === p.v2 && p.strategy === 'multi-front');
    pick(
      'promosso A+B',
      (p) =>
        p.size >= 8 &&
        ['HARD', 'EXPERT'].includes(p.v2) &&
        p.v1 === 'NORMAL' &&
        p.strategy === 'less-compact-multi-front',
    );
    pick('promosso T6', (p) => p.v1 === 'HARD' && p.v2 === 'EXPERT' && p.group === 'T6');
    pick('retrocesso', (p) => p.v1 === 'EXPERT' && p.v2 === 'HARD');
    pick(
      'concatenazione lunga',
      (p) =>
        p.size >= 8 &&
        p.group === 'T6' &&
        p.longest >= 8 &&
        p.strategy === 'less-compact-multi-front',
    );
    pick('EXPERT T7 breve', (p) => p.size === 10 && p.v2 === 'EXPERT' && p.proofs === 1);
    pick('MASTER', (p) => p.size >= 9 && p.v2 === 'MASTER');
    const comparable = pool
      .filter((p) => p.size === 9 && p.v2 === 'HARD' && !sampleKeys.has(layoutFingerprint(p)))
      .sort((a, b) => a.geometry.compactness - b.geometry.compactness);
    for (const [name, p] of [
      ['geometria aperta', comparable[0]],
      ['geometria compatta', comparable.at(-1)],
    ]) {
      if (!p || sampleKeys.has(layoutFingerprint(p))) throw new Error('Coppia geometrica mancante');
      sampleKeys.add(layoutFingerprint(p));
      samples.push({ name, puzzle: p });
    }
    pick(
      'invariato A+B',
      (p) => p.size >= 8 && p.v1 === p.v2 && p.strategy === 'less-compact-multi-front',
    );
    const ordered = [0, 5, 8, 2, 10, 1, 6, 9, 3, 7, 11, 4].map((choice, index) => ({
      ...samples[choice],
      code: 'P' + String(index + 1).padStart(2, '0'),
    }));
    for (const puzzle of [
      ...selected.flatMap((row) => [row.puzzle, row.alternate].filter(Boolean)),
      ...ordered.map((row) => row.puzzle),
    ]) {
      const solutions = enumerateSolutions(puzzle.size, puzzle.regions);
      if (solutions.length !== 1 || solutions[0].some((cell, i) => cell !== puzzle.solution[i]))
        throw new Error('Verifica indipendente discordante');
    }
    console.log(
      JSON.stringify(
        {
          poolSize: pool.length,
          symmetry,
          costs: Object.fromEntries(Object.entries(costs).map(([k, v]) => [k, times(v)])),
          selected,
          ordered,
        },
        null,
        2,
      ),
    );
  } else {
    const seeds = phase === 'calibrate' ? [20261214, 20261215] : [20261224, 20261225, 20261226];
    const length = phase === 'calibrate' ? 5 : 8;
    const windows = [11, 36, 61, 106],
      groups = [];
    const requestedProfiles = Object.fromEntries(
      ['v2', 'v3'].map((version) => {
        const profiles = Array.from({ length: 10000 }, (_, i) =>
          (version === 'v2' ? profileForLevel : proposed)(i + 1, seeds[0]),
        );
        const counts = {},
          dimensions = {};
        let streak = 0,
          maxHigh = 0,
          recoveries = 0,
          previous = 0,
          minGap = Infinity,
          maxGap = 0;
        for (const p of profiles) {
          if (p.level > 50) {
            increment(counts, p.category);
            increment(dimensions, p.size);
          }
          if (p.recovery) {
            recoveries++;
            if (previous) {
              minGap = Math.min(minGap, p.level - previous);
              maxGap = Math.max(maxGap, p.level - previous);
            }
            previous = p.level;
          }
          streak = ['EXPERT', 'MASTER'].includes(p.category) ? streak + 1 : 0;
          maxHigh = Math.max(maxHigh, streak);
        }
        return [version, { counts, dimensions, maxHigh, recoveries, minGap, maxGap }];
      }),
    );
    for (const variant of variants) {
      const rows = [],
        reserves = [];
      for (const seed of seeds)
        for (const first of windows) {
          const recent = [],
            geometry = [],
            block = [];
          for (let level = first; level < first + length; level++) {
            const job = { id: level, level, seed, round: 0, excluded: [...oldKeys, ...recent] };
            const requested =
              variant === 'complete' ? proposed(level, seed) : profileForLevel(level, seed);
            const start = performance.now();
            let result;
            if (variant === 'distributed') {
              const original = procedures.selectProceduralPuzzle(job);
              result =
                original.kind === 'ready'
                  ? {
                      ...original,
                      fingerprint: original.puzzle.fingerprint,
                      effective: original.puzzle.effective,
                      strategy: 'repair',
                    }
                  : original;
            } else
              result = selectExperimental({
                job,
                variant,
                requested,
                dependencies,
                recentGeometry: geometry.slice(-2),
              });
            const ms = performance.now() - start;
            const row = {
              seed,
              level,
              requested,
              size: requested.size,
              status: result.kind,
              ms,
              attempts: result.attempts,
              rejected: result.rejected,
            };
            if (result.kind === 'ready') {
              const { puzzle } = result;
              recent.push(result.fingerprint);
              if (recent.length > 12) recent.shift();
              const shape = result.geometry ?? boardGeometry(puzzle).metrics;
              geometry.push(shape);
              Object.assign(row, {
                geometry: shape,
                effective: result.effective,
                strategy: result.strategy,
                ...sequence(result.assess ?? classifyDifficultyV2(puzzle, difficultyBudget)),
              });
            }
            rows.push(row);
            block.push(row);
          }
          reserves.push({ seed, first, ...reserveSimulation(block) });
        }
      function summarize(subset) {
        const ready = subset.filter((r) => r.status === 'ready');
        const categories = {},
          dimensions = {},
          sources = {},
          requests = {},
          scards = {};
        for (const row of subset) {
          increment(requests, row.size + '/' + row.requested.category);
          for (const [k, v] of Object.entries(row.rejected ?? {})) increment(scards, k, v);
        }
        for (const row of ready) {
          increment(categories, row.effective.category);
          increment(dimensions, row.effective.size);
          increment(sources, row.strategy);
        }
        return {
          requests: subset.length,
          ready: ready.length,
          categories,
          dimensions,
          sources,
          profiles: requests,
          fallbackSize: ready.filter((r) => r.size !== r.effective.size).length,
          fallbackCategory: ready.filter((r) => r.requested.category !== r.effective.category)
            .length,
          rejected: scards,
          attempts: subset.reduce((n, r) => n + r.attempts, 0),
          timing: times(subset.map((r) => r.ms)),
          msPerReady: ready.length ? subset.reduce((n, r) => n + r.ms, 0) / ready.length : null,
          proofs: times(ready.map((r) => r.proofs ?? 0)),
          longest: times(ready.map((r) => r.longest ?? 0)),
          ambiguity: times(ready.map((r) => r.ambiguity ?? 0)),
          maxCascade: times(ready.map((r) => r.maxCascade ?? 0)),
          advancedWithoutT7: ready.filter((r) => r.group === 'T6' && r.longest >= 5).length,
          geometry: Object.fromEntries(
            [
              'compactness',
              'articulationShare',
              'terminalShare',
              'segments',
              'squareDensity',
              'boundaryShare',
              'areaSd',
            ].map((k) => [k, times(ready.map((r) => r.geometry[k]))]),
          ),
        };
      }
      groups.push({
        variant,
        summary: summarize(rows),
        ten: summarize(rows.filter((r) => r.size === 10)),
        rare: summarize(rows.filter((r) => r.requested.category === 'MASTER')),
        reserves,
        rows,
      });
    }
    console.log(
      JSON.stringify(
        {
          phase,
          seeds,
          length,
          windows,
          requestedProfiles,
          groups,
          environment: {
            platform: platform(),
            release: release(),
            arch: arch(),
            cpu: cpus()[0]?.model,
            node: process.version,
          },
        },
        null,
        2,
      ),
    );
  }
} finally {
  await server.close();
}
