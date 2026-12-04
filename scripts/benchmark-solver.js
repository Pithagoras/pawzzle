import { arch, cpus, platform, release } from 'node:os';
import { performance } from 'node:perf_hooks';
import { firstPuzzle } from '../src/data/first-puzzle.ts';
import { solvePuzzle } from '../src/domain/puzzle-solver.ts';

const runs = Number(process.argv[2] ?? 100);
const warmup = 20;
if (!Number.isSafeInteger(runs) || runs < 1 || process.argv.length > 3) {
  console.error('Uso: node scripts/benchmark-solver.js [numero-esecuzioni]');
  process.exit(1);
}

const cases = [{ name: firstPuzzle.id, layout: firstPuzzle, expectedStatus: 'unique' }];
for (let size = 6; size <= 11; size++) {
  const regions = Array.from({ length: size ** 2 }, (_, index) => Math.floor(index / size));
  cases.push({ name: 'regioni per riga', layout: { size, regions }, expectedStatus: 'multiple' });

  // The last two rows each require a singleton in the same column.
  const impossible = regions.map((region, index) =>
    region >= size - 2 && index % size !== size - 1 ? size - 3 : region,
  );
  cases.push({
    name: 'singoletti in conflitto',
    layout: { size, regions: impossible },
    expectedStatus: 'unsatisfiable',
  });
}

console.log(`${platform()} ${release()} ${arch()} · ${cpus()[0]?.model} · Node ${process.version}`);
console.log(`${warmup} esecuzioni di riscaldamento e ${runs} misure per caso. Tempi in ms.`);
console.log('P95 e P99 con rango più vicino, a partire da 100 misure.');
const rows = [];
for (const { name, layout, expectedStatus } of cases) {
  for (let index = 0; index < warmup; index++) solvePuzzle(layout);
  const durations = [];
  let totalNodes = 0;
  let interrupted = 0;
  for (let index = 0; index < runs; index++) {
    const start = performance.now();
    const result = solvePuzzle(layout);
    durations.push(performance.now() - start);
    totalNodes += result.metrics.exploredNodes;
    interrupted += Number(result.status === 'interrupted');
    if (result.status !== expectedStatus) {
      console.error(`${name} ${layout.size}×${layout.size}: esito inatteso ${result.status}`);
      process.exitCode = 1;
    }
  }
  durations.sort((first, second) => first - second);
  const median = (durations[Math.floor((runs - 1) / 2)] + durations[Math.floor(runs / 2)]) / 2;
  const mean = durations.reduce((sum, duration) => sum + duration, 0) / runs;
  rows.push({
    Caso: name,
    Griglia: `${layout.size}×${layout.size}`,
    Esecuzioni: runs,
    Media: mean.toFixed(5),
    Mediana: median.toFixed(5),
    P95: runs >= 100 ? durations[Math.ceil(runs * 0.95) - 1].toFixed(5) : '—',
    P99: runs >= 100 ? durations[Math.ceil(runs * 0.99) - 1].toFixed(5) : '—',
    Massimo: durations.at(-1).toFixed(5),
    'Nodi/esecuzione (media)': totalNodes / runs,
    Interrotte: interrupted,
  });
}
console.table(rows);
