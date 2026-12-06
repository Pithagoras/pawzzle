import { performance } from 'node:perf_hooks';
import { createServer } from 'vite';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';

const file = '/src/domain/difficulty-progression.ts';
const baseline = await readFile(new URL('..' + file, import.meta.url), 'utf8');
const candidate = baseline
  .replace('EASY: 18, NORMAL: 38, HARD: 38, EXPERT: 6', 'EASY: 0, NORMAL: 42, HARD: 58, EXPERT: 0')
  .replace(
    'EASY: 10, NORMAL: 26, HARD: 45, EXPERT: 16, MASTER: 3',
    'EASY: 0, NORMAL: 24, HARD: 52, EXPERT: 24, MASTER: 0',
  )
  .replace(
    'EASY: 7, NORMAL: 18, HARD: 42, EXPERT: 26, MASTER: 7',
    'EASY: 0, NORMAL: 20, HARD: 48, EXPERT: 26, MASTER: 6',
  )
  .replace('level <= 25 ? 1 : level <= 50 ? 2', 'level <= 20 ? 1 : level <= 35 ? 2')
  .replace('level - 101', 'level - 51')
  .replace('20 * (block + 1) + group', '10 + 20 * block + group')
  .replaceAll('level > 100', 'level > 50');
if (candidate === baseline) throw new Error('Baseline della progressione non riconosciuta');

const seeds = [20261204, 20261205, 20261206, 20261207];
for (const variant of ['baseline', 'proposta']) {
  const server = await createServer({
    server: { middlewareMode: true, ws: false },
    plugins: [
      {
        name: 'profilo-sperimentale',
        enforce: 'pre',
        transform(_source, id) {
          if (variant === 'proposta' && id.replaceAll('\\', '/').endsWith(file)) return candidate;
        },
      },
    ],
  });
  try {
    const { profileForLevel } = await server.ssrLoadModule(file);
    const { selectProceduralPuzzle } = await server.ssrLoadModule(
      '/src/application/procedural-selection.ts',
    );
    const { classifyDifficulty } = await server.ssrLoadModule('/src/domain/puzzle-difficulty.ts');
    const { analyzeDeduction } = await server.ssrLoadModule('/src/domain/puzzle-deduction.ts');
    const count = (values) =>
      Object.fromEntries(
        [...new Set(values)].sort().map((v) => [v, values.filter((x) => x === v).length]),
      );
    const summarize = (values) => {
      const sorted = values.slice().sort((a, b) => a - b);
      const q = (p) => sorted[Math.ceil(sorted.length * p) - 1];
      return {
        mean: values.reduce((a, b) => a + b, 0) / values.length,
        p50: q(0.5),
        p95: q(0.95),
        p99: q(0.99),
        max: q(1),
      };
    };
    const profiles = Array.from({ length: 10000 }, (_, i) => profileForLevel(i + 1, seeds[0]));
    let high = 0,
      maxHigh = 0,
      previous = 0;
    const gaps = [];
    for (const p of profiles) {
      if (p.recovery && previous) gaps.push(p.level - previous);
      if (p.recovery) previous = p.level;
      high = ['MASTER', 'EXPERT'].includes(p.category) ? high + 1 : 0;
      maxHigh = Math.max(maxHigh, high);
    }
    const rows = [];
    for (const seed of seeds) {
      const excluded = [];
      for (let level = 11; level <= 30; level++) {
        const requested = profileForLevel(level, seed);
        const start = performance.now();
        const result = selectProceduralPuzzle({ id: level, seed, level, round: 0, excluded });
        const row = {
          seed,
          level,
          requested,
          ms: performance.now() - start,
          attempts: result.attempts,
        };
        if (result.kind === 'ready') {
          excluded.push(result.puzzle.fingerprint);
          const { puzzle } = result;
          const { logic, requiredGroup, workload } = classifyDifficulty(puzzle, {
            maxWork: 250000,
          });
          const techniques = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].slice(
            0,
            Number(requiredGroup[1]),
          );
          const { trace } = analyzeDeduction(puzzle, {}, { techniques, maxWork: 250000 });
          let run = 0,
            longestElementaryRun = 0;
          for (const step of trace) {
            run = ['T1', 'T2'].includes(step.technique) ? run + 1 : 0;
            longestElementaryRun = Math.max(longestElementaryRun, run);
          }
          Object.assign(row, {
            effective: puzzle.effective,
            requiredGroup,
            logic,
            workload,
            longestElementaryRun,
          });
        }
        rows.push(row);
      }
    }
    const ready = rows.filter((r) => r.effective);
    const key = ({ category, size }) => category + '/' + size;
    const techniqueTotals = Object.fromEntries(
      ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((t) => [
        t,
        ready.reduce((sum, r) => sum + r.workload.stepsByTechnique[t], 0),
      ]),
    );
    console.log(
      JSON.stringify({
        variant,
        seeds,
        profileBands: [
          [11, 20],
          [21, 35],
          [36, 50],
          [51, 10000],
        ].map(([start, end]) => {
          const band = profiles.slice(start - 1, end);
          return {
            start,
            end,
            categories: count(band.map((p) => p.category)),
            sizes: count(band.map((p) => p.size)),
          };
        }),
        maxHigh,
        recovery: profiles.filter((p) => p.recovery).length,
        gaps: count(gaps),
        requests: rows.length,
        failures: rows.length - ready.length,
        requested: count(rows.map((r) => key(r.requested))),
        effective: count(ready.map((r) => key(r.effective))),
        fallbacks: count(
          ready.map(
            (r) =>
              (r.effective.category === r.requested.category ? '' : 'categoria ') +
                (r.effective.size === r.requested.size ? '' : 'dimensione') || 'nessuno',
          ),
        ),
        groups: count(ready.map((r) => r.requiredGroup)),
        techniqueTotals,
        ms: summarize(rows.map((r) => r.ms)),
        firstFiveMs: seeds.map((seed) =>
          rows.filter((r) => r.seed === seed && r.level <= 15).reduce((sum, r) => sum + r.ms, 0),
        ),
        logic: ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'MASTER']
          .map((category) => {
            const group = ready.filter((r) => r.effective.category === category);
            return (
              group.length && {
                category,
                count: group.length,
                groups: count(group.map((r) => r.requiredGroup)),
                elementary: summarize(
                  group.map(
                    (r) =>
                      (r.logic.effectsByTechnique.T1 + r.logic.effectsByTechnique.T2) /
                      r.workload.area,
                  ),
                ),
                elementaryRun: summarize(group.map((r) => r.longestElementaryRun)),
                advancedSteps: summarize(
                  group.map((r) => r.workload.stepsByTechnique.T6 + r.workload.stepsByTechnique.T7),
                ),
              }
            );
          })
          .filter(Boolean),
      }),
    );
  } finally {
    await server.close();
  }
}
