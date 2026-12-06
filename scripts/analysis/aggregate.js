import { readFileSync } from 'node:fs';

const [referencePath, samplePath] = process.argv.slice(2);
if (!referencePath || !samplePath)
  throw new Error('Uso: node scripts/analysis/aggregate.js reference.json sample.json');
const read = (file) => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const ref = read(referencePath);
const sample = read(samplePath);
const shape = ref.geometry.metrics;
const aspects = ['compactness', 'articulationShare', 'squareDensity', 'segments'];
const near = (row) =>
  aspects.every((metric) => Math.abs(row[metric] - shape[metric]) <= 0.05) &&
  Math.abs(row.areaSd - shape.areaSd) <= 1.5;
const directions = {
  compactness: -1,
  articulationShare: 1,
  squareDensity: -1,
  segments: 1,
  areaSd: 1,
  boundaryShare: 1,
};
const traits = {};
for (const key of Object.keys(sample.strata)) {
  const [cohort, size, category] = key.split('/');
  delete sample.strata[key].lastStallCandidates;
  if (size !== '10') continue;
  const rows = sample.rows.filter(
    (row) => row.cohort === cohort && row.size === 10 && (!category || row.category === category),
  );
  const similar = rows.filter(near);
  traits[key] = {
    near: similar.length,
    extremes: Object.fromEntries(
      Object.entries(directions).map(([metric, direction]) => [
        metric,
        rows.filter((row) => direction * (row[metric] - shape[metric]) >= 0).length,
      ]),
    ),
    longRunAtLeast10: rows.filter((row) => row.maxAdvancedRun >= 10).length,
    firstStallAtLeast63: rows.filter((row) => row.candidatesAtFirstT2 >= 0.63).length,
    examples: similar
      .slice(0, 3)
      .map((row) => ({ label: row.label, category: row.category, group: row.group })),
  };
}
const reference = {
  size: ref.size,
  connected: ref.connected,
  solver: ref.solver,
  nodes: ref.nodes,
  independent: ref.independent,
  matches: ref.matches,
  marked: ref.marked,
  geometry: shape,
  areas: ref.geometry.perRegion.map((row) => row.area).sort((a, b) => a - b),
  classification: ref.classification,
  deduction: ref.full,
  partial: ref.partial,
};
console.log(
  JSON.stringify(
    {
      reference,
      version: sample.version,
      tally: sample.tally,
      strata: sample.strata,
      correlations: sample.correlations,
      symmetry: sample.symmetry,
      traits,
    },
    null,
    2,
  ),
);
