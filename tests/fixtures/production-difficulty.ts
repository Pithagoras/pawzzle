import { readFileSync } from 'node:fs';
import type { PuzzleJob, PuzzleOutcome } from '../../src/application/procedural-selection';
import type { ProceduralPuzzle } from '../../src/domain/procedural-puzzle';

// Standalone regression vectors from DC.6c, normalized to curve 4 and B-E metadata.
// Only test runners read these records. Each selected level identifies one frozen job.
const data = JSON.parse(readFileSync('tests/fixtures/production-difficulty.json', 'utf8')) as {
  profiles: { seed: number; early: string; requests: string }[];
  puzzles: Record<number, ProceduralPuzzle>;
  jobs: Record<number, { job: PuzzleJob; attempts: number }>;
};
export const profiles = data.profiles;
export function puzzle(level: number) {
  return structuredClone(data.puzzles[level]);
}
export function replay(level: number) {
  const { job, attempts } = data.jobs[level];
  const out: PuzzleOutcome = { kind: 'ready', id: job.id, attempts, puzzle: puzzle(level) };
  return { job, out };
}
