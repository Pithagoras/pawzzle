import { useEffect, useRef, useState } from 'react';
import { createClock, currentPuzzle, newSession, saveSession } from '../application/progression';
import type { Profile } from '../application/progression';
import type { GameState } from '../application/game';
import type { TrialState } from '../application/trial';
import { revealHint } from '../application/hints';
import type { PuzzleDefinition } from '../domain/puzzle';
import { readProfile, writeProfile } from '../infrastructure/profile-storage';
import { registerUpdate } from '../infrastructure/pwa';
import { Game } from './Game';
import { Home, Result } from './Screens';

export function App({ catalog }: { catalog: readonly PuzzleDefinition[] }) {
  const [initial] = useState(() => readProfile(catalog));
  const [profile, setProfile] = useState(initial.profile);
  const latest = useRef(profile);
  const [screen, setScreen] = useState<'home' | 'game' | 'result'>('home');
  const inGame = useRef(false);
  const pagePresent = useRef(true);
  const [clock] = useState(() => createClock(() => performance.now()));
  const readable = useRef(initial.kind !== 'unreadable');
  const [error, setError] = useState(
    readable.current ? '' : 'Salvataggio illeggibile. Le modifiche restano in memoria.',
  );
  const [showMigration, setShowMigration] = useState(
    initial.kind === 'migrated' && initial.converted > 0,
  );
  const [updateReady, setUpdateReady] = useState(false);
  const update = useRef<ReturnType<typeof registerUpdate>>(undefined);

  function persist(next: Profile) {
    latest.current = next;
    if (!readable.current) return false;
    try {
      writeProfile(next);
      setError('');
      return true;
    } catch {
      setError('Salvataggio non riuscito. Le modifiche restano in memoria.');
      return false;
    }
  }

  function canCount() {
    return inGame.current && pagePresent.current && document.visibilityState === 'visible';
  }

  function checkpoint(keepRunning: boolean) {
    const current = latest.current;
    const elapsed = clock.checkpoint(keepRunning);
    if (!elapsed || !current.session) return current;
    return {
      ...current,
      session: { ...current.session, elapsedMs: current.session.elapsedMs + elapsed },
    };
  }

  useEffect(() => {
    if (initial.kind === 'migrated') persist(latest.current);
    update.current = registerUpdate(() => setUpdateReady(true));
    function saveTime() {
      const current = checkpoint(canCount());
      if (current !== latest.current) persist(current);
      if (canCount()) clock.start();
    }
    function onPageHide() {
      pagePresent.current = false;
      saveTime();
    }
    function onPageShow() {
      pagePresent.current = true;
      saveTime();
    }
    const timer = window.setInterval(saveTime, 5000);
    document.addEventListener('visibilitychange', saveTime);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', saveTime);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);

  function publish(next: Profile) {
    persist(next);
    setProfile(next);
  }

  function continueGame() {
    const current = latest.current;
    const puzzle = currentPuzzle(current, catalog);
    if (!puzzle) return;
    const prior = current.session;
    const session =
      prior?.puzzleId === puzzle.id && prior.game.status === 'playing'
        ? prior
        : newSession(puzzle, prior ?? undefined);
    publish(saveSession(current, catalog, session));
    inGame.current = true;
    if (canCount()) clock.start();
    setScreen('game');
  }

  function home() {
    inGame.current = false;
    publish(checkpoint(false));
    setShowMigration(false);
    setScreen('home');
  }

  function change(game: GameState, trial: TrialState | null) {
    const terminal = game.status !== 'playing';
    if (terminal) inGame.current = false;
    const current = checkpoint(canCount());
    if (!current.session) return;
    const next = saveSession(current, catalog, { ...current.session, game, trial });
    if (terminal) {
      publish(next);
      setShowMigration(false);
      setScreen('result');
    } else {
      persist(next);
    }
  }

  function reset(puzzle: PuzzleDefinition) {
    clock.checkpoint(false);
    const current = latest.current;
    const session = newSession(puzzle, current.session ?? undefined);
    readable.current = true;
    setShowMigration(false);
    publish(saveSession(current, catalog, session));
    if (canCount()) clock.start();
    return session.game;
  }

  function useHint() {
    if (!inGame.current) return null;
    const revealed = revealHint(latest.current, catalog, Math.random);
    if (revealed === latest.current || !revealed.session) return null;
    const current = checkpoint(canCount());
    const next = {
      ...revealed,
      session: { ...revealed.session, elapsedMs: current.session!.elapsedMs },
    };
    if (!persist(next)) {
      latest.current = current;
      return null;
    }
    setProfile(next);
    if (next.session.game.status === 'won') {
      inGame.current = false;
      clock.checkpoint(false);
      setShowMigration(false);
      setScreen('result');
    }
    return next.session.game;
  }

  async function applyUpdate() {
    if (!persist(checkpoint(canCount()))) return;
    try {
      await update.current?.(true);
    } catch {
      setError('Aggiornamento non riuscito. Riprova.');
    }
  }

  const updateButton = updateReady && (
    <button type="button" onClick={() => void applyUpdate()}>
      Aggiorna Pawzzle
    </button>
  );
  const session = profile.session;
  const puzzle = catalog.find(({ id }) => id === session?.puzzleId);
  const nextPuzzle = currentPuzzle(profile, catalog);
  const message =
    error || (showMigration ? 'Le impronte errate sono diventate croci di errore permanenti.' : '');
  if (screen === 'game' && session && puzzle) {
    return (
      <Game
        puzzle={puzzle}
        initialGame={session.game}
        initialTrial={session.trial}
        onChange={change}
        onReset={() => reset(puzzle)}
        onHome={home}
        availableHints={profile.availableHints}
        onHint={useHint}
        updateButton={updateButton}
        message={message}
      />
    );
  }
  if (screen === 'result' && session && puzzle) {
    return (
      <Result
        puzzle={puzzle}
        session={session}
        nextPuzzle={nextPuzzle}
        onContinue={continueGame}
        onHome={home}
        updateButton={updateButton}
        message={message}
      />
    );
  }
  return (
    <Home
      puzzle={nextPuzzle}
      completed={profile.completedLevelIds.length}
      onContinue={continueGame}
      updateButton={updateButton}
      message={error}
    />
  );
}
