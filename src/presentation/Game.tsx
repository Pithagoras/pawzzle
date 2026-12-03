import { useRef, useState } from 'react';
import { countPaws, playTap } from '../application/game';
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
import { Board } from './Board';
import heart from '../assets/heart.svg';
import './style.css';

interface GameProps {
  puzzle: PuzzleDefinition;
  initialGame: GameState;
  initialTrial: TrialState | null;
  onChange: (game: GameState, trial: TrialState | null) => void;
  onReset: () => GameState;
  onHome: () => void;
  updateButton: React.ReactNode;
  message: string;
}

export function Game({
  puzzle,
  initialGame,
  initialTrial,
  onChange,
  onReset,
  onHome,
  updateButton,
  message,
}: GameProps) {
  const [game, setGame] = useState(initialGame);
  const [trial, setTrial] = useState(initialTrial);
  const latest = useRef(game);
  const latestTrial = useRef(trial);
  const board = useRef(trial?.workingBoard ?? game.board);
  const changedSingle = useRef(false);
  const [boardVersion, setBoardVersion] = useState(0);

  function show(state: GameState, hypothesis: TrialState | null) {
    latest.current = state;
    latestTrial.current = hypothesis;
    board.current = hypothesis?.workingBoard ?? state.board;
    setGame(state);
    setTrial(hypothesis);
  }

  function commit(state: GameState, hypothesis: TrialState | null = null) {
    show(state, hypothesis);
    onChange(state, hypothesis);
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
    clearInput();
    show(onReset(), null);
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
        <button type="button" onClick={onHome}>
          Home
        </button>
        {updateButton}
      </div>
      {message && <p role="status">{message}</p>}
    </main>
  );
}
