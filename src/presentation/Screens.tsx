import { useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { countPaws } from '../application/game';
import type { Session } from '../application/progression';
import type { PuzzleDefinition } from '../domain/puzzle';
import paw from '../assets/paw.svg';
import bulb from '../assets/bulb.svg';

interface ScreenProps {
  puzzle: PuzzleDefinition | undefined;
  onContinue: () => void;
  updateButton: ReactNode;
  message: string;
  preparing?: 'working' | 'failed';
  onRetry?: () => void;
}

export function Home({
  puzzle,
  completed,
  onContinue,
  updateButton,
  message,
  preparing,
  onRetry,
  onResetProfile,
}: ScreenProps & { completed: number; onResetProfile?: () => void }) {
  const resetDialog = useRef<HTMLDialogElement>(null);
  return (
    <main className="flow-screen">
      <img className="flow-icon" src={paw} alt="" />
      <h1>Pawzzle</h1>
      <p className="flow-subtitle">Un’impronta alla volta.</p>
      {puzzle ? (
        <button className="flow-primary" type="button" onClick={onContinue}>
          Continua
          <span>Livello {puzzle.level}</span>
        </button>
      ) : preparing === 'failed' ? (
        <button className="flow-primary" type="button" onClick={onRetry}>
          Riprova
        </button>
      ) : preparing === 'working' ? (
        <p role="status">Preparazione del prossimo puzzle</p>
      ) : (
        <p>Hai completato tutti i livelli disponibili!</p>
      )}
      <p className="flow-completed">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="currentColor" />
          <path d="m7 12 3 3 7-7" fill="none" stroke="white" strokeWidth="2" />
        </svg>
        <span>
          {completed} {completed === 1 ? 'puzzle completato' : 'puzzle completati'}
        </span>
      </p>
      {updateButton}
      {onResetProfile && (
        <section className="testing-tools" aria-labelledby="testing-tools-title">
          <h2 id="testing-tools-title">Strumenti di collaudo</h2>
          <button
            type="button"
            className="flow-secondary"
            onClick={() => resetDialog.current?.showModal()}
          >
            Reset profilo
          </button>
          <dialog
            ref={resetDialog}
            className="hint-dialog"
            aria-labelledby="reset-title"
            aria-describedby="reset-description"
          >
            <h2 id="reset-title">Reset profilo</h2>
            <p id="reset-description">
              Tutti i progressi verranno cancellati. L’operazione è irreversibile.
            </p>
            <form method="dialog">
              <button type="submit" className="flow-secondary" autoFocus>
                Annulla
              </button>
            </form>
            <button
              type="button"
              className="flow-primary"
              onClick={() => {
                resetDialog.current?.close();
                onResetProfile();
              }}
            >
              Reset profilo
            </button>
          </dialog>
        </section>
      )}
      {message && <p role="status">{message}</p>}
    </main>
  );
}

function timeLabel(session: Session) {
  if (session.hasUnknownPriorTime) return 'Non disponibile';
  const seconds = Math.floor(session.elapsedMs / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function Result({
  puzzle,
  session,
  nextPuzzle,
  onContinue,
  onHome,
  updateButton,
  message,
  preparing,
  onRetry,
}: Omit<ScreenProps, 'puzzle'> & {
  puzzle: PuzzleDefinition;
  session: Session;
  nextPuzzle: PuzzleDefinition | undefined;
  onHome: () => void;
}) {
  const won = session.game.status === 'won';
  const pressedButton = useRef<HTMLButtonElement>(null);

  function activate(event: MouseEvent<HTMLButtonElement>, action: () => void) {
    // The tap that finished the board may still dispatch a click after this screen mounts.
    const pressed = pressedButton.current === event.currentTarget;
    pressedButton.current = null;
    if (pressed || event.detail === 0) action();
  }
  return (
    <main className="flow-screen">
      <svg
        className={`flow-icon ${won ? 'flow-trophy' : 'flow-broken-heart'}`}
        viewBox="0 0 64 64"
        aria-hidden="true"
      >
        {won ? (
          <path d="M17 9h30v6h10v7c0 10-6 15-15 16a16 16 0 0 1-7 5v8h9v5H20v-5h9v-8a16 16 0 0 1-7-5C13 37 7 32 7 22v-7h10zm0 11h-5v2c0 5 2 8 7 10a24 24 0 0 1-2-12zm30 0a24 24 0 0 1-2 12c5-2 7-5 7-10v-2z" />
        ) : (
          <path d="M29 15c-10-10-24-3-24 10 0 12 13 22 24 31l-2-15 6-7-8-7zm9-1c10-8 21-1 21 11 0 12-13 22-24 31l-2-13 8-10-9-8z" />
        )}
      </svg>
      <h1>{won ? 'Ben fatto!' : 'Vite esaurite'}</h1>
      <p className="flow-subtitle">
        Livello {puzzle.level}
        {won ? ' completato' : ''}
      </p>
      <dl className="flow-stats" data-hints={won || undefined}>
        <div>
          <dt>Tempo impiegato</dt>
          <dd>
            <span aria-hidden="true">◷</span>
            <strong>{timeLabel(session)}</strong>
          </dd>
        </div>
        <div>
          <dt>{won ? 'Errori commessi' : 'Impronte corrette'}</dt>
          <dd>
            {won ? <span aria-hidden="true">×</span> : <img src={paw} alt="" />}
            <strong>
              {won ? session.game.errors : `${countPaws(session.game.board)}/${puzzle.size}`}
            </strong>
          </dd>
        </div>
        {won && (
          <div>
            <dt>Aiuti utilizzati</dt>
            <dd>
              <img src={bulb} alt="" />
              <strong>{session.hintsUsed}</strong>
            </dd>
          </div>
        )}
      </dl>
      {!won || nextPuzzle ? (
        <button
          className="flow-primary"
          type="button"
          onPointerDown={(event) => {
            pressedButton.current = event.currentTarget;
          }}
          onClick={(event) => activate(event, onContinue)}
        >
          {won ? 'Prossimo livello' : 'Ricomincia'}
        </button>
      ) : preparing === 'failed' ? (
        <button
          className="flow-primary"
          type="button"
          onPointerDown={(event) => {
            pressedButton.current = event.currentTarget;
          }}
          onClick={(event) => onRetry && activate(event, onRetry)}
        >
          Riprova
        </button>
      ) : preparing === 'working' ? (
        <p role="status">Preparazione del prossimo puzzle</p>
      ) : (
        <p>Hai completato tutti i livelli disponibili!</p>
      )}
      <button
        className="flow-secondary"
        type="button"
        onPointerDown={(event) => {
          pressedButton.current = event.currentTarget;
        }}
        onClick={(event) => activate(event, onHome)}
      >
        Torna alla Home
      </button>
      {updateButton}
      {message && <p role="status">{message}</p>}
    </main>
  );
}
