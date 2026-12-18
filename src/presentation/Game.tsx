import { scoreResult, maxMultiplier } from '../domain/score';
import { useLayoutEffect, useRef, useState } from 'react';
import { playTap } from '../application/game';
import type { GameState } from '../application/game';
import {
  changeTrialBoard,
  confirmTrial,
  startTrial,
  tapTrial,
  undoTrial,
} from '../application/trial';
import type { TrialState } from '../application/trial';
import { canUseHint, findRevealableCells } from '../application/hints';
import { explainHint, type Explanation } from './spotlight';
import type { LogicalHint } from '../application/logical-hint';
import type { CellState, Tap } from '../domain/board';
import { isPaw } from '../domain/board';
import type { Sound } from '../infrastructure/game-audio';
import { INITIAL_LIVES } from '../domain/puzzle';
import type { PuzzleDefinition } from '../domain/puzzle';
import { Board } from './Board';
import { GameActions } from './GameActions';
import { LogicalHintPanel } from './LogicalHintPanel';
import { OutcomeDetails, OutcomeStats } from './Screens';
import type { OutcomeDetailsProps } from './Screens';
import heartFull from '../assets/hud/heart-full.svg';
import heartEmpty from '../assets/hud/heart-empty.svg';
import heartEmptyNormal from '../assets/hud/heart-empty-normal.svg';
import homeIcon from '../assets/commands/home.svg';
import logo from '../assets/brand/logo-positive.svg';
import { completedRegions, RegionMedals } from './RegionMedals';
import './style.css';

interface GameProps {
  multiplier: number;
  reward?: React.ReactNode;
  microanimations?: boolean;
  puzzle: PuzzleDefinition;
  initialOpeningWave: boolean;
  initialGame: GameState;
  initialTrial: TrialState | null;
  onFeedback: (sound: Sound, drag?: boolean, hapticOnly?: boolean) => void;
  onChange: (game: GameState, trial: TrialState | null) => void;
  onReset: () => void;
  onHome: () => void;
  onHint: () => GameState | null;
  onLogicalHint: () => Pick<LogicalHint, 'suggestion'> | null;
  initialPaidLogicalHint: boolean;
  availableHints: number;
  updateButton: React.ReactNode;
  message: string;
  outcome?: OutcomeDetailsProps;
}

export function Game({
  multiplier,
  puzzle,
  initialOpeningWave,
  initialGame,
  initialTrial,
  onChange,
  onFeedback,
  onReset,
  onHome,
  onHint,
  onLogicalHint,
  initialPaidLogicalHint,
  availableHints,
  updateButton,
  message,
  outcome,
  reward,
  microanimations = false,
}: GameProps) {
  const [validation, setValidation] = useState<{
    cells: ReadonlyMap<number, 'stamp' | 'error'>;
    regions: number;
    hearts: number;
    won: boolean;
  }>();
  const [openingWave, setOpeningWave] = useState(initialOpeningWave);
  const [game, setGame] = useState(initialGame);
  const [trial, setTrial] = useState(initialTrial);
  const latest = useRef(game);
  const latestTrial = useRef(trial);
  const board = useRef(trial?.workingBoard ?? game.board);
  const changedSingle = useRef(false);
  const [boardVersion, setBoardVersion] = useState(0);
  const [paidHint, setPaidHint] = useState(initialPaidLogicalHint);
  const [logicalHint, setLogicalHint] = useState<Explanation | null>(null);
  const restoringHelp = useRef(false);
  const [hintMessage, setHintMessage] = useState('');

  useLayoutEffect(() => {
    if (!logicalHint && restoringHelp.current) {
      document
        .querySelector<HTMLButtonElement>('.game-actions button[aria-label^="Aiuto"]')
        ?.focus({ preventScroll: true });
    }
    restoringHelp.current = Boolean(logicalHint);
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

  function animateValidation(next: GameState) {
    if (!microanimations) return;
    const previous = latest.current;
    const cells = new Map<number, 'stamp' | 'error'>();
    let regions = 0;
    let hearts = 0;
    next.board.forEach((cell, index) => {
      if (cell === previous.board[index]) return;
      if (isPaw(cell)) {
        cells.set(index, 'stamp');
        regions |= 1 << puzzle.regions[index];
      }
      if (cell === 'error-cross') cells.set(index, 'error');
    });
    for (let index = next.lives; index < previous.lives; index++) hearts |= 1 << index;
    if (cells.size || hearts || next.status === 'won') {
      setValidation({ cells, regions, hearts, won: next.status === 'won' });
    }
  }

  function changeBoard(cells: CellState[], extendDrag = false, dragSound?: 'insert' | 'remove') {
    if (latest.current.status !== 'playing') return;
    const hypothesis = latestTrial.current;
    if (hypothesis) {
      changedSingle.current = false;
      commit(latest.current, changeTrialBoard(hypothesis, cells, extendDrag));
    } else {
      commit({ ...latest.current, board: cells });
    }
    if (dragSound) onFeedback(dragSound, extendDrag);
  }

  function tapCell(index: number, tap: Tap) {
    const current = latest.current;
    if (current.status !== 'playing') return;
    const hypothesis = latestTrial.current;
    if (hypothesis) {
      const next = tapTrial(hypothesis, index, tap, tap === 'double' && changedSingle.current);
      changedSingle.current = tap === 'single' && next !== hypothesis;
      if (next !== hypothesis) {
        commit(current, next);
        if (tap === 'single') {
          onFeedback(next.workingBoard[index] === 'cross' ? 'insert' : 'remove');
        }
      }
      return;
    }
    const next = playTap(puzzle, current, index, tap);
    if (next !== current) {
      if (tap === 'double') animateValidation(next);
      commit(next);
      if (tap === 'single') onFeedback(next.board[index] === 'cross' ? 'insert' : 'remove');
      else
        onFeedback(
          next.board[index] === 'error-cross' ? 'error' : 'paw',
          undefined,
          next.status === 'won',
        );
    }
  }

  function clearInput() {
    setOpeningWave(false);
    changedSingle.current = false;
    setValidation(undefined);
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
    const previous = latest.current;
    const confirmed = confirmTrial(puzzle, previous, hypothesis);
    if (confirmed.status !== 'won') clearInput();
    animateValidation(confirmed);
    commit(confirmed);
    if (confirmed.lives < previous.lives && confirmed.status !== 'won') onFeedback('life');
    else if (confirmed.board.some((cell, index) => isPaw(cell) && !isPaw(previous.board[index]))) {
      onFeedback('paw', undefined, confirmed.status === 'won');
    }
  }

  const visibleBoard = trial?.workingBoard ?? game.board;
  const lost = game.status === 'lost';
  const won = game.status === 'won';
  const award = won ? scoreResult('won', game.lives, multiplier) : undefined;
  const canReveal =
    !trial &&
    game.status === 'playing' &&
    canUseHint(availableHints) &&
    findRevealableCells(puzzle, game).length > 0;
  function renderBoard() {
    return (
      <Board
        key={boardVersion}
        board={visibleBoard}
        openingWave={microanimations && openingWave && !logicalHint && !trial && !won && !lost}
        onCancelOpening={() => setOpeningWave(false)}
        validationMotion={validation?.cells}
        baseBoard={trial ? game.board : undefined}
        savedBoard={board}
        size={puzzle.size}
        regions={puzzle.regions}
        label={`Tabellone ${puzzle.size} per ${puzzle.size}`}
        onChange={changeBoard}
        onTap={tapCell}
        gameGrid
        locked={Boolean(logicalHint) || game.status !== 'playing'}
        hint={logicalHint ?? undefined}
      />
    );
  }
  const difficulty =
    puzzle.difficulty === 'BEGINNER'
      ? 'EASY'
      : puzzle.difficulty === 'MEDIUM'
        ? 'NORMAL'
        : puzzle.difficulty;
  return (
    <>
      <main className="game" data-mode={won ? 'won' : lost ? 'lost' : trial ? 'trial' : 'normal'}>
        <header className="game-header">
          <button
            type="button"
            className="game-home"
            aria-label="Home"
            disabled={Boolean(logicalHint)}
            onClick={onHome}
          >
            <img src={homeIcon} alt="" />
          </button>
          <h1 className="game-logo">
            <img src={logo} alt="Pawzzle" />
          </h1>
          <p className="game-level">
            <span>Livello {puzzle.level}</span>
            <span className="difficulty" data-difficulty={difficulty}>
              {difficulty}
            </span>
          </p>
        </header>
        <div
          className="game-mode"
          aria-live="polite"
          data-motion={validation?.won ? 'victory' : undefined}
        >
          {won || lost ? (
            <span className="game-mode-label">
              <strong role="heading" aria-level={2}>
                {won ? 'Ben fatto!' : 'Vite esaurite'}
              </strong>
              {won && <span className="victory-caption">Livello completato</span>}
              {lost && multiplier > 1 && (
                <span className="score-reset">Moltiplicatore tornato a ×1</span>
              )}
            </span>
          ) : (
            <span className="game-mode-label">{trial ? 'MODALITÀ PROVA' : 'MODALITÀ NORMALE'}</span>
          )}
          {award && (
            <span className="score-award">
              <span className="score-formula">
                <span
                  role="img"
                  aria-label={game.lives === 1 ? '1 vita residua' : game.lives + ' vite residue'}
                >
                  {Array.from({ length: game.lives }, (_, i) => (
                    <img src={heartFull} alt="" key={i} />
                  ))}
                </span>
                × {multiplier} ={' '}
                <b>
                  +{award.points} {award.points === 1 ? 'punto' : 'punti'}
                </b>
              </span>
              <span className="score-next" data-max={award.nextMultiplier === maxMultiplier}>
                {award.nextMultiplier === maxMultiplier
                  ? 'Moltiplicatore massimo'
                  : 'Moltiplicatore'}{' '}
                ×{award.nextMultiplier}
              </span>
            </span>
          )}
          {!won && (
            <span
              className="game-lives"
              role="img"
              aria-label={`Vite residue: ${game.lives} su ${INITIAL_LIVES}`}
            >
              {Array.from({ length: INITIAL_LIVES }, (_, index) => (
                <img
                  key={index}
                  src={
                    index < game.lives ? heartFull : trial || lost ? heartEmpty : heartEmptyNormal
                  }
                  alt=""
                  data-motion={validation && validation.hearts & (1 << index) ? 'heart' : undefined}
                  data-spent={index >= game.lives || undefined}
                />
              ))}
            </span>
          )}
        </div>
        <div className="game-result-slot">
          {outcome ? (
            <OutcomeStats session={outcome.session} size={puzzle.size} />
          ) : (
            <div className="multiplier-slot">
              <strong
                className="multiplier"
                data-max={multiplier === maxMultiplier}
                aria-label={'Moltiplicatore ×' + multiplier}
              >
                ×{multiplier}
              </strong>
            </div>
          )}
        </div>
        {renderBoard()}
        <RegionMedals
          size={puzzle.size}
          mask={completedRegions(game.board, puzzle.regions)}
          motionMask={validation?.regions}
        />
        {logicalHint ? (
          <LogicalHintPanel
            hint={logicalHint}
            size={puzzle.size}
            onClose={() => setLogicalHint(null)}
          />
        ) : won || lost ? (
          outcome && <OutcomeDetails {...outcome} />
        ) : (
          <GameActions
            trial={trial !== null}
            canUndo={Boolean(trial?.undoHistory.length)}
            availableHints={availableHints}
            canReveal={canReveal}
            paidHint={paidHint}
            onLogicalHint={() => {
              setOpeningWave(false);
              const hint = onLogicalHint();
              if (!hint) {
                setHintMessage(
                  'Suggerimento logico non disponibile. Il saldo degli aiuti è intatto.',
                );
                return;
              }
              setHintMessage('');
              setPaidHint(true);
              setValidation(undefined);

              setLogicalHint(explainHint(hint.suggestion, puzzle, game.board));
            }}
            onTrial={enterTrial}
            onCancel={cancelTrial}
            onUndo={undo}
            onConfirm={confirm}
            onReset={onReset}
            onReveal={() => {
              setOpeningWave(false);
              const revealed = onHint();
              if (!revealed) return;
              invalidateHint();
              if (revealed.status !== 'won') clearInput();
              animateValidation(revealed);
              show(revealed, null);
              onFeedback('paw', undefined, revealed.status === 'won');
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
