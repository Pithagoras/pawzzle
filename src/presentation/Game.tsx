import { useLayoutEffect, useRef, useState } from 'react';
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
import { findRevealableCells } from '../application/hints';
import type { LogicalHint } from '../application/logical-hint';
import type { CellState, Tap } from '../domain/board';
import { INITIAL_LIVES } from '../domain/puzzle';
import type { PuzzleDefinition } from '../domain/puzzle';
import { Board } from './Board';
import { GameActions } from './GameActions';
import { LogicalHintPanel } from './LogicalHintPanel';
import { OutcomeStats, VictoryDetails } from './Screens';
import type { VictoryDetailsProps } from './Screens';
import heartFull from '../assets/hud/heart-full.svg';
import heartEmpty from '../assets/hud/heart-empty.svg';
import logo from '../assets/brand/logo-positive.svg';
import { completedRegions, RegionMedals } from './RegionMedals';
import './style.css';

interface GameProps {
  reward?: React.ReactNode;
  puzzle: PuzzleDefinition;
  initialGame: GameState;
  initialTrial: TrialState | null;
  onChange: (game: GameState, trial: TrialState | null) => void;
  onReset: () => GameState;
  onHome: () => void;
  onHint: () => GameState | null;
  onLogicalHint: () => LogicalHint | null;
  initialPaidLogicalHint: boolean;
  availableHints: number;
  updateButton: React.ReactNode;
  message: string;
  victory?: VictoryDetailsProps;
}

export function Game({
  puzzle,
  initialGame,
  initialTrial,
  onChange,
  onReset,
  onHome,
  onHint,
  onLogicalHint,
  initialPaidLogicalHint,
  availableHints,
  updateButton,
  message,
  victory,
  reward,
}: GameProps) {
  const [game, setGame] = useState(initialGame);
  const [trial, setTrial] = useState(initialTrial);
  const latest = useRef(game);
  const latestTrial = useRef(trial);
  const board = useRef(trial?.workingBoard ?? game.board);
  const changedSingle = useRef(false);
  const [boardVersion, setBoardVersion] = useState(0);
  const [paidHint, setPaidHint] = useState(initialPaidLogicalHint);
  const [logicalHint, setLogicalHint] = useState<LogicalHint | null>(null);
  const gameScroll = useRef<number | null>(null);
  const [hintMessage, setHintMessage] = useState('');

  useLayoutEffect(() => {
    if (logicalHint) window.scrollTo(0, 0);
    else if (gameScroll.current !== null) {
      window.scrollTo(0, gameScroll.current);
      gameScroll.current = null;
    }
  }, [logicalHint]);

  function invalidateHint() {
    setPaidHint(false);
    setLogicalHint(null);
    setHintMessage('');
  }

  function show(state: GameState, hypothesis: TrialState | null) {
    latest.current = state;
    latestTrial.current = hypothesis;
    board.current = hypothesis?.workingBoard ?? state.board;
    setGame(state);
    setTrial(hypothesis);
  }

  function commit(state: GameState, hypothesis: TrialState | null = null) {
    invalidateHint();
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
    if (current.status !== 'playing') return;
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
    const confirmed = confirmTrial(puzzle, latest.current, hypothesis);
    if (confirmed.status !== 'won') clearInput();
    commit(confirmed);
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
    invalidateHint();
    show(onReset(), null);
  }

  const visibleBoard = trial?.workingBoard ?? game.board;
  const paws = countPaws(visibleBoard);
  const won = game.status === 'won';
  const canReveal =
    !trial &&
    game.status === 'playing' &&
    availableHints > 0 &&
    findRevealableCells(puzzle, game).length > 0;
  function renderBoard(highlights?: { premises: readonly number[]; effects: readonly number[] }) {
    return (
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
        locked={Boolean(highlights) || game.status !== 'playing'}
        hintPremises={highlights && new Set(highlights.premises)}
        hintEffects={highlights && new Set(highlights.effects)}
      />
    );
  }
  return (
    <>
      <main className="game" data-mode={won ? 'won' : trial ? 'trial' : 'normal'}>
        <h1 className="game-logo" aria-hidden={Boolean(logicalHint) || undefined}>
          <img src={logo} alt="Pawzzle" />
        </h1>
        <p className="game-level">Livello {puzzle.level}</p>
        <div className="game-mode" aria-live="polite">
          <span className="game-mode-label" aria-hidden={won || undefined}>
            {trial ? 'MODALITÀ PROVA' : 'MODALITÀ NORMALE'}
          </span>
          {won && (
            <span className="victory-banner">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />
              </svg>
              <strong role="heading" aria-level={2}>
                Ben fatto!
              </strong>
              <span>Livello completato</span>
            </span>
          )}
        </div>
        <div className="game-board-context">
          <p className="game-instructions" aria-hidden={won || undefined}>
            Una impronta per riga, colonna e regione. Le impronte non possono toccarsi, nemmeno in
            diagonale. Un tap per una croce, due tap per un’impronta.
          </p>
          <div className="game-stats" aria-label="Contatori" aria-hidden={won || undefined}>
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
                <img
                  key={index}
                  src={index < game.lives ? heartFull : heartEmpty}
                  alt=""
                  data-spent={index >= game.lives || undefined}
                />
              ))}
            </span>
          </div>
          {won && victory && <OutcomeStats session={victory.session} />}
        </div>
        {logicalHint ? (
          <LogicalHintPanel
            hint={logicalHint}
            size={puzzle.size}
            renderBoard={renderBoard}
            onClose={() => setLogicalHint(null)}
          />
        ) : (
          renderBoard()
        )}
        <RegionMedals size={puzzle.size} mask={completedRegions(game.board, puzzle.regions)} />
        {logicalHint ? null : won ? (
          victory && <VictoryDetails {...victory} />
        ) : (
          <GameActions
            trial={trial !== null}
            canUndo={Boolean(trial?.undoHistory.length)}
            availableHints={availableHints}
            canReveal={canReveal}
            paidHint={paidHint}
            onLogicalHint={() => {
              const hint = onLogicalHint();
              if (!hint) {
                setHintMessage(
                  'Suggerimento logico non disponibile. Il saldo degli aiuti è intatto.',
                );
                return;
              }
              setHintMessage('');
              setPaidHint(true);
              gameScroll.current = window.scrollY;
              setLogicalHint(hint);
            }}
            onTrial={enterTrial}
            onCancel={cancelTrial}
            onUndo={undo}
            onConfirm={confirm}
            onHome={onHome}
            onReset={reset}
            onReveal={() => {
              const revealed = onHint();
              if (!revealed) return;
              invalidateHint();
              if (revealed.status !== 'won') clearInput();
              show(revealed, null);
            }}
            updateButton={updateButton}
          />
        )}
        {message && <p role="status">{message}</p>}
        {hintMessage && <p role="status">{hintMessage}</p>}
      </main>
      {won && reward}
    </>
  );
}
