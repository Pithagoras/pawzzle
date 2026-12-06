import { readFileSync } from 'node:fs';
const [calibrationPath, verificationPath, poolPath] = process.argv.slice(2);
if (!calibrationPath || !verificationPath || !poolPath)
  throw new Error(
    'Uso: node scripts/analysis/aggregate-balance.js calibrazione.json verifica.json pool.json',
  );
const read = (path) => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const round = (_, value) =>
  typeof value === 'number' && !Number.isInteger(value) ? +value.toFixed(5) : value;
const calibration = read(calibrationPath),
  verification = read(verificationPath),
  pool = read(poolPath);
function summarize(source) {
  return {
    ...source,
    groups: source.groups.map((group) => {
      const { rows, ...rest } = group;
      return {
        ...rest,
        jobs: rows.map((r) => ({
          seed: r.seed,
          level: r.level,
          status: r.status,
          ms: r.ms,
          attempts: r.attempts,
          rejected: r.rejected,
          requested: [r.requested.size, r.requested.category],
          effective: r.effective && [r.effective.size, r.effective.category],
          strategy: r.strategy,
          group: r.group,
          load: r.load,
          ambiguity: r.ambiguity,
          longest: r.longest,
          maxCascade: r.maxCascade,
          proofs: r.proofs,
        })),
      };
    }),
  };
}
function entry(puzzle) {
  const copy = { ...puzzle };
  delete copy.regions;
  delete copy.solution;
  return copy;
}
const catalog = pool.selected.map((r) => ({
  level: r.level,
  retained: r.retained,
  target: r.target,
  puzzle: entry(r.puzzle),
  alternate: r.alternate && entry(r.alternate),
}));
console.log(`{
"pool":${JSON.stringify({ poolSize: pool.poolSize, symmetry: pool.symmetry, costs: pool.costs, catalog }, round)},
"calibration":${JSON.stringify(summarize(calibration), round)},
"verification":${JSON.stringify(summarize(verification), round)}
}`);
