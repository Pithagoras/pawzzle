import { useEffect, useRef, useState } from 'react';
import { countPaws, newGame, playTap } from '../application/game';
import type { GameState } from '../application/game';
import type { CellState, Tap } from '../domain/board';
import { INITIAL_LIVES } from '../domain/puzzle';
import type { PuzzleDefinition } from '../domain/puzzle';
import { readGame, writeGame } from '../infrastructure/game-storage';
import { registerUpdate } from '../infrastructure/pwa';
import { Board } from './Board';
import heart from '../assets/heart.svg';
import './style.css';

export function App({ puzzle }: { puzzle: PuzzleDefinition }) {
  const [initial] = useState(() => readGame(puzzle));
  const [game, setGame] = useState(initial.state);
  const latest = useRef(game);
  const board = useRef(game.board);
  const readable = useRef(initial.kind !== 'unreadable');
  const [boardVersion, setBoardVersion] = useState(0);
  const [showMigration, setShowMigration] = useState(initial.kind === 'migrated');
  const [saveMessage, setSaveMessage] = useState(
    initial.kind === 'unreadable'
      ? 'Salvataggio illeggibile. Le modifiche restano in memoria.'
      : '',
  );
  const [updateReady, setUpdateReady] = useState(false);
  const update = useRef<ReturnType<typeof registerUpdate>>(undefined);

  useEffect(() => {
    if (initial.kind === 'migrated') persist(latest.current);
    update.current = registerUpdate(() => setUpdateReady(true));
  }, []);

  function persist(state: GameState) {
    if (!readable.current) return false;
    try {
      writeGame(puzzle.id, state);
      setSaveMessage('');
      return true;
    } catch {
      setSaveMessage('Salvataggio non riuscito. Le modifiche restano in memoria.');
      return false;
    }
  }

  function commit(state: GameState) {
    latest.current = state;
    board.current = state.board;
    setGame(state);
    persist(state);
  }

  function changeBoard(cells: CellState[]) {
    if (latest.current.status !== 'playing') return;
    commit({ ...latest.current, board: cells });
  }

  function tapCell(index: number, tap: Tap) {
    const current = latest.current;
    const next = playTap(puzzle, current, index, tap);
    if (next !== current) commit(next);
  }

  function reset() {
    if (
      latest.current.status === 'playing' &&
      !window.confirm(
        'Vuoi ricominciare il puzzle? Le marcature verranno azzerate e le vite ripristinate.',
      )
    )
      return;
    readable.current = true;
    setBoardVersion((version) => version + 1);
    setShowMigration(false);
    commit(newGame(puzzle.size));
  }

  async function applyUpdate() {
    setBoardVersion((version) => version + 1);
    if (!persist(latest.current)) return;
    try {
      await update.current?.(true);
    } catch {
      setSaveMessage('Aggiornamento non riuscito. Riprova.');
    }
  }

  const paws = countPaws(game.board);
  return (
    <main>
      <h1>Pawzzle</h1>
      <p className="game-instructions">
        Una impronta per riga, colonna e regione. Le impronte non possono toccarsi, nemmeno in
        diagonale. Un tap per una croce, due tap per un’impronta.
      </p>
      <div className="game-stats" aria-label="Contatori">
        <span>
          Impronte{' '}
          <strong>
            {paws}/{puzzle.size}
          </strong>
        </span>
        <span
          className="game-lives"
          role="img"
          aria-label={`Vite residue: ${game.lives} su ${INITIAL_LIVES}`}
        >
          {Array.from({ length: INITIAL_LIVES }, (_, index) => (
            <img key={index} src={heart} alt="" data-spent={index >= game.lives || undefined} />
          ))}
        </span>
      </div>
      <Board
        key={boardVersion}
        board={game.board}
        savedBoard={board}
        size={puzzle.size}
        regions={puzzle.regions}
        label={`Tabellone ${puzzle.size} per ${puzzle.size}`}
        onChange={changeBoard}
        onTap={tapCell}
        gameGrid
        locked={game.status !== 'playing'}
      />
      {game.status === 'won' && <h2 role="status">Puzzle completato!</h2>}
      {game.status === 'lost' && <h2 role="status">Partita persa</h2>}
      <div className="game-actions">
        <button type="button" onClick={reset}>
          Ricomincia
        </button>
        {updateReady && (
          <button type="button" onClick={() => void applyUpdate()}>
            Aggiorna Pawzzle
          </button>
        )}
      </div>
      {showMigration && initial.kind === 'migrated' && (
        <p role="status">
          Salvataggio precedente recuperato con tutte le vite.
          {initial.converted > 0 &&
            ' Le impronte errate sono diventate croci di errore permanenti.'}
        </p>
      )}
      {saveMessage && <p role="status">{saveMessage}</p>}
    </main>
  );
}
