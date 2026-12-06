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

export function traceRhythm(engine, layout, analysis, premises = {}) {
  let state = engine.createDeductionState(layout, premises);
  if (!state) return null;
  const episodes = { T2: [], T5: [] };
  const open = { T2: null, T5: null };
  const effects = Object.fromEntries(engine.TECHNIQUES.map((t) => [t, 0]));
  const steps = { ...effects };
  let longestElementary = 0,
    elementaryRun = 0;
  for (const [index, step] of analysis.trace.entries()) {
    const count = step.confirmed.length + step.excluded.length;
    effects[step.technique] += count;
    steps[step.technique]++;
    if (step.technique <= 'T2') elementaryRun++;
    else elementaryRun = 0;
    longestElementary = Math.max(longestElementary, elementaryRun);
    for (const limit of ['T2', 'T5']) {
      if (step.technique > limit) {
        if (!open[limit]) {
          open[limit] = { ...candidateSnapshot(state, index), after: 0, advanced: 0, cascade: 0 };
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
  if (analysis.status === 'STALLED') {
    for (const limit of ['T2', 'T5']) {
      if (!open[limit])
        episodes[limit].push({
          ...candidateSnapshot(state, analysis.trace.length),
          advanced: 0,
          cascade: 0,
        });
    }
  }
  return { episodes, effects, steps, longestElementary };
}
