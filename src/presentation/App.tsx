import { useEffect, useRef, useState } from 'react';
import { countPaws, newGame, playTap } from '../application/game';
import type { GameState } from '../application/game';
import {
  changeTrialBoard,
  confirmTrial,
  startTrial,
  tapTrial,
  undoTrial,
} from '../application/trial';
import type { TrialState } from '../application/trial';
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
  const [trial, setTrial] = useState(initial.trial);
  const latest = useRef(game);
  const latestTrial = useRef(trial);
  const board = useRef(trial?.workingBoard ?? game.board);
  const changedSingle = useRef(false);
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
    if (initial.kind === 'migrated') persist(latest.current, latestTrial.current);
    update.current = registerUpdate(() => setUpdateReady(true));
  }, []);

  function persist(state: GameState, hypothesis: TrialState | null) {
    if (!readable.current) return false;
    try {
      writeGame(puzzle.id, state, hypothesis);
      setSaveMessage('');
      return true;
    } catch {
      setSaveMessage('Salvataggio non riuscito. Le modifiche restano in memoria.');
      return false;
    }
  }

  function commit(state: GameState, hypothesis: TrialState | null = null) {
    latest.current = state;
    latestTrial.current = hypothesis;
    board.current = hypothesis?.workingBoard ?? state.board;
    setGame(state);
    setTrial(hypothesis);
    persist(state, hypothesis);
  }

  function changeBoard(cells: CellState[], extendDrag = false) {
    if (latest.current.status !== 'playing') return;
    const hypothesis = latestTrial.current;
    if (hypothesis) {
      changedSingle.current = false;
      commit(latest.current, changeTrialBoard(hypothesis, cells, extendDrag));
      return;
    }
    commit({ ...latest.current, board: cells });
  }

  function tapCell(index: number, tap: Tap) {
    const current = latest.current;
    const hypothesis = latestTrial.current;
    if (hypothesis) {
      const next = tapTrial(hypothesis, index, tap, tap === 'double' && changedSingle.current);
      changedSingle.current = tap === 'single' && next !== hypothesis;
      if (next !== hypothesis) commit(current, next);
      return;
    }
    const next = playTap(puzzle, current, index, tap);
    if (next !== current) commit(next);
  }

  function clearInput() {
    changedSingle.current = false;
    setBoardVersion((version) => version + 1);
  }

  function enterTrial() {
    if (latestTrial.current) return;
    const next = startTrial(latest.current);
    if (!next) return;
    clearInput();
    commit(latest.current, next);
  }

  function cancelTrial() {
    if (!latestTrial.current) return;
    clearInput();
    commit(latest.current);
  }

  function undo() {
    const hypothesis = latestTrial.current;
    if (!hypothesis) return;
    const next = undoTrial(hypothesis);
    if (next === hypothesis) return;
    clearInput();
    commit(latest.current, next);
  }

  function confirm() {
    const hypothesis = latestTrial.current;
    if (!hypothesis) return;
    clearInput();
    commit(confirmTrial(puzzle, latest.current, hypothesis));
  }

  function reset() {
    if (latestTrial.current) return;
    if (
      latest.current.status === 'playing' &&
      !window.confirm(
        'Vuoi ricominciare il puzzle? Le marcature verranno azzerate e le vite ripristinate.',
      )
    )
      return;
    readable.current = true;
    clearInput();
    setShowMigration(false);
    commit(newGame(puzzle.size));
  }

  async function applyUpdate() {
    clearInput();
    if (!persist(latest.current, latestTrial.current)) return;
    try {
      await update.current?.(true);
    } catch {
      setSaveMessage('Aggiornamento non riuscito. Riprova.');
    }
  }

  const visibleBoard = trial?.workingBoard ?? game.board;
  const paws = countPaws(visibleBoard);
  return (
    <main className="game" data-mode={trial ? 'trial' : 'normal'}>
      <h1>Pawzzle</h1>
      <p className="game-level">Livello {puzzle.level}</p>
      <p className="game-mode" aria-live="polite">
        {trial ? 'MODALITÀ PROVA' : 'MODALITÀ NORMALE'}
      </p>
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
        board={visibleBoard}
        baseBoard={trial ? game.board : undefined}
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
        {trial ? (
          <>
            <button type="button" onClick={cancelTrial}>
              Annulla
            </button>
            <button type="button" onClick={undo} disabled={trial.undoHistory.length === 0}>
              Undo
            </button>
            <button type="button" onClick={confirm}>
              Conferma
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={enterTrial} disabled={game.status !== 'playing'}>
              Prova
            </button>
            <button type="button" onClick={reset}>
              Ricomincia
            </button>
          </>
        )}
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
