export function metrics(size, { rhythm, requiredGroup, logic }) {
  const opening = rhythm.cascades.find((cascade) => !cascade.unlocked)?.paws ?? 0;
  const cascades = rhythm.cascades.map((cascade) => {
    const unlock = rhythm.beforeConfirmation[cascade.start];
    return {
      ...cascade,
      share: cascade.paws / size,
      unlockSteps: unlock?.steps ?? 0,
      unlockWeight: unlock?.weight ?? 0,
    };
  });
  const shallow = cascades
    .filter((c) => c.unlocked && c.unlockSteps < 3 && c.unlockWeight < 1)
    .reduce((sum, c) => sum + c.share, 0);
  const longest = Math.max(0, ...cascades.map((cascade) => cascade.paws));
  const intervals = rhythm.beforeConfirmation;
  const significant = intervals.filter(({ steps, weight }) => steps >= 3 || weight >= 1).length;
  return {
    opening,
    coverage: opening / size,
    longest,
    longestShare: longest / size,
    cascades,
    intervals,
    shallow,
    significant,
    mechanical: opening / size >= 0.5 && significant === 0,
    ambiguity: rhythm.peakAmbiguity,
    stalls: rhythm.episodes.T2.map(({ progress, multi, candidates, steps, weight }) => ({
      progress,
      multi,
      candidates,
      steps,
      weight,
    })),
    requiredGroup,
    proofs: logic.contradictions,
  };
}

export const policies = {
  A: undefined,
  B: (assessment, target, preferred) =>
    -metrics(target.size, assessment).coverage + 0.08 * Number(preferred),
  C: (assessment, target, preferred) => {
    const x = metrics(target.size, assessment);
    return (
      -x.coverage -
      0.35 * x.shallow +
      0.15 * Math.min(x.significant, 2) +
      0.15 * x.ambiguity +
      0.08 * Number(preferred) -
      0.025 * x.proofs
    );
  },
};
