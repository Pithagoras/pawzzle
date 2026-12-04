import type { PuzzleJob, PuzzleOutcome } from '../application/procedural-selection';

type WorkerPort = Pick<
  Worker,
  'onmessage' | 'onerror' | 'onmessageerror' | 'postMessage' | 'terminate'
>;
type Scheduled = ReturnType<typeof setTimeout>;

export function createPuzzleQueue(
  request: () => Omit<PuzzleJob, 'id'> | null,
  accept: (job: PuzzleJob, outcome: PuzzleOutcome) => void,
  createWorker: () => WorkerPort = () =>
    new Worker(new URL('./puzzle.worker.ts', import.meta.url), { type: 'module' }),
  timeoutMs = 12000,
) {
  let worker: WorkerPort | null = null;
  let job: PuzzleJob | null = null;
  let timer: Scheduled | undefined;
  let pump: Scheduled | undefined;
  let enabled = false;
  let sequence = 0;

  function stop() {
    clearTimeout(timer);
    clearTimeout(pump);
    timer = pump = undefined;
    job = null;
    worker?.terminate();
    worker = null;
  }

  function finish(outcome: PuzzleOutcome) {
    if (!job || job.id !== outcome.id) return;
    const finished = job;
    clearTimeout(timer);
    timer = undefined;
    job = null;
    if (outcome.kind !== 'ready') stop();
    accept(finished, outcome);
    schedule();
  }

  function schedule() {
    if (!enabled || job || pump !== undefined) return;
    pump = setTimeout(() => {
      pump = undefined;
      const requestData = request();
      if (!requestData) {
        stop();
        return;
      }
      const id = ++sequence;
      const pending = { ...requestData, id };
      job = pending;
      try {
        if (!worker) {
          const port = createWorker();
          worker = port;
          port.onmessage = ({ data }: MessageEvent<PuzzleOutcome>) => {
            if (worker === port && data) finish(data);
          };
          const error = () => {
            if (worker === port && job) finish({ kind: 'error', id: job.id, attempts: 0 });
          };
          port.onerror = error;
          port.onmessageerror = error;
        }
        timer = setTimeout(() => finish({ kind: 'error', id, attempts: 0 }), timeoutMs);
        worker.postMessage(pending);
      } catch {
        finish({ kind: 'error', id, attempts: 0 });
      }
    }, 0);
  }

  return {
    update(visible: boolean) {
      enabled = visible;
      if (enabled) schedule();
      else stop();
    },
  };
}
