import { useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { countPaws } from '../application/game';
import type { Session } from '../application/progression';
import type { PuzzleDefinition } from '../domain/puzzle';
import bulb from '../assets/commands/hint.svg';
import logo from '../assets/brand/logo-positive.svg';
import symbol from '../assets/brand/symbol.svg';
import play from '../assets/commands/play.svg';
import restart from '../assets/commands/restart.svg';
import next from '../assets/commands/next.svg';
import home from '../assets/commands/home.svg';
import collection from '../assets/commands/collection.svg';
import settings from '../assets/commands/settings.svg';
import { Command } from './Command';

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
  onCollection,
  onSettings,
  nextReward,
}: ScreenProps & {
  completed: number;
  onResetProfile?: () => void;
  onCollection: () => void;
  onSettings: () => void;
  nextReward?: number;
}) {
  const resetDialog = useRef<HTMLDialogElement>(null);
  return (
    <main className="flow-screen">
      <h1>
        <img className="home-logo" src={logo} alt="Pawzzle" />
      </h1>
      <p className="flow-subtitle">Un’impronta alla volta.</p>
      {puzzle ? (
        <Command className="home-continue" icon={play} onClick={onContinue}>
          Continua
          <span>Livello {puzzle.level}</span>
        </Command>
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
      {nextReward !== undefined && <p>Prossimo sfondo al livello {nextReward}</p>}
      <Command icon={collection} onClick={onCollection}>
        La mia collezione
      </Command>
      <Command icon={settings} onClick={onSettings}>
        Impostazioni
      </Command>
      {updateButton}
      {onResetProfile && (
        <section className="testing-tools" aria-labelledby="testing-tools-title">
          <h2 id="testing-tools-title">Strumenti di collaudo</h2>
          <Command icon={restart} onClick={() => resetDialog.current?.showModal()}>
            Reset profilo
          </Command>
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

type ResultProps = Omit<ScreenProps, 'puzzle'> & {
  puzzle: PuzzleDefinition;
  session: Session;
  nextPuzzle: PuzzleDefinition | undefined;
  onHome: () => void;
};

export function OutcomeStats({ session, size }: { session: Session; size?: number }) {
  const won = session.game.status === 'won';
  return (
    <dl className="flow-stats" data-hints={won || undefined}>
      <div>
        <dt>Tempo impiegato</dt>
        <dd data-unknown-time={session.hasUnknownPriorTime || undefined}>
          <span aria-hidden="true">◷</span>
          <strong>{timeLabel(session)}</strong>
        </dd>
      </div>
      <div>
        <dt>{won ? 'Errori commessi' : 'Impronte corrette'}</dt>
        <dd>
          {won ? <span aria-hidden="true">×</span> : <img src={symbol} alt="" />}
          <strong>{won ? session.game.errors : `${countPaws(session.game.board)}/${size}`}</strong>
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
  );
}

function OutcomeActions({
  won,
  nextPuzzle,
  preparing,
  onContinue,
  onHome,
  onRetry,
}: Pick<ResultProps, 'nextPuzzle' | 'preparing' | 'onContinue' | 'onHome' | 'onRetry'> & {
  won: boolean;
}) {
  const pressedButton = useRef<HTMLButtonElement>(null);

  function activate(event: MouseEvent<HTMLButtonElement>, action: () => void) {
    // A click can still follow the pointer that finished the board.
    const pressed = pressedButton.current === event.currentTarget;
    pressedButton.current = null;
    if (pressed || event.detail === 0) action();
  }
  return (
    <>
      {!won || nextPuzzle ? (
        <Command
          icon={won ? next : restart}
          onPointerDown={(event) => {
            pressedButton.current = event.currentTarget;
          }}
          onClick={(event) => activate(event, onContinue)}
        >
          {won ? 'Prossimo livello' : 'Ricomincia'}
        </Command>
      ) : preparing === 'failed' ? (
        <Command
          icon={restart}
          onPointerDown={(event) => {
            pressedButton.current = event.currentTarget;
          }}
          onClick={(event) => onRetry && activate(event, onRetry)}
        >
          Riprova
        </Command>
      ) : preparing === 'working' ? (
        <p role="status">Preparazione del prossimo puzzle</p>
      ) : (
        <p>Hai completato tutti i livelli disponibili!</p>
      )}
      <Command
        icon={home}
        onPointerDown={(event) => {
          pressedButton.current = event.currentTarget;
        }}
        onClick={(event) => activate(event, onHome)}
      >
        Torna alla Home
      </Command>
    </>
  );
}

export type VictoryDetailsProps = Omit<ResultProps, 'puzzle' | 'message'>;

export function VictoryDetails({ updateButton, ...actions }: Omit<VictoryDetailsProps, 'session'>) {
  return (
    <section className="victory-details" aria-label="Risultato del livello">
      <OutcomeActions won {...actions} />
      {updateButton}
    </section>
  );
}

export function Result({ puzzle, session, updateButton, message, ...actions }: ResultProps) {
  return (
    <main className="flow-screen">
      <svg className="flow-icon flow-broken-heart" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M29 15c-10-10-24-3-24 10 0 12 13 22 24 31l-2-15 6-7-8-7zm9-1c10-8 21-1 21 11 0 12-13 22-24 31l-2-13 8-10-9-8z" />
      </svg>
      <h1>Vite esaurite</h1>
      <p className="flow-subtitle">Livello {puzzle.level}</p>
      <OutcomeStats session={session} size={puzzle.size} />
      <OutcomeActions won={false} {...actions} />
      {updateButton}
      {message && <p role="status">{message}</p>}
    </main>
  );
}

export function Settings({ onHome }: { onHome: () => void }) {
  return (
    <main className="settings-screen">
      <h1>Impostazioni</h1>
      <section className="ambient-panel" aria-labelledby="how-to-play">
        <h2 id="how-to-play">Come si gioca</h2>
        <p>
          Metti un’impronta in ogni riga, colonna e regione. Le impronte non possono toccarsi,
          nemmeno in diagonale.
        </p>
        <p>
          Un tap aggiunge o rimuove una croce. Due tap sulla stessa casella entro 250 ms tentano
          un’impronta. In Normale, un’impronta errata costa una vita.
        </p>
        <p>
          Trascina da una casella vuota per aggiungere croci, oppure da una croce per rimuoverle. La
          modalità resta la stessa per tutto il gesto.
        </p>
        <p>
          In modalità Prova puoi sperimentare, annullare una mossa con Undo e poi confermare o
          scartare le ipotesi.
        </p>
      </section>
      <Command icon={home} onClick={onHome}>
        Torna alla Home
      </Command>
    </main>
  );
}
