import { emptyBoard, SIZE } from '../domain/board';
import type { CellState } from '../domain/board';

export const LEGACY_STORAGE_KEY = 'pawzzle.spike.board';
export const DEMO_STORAGE_KEY = 'pawzzle.demo';
const SCHEMA_VERSION = 1;

interface DemoSave {
  schemaVersion: typeof SCHEMA_VERSION;
  board: CellState[];
}

type DemoRead = {
  board: CellState[];
  status: 'new' | 'ready' | 'legacy' | 'unreadable';
};

const browserStorage = {
  getItem(key: string) {
    return localStorage.getItem(key);
  },
  setItem(key: string, value: string) {
    localStorage.setItem(key, value);
  },
};

function isBoard(value: unknown): value is CellState[] {
  return (
    Array.isArray(value) &&
    value.length === SIZE ** 2 &&
    value.every((cell) => cell === 'empty' || cell === 'cross' || cell === 'paw')
  );
}

export function readDemo(storage: Pick<Storage, 'getItem'> = browserStorage): DemoRead {
  try {
    const current = storage.getItem(DEMO_STORAGE_KEY);
    if (current !== null) {
      const save: unknown = JSON.parse(current);
      if (
        typeof save === 'object' &&
        save !== null &&
        'schemaVersion' in save &&
        save.schemaVersion === SCHEMA_VERSION &&
        'board' in save &&
        isBoard(save.board)
      ) {
        return { board: save.board, status: 'ready' };
      }
      return { board: emptyBoard(), status: 'unreadable' };
    }

    const legacy = storage.getItem(LEGACY_STORAGE_KEY);
    if (legacy === null) return { board: emptyBoard(), status: 'new' };
    const board: unknown = JSON.parse(legacy);
    if (isBoard(board)) return { board, status: 'legacy' };
  } catch {
    // Keep unavailable or malformed data intact until an explicit reset.
  }
  return { board: emptyBoard(), status: 'unreadable' };
}

export function writeDemo(board: CellState[], storage: Pick<Storage, 'setItem'> = browserStorage) {
  const save: DemoSave = { schemaVersion: SCHEMA_VERSION, board };
  storage.setItem(DEMO_STORAGE_KEY, JSON.stringify(save));
}
