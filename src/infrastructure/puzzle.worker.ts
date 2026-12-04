import { selectProceduralPuzzle } from '../application/procedural-selection';
import type { PuzzleJob, PuzzleOutcome } from '../application/procedural-selection';

self.addEventListener('message', (event: MessageEvent<PuzzleJob>) => {
  const job = event.data;
  let outcome: PuzzleOutcome;
  try {
    outcome = selectProceduralPuzzle(job);
  } catch {
    outcome = { kind: 'error', id: job.id, attempts: 0 };
  }
  self.postMessage(outcome);
});
