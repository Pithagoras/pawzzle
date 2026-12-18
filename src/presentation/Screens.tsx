import profileIcon from '../assets/commands/profile.svg';
import trophy from '../assets/commands/trophy.svg';
import { useId, useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { countPaws } from '../application/game';
import type { Session } from '../application/progression';
import type { PuzzleDefinition } from '../domain/puzzle';
import bulb from '../assets/commands/hint.svg';
import logo from '../assets/brand/logo-positive.svg';
import symbol from '../assets/brand/symbol.svg';
import wordmark from '../assets/brand/pawzzle.webp';
import { Difficulty } from './Difficulty';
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
  onProfile,
  streak,
  previousBuild,
  puzzle,
  onContinue,
  updateButton,
  message,
  preparing,
  onRetry,
  onCollection,
  onAchievements,
  onSettings,
}: ScreenProps & {
  streak?: ReactNode;
  onProfile: () => void;
  previousBuild?: boolean;
  onCollection: () => void;
  onAchievements: () => void;
  onSettings: () => void;
}) {
  return (
    <main className="flow-screen">
      {!previousBuild && streak}
      <button
        type="button"
        className="command home-settings"
        aria-label="Impostazioni"
        onClick={onSettings}
      >
        <span className="command-disc">
          <img src={settings} alt="" draggable={false} />
        </span>
      </button>
      <h1 className="home-sign">
        <img src={wordmark} alt="Pawzzle" width="1086" height="362" />
      </h1>
      <div className="home-actions">
        {previousBuild ? (
          <p role="status">
            Profilo di collaudo precedente conservato. Per giocare senza cancellarlo usa un altro
            profilo del browser.
          </p>
        ) : puzzle ? (
          <button
            type="button"
            className="home-continue"
            onClick={onContinue}
            aria-label={'Continua Livello ' + puzzle.level}
            aria-describedby="assigned-difficulty"
          >
            <span>
              Livello {puzzle.level}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M4 3Q4 0 7 2L21 11Q23 12 21 14L7 23Q4 24 4 21Z" />
              </svg>
            </span>
            <Difficulty puzzle={puzzle} id="assigned-difficulty" />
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
        {updateButton}
        {message && <p role="status">{message}</p>}
        {!previousBuild && (
          <nav className="home-albums" aria-label="Navigazione personale">
            <Command icon={collection} aria-label="La mia collezione" onClick={onCollection}>
              Collezione
            </Command>
            <Command icon={trophy} aria-label="I miei traguardi" onClick={onAchievements}>
              Traguardi
            </Command>
            <Command icon={profileIcon} aria-label="Il mio profilo" onClick={onProfile}>
              Profilo
            </Command>
          </nav>
        )}
      </div>
    </main>
  );
}

function ResetCommand({
  title,
  onConfirm,
  children,
}: {
  title: string;
  onConfirm: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <Command icon={restart} onClick={() => dialog.current?.showModal()}>
        {title}
      </Command>
      <dialog
        ref={dialog}
        className="hint-dialog"
        aria-labelledby={id}
        aria-describedby={id + '-description'}
      >
        <h2 id={id}>{title}</h2>
        <p id={id + '-description'}>{children}</p>
        <form method="dialog">
          <button type="submit" className="flow-secondary" autoFocus>
            Annulla
          </button>
        </form>
        <button
          type="button"
          className="flow-primary"
          onClick={() => {
            dialog.current?.close();
            onConfirm();
          }}
        >
          {title}
        </button>
      </dialog>
    </>
  );
}

function timeLabel(session: Session) {
  if (session.hasUnknownPriorTime) return 'Non disponibile';
  const seconds = Math.floor(session.elapsedMs / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export interface OutcomeDetailsProps {
  session: Session;
  nextPuzzle: PuzzleDefinition | undefined;
  preparing?: ScreenProps['preparing'];
  onContinue: () => void;
  onRetry: () => void;
  updateButton: ReactNode;
}

export function OutcomeStats({ session, size }: { session: Session; size: number }) {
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
  onRetry,
}: Pick<OutcomeDetailsProps, 'nextPuzzle' | 'preparing' | 'onContinue' | 'onRetry'> & {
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
    </>
  );
}

export function OutcomeDetails({ session, updateButton, ...actions }: OutcomeDetailsProps) {
  return (
    <section className="victory-details" aria-label="Risultato del livello">
      <OutcomeActions won={session.game.status === 'won'} {...actions} />
      {updateButton}
    </section>
  );
}

function SettingsSwitch({
  title,
  description,
  icon,
  enabled,
  change,
}: {
  title: string;
  description: string;
  icon: string;
  enabled: boolean;
  change: (enabled: boolean) => void;
}) {
  const id = useId();
  return (
    <label className="settings-row">
      <SettingsIcon path={icon} />
      <span className="settings-copy">
        <strong id={id}>{title}</strong>
        <span id={id + '-description'}>{description}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-labelledby={id}
        aria-describedby={id + '-description'}
        checked={enabled}
        onChange={(event) => change(event.currentTarget.checked)}
      />
    </label>
  );
}

function SettingsIcon({ path }: { path: string }) {
  return (
    <svg className="settings-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export function Settings({
  onResetProfile,
  onResetAchievements,
  message,
  previousBuild,
  microanimations,
  onMicroanimations,
  soundEffects,
  onSoundEffects,
  hapticFeedback,
  onHapticFeedback,
  onHome,
}: {
  onResetProfile?: () => void;
  onResetAchievements?: () => void;
  message: string;
  previousBuild: boolean;
  microanimations: boolean;
  onMicroanimations: (enabled: boolean) => void;
  soundEffects: boolean;
  onSoundEffects: (enabled: boolean) => void;
  hapticFeedback?: boolean;
  onHapticFeedback: (enabled: boolean) => void;
  onHome: () => void;
}) {
  return (
    <main className="settings-screen">
      <header className="settings-header">
        <img className="home-logo" src={logo} alt="Pawzzle" />
        <h1>Impostazioni</h1>
      </header>
      {!previousBuild && (
        <>
          <section className="ambient-panel settings-panel" aria-labelledby="game-experience">
            <h2 id="game-experience">Esperienza di gioco</h2>
            <SettingsSwitch
              title="Effetti sonori"
              description="Suoni e motivi musicali."
              icon="M3 9h4l5-4v14l-5-4H3z M16 9a4 4 0 0 1 0 6 M19 6a8 8 0 0 1 0 12"
              enabled={soundEffects}
              change={onSoundEffects}
            />
            <SettingsSwitch
              title="Microanimazioni"
              description="Feedback visivi durante il gioco."
              icon="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"
              enabled={microanimations}
              change={onMicroanimations}
            />
            {hapticFeedback !== undefined && (
              <SettingsSwitch
                title="Feedback aptico"
                description="Vibrazioni durante il gioco."
                icon="M8 5h8v14H8z M5 8v8 M19 8v8 M2 10v4 M22 10v4"
                enabled={hapticFeedback}
                change={onHapticFeedback}
              />
            )}
          </section>
          <details className="ambient-panel settings-panel settings-guide">
            <summary className="settings-row">
              <SettingsIcon path="M12 6C9 4 6 4 3 5v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1z M12 6v13" />
              <span className="settings-copy">
                <strong id="how-to-play">Come si gioca</strong>
                <span>Regole e comandi di Pawzzle.</span>
              </span>
              <img className="settings-arrow" src={next} alt="" />
            </summary>
            <section className="settings-guide-copy" aria-labelledby="how-to-play">
              <p>
                Metti un’impronta in ogni riga, colonna e regione. Le impronte non possono toccarsi,
                nemmeno in diagonale.
              </p>
              <p>
                Un tap aggiunge o rimuove una croce. Due tap sulla stessa casella entro 250 ms
                tentano un’impronta. In Normale, un’impronta errata costa una vita.
              </p>
              <p>
                Trascina da una casella vuota per aggiungere croci, oppure da una croce per
                rimuoverle. La modalità resta la stessa per tutto il gesto.
              </p>
              <p>
                In modalità Prova puoi sperimentare, annullare una mossa con Undo e poi confermare o
                scartare le ipotesi.
              </p>
            </section>
          </details>
        </>
      )}
      {onResetProfile && (
        <section
          className="testing-tools ambient-panel settings-panel"
          aria-labelledby="testing-tools-title"
        >
          <h2 id="testing-tools-title">Strumenti di collaudo</h2>
          <ResetCommand title="Reset profilo" onConfirm={onResetProfile}>
            Tutti i progressi verranno cancellati. L’operazione è irreversibile.
          </ResetCommand>
          {onResetAchievements && (
            <ResetCommand title="Reset achievement" onConfirm={onResetAchievements}>
              Cancellerai solo le medaglie, le date e i progressi dei traguardi. L’operazione è
              irreversibile.
            </ResetCommand>
          )}
        </section>
      )}
      {message && <p role="status">{message}</p>}
      <Command className="ambient-panel settings-panel settings-home" icon={home} onClick={onHome}>
        Torna alla Home
      </Command>
    </main>
  );
}
