import { useEffect, useRef, useState } from 'react';
import { newGame, pawIndices, verifyGame } from '../application/game';
import type { GameState } from '../application/game';
import type { CellState } from '../domain/board';
import type { PuzzleDefinition } from '../domain/puzzle';
import { readGame, writeGame } from '../infrastructure/game-storage';
import { registerUpdate } from '../infrastructure/pwa';
import { Board } from './Board';
import './style.css';

export function App({ puzzle }: { puzzle: PuzzleDefinition }) {
  const [initial] = useState(() => readGame(puzzle));
  const [game, setGame] = useState(initial.state);
  const latest = useRef(game);
  const board = useRef(game.board);
  const readable = useRef(initial.readable);
  const [boardVersion, setBoardVersion] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [saveMessage, setSaveMessage] = useState(
    initial.readable ? '' : 'Salvataggio illeggibile. Le modifiche restano in memoria.',
  );
  const [updateReady, setUpdateReady] = useState(false);
  const update = useRef<ReturnType<typeof registerUpdate>>(undefined);

  useEffect(() => {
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
    if (latest.current.completed) return;
    setFeedback('');
    commit({ ...latest.current, board: cells });
  }

  function verify() {
    const current = latest.current;
    if (current.completed || pawIndices(current.board).length !== puzzle.size) return;
    const next = verifyGame(puzzle, current);
    setBoardVersion((version) => version + 1);
    if (next !== current) commit(next);
    setFeedback(next.completed ? '' : 'La disposizione non è corretta.');
  }

  function reset() {
    if (
      !window.confirm('Vuoi ricominciare il puzzle? Le marcature e gli errori verranno azzerati.')
    )
      return;
    readable.current = true;
    setBoardVersion((version) => version + 1);
    setFeedback('');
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

  const paws = pawIndices(game.board).length;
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
        <span>
          Errori <strong>{game.errors}</strong>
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
        outlined
        locked={game.completed}
      />
      {game.completed && <h2 role="status">Puzzle completato!</h2>}
      {feedback && <p role="status">{feedback}</p>}
      <div className="game-actions">
        <button type="button" onClick={verify} disabled={game.completed || paws !== puzzle.size}>
          Verifica
        </button>
        <button type="button" onClick={reset}>
          Ricomincia
        </button>
        {updateReady && (
          <button type="button" onClick={() => void applyUpdate()}>
            Aggiorna Pawzzle
          </button>
        )}
      </div>
      {saveMessage && <p role="status">{saveMessage}</p>}
    </main>
  );
}
