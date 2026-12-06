import { readFileSync } from 'node:fs';
const [calibrationPath, verificationPath, referencePath] = process.argv.slice(2);
if (!calibrationPath || !verificationPath || !referencePath)
  throw new Error(
    'Uso: node scripts/analysis/aggregate-difficulty-v2.js calibrazione.json verifica.json riferimento.json',
  );
const read = (file) => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const round = (_, value) =>
  typeof value === 'number' && !Number.isInteger(value) ? +value.toFixed(5) : value;
const calibration = read(calibrationPath),
  verification = read(verificationPath),
  reference = read(referencePath);
function summarize(source) {
  const { rows, ...rest } = source;
  delete rest.examples;
  const excluded = rows
    .filter((row) => row.v2 === 'EXCLUDED')
    .map(({ seed, size, strategy, v1, reason, proofs, maxProof }) => ({
      seed,
      size,
      strategy,
      v1,
      reason,
      proofs,
      maxProof,
    }));
  const transitions = rows.reduce((result, row) => {
    const key = row.size + '/' + row.strategy;
    result[key] ??= {};
    const pair = row.v1 + ' → ' + row.v2;
    result[key][pair] = (result[key][pair] ?? 0) + 1;
    return result;
  }, {});
  return { ...rest, classified: rows.length, excluded, transitionsAll: transitions };
}
const { experimentalClassification, classification, geometry, solver, matches } = reference;
console.log(`{
"reference":${JSON.stringify({ solver, matches, geometry: geometry.metrics, classification, experimentalClassification }, round)},
"calibration":${JSON.stringify(summarize(calibration), round)},
"verification":${JSON.stringify(summarize(verification), round)}
}`);
