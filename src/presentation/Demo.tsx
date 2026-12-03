import { useEffect, useRef, useState } from 'react';
import { emptyBoard, SIZE } from '../domain/board';
import type { CellState } from '../domain/board';
import { Board } from './Board';
import { readDemo, writeDemo } from '../infrastructure/demo-storage';
import { registerUpdate } from '../infrastructure/pwa';
import './style.css';

const regions = [0, 0, 1, 1, 0, 2, 1, 1, 0, 2, 2, 3, 2, 2, 3, 3];
export function Demo() {
  const [initial] = useState(() => readDemo());
  const [board, setBoard] = useState(initial.board);
  const savedBoard = useRef(board);
  const storageReadFailed = useRef(initial.status === 'unreadable');
  const [storageMessage, setStorageMessage] = useState(
    initial.status === 'unreadable'
      ? 'Impossibile leggere il salvataggio. Le modifiche restano in memoria.'
      : '',
  );
  const [updateReady, setUpdateReady] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');
  const update = useRef<ReturnType<typeof registerUpdate>>(undefined);
  const [reset, setReset] = useState(0);

  function persist(allowOverwrite = false) {
    if (storageReadFailed.current && !allowOverwrite) return false;
    try {
      writeDemo(savedBoard.current);
      storageReadFailed.current = false;
      setStorageMessage('');
      return true;
    } catch {
      setStorageMessage('Salvataggio non riuscito. Le modifiche restano in memoria.');
      return false;
    }
  }

  useEffect(() => {
    if (initial.status === 'legacy') persist();
    update.current = registerUpdate(() => setUpdateReady(true));
  }, []);

  async function applyUpdate() {
    setReset((value) => value + 1);
    if (!persist()) return;
    try {
      await update.current?.(true);
    } catch {
      setUpdateMessage('Aggiornamento non riuscito. Riprova.');
    }
  }

  function changeBoard(next: CellState[]) {
    savedBoard.current = next;
    setBoard(next);
    persist();
  }

  function resetDemo() {
    if (!window.confirm('Vuoi cancellare tutte le marcature della demo?')) return;
    setReset((value) => value + 1);
    const empty = emptyBoard();
    savedBoard.current = empty;
    setBoard(empty);
    persist(true);
  }

  return (
    <main>
      <h1>Pawzzle</h1>
      <p>
        Un tap per segnare o cancellare. Due tap per un’impronta. Trascina da una casella vuota per
        segnare o da una croce per cancellare.
      </p>
      <Board
        key={reset}
        board={board}
        savedBoard={savedBoard}
        size={SIZE}
        regions={regions}
        label="Griglia dimostrativa 4 per 4"
        onChange={changeBoard}
      />
      <button type="button" onClick={resetDemo}>
        Azzera demo
      </button>
      {storageMessage && <p role="status">{storageMessage}</p>}
      {updateReady && (
        <button type="button" onClick={() => void applyUpdate()}>
          Aggiorna Pawzzle
        </button>
      )}
      {updateMessage && <p role="status">{updateMessage}</p>}
    </main>
  );
}
