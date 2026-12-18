import { ProfilePage, Victory } from './Score';
import { initialScore } from '../domain/score';
import { recordResult, resolveDay } from '../application/achievements';
import { emptyAlbum, medals } from '../domain/achievements';
import { Achievements, Celebration } from './Achievements';
import { StreakPanel, RecoveryDialog } from './StreakPanel';
import { registerWin, ownedBackgrounds } from '../application/streak';
import { decide, status, requestId, type Decision } from '../domain/streak';
import { participationReward } from '../domain/participation';
import { localStamp } from '../infrastructure/streak-clock';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  completedCount,
  createClock,
  currentPuzzle,
  freshProfile,
  newSession,
  saveSession,
  sessionPuzzle,
} from '../application/progression';
import type { Profile } from '../application/progression';
import type { GameState } from '../application/game';
import type { TrialState } from '../application/trial';
import { balanceAfterHint, canUseHint, revealHint } from '../application/hints';
import { findLogicalHint } from '../application/logical-hint';
import type { PuzzleDefinition } from '../domain/puzzle';
import {
  layoutFingerprint,
  nextGenerationLevel,
  reservedFingerprints,
  RESERVE_CAPACITY,
} from '../domain/procedural-puzzle';
import { profileKey, readProfile, writeProfile } from '../infrastructure/profile-storage';
import {
  createProfileAccess,
  type ProfileAccess,
  type SaveStop,
} from '../infrastructure/profile-access';
import { registerUpdate } from '../infrastructure/pwa';
import { createPuzzleQueue } from '../infrastructure/puzzle-queue';
import { Game } from './Game';
import { catalog as legacyCatalog } from '../data/catalog';
import {
  CLASSIFIER_ID,
  MIN_ASSIGNABLE_SIZE,
  SELECTION_VERSION,
  shapeSignature,
} from '../domain/production-balance';
import { activeBackground, backgrounds, isAvailable } from '../data/backgrounds';
import type { Background } from '../data/backgrounds';
import { Collection, Preview, Rewards, Scene } from './Collection';
import { Home, Settings } from './Screens';
import { createGameAudio } from '../infrastructure/game-audio';
import type { Sound } from '../infrastructure/game-audio';

const impulses: Partial<Record<Sound, number>> = { insert: 8, remove: 8, paw: 12, error: 20 };

type Props = {
  catalog: readonly PuzzleDefinition[];
  reserveCapacity?: number;
  enableProfileReset?: boolean;
  productionBalance?: boolean;
};
export function App(props: Props) {
  const [reason, setReason] = useState<SaveStop>();
  const [ready, setReady] = useState(false);
  const [access] = useState(() => createProfileAccess(setReason));
  useEffect(() => {
    access.resume(() => setReady(true));
    return access.pause;
  }, [access]);
  if (reason)
    return (
      <main className="hint-dialog" role="alert">
        <h2>
          {reason === 'stale'
            ? 'Partita aggiornata altrove'
            : reason === 'busy'
              ? 'Partita aperta altrove'
              : 'Salvataggio non disponibile'}
        </h2>
        <p>
          {reason === 'unavailable'
            ? 'Il browser non può proteggere il salvataggio. Riprova in una finestra sicura e aggiornata.'
            : 'Pawzzle è stato utilizzato in un’altra finestra. Per proteggere i tuoi progressi, questa partita è stata sospesa. Chiudi le altre finestre di Pawzzle prima di ricaricare.'}
        </p>
        <button type="button" onClick={() => window.location.reload()}>
          Ricarica partita
        </button>
      </main>
    );
  return ready ? <ProfileApp {...props} access={access} /> : null;
}

function ProfileApp({
  access,
  catalog,
  reserveCapacity = 0,
  enableProfileReset = false,
  productionBalance = false,
}: Props & { access: ProfileAccess }) {
  const [initial] = useState(() => {
    const loaded = readProfile(catalog, access, productionBalance);
    if (loaded.kind === 'previous-build' || reserveCapacity <= 0 || loaded.profile.procedural)
      return loaded;
    return {
      ...loaded,
      needsInitialWrite: true,
      profile: {
        ...loaded.profile,
        procedural: freshProfile(crypto.getRandomValues(new Uint32Array(1))[0], productionBalance)
          .procedural,
      } satisfies Profile,
    };
  });
  const [audio] = useState(createGameAudio);
  const canVibrate = typeof navigator.vibrate === 'function';
  const [profile, setProfile] = useState(initial.profile);
  const latest = useRef(profile);
  const [screen, setScreen] = useState<
    'home' | 'profile' | 'game' | 'result' | 'collection' | 'settings' | 'achievements'
  >('home');
  const [openingWave, setOpeningWave] = useState(false);
  // Keep the applied multiplier visible even after settlement and background previews.
  const [attemptMultiplier, setAttemptMultiplier] = useState(initialScore.multiplier);
  const [attempt, setAttempt] = useState(0);
  const [preview, setPreview] = useState<Background | null>(null);
  const previewScroll = useRef<number | null>(null);
  const pendingBackgrounds = useRef<Background[]>([]);
  const [rewards, setRewards] = useState<Background[]>([]);
  const inGame = useRef(false);
  const pagePresent = useRef(true);
  const [clock] = useState(() => createClock(() => performance.now()));
  const [previousBuild, setPreviousBuild] = useState(initial.kind === 'previous-build');
  const readable = useRef(initial.kind !== 'unreadable' && !previousBuild);
  const storageBlocked = useRef(false);
  const pendingMigration = useRef(productionBalance && initial.kind === 'migrated');
  const queue = useRef<ReturnType<typeof createPuzzleQueue> | null>(null);
  const [error, setError] = useState(
    readable.current || previousBuild
      ? ''
      : 'Salvataggio illeggibile. Le modifiche restano in memoria.',
  );
  const [showMigration, setShowMigration] = useState(
    initial.kind === 'migrated' && initial.converted > 0,
  );
  const [updateReady, setUpdateReady] = useState(false);
  const update = useRef<ReturnType<typeof registerUpdate>>(undefined);

  const [awards, setAwards] = useState<string[]>([]);
  const [victoryPlaying, setVictoryPlaying] = useState(false);
  const advanceAfterAwards = useRef(false);

  const [bonus, setBonus] = useState<{ participation: boolean; background: boolean }>();
  useEffect(() => {
    if (!bonus || victoryPlaying) return;
    const timer = setTimeout(
      () => setBonus(undefined),
      bonus.participation && bonus.background ? 5600 : 4000,
    );
    return () => clearTimeout(timer);
  }, [bonus, victoryPlaying]);

  function persist(next: Profile) {
    if (!access.active()) return false;
    const previous = latest.current;
    latest.current = next;
    if (!readable.current) return false;
    try {
      writeProfile(next, access);
      if (next.achievements !== previous.achievements && next.achievements) {
        const earned = medals
          .filter(({ id }) => next.achievements?.dates[id] && !previous.achievements?.dates[id])
          .map((m) => m.id);
        if (earned.length) setAwards((old) => [...old, ...earned]);
      }
      // Commit ownership on victory. Only presentation waits for the recovery decision.
      if (completedCount(next) > completedCount(previous)) {
        setVictoryPlaying(true);
        pendingBackgrounds.current = backgrounds.filter(
          (item) =>
            !isAvailable(item, ownedBackgrounds(previous)) &&
            isAvailable(item, ownedBackgrounds(next)),
        );
      }
      if (!next.streak?.waitingWin) {
        const days = next.participation?.days;
        const participation =
          !!days?.length &&
          days.length % participationReward.days === 0 &&
          (days.length !== (previous.participation?.days.length ?? 0) ||
            previous.streak?.waitingWin?.level === days.at(-1)?.level);
        const unlocked = pendingBackgrounds.current;
        pendingBackgrounds.current = [];
        if (unlocked.length) setRewards(unlocked);
        if (participation || unlocked.length)
          setBonus({ participation, background: !!unlocked.length });
      }
      pendingMigration.current = false;
      const resumed = storageBlocked.current;
      storageBlocked.current = false;
      if (resumed) syncQueue();
      setError('');
      return true;
    } catch {
      storageBlocked.current = true;
      queue.current?.update(false);
      setError('Salvataggio non riuscito. Le modifiche restano in memoria.');
      return false;
    }
  }

  function feedback(sound: Sound, drag?: boolean, hapticOnly = false) {
    if (!pagePresent.current || document.hidden) return;
    if (!hapticOnly && latest.current.soundEffects !== false) audio.play(sound, drag);
    const duration = impulses[sound];
    if (drag === undefined && duration && canVibrate && latest.current.hapticFeedback) {
      navigator.vibrate(duration);
    }
  }

  function stopFeedback() {
    audio.stop();
    if (canVibrate && latest.current.hapticFeedback) navigator.vibrate(0);
  }

  function canCount() {
    return (
      access.active() &&
      inGame.current &&
      pagePresent.current &&
      document.visibilityState === 'visible'
    );
  }

  function syncQueue() {
    queue.current?.update(
      access.active() &&
        pagePresent.current &&
        document.visibilityState === 'visible' &&
        readable.current &&
        !storageBlocked.current,
    );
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
    if (initial.kind === 'migrated' || 'needsInitialWrite' in initial) persist(latest.current);
    if (reserveCapacity > 0) {
      const staticFingerprints = new Set(
        [...catalog, ...(productionBalance ? legacyCatalog : [])].map(layoutFingerprint),
      );
      queue.current = createPuzzleQueue(
        () => {
          const progress = latest.current.procedural;
          if (
            !access.active() ||
            !progress ||
            storageBlocked.current ||
            !pagePresent.current ||
            document.visibilityState !== 'visible' ||
            progress.reserve.length >= Math.min(reserveCapacity, RESERVE_CAPACITY)
          )
            return null;
          const level = nextGenerationLevel(progress, catalog.length);
          if (progress.search?.level === level && progress.search.blocked) return null;
          return {
            level,
            seed: progress.seed,
            round: progress.search?.level === level ? progress.search.round : 0,
            excluded: [...staticFingerprints, ...reservedFingerprints(progress)],
            ...(productionBalance
              ? {
                  selectionVersion: SELECTION_VERSION,
                  recentShapes: [...(progress.active ? [progress.active] : []), ...progress.reserve]
                    .slice(-2)
                    .map(shapeSignature),
                }
              : {}),
          };
        },
        (job, outcome) => {
          const current = latest.current;
          const progress = current.procedural;
          if (
            !access.active() ||
            !progress ||
            !pagePresent.current ||
            document.visibilityState !== 'visible' ||
            nextGenerationLevel(progress, catalog.length) !== job.level
          )
            return;
          const ready =
            outcome.kind === 'ready' &&
            outcome.puzzle?.level === job.level &&
            (!productionBalance ||
              (outcome.puzzle.size >= MIN_ASSIGNABLE_SIZE &&
                outcome.puzzle.classifierId === CLASSIFIER_ID &&
                outcome.puzzle.selectionVersion === SELECTION_VERSION &&
                outcome.puzzle.difficultyVersion === 2)) &&
            !staticFingerprints.has(outcome.puzzle.fingerprint) &&
            !reservedFingerprints(progress).includes(outcome.puzzle.fingerprint);
          const next = {
            ...current,
            procedural: ready
              ? { ...progress, reserve: [...progress.reserve, outcome.puzzle], search: null }
              : { ...progress, search: { level: job.level, round: job.round, blocked: true } },
          };
          persist(next);
          if (!inGame.current) setProfile(next);
        },
      );
      syncQueue();
    }
    update.current = registerUpdate(() => setUpdateReady(true));
    function saveTime() {
      if (!access.active()) return;
      const current = checkpoint(canCount());
      if (current !== latest.current) persist(current);
      if (canCount()) clock.start();
    }
    const root = document.getElementById('root')!;
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key === profileKey) access.check();
    }
    function onVisibilityChange() {
      if (!pagePresent.current || document.hidden) {
        stopFeedback();
        saveTime();
        queue.current?.update(false);
        root.inert = true;
        access.pause();
      } else {
        // Measure from visibility, even if the browser grants the lock a task later.
        if (inGame.current && document.visibilityState === 'visible') clock.start();
        access.resume(() => {
          root.inert = false;
          saveTime();
          syncQueue();
        });
      }
    }
    window.addEventListener('storage', onStorage);
    function onPageHide() {
      pagePresent.current = false;
      onVisibilityChange();
    }
    function onPageShow() {
      pagePresent.current = true;
      onVisibilityChange();
    }
    const timer = window.setInterval(saveTime, 5000);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    if (document.hidden) onVisibilityChange();
    return () => {
      stopFeedback();
      root.inert = false;
      window.removeEventListener('storage', onStorage);
      window.clearInterval(timer);
      queue.current?.update(false);
      queue.current = null;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);

  function publish(next: Profile) {
    persist(next);
    setProfile(next);
    syncQueue();
  }

  const [gate, setGate] = useState<'play' | 'restart' | 'end' | null>(null);
  function needsChoice() {
    const s = latest.current.streak;
    return !!s && (!!s.waitingWin || status(s.run, Date.now()).label === 'Recuperabile');
  }
  function saveDecision(next: Profile) {
    const current = latest.current;
    if (!access.active() || next.streak === current.streak) return false;
    resolveDay(current, next);
    if (current.streak?.waitingWin && next.soundEffects !== false) audio.prepare();
    if (!persist(next)) {
      latest.current = current;
      return false;
    }
    setProfile(next);
    return true;
  }
  function choose(key: string, choice: Decision) {
    const current = latest.current;
    if (!current.streak) return false;
    const ad = import.meta.env.MODE === 'regression' ? 'completed' : 'unavailable';
    const time = localStamp();
    const streak = decide(current.streak, key, choice, time, ad);
    if (!saveDecision({ ...current, streak })) return false;
    setGate(null);
    if (gate === 'play') continueGame();
    if (gate === 'restart' && puzzle) reset(puzzle);
    return true;
  }
  function continueGame() {
    if (awards.length) {
      setBonus(undefined);
      setVictoryPlaying(false);
      advanceAfterAwards.current = true;
      return;
    }
    continueAfterAwards();
  }
  function continueAfterAwards() {
    if (needsChoice()) {
      setGate('play');
      return;
    }
    const current = latest.current;
    if (pendingMigration.current && !persist(current)) return;
    const puzzle = currentPuzzle(current, catalog);
    if (!puzzle) return;
    const prior = current.session;
    const session =
      prior?.puzzleId === puzzle.id && prior.game.status === 'playing' ? prior : newSession(puzzle);
    const next = saveSession(current, catalog, session);
    if (next.procedural?.active !== current.procedural?.active && !persist(next)) {
      latest.current = current;
      syncQueue();
      return;
    }
    inGame.current = true;
    if (next.procedural?.active === current.procedural?.active) publish(next);
    else {
      setProfile(next);
      syncQueue();
    }
    if (canCount()) clock.start();
    setRewards([]);
    enterAttempt(session !== prior, next.soundEffects !== false);
  }

  function enterAttempt(fresh: boolean, soundEnabled: boolean) {
    setBonus(undefined);
    stopFeedback();
    setOpeningWave(fresh);
    setAttemptMultiplier((latest.current.score ?? initialScore).multiplier);
    setAttempt((number) => number + 1);
    setScreen('game');
    if (soundEnabled) {
      if (fresh) audio.startLevel();
      else audio.prepare();
    }
  }

  function retryPuzzle() {
    const current = latest.current;
    const progress = current.procedural;
    if (!progress) return;
    const level = nextGenerationLevel(progress, catalog.length);
    const round = progress.search?.level === level ? (progress.search.round + 1) >>> 0 : 0;
    publish({ ...current, procedural: { ...progress, search: { level, round, blocked: false } } });
  }

  function home() {
    setBonus(undefined);
    stopFeedback();
    inGame.current = false;
    publish(checkpoint(false));
    setShowMigration(false);
    setRewards([]);
    setScreen('home');
  }

  function resetAchievements() {
    const current = latest.current;
    const next = { ...current, achievements: emptyAlbum() };
    if (!persist(next)) {
      latest.current = current;
      return;
    }
    setAwards([]);
    advanceAfterAwards.current = false;
    setProfile(next);
  }

  function resetProfile() {
    stopFeedback();
    queue.current?.update(false);
    const previous = latest.current;
    const wasReadable = readable.current;
    const seed = reserveCapacity > 0 ? crypto.getRandomValues(new Uint32Array(1))[0] : undefined;
    const next = freshProfile(seed, productionBalance);
    readable.current = true;
    if (!persist(next)) {
      latest.current = previous;
      readable.current = wasReadable;
      return;
    }
    inGame.current = false;
    clock.checkpoint(false);
    setShowMigration(false);
    setPreviousBuild(false);
    setBonus(undefined);
    setAwards([]);
    advanceAfterAwards.current = false;
    setProfile(next);
    setRewards([]);
    setScreen('home');
    syncQueue();
  }

  function openPreview(item: Background) {
    setBonus(undefined);
    stopFeedback();
    previewScroll.current = window.scrollY;
    setPreview(item);
  }

  useLayoutEffect(() => {
    if (preview) window.scrollTo(0, 0);
    else if (previewScroll.current !== null) {
      window.scrollTo(0, previewScroll.current);
      previewScroll.current = null;
    } else if (
      screen === 'collection' ||
      screen === 'settings' ||
      screen === 'profile' ||
      screen === 'achievements'
    )
      window.scrollTo(0, 0);
  }, [screen, preview]);

  function selectBackground(item: Background) {
    const current = latest.current;
    if (item.id === active.id || !isAvailable(item, ownedBackgrounds(current))) return;
    const next = { ...current, backgroundId: item.id };
    if (persist(next)) setProfile(next);
    else latest.current = current;
  }

  function change(game: GameState, trial: TrialState | null) {
    const terminal = game.status !== 'playing';
    if (terminal) inGame.current = false;
    const current = checkpoint(canCount());
    if (!current.session) return;
    if (Boolean(trial) !== Boolean(current.session.trial)) audio.cancelOpening();
    const next = saveSession(current, catalog, {
      ...current.session,
      game,
      trial,
      logicalHint: undefined,
    });
    registerWin(current, next, localStamp());
    recordResult(current, next, puzzle);
    if (terminal) {
      publish(next);
      setShowMigration(false);
      if (game.status === 'lost') {
        setScreen('result');
        if (needsChoice()) setGate('end');
      }
    } else {
      persist(next);
    }
  }

  function reset(puzzle: PuzzleDefinition) {
    if (needsChoice()) {
      inGame.current = false;
      publish(checkpoint(false));
      setGate('restart');
      return;
    }
    const current = latest.current;
    const next = saveSession(current, catalog, newSession(puzzle));
    if (next === current) return;
    clock.checkpoint(false);
    readable.current = true;
    inGame.current = true;
    setShowMigration(false);
    publish(next);
    if (canCount()) clock.start();
    enterAttempt(true, next.soundEffects !== false);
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
    registerWin(current, next, localStamp());
    recordResult(current, next, puzzle);
    if (!persist(next)) {
      latest.current = current;
      return null;
    }
    setProfile(next);
    if (next.session.game.status === 'won') {
      inGame.current = false;
      clock.checkpoint(false);
      setShowMigration(false);
    }
    return next.session.game;
  }

  function useLogicalHint() {
    const current = latest.current;
    const session = current.session;
    const puzzle = sessionPuzzle(current, catalog);
    if (
      !inGame.current ||
      !puzzle ||
      !session ||
      session.trial ||
      session.game.status !== 'playing' ||
      (!session.logicalHint && !canUseHint(current.availableHints))
    )
      return null;
    const { size, regions } = puzzle;
    const hint = findLogicalHint({ size, regions }, session.game.board);
    if (!hint || session.logicalHint) return hint;
    const timed = checkpoint(canCount());
    const next = {
      ...timed,
      availableHints: balanceAfterHint(timed.availableHints),
      session: {
        ...timed.session!,
        hintsUsed: session.hintsUsed + 1,
        logicalHintsUsed: (session.logicalHintsUsed ?? 0) + 1,
        logicalHint: 1 as const,
      },
    };
    if (!persist(next)) {
      latest.current = timed;
      return null;
    }
    setProfile(next);
    return hint;
  }

  async function applyUpdate() {
    if (!persist(checkpoint(canCount()))) return;
    stopFeedback();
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
  const puzzle = sessionPuzzle(profile, catalog);
  const nextPuzzle = currentPuzzle(profile, catalog);
  const preparing =
    !nextPuzzle && profile.procedural
      ? profile.procedural.search?.blocked || storageBlocked.current
        ? 'failed'
        : 'working'
      : undefined;
  const message =
    error || (showMigration ? 'Le impronte errate sono diventate croci di errore permanenti.' : '');
  const completed = completedCount(profile);
  const active = activeBackground(profile.backgroundId, ownedBackgrounds(profile));

  function renderScreen() {
    if (preview && isAvailable(preview, ownedBackgrounds(profile))) {
      return (
        <Preview
          key={preview.id}
          item={preview}
          selected={active.id === preview.id}
          onSelect={() => selectBackground(preview)}
          backLabel={screen === 'collection' ? 'Torna alla Collezione' : 'Indietro'}
          onBack={() => setPreview(null)}
          message={error}
        />
      );
    }
    if (screen === 'settings') {
      return (
        <Settings
          previousBuild={previousBuild}
          message={error}
          onResetProfile={enableProfileReset ? resetProfile : undefined}
          onResetAchievements={
            enableProfileReset && readable.current ? resetAchievements : undefined
          }
          microanimations={profile.microanimations !== false}
          onMicroanimations={(microanimations) => publish({ ...latest.current, microanimations })}
          soundEffects={profile.soundEffects !== false}
          onSoundEffects={(soundEffects) => {
            if (!soundEffects) audio.stop();
            publish({ ...latest.current, soundEffects });
          }}
          hapticFeedback={canVibrate ? Boolean(profile.hapticFeedback) : undefined}
          onHapticFeedback={(hapticFeedback) => {
            if (!hapticFeedback && canVibrate) navigator.vibrate(0);
            publish({ ...latest.current, hapticFeedback });
          }}
          onHome={() => setScreen('home')}
        />
      );
    }
    if (screen === 'profile')
      return <ProfilePage score={profile.score ?? initialScore} onHome={() => setScreen('home')} />;
    if (screen === 'achievements')
      return (
        <Achievements
          album={profile.achievements}
          run={profile.streak?.run}
          onHome={() => setScreen('home')}
        />
      );
    if (screen === 'collection') {
      return (
        <Collection
          owned={ownedBackgrounds(profile)}
          completed={completed}
          activeId={active.id}
          onSelect={selectBackground}
          onPreview={openPreview}
          onHome={() => setScreen('home')}
        />
      );
    }
    if ((screen === 'game' || screen === 'result') && session && puzzle) {
      return (
        <Game
          key={`${puzzle.id}:${attempt}`}
          puzzle={puzzle}
          multiplier={attemptMultiplier}
          microanimations={profile.microanimations !== false}
          initialOpeningWave={openingWave}
          initialGame={session.game}
          initialTrial={session.trial}
          onChange={change}
          onFeedback={feedback}
          onReset={() => reset(puzzle)}
          onHome={home}
          availableHints={profile.availableHints}
          onHint={useHint}
          onLogicalHint={useLogicalHint}
          initialPaidLogicalHint={Boolean(session.logicalHint)}
          updateButton={updateButton}
          message={message}
          reward={
            !victoryPlaying &&
            rewards.length > 0 && (
              <Rewards
                items={rewards}
                microanimations={profile.microanimations !== false}
                onPreview={(item) => {
                  setRewards([]);
                  openPreview(item);
                }}
              />
            )
          }
          outcome={
            session.game.status !== 'playing'
              ? {
                  session,
                  nextPuzzle,
                  preparing,
                  onRetry: retryPuzzle,
                  onContinue: continueGame,
                  updateButton,
                }
              : undefined
          }
        />
      );
    }
    return (
      <Home
        onProfile={() => setScreen('profile')}
        streak={
          <StreakPanel
            data={profile.streak}
            played={profile.participation?.days.length ?? 0}
            onTestFreeze={() => {
              const current = latest.current;
              if (!current.streak) return false;
              if (import.meta.env.MODE === 'regression')
                return saveDecision({
                  ...current,
                  streak: { ...current.streak, freezes: current.streak.freezes + 1 },
                });
              return false;
            }}
          />
        }
        previousBuild={previousBuild}
        puzzle={nextPuzzle}
        onAchievements={() => setScreen('achievements')}
        onCollection={() => setScreen('collection')}
        onSettings={() => setScreen('settings')}
        onContinue={continueGame}
        preparing={preparing}
        onRetry={retryPuzzle}
        updateButton={updateButton}
        message={error}
      />
    );
  }

  return (
    <>
      {!preview &&
        (screen === 'home' ||
          screen === 'game' ||
          screen === 'collection' ||
          screen === 'achievements') && <Scene key={active.id} item={active} />}
      {renderScreen()}
      {victoryPlaying && session && !gate && !profile.streak?.waitingWin && (
        <Victory
          lives={session.game.lives}
          applied={attemptMultiplier}
          audio={profile.soundEffects === false ? undefined : audio}
          motion={profile.microanimations !== false}
          onDone={() => {
            setVictoryPlaying(false);
            if (profile.soundEffects !== false && rewards.length && !document.hidden)
              audio.play('unlock');
          }}
        />
      )}
      {bonus && !victoryPlaying && !preview && (
        <div role="status" className="streak-bonus">
          {bonus.participation && (
            <span>Complimenti! Hai giocato per 7 giornate e ottenuto 2 aiuti gratuiti.</span>
          )}
          {bonus.background && <strong>Complimenti! Hai sbloccato un nuovo sfondo.</strong>}
        </div>
      )}
      {awards.length > 0 &&
        !victoryPlaying &&
        !bonus &&
        !preview &&
        !gate &&
        !profile.streak?.waitingWin && (
          <Celebration
            ids={awards}
            motion={profile.microanimations !== false}
            sound={profile.soundEffects !== false ? audio.fanfare : undefined}
            onDone={() => {
              setAwards([]);
              if (advanceAfterAwards.current) {
                advanceAfterAwards.current = false;
                continueAfterAwards();
              }
            }}
          />
        )}
      {profile.streak && (gate || profile.streak.waitingWin) && (
        <RecoveryDialog
          data={profile.streak}
          onChoose={choose}
          key={requestId(profile.streak.run)}
        />
      )}
    </>
  );
}
