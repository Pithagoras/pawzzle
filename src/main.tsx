import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import cross from './assets/cross.svg';
import paw from './assets/paw.svg';
import { loadBoard, nextCell, SIZE, STORAGE_KEY } from './board';
import { createGesture } from './gesture';
import './style.css';

const labels = { empty: 'vuota', cross: 'croce', paw: 'impronta' };
const regions = [0, 0, 1, 1, 0, 2, 1, 1, 0, 2, 2, 3, 2, 2, 3, 3];
const TAP_SLOP = 10;

function readDemo() {
  try {
    return { board: loadBoard(localStorage.getItem(STORAGE_KEY)), readFailed: false };
  } catch {
    return { board: loadBoard(null), readFailed: true };
  }
}

function App() {
  const [initial] = useState(readDemo);
  const [board, setBoard] = useState(initial.board);
  const savedBoard = useRef(board);
  const [storageMessage, setStorageMessage] = useState(
    initial.readFailed ? 'Impossibile leggere il salvataggio. Le modifiche restano in memoria.' : '',
  );
  const [updateReady, setUpdateReady] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');
  const update = useRef<ReturnType<typeof registerSW> | null>(null);
  const pointer = useRef<{ id: number; index: number; x: number; y: number } | null>(null);
  const pressed = useRef(new Set<number>());
  const overlappingPointers = useRef(false);

  function persist() {
    if (initial.readFailed) return false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedBoard.current));
      setStorageMessage('');
      return true;
    } catch {
      setStorageMessage('Salvataggio non riuscito. Le modifiche restano in memoria.');
      return false;
    }
  }

  const [gesture] = useState(() => createGesture((index, tap) => {
    const updated = [...savedBoard.current];
    updated[index] = nextCell(updated[index], tap);
    savedBoard.current = updated;
    setBoard(updated);
    persist();
  }));

  useEffect(() => {
    const down = (event: globalThis.PointerEvent) => {
      pressed.current.add(event.pointerId);
      if (pressed.current.size > 1) {
        overlappingPointers.current = true;
        pointer.current = null;
      }
    };
    const end = (event: globalThis.PointerEvent) => {
      pressed.current.delete(event.pointerId);
      if (pressed.current.size === 0) overlappingPointers.current = false;
      if (pointer.current?.id === event.pointerId) pointer.current = null;
    };
    const background = () => {
      pointer.current = null;
      pressed.current.clear();
      overlappingPointers.current = false;
      gesture.flush();
    };
    const visibility = () => {
      if (document.hidden) background();
    };
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    window.addEventListener('pagehide', background);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      window.removeEventListener('pagehide', background);
      document.removeEventListener('visibilitychange', visibility);
      gesture.cancel();
    };
  }, [gesture]);

  useEffect(() => {
    if (import.meta.env.PROD) {
      update.current = registerSW({ onNeedRefresh: () => setUpdateReady(true) });
    }
  }, []);

  function begin(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (!event.isPrimary || event.button !== 0 || overlappingPointers.current ||
      !pressed.current.has(event.pointerId)) return;
    pointer.current = { id: event.pointerId, index, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moved(event: PointerEvent<HTMLButtonElement>) {
    const active = pointer.current;
    if (active?.id === event.pointerId &&
      Math.hypot(event.clientX - active.x, event.clientY - active.y) > TAP_SLOP) {
      pointer.current = null;
    }
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    moved(event);
    const active = pointer.current;
    if (active?.id !== event.pointerId) return;
    pointer.current = null;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX >= bounds.left && event.clientX < bounds.right &&
      event.clientY >= bounds.top && event.clientY < bounds.bottom) {
      gesture.tap(active.index);
    }
  }

  async function applyUpdate() {
    gesture.flush();
    if (!persist()) return;
    try {
      await update.current?.(true);
    } catch {
      setUpdateMessage('Aggiornamento non riuscito. Riprova.');
    }
  }

  return (
    <main>
      <h1>Pawzzle</h1>
      <p>Un tap per segnare o cancellare. Due tap per lasciare un’impronta.</p>
      <div className="board" role="group" aria-label="Griglia dimostrativa 4 per 4">
        {board.map((cell, index) => (
          <button
            className={`cell region-${regions[index]}`}
            key={index}
            type="button"
            aria-label={`Riga ${Math.floor(index / SIZE) + 1}, colonna ${index % SIZE + 1}: ${labels[cell]}`}
            onPointerDown={(event) => begin(event, index)}
            onPointerMove={moved}
            onPointerUp={finish}
            onLostPointerCapture={(event) => {
              if (pointer.current?.id === event.pointerId) pointer.current = null;
            }}
            onClick={(event) => {
              const native = event.nativeEvent;
              if (event.detail === 0 && !('pointerType' in native && native.pointerType)) {
                gesture.tap(index);
              }
            }}
          >
            {cell !== 'empty' && <img src={cell === 'cross' ? cross : paw} alt="" draggable={false} />}
          </button>
        ))}
      </div>
      {storageMessage && <p role="status">{storageMessage}</p>}
      {updateReady && <button type="button" onClick={() => void applyUpdate()}>Aggiorna Pawzzle</button>}
      {updateMessage && <p role="status">{updateMessage}</p>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
