import type { HintSuggestion } from '../application/logical-hint';
import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent, RefObject } from 'react';
import cross from '../assets/cross.svg';
import paw from '../assets/paw.svg';
import revealedPaw from '../assets/revealed-paw.svg';
import errorCross from '../assets/error-cross.svg';
import { isPaw, nextCell } from '../domain/board';
import type { CellState, Tap } from '../domain/board';
import { contains, crossesCell } from '../application/drag';
import type { Point } from '../application/drag';
import { createGesture } from '../application/gesture-handler';

const labels = {
  empty: 'vuota',
  cross: 'croce',
  paw: 'impronta',
  'error-cross': 'croce di errore',
  'revealed-paw': 'impronta rivelata',
};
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
  dragChanged: boolean;
}

function pointOf(event: globalThis.PointerEvent): Point {
  return { x: event.clientX, y: event.clientY };
}

interface BoardProps {
  board: CellState[];
  validationMotion?: ReadonlyMap<number, 'stamp' | 'error'>;
  savedBoard: RefObject<CellState[]>;
  size: number;
  regions: readonly number[];
  label: string;
  onChange: (board: CellState[], extendDrag?: boolean, dragSound?: 'insert' | 'remove') => void;
  gameGrid?: boolean;
  openingWave?: boolean;
  onCancelOpening?: () => void;
  onTap?: (index: number, tap: Tap) => void;
  locked?: boolean;
  baseBoard?: readonly CellState[];
  hint?: HintSuggestion;
}

export function Board({
  board,
  validationMotion,
  savedBoard,
  size,
  regions,
  label,
  onChange,
  gameGrid,
  openingWave,
  onCancelOpening,
  onTap,
  locked,
  baseBoard,
  hint,
}: BoardProps) {
  const pointer = useRef<ActivePointer | null>(null);
  const [pressedCell, setPressedCell] = useState<number | null>(null);
  const boardElement = useRef<HTMLDivElement>(null);
  const cancelOpening = useRef(onCancelOpening);
  useEffect(() => {
    cancelOpening.current = onCancelOpening;
  }, [onCancelOpening]);
  const pressed = useRef(new Set<number>());
  const overlappingPointers = useRef(false);

  const [gesture] = useState(() =>
    createGesture((index, tap) => {
      if (onTap) {
        onTap(index, tap);
        return;
      }
      const current = savedBoard.current[index];
      const next = nextCell(current, tap);
      if (next === current) return;
      const updated = [...savedBoard.current];
      updated[index] = next;
      onChange(updated);
    }),
  );

  useLayoutEffect(() => {
    if (!hint) return;
    pointer.current = null;
    setPressedCell(null);
    gesture.reset();
  }, [hint, gesture]);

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
      if (boardElement.current?.hasAttribute('data-opening-wave')) cancelOpening.current?.();
    };
    const visibility = () => {
      if (document.hidden) background();
    };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motionChange = () => {
      if (boardElement.current?.hasAttribute('data-opening-wave')) cancelOpening.current?.();
    };
    reducedMotion.addEventListener('change', motionChange);
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    window.addEventListener('pagehide', background);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      reducedMotion.removeEventListener('change', motionChange);
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      window.removeEventListener('pagehide', background);
      document.removeEventListener('visibilitychange', visibility);
      gesture.reset();
    };
  }, [gesture]);

  function begin(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (
      locked ||
      !event.isPrimary ||
      event.button !== 0 ||
      overlappingPointers.current ||
      !pressed.current.has(event.pointerId)
    )
      return;
    const element = boardElement.current;
    if (!element) return;
    if (openingWave) onCancelOpening?.();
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
      dragChanged: false,
    };
    setPressedCell(index);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function trace(event: PointerEvent<HTMLButtonElement>) {
    if (locked) return;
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
      const extendDrag = active.dragChanged;
      active.dragChanged = true;
      onChange(updated, extendDrag, to === 'cross' ? 'insert' : 'remove');
    }
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    if (locked) return;
    trace(event);
    const active = pointer.current;
    if (active?.id !== event.pointerId) return;
    pointer.current = null;
    setPressedCell(null);
    if (!active.dragging && contains(active.cellBounds[active.index], pointOf(event.nativeEvent))) {
      gesture.tap(active.index);
    }
  }

  const grid = (
    <div
      ref={boardElement}
      className="board"
      data-consulting={hint ? true : undefined}
      role="group"
      aria-label={label}
      style={{ '--size': size } as CSSProperties}
      data-game-grid={gameGrid || undefined}
      data-opening-wave={openingWave || undefined}
      onAnimationEnd={(event) => {
        if (
          event.animationName === 'opening-wave' &&
          event.target === boardElement.current?.lastElementChild
        ) {
          onCancelOpening?.();
        }
      }}
    >
      {board.map((cell, index) => (
        <button
          className={`cell region-${regions[index]}`}
          data-region={regions[index]}
          style={
            openingWave
              ? ({
                  '--wave-delay': `${(460 * (Math.floor(index / size) + (index % size))) / (2 * (size - 1))}ms`,
                } as CSSProperties)
              : undefined
          }
          data-motion={validationMotion?.get(index)}
          data-hint-role={
            hint &&
            (hint.actions.includes(index)
              ? 'effect'
              : hint.candidates.includes(index)
                ? 'candidate'
                : hint.premises.includes(index) || hint.directSupport?.paw === index
                  ? 'premise'
                  : hint.represented.includes(index)
                    ? 'represented'
                    : undefined)
          }
          data-hint-action={hint?.actions.includes(index) ? hint.action : undefined}
          disabled={locked}
          data-pressed={pressedCell === index || undefined}
          data-hypothesis={baseBoard && baseBoard[index] !== cell ? true : undefined}
          key={index}
          type="button"
          aria-label={`Riga ${Math.floor(index / size) + 1}, colonna ${(index % size) + 1}: ${labels[cell]}${baseBoard && baseBoard[index] !== cell ? ' (ipotesi)' : ''}`}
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
            if (locked) return;
            const native = event.nativeEvent;
            if (event.detail === 0 && !('pointerType' in native && native.pointerType)) {
              if (openingWave) onCancelOpening?.();
              gesture.tap(index);
            }
          }}
        >
          {cell !== 'empty' && (
            <img
              src={
                cell === 'revealed-paw'
                  ? revealedPaw
                  : isPaw(cell)
                    ? paw
                    : cell === 'error-cross'
                      ? errorCross
                      : cross
              }
              alt=""
              draggable={false}
            />
          )}
        </button>
      ))}
    </div>
  );
  return gameGrid ? <div className="board-frame">{grid}</div> : grid;
}
