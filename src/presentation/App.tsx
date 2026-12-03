import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import cross from '../assets/cross.svg';
import paw from '../assets/paw.svg';
import { emptyBoard, nextCell, SIZE } from '../domain/board';
import { contains, crossesCell } from '../application/drag';
import type { Point } from '../application/drag';
import { createGesture } from '../application/gesture-handler';
import { readDemo, writeDemo } from '../infrastructure/demo-storage';
import { registerUpdate } from '../infrastructure/pwa';
import './style.css';

const labels = { empty: 'vuota', cross: 'croce', paw: 'impronta' };
const regions = [0, 0, 1, 1, 0, 2, 1, 1, 0, 2, 2, 3, 2, 2, 3, 3];
const TAP_SLOP = 10;

interface ActivePointer {
  id: number;
  index: number;
  start: Point;
  previous: Point;
  boardBounds: DOMRect;
  cellBounds: DOMRect[];
  readonly dragMode: 'INSERT_CROSS' | 'REMOVE_CROSS' | null;
  dragging: boolean;
}

function pointOf(event: globalThis.PointerEvent): Point {
  return { x: event.clientX, y: event.clientY };
}

export function App() {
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
  const pointer = useRef<ActivePointer | null>(null);
  const [pressedCell, setPressedCell] = useState<number | null>(null);
  const boardElement = useRef<HTMLDivElement>(null);
  const pressed = useRef(new Set<number>());
  const overlappingPointers = useRef(false);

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

  const [gesture] = useState(() =>
    createGesture((index, tap) => {
      const current = savedBoard.current[index];
      const next = nextCell(current, tap);
      if (next === current) return;
      const updated = [...savedBoard.current];
      updated[index] = next;
      savedBoard.current = updated;
      setBoard(updated);
      persist();
    }),
  );

  useEffect(() => {
    const down = (event: globalThis.PointerEvent) => {
      pressed.current.add(event.pointerId);
      if (pressed.current.size > 1) {
        overlappingPointers.current = true;
        pointer.current = null;
        setPressedCell(null);
      }
    };
    const end = (event: globalThis.PointerEvent) => {
      pressed.current.delete(event.pointerId);
      if (pressed.current.size === 0) overlappingPointers.current = false;
      if (pointer.current?.id === event.pointerId) {
        pointer.current = null;
        setPressedCell(null);
      }
    };
    const background = () => {
      pointer.current = null;
      setPressedCell(null);
      pressed.current.clear();
      overlappingPointers.current = false;
      gesture.reset();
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
      gesture.reset();
    };
  }, [gesture]);

  useEffect(() => {
    if (initial.status === 'legacy') persist();
    update.current = registerUpdate(() => setUpdateReady(true));
  }, []);

  function begin(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      overlappingPointers.current ||
      !pressed.current.has(event.pointerId)
    )
      return;
    const element = boardElement.current;
    if (!element) return;
    gesture.press(index);
    const start = pointOf(event.nativeEvent);
    const startCell = savedBoard.current[index];
    pointer.current = {
      id: event.pointerId,
      index,
      start,
      previous: start,
      boardBounds: element.getBoundingClientRect(),
      cellBounds: Array.from(element.children, (cell) => cell.getBoundingClientRect()),
      dragMode:
        startCell === 'empty' ? 'INSERT_CROSS' : startCell === 'cross' ? 'REMOVE_CROSS' : null,
      dragging: false,
    };
    setPressedCell(index);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function trace(event: PointerEvent<HTMLButtonElement>) {
    const active = pointer.current;
    if (active?.id !== event.pointerId) return;

    const samples = event.nativeEvent.getCoalescedEvents?.() ?? [];
    const from = active.dragMode === 'INSERT_CROSS' ? 'empty' : 'cross';
    const to = active.dragMode === 'INSERT_CROSS' ? 'cross' : 'empty';
    let updated: typeof board | undefined;
    for (const sample of [...samples, event.nativeEvent]) {
      const current = pointOf(sample);
      const inside = contains(active.boardBounds, current);
      if (
        !active.dragging &&
        (Math.hypot(current.x - active.start.x, current.y - active.start.y) > TAP_SLOP ||
          (inside &&
            active.cellBounds.some(
              (bounds, index) => index !== active.index && contains(bounds, current),
            )))
      ) {
        setPressedCell(null);
        gesture.reset();
        if (active.dragMode === null) {
          pointer.current = null;
          break;
        }
        active.dragging = true;
      }

      if (active.dragging) {
        active.cellBounds.forEach((bounds, index) => {
          if (
            (updated ?? savedBoard.current)[index] === from &&
            crossesCell(active.previous, current, bounds)
          ) {
            updated ??= [...savedBoard.current];
            updated[index] = to;
          }
        });
        active.previous = current;
      }
      if (!inside) {
        pointer.current = null;
        setPressedCell(null);
        break;
      }
    }

    if (updated) {
      savedBoard.current = updated;
      setBoard(updated);
      persist();
    }
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    trace(event);
    const active = pointer.current;
    if (active?.id !== event.pointerId) return;
    pointer.current = null;
    setPressedCell(null);
    if (!active.dragging && contains(active.cellBounds[active.index], pointOf(event.nativeEvent))) {
      gesture.tap(active.index);
    }
  }

  async function applyUpdate() {
    gesture.reset();
    if (!persist()) return;
    try {
      await update.current?.(true);
    } catch {
      setUpdateMessage('Aggiornamento non riuscito. Riprova.');
    }
  }

  function resetDemo() {
    if (!window.confirm('Vuoi cancellare tutte le marcature della demo?')) return;
    gesture.reset();
    pointer.current = null;
    setPressedCell(null);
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
      <div
        ref={boardElement}
        className="board"
        role="group"
        aria-label="Griglia dimostrativa 4 per 4"
      >
        {board.map((cell, index) => (
          <button
            className={`cell region-${regions[index]}`}
            data-pressed={pressedCell === index || undefined}
            key={index}
            type="button"
            aria-label={`Riga ${Math.floor(index / SIZE) + 1}, colonna ${(index % SIZE) + 1}: ${labels[cell]}`}
            onPointerDown={(event) => begin(event, index)}
            onPointerMove={trace}
            onPointerUp={finish}
            onLostPointerCapture={(event) => {
              if (pointer.current?.id === event.pointerId) {
                pointer.current = null;
                setPressedCell(null);
              }
            }}
            onClick={(event) => {
              const native = event.nativeEvent;
              if (event.detail === 0 && !('pointerType' in native && native.pointerType)) {
                gesture.tap(index);
              }
            }}
          >
            {cell !== 'empty' && (
              <img src={cell === 'cross' ? cross : paw} alt="" draggable={false} />
            )}
          </button>
        ))}
      </div>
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
