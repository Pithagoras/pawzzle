function candidateSnapshot(state, index) {
  return {
    index,
    pawsRemaining: state.size - state.cells.filter((cell) => cell === 'confirmed').length,
    candidates: state.cells.filter((cell) => cell === 'candidate').length,
    units: ['row', 'column', 'region'].map((kind) =>
      state.units
        .filter((unit) => unit.kind === kind)
        .map((unit) => unit.cells.filter((cell) => state.cells[cell] === 'candidate').length),
    ),
  };
}

function openRegions(state) {
  return state.units
    .filter(
      (unit) =>
        unit.kind === 'region' && !unit.cells.some((cell) => state.cells[cell] === 'confirmed'),
    )
    .map((unit) => ({
      structuralSingleton: unit.cells.length === 1,
      candidates: unit.cells.filter((cell) => state.cells[cell] === 'candidate').length,
    }));
}

export function traceRhythm(engine, layout, analysis, premises = {}) {
  let state = engine.createDeductionState(layout, premises);
  if (!state) return null;
  const episodes = { T2: [], T5: [] };
  const open = { T2: null, T5: null };
  const effects = Object.fromEntries(engine.TECHNIQUES.map((t) => [t, 0]));
  const steps = { ...effects };
  const stages = Array.from({ length: 4 }, () => ({
    regionCandidates: {},
    derivedSingletons: 0,
    structuralSingletons: 0,
    observations: 0,
    elementaryPaws: 0,
    advancedBeforePaw: [],
  }));
  const opening = openRegions(state);
  const elementaryCascades = [];
  let pawsFound = state.cells.filter((cell) => cell === 'confirmed').length;
  let cascade = 0;
  let advancedSincePaw = 0;
  let cascadeStart = pawsFound;
  let longestElementary = 0,
    elementaryRun = 0;
  for (const [index, step] of analysis.trace.entries()) {
    const stage = stages[Math.min(3, Math.floor((pawsFound * 4) / state.size))];
    const candidates = openRegions(state);
    stage.observations++;
    for (const entry of candidates) {
      stage.regionCandidates[entry.candidates] =
        (stage.regionCandidates[entry.candidates] ?? 0) + 1;
      if (entry.candidates === 1) {
        if (entry.structuralSingleton) stage.structuralSingletons++;
        else stage.derivedSingletons++;
      }
    }
    const count = step.confirmed.length + step.excluded.length;
    effects[step.technique] += count;
    steps[step.technique]++;
    if (step.technique <= 'T2') {
      elementaryRun++;
      if (step.confirmed.length && cascade === 0) cascadeStart = pawsFound;
      cascade += step.confirmed.length;
      stage.elementaryPaws += step.confirmed.length;
    } else {
      elementaryRun = 0;
      advancedSincePaw++;
      if (cascade) elementaryCascades.push({ start: cascadeStart, paws: cascade });
      cascade = 0;
    }
    if (step.confirmed.length) {
      stage.advancedBeforePaw.push(advancedSincePaw);
      advancedSincePaw = 0;
      pawsFound += step.confirmed.length;
    }
    longestElementary = Math.max(longestElementary, elementaryRun);
    for (const limit of ['T2', 'T5']) {
      if (step.technique > limit) {
        if (!open[limit]) {
          open[limit] = {
            ...candidateSnapshot(state, index),
            multiCandidateRegions: candidates.filter((entry) => entry.candidates > 1).length,
            after: 0,
            advanced: 0,
            cascade: 0,
          };
          episodes[limit].push(open[limit]);
        }
        open[limit].advanced++;
      } else {
        if (open[limit]) open[limit].after = index;
        open[limit] = null;
        const previous = episodes[limit].at(-1);
        if (previous?.after) previous.cascade += count;
      }
    }
    state = engine.applyDeduction(state, step);
  }
  if (cascade) elementaryCascades.push({ start: cascadeStart, paws: cascade });
  if (analysis.status === 'STALLED') {
    for (const limit of ['T2', 'T5']) {
      if (!open[limit])
        episodes[limit].push({
          ...candidateSnapshot(state, analysis.trace.length),
          multiCandidateRegions: openRegions(state).filter((entry) => entry.candidates > 1).length,
          advanced: 0,
          cascade: 0,
        });
    }
  }
  return {
    episodes,
    effects,
    steps,
    longestElementary,
    openingSingletons: opening.filter((entry) => entry.structuralSingleton).length,
    elementaryCascades,
    stages,
  };
}
