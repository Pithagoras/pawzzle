import { createServer } from 'vite';
const server = await createServer({
  server: { middlewareMode: true, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { generatePuzzle } = await server.ssrLoadModule('/src/domain/puzzle-generator.ts');
  const { classifyDifficultyV2 } = await server.ssrLoadModule(
    '/src/domain/experimental-difficulty.ts',
  );
  const { layoutFingerprint } = await server.ssrLoadModule('/src/domain/procedural-puzzle.ts');
  const { canonicalDifficultyLayout, introductoryTargets } = await server.ssrLoadModule(
    '/src/domain/production-balance.ts',
  );
  const { catalog } = await server.ssrLoadModule('/src/data/catalog.ts');
  const { enumerateSolutions } = await server.ssrLoadModule('/tests/fixtures/puzzle-reference.ts');
  const used = new Set(catalog.map(layoutFingerprint));
  const results = [];
  for (const [index, [size, difficulty]] of introductoryTargets.entries()) {
    for (let offset = 0; offset < 1000; offset++) {
      const seed = 90000000 + (index + 1) * 10000 + offset;
      const strategy =
        index < 4 ? 'repair' : ['multi-front', 'repair', 'less-compact-multi-front'][offset % 3];
      const result = generatePuzzle({
        size,
        seed,
        strategy,
        geometryStrength: 2,
        maxCandidates: 256,
        maxSolverNodes: 50000,
        maxWork: 2000000,
      });
      if (result.status !== 'success') continue;
      const { puzzle } = result;
      const fingerprint = layoutFingerprint(puzzle);
      if (used.has(fingerprint)) continue;
      const canonical = classifyDifficultyV2(canonicalDifficultyLayout(puzzle));
      if (canonical.category !== difficulty || !canonical.withinLimits) continue;
      const actual = classifyDifficultyV2(puzzle);
      if (!actual.withinLimits) continue;
      if (index === 0 && !actual.logic.simpleOpeningConfirmations) continue;
      const solutions = enumerateSolutions(size, puzzle.regions);
      if (solutions.length !== 1 || solutions[0].some((x, i) => x !== puzzle.solution[i]))
        throw Error('Certificazione indipendente discordante');
      used.add(fingerprint);
      const level = index + 1;
      results.push({
        ...puzzle,
        strategy,
        level,
        difficulty,
        id: 'LEVEL_' + String(level).padStart(3, '0'),
      });
      break;
    }
  }
  if (results.length !== 10) throw Error('Catalogo incompleto');
  console.log(
    'import type { PuzzleDefinition } from "../domain/puzzle";\n\nexport const catalogV2 = ' +
      JSON.stringify(results, null, 2) +
      ' satisfies readonly (PuzzleDefinition & {seed:number;generatorVersion:number;strategy:string})[];',
  );
} finally {
  await server.close();
}
