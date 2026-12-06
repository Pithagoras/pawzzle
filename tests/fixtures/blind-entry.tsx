import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { FormEvent } from 'react';
import { newGame, playTap } from '../../src/application/game';
import type { GameState } from '../../src/application/game';
import type { CellState, Tap } from '../../src/domain/board';
import type { PuzzleDefinition } from '../../src/domain/puzzle';
import { Board } from '../../src/presentation/Board';

interface TrialPuzzle extends PuzzleDefinition {
  code: string;
}
interface Ratings {
  difficulty: number;
  reasoning: number;
  satisfaction: number;
  fun: number;
}
interface Result extends Ratings {
  code: string;
  observations: string;
  activeMs: number;
  completed: boolean;
  abandoned: boolean;
  outcome: GameState['status'];
  errors: number;
  resets: number;
}

const dataElement = document.querySelector('#trial-puzzles')!;
const puzzles: TrialPuzzle[] = JSON.parse(dataElement.textContent!);
const root = document.querySelector('#trial-root')!;
const key = 'pawzzle.f57d.blind.v1';
const ratings = [
  ['difficulty', 'Difficoltà percepita'],
  ['reasoning', 'Quanto hai dovuto fermarti a ragionare'],
  ['satisfaction', 'Soddisfazione delle deduzioni'],
  ['fun', 'Divertimento complessivo'],
] as const;

function loadResults(): Result[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(saved) || saved.length > puzzles.length) return [];
    return saved.every(
      (item, index) =>
        item?.code === puzzles[index].code &&
        ratings.every(
          ([field]) => Number.isInteger(item[field]) && item[field] >= 1 && item[field] <= 5,
        ),
    )
      ? saved
      : [];
  } catch {
    return [];
  }
}

function exportResults(results: Result[], experience: string) {
  const blob = new Blob(
    [JSON.stringify({ version: 1, trial: 'F5.7d.1', experience, results }, null, 2)],
    { type: 'application/json' },
  );
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pawzzle-collaudo-f57d.json';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Attempt({
  puzzle,
  index,
  submit,
}: {
  puzzle: TrialPuzzle;
  index: number;
  submit: (result: Result) => void;
}) {
  const [game, setGame] = useState(() => newGame(puzzle.size));
  const live = useRef(game);
  const board = useRef(game.board);
  const [attempt, setAttempt] = useState(0);
  const mistakes = useRef(0);
  const elapsed = useRef(0);
  const started = useRef<number | null>(null);
  const sent = useRef(false);
  const [rating, setRating] = useState(false);
  const ratingRef = useRef(false);
  function stop() {
    if (started.current !== null) elapsed.current += performance.now() - started.current;
    started.current = null;
  }
  function resume() {
    if (
      started.current === null &&
      !document.hidden &&
      !ratingRef.current &&
      live.current.status === 'playing'
    )
      started.current = performance.now();
  }
  useEffect(() => {
    function visibility() {
      if (document.hidden) stop();
      else resume();
    }
    resume();
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', stop);
    window.addEventListener('pageshow', resume);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', stop);
      window.removeEventListener('pageshow', resume);
    };
  }, []);
  function update(next: GameState) {
    live.current = next;
    board.current = next.board;
    if (next.status !== 'playing') stop();
    setGame(next);
  }
  function tap(cell: number, kind: Tap) {
    if (!ratingRef.current) update(playTap(puzzle, live.current, cell, kind));
  }
  function change(cells: CellState[]) {
    if (!ratingRef.current && live.current.status === 'playing')
      update({ ...live.current, board: cells });
  }
  function reset() {
    if (ratingRef.current || live.current.status === 'won') return;
    mistakes.current += live.current.errors;
    update(newGame(puzzle.size));
    resume();
    setAttempt((n) => n + 1);
  }
  function review() {
    ratingRef.current = true;
    stop();
    setRating(true);
  }
  function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sent.current) return;
    const form = new FormData(event.currentTarget);
    const scores = Object.fromEntries(
      ratings.map(([field]) => [field, Number(form.get(field))]),
    ) as unknown as Ratings;
    if (
      ratings.some(([key]) => !Number.isInteger(scores[key]) || scores[key] < 1 || scores[key] > 5)
    )
      return;
    sent.current = true;
    const status = live.current.status;
    submit({
      ...scores,
      code: puzzle.code,
      observations: String(form.get('observations') ?? ''),
      completed: status === 'won',
      abandoned: status !== 'won',
      outcome: status,
      errors: mistakes.current + live.current.errors,
      resets: attempt,
      activeMs: Math.round(elapsed.current),
    });
  }
  return (
    <>
      <h2>
        Puzzle {index + 1} di {puzzles.length} · {puzzle.size}×{puzzle.size}
      </h2>
      <p role="status">
        {game.status === 'won'
          ? 'Puzzle completato'
          : game.status === 'lost'
            ? 'Vite esaurite'
            : `Vite: ${game.lives} · Errori: ${mistakes.current + game.errors}`}
      </p>
      <Board
        key={attempt}
        board={game.board}
        savedBoard={board}
        size={puzzle.size}
        regions={puzzle.regions}
        label={`Tabellone ${puzzle.code}`}
        onChange={change}
        onTap={tap}
        gameGrid
        locked={rating || game.status !== 'playing'}
      />
      {rating ? (
        <form aria-label="Valutazione del puzzle" onSubmit={finish}>
          <p>Indica un valore da 1 (minimo) a 5 (massimo).</p>
          {ratings.map(([name, label]) => (
            <label key={name}>
              {label}
              <select name={name} defaultValue="" required>
                <option value="" disabled>
                  Seleziona
                </option>
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <label>
            Osservazioni facoltative
            <textarea name="observations" rows={3} />
          </label>
          <div className="controls">
            <button
              type="button"
              onClick={() => {
                ratingRef.current = false;
                setRating(false);
                resume();
              }}
            >
              Torna al tabellone
            </button>
            <button type="submit">Salva e prosegui</button>
          </div>
        </form>
      ) : (
        <div className="controls">
          {game.status !== 'won' && (
            <button type="button" onClick={reset}>
              Ricomincia puzzle
            </button>
          )}
          <button type="button" onClick={review}>
            {game.status === 'won' ? 'Valuta il puzzle' : 'Valuta e passa oltre'}
          </button>
        </div>
      )}
    </>
  );
}

function Trial() {
  const [results, setResults] = useState(loadResults);
  const [experience, setExperience] = useState('non indicata');
  const [storageError, setStorageError] = useState(false);
  const puzzle = puzzles[results.length];
  function save(result: Result) {
    const next = [...results, result];
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setStorageError(true);
    }
    setResults(next);
    window.scrollTo(0, 0);
  }
  return (
    <main>
      <h1>Collaudo Pawzzle</h1>
      <details>
        <summary>Come giocare</summary>
        <p>
          Trova una sola impronta per riga, colonna e regione. Due impronte non possono toccarsi,
          nemmeno in diagonale.
        </p>
        <p>
          Un tap alterna croce e cella vuota. Due tap rapidi inseriscono un’impronta. Trascina da
          una cella vuota o da una croce per aggiungere o togliere croci.
        </p>
      </details>
      {puzzle ? (
        <Attempt key={puzzle.code} puzzle={puzzle} index={results.length} submit={save} />
      ) : (
        <h2>Collaudo completato</h2>
      )}
      <footer>
        {storageError && (
          <p role="status">
            Salvataggio locale non disponibile. Esporta i risultati prima di chiudere.
          </p>
        )}
        <label>
          Esperienza con puzzle di questo tipo
          <select value={experience} onChange={(event) => setExperience(event.currentTarget.value)}>
            <option>non indicata</option>
            <option>principiante</option>
            <option>intermedia</option>
            <option>esperta</option>
          </select>
        </label>
        <button
          type="button"
          disabled={!results.length}
          onClick={() => exportResults(results, experience)}
        >
          Esporta risultati JSON
        </button>
      </footer>
    </main>
  );
}

createRoot(root).render(<Trial />);
