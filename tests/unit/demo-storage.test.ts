import { describe, expect, it, vi } from 'vitest';
import { emptyBoard } from '../../src/domain/board';
import {
  DEMO_STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  readDemo,
  writeDemo,
} from '../../src/infrastructure/demo-storage';

describe('persistenza demo', () => {
  it('migra una copia legacy valida senza rimuoverla', () => {
    const board = emptyBoard();
    board[1] = 'paw';
    const legacy = JSON.stringify(board);
    const items = new Map([[LEGACY_STORAGE_KEY, legacy]]);
    const storage = {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => {
        items.set(key, value);
      },
    };
    expect(readDemo(storage)).toEqual({ board, status: 'legacy' });
    writeDemo(board, storage);
    expect(readDemo(storage)).toEqual({ board, status: 'ready' });
    expect(items.get(LEGACY_STORAGE_KEY)).toBe(legacy);
    expect(JSON.parse(items.get(DEMO_STORAGE_KEY)!)).toEqual({ schemaVersion: 1, board });
  });

  it.each(['invalid', '{"schemaVersion":2}', '{"schemaVersion":1,"board":[]}'])(
    'protegge il salvataggio corrente illeggibile o incompatibile: %s',
    (raw) => {
      const storage = { getItem: vi.fn(() => raw) };
      expect(readDemo(storage)).toEqual({ board: emptyBoard(), status: 'unreadable' });
      expect(storage.getItem).toHaveBeenCalledExactlyOnceWith(DEMO_STORAGE_KEY);
    },
  );

  it('distingue una nuova demo da un errore dello storage', () => {
    expect(readDemo({ getItem: () => null }).status).toBe('new');
    expect(
      readDemo({
        getItem: () => {
          throw new Error('Storage access denied');
        },
      }).status,
    ).toBe('unreadable');
    const write = () =>
      writeDemo(emptyBoard(), {
        setItem: () => {
          throw new Error('Quota');
        },
      });
    expect(write).toThrow('Quota');
  });
});
