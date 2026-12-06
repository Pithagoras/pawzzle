import { readFileSync } from 'node:fs';

const [pilotPath, verifyPath, referencePath] = process.argv.slice(2);
if (!pilotPath || !verifyPath || !referencePath)
  throw new Error(
    'Uso: node scripts/analysis/aggregate-growth.js <pilota.json> <verifica.json> <riferimento.json>',
  );
const read = (file) => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const pilot = read(pilotPath);
const verify = read(verifyPath);
const reference = read(referencePath).full.rhythm;
const round = (_, value) =>
  typeof value === 'number' && !Number.isInteger(value) ? +value.toFixed(5) : value;

const pilotGroups = pilot.groups.map(
  ({ geometry, rhythm, size, strategy, strength, seedStart, requests, certified, accepted }) => ({
    size,
    strategy,
    strength,
    seedStart,
    requests,
    certified,
    accepted,
    geometry: Object.fromEntries(
      ['compactness', 'squareDensity', 'articulationShare', 'segments', 'singletonShare'].map(
        (key) => [key, geometry.after[key]],
      ),
    ),
    longestAdvanced: rhythm.longestAdvanced,
    maxElementaryPawCascade: rhythm.maxElementaryPawCascade,
  }),
);
const verifiedGroups = verify.groups.map(({ example, ...group }) => ({
  ...group,
  exampleSeed: example?.seed,
}));
const header = {
  environment: verify.environment,
  budget: verify.budget,
  reference: {
    openingSingletons: reference.openingSingletons,
    elementaryCascades: reference.elementaryCascades,
    stages: reference.stages,
    episodes: reference.episodes,
  },
  catalogs: verify.catalogs,
};
function lines(groups) {
  return groups.map((group) => JSON.stringify(group, round)).join(',\n');
}
console.log(`{
"parameters":${JSON.stringify(header, round)},
"pilot":[
${lines(pilotGroups)}
],
"verify":[
${lines(verifiedGroups)}
]
}`);
