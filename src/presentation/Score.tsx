import { useEffect, useLayoutEffect, useRef, useState, useId } from 'react';
import { scoreResult, maxMultiplier, type Score } from '../domain/score';
import type { createGameAudio } from '../infrastructure/game-audio';
import back from '../assets/commands/back.svg';
import magnus from '../assets/magnus.webp';
import heart from '../assets/hud/heart-full.svg';
import './score.css';

export function Multiplier({
  value,
  compact = false,
  from,
}: {
  value: number;
  compact?: boolean;
  from?: number;
}) {
  const id = useId();
  return (
    <span
      className={'multiplier' + (compact ? ' compact' : '')}
      role="img"
      aria-label={'Moltiplicatore ×' + value}
      data-max={value === maxMultiplier}
    >
      {Array.from({ length: maxMultiplier }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 32 32"
          aria-hidden="true"
          className={i < value ? 'lit' : i < (from ?? 0) ? 'dim' : ''}
          style={{
            animationDelay:
              from && i >= value && i < from ? (from - i - 1) * 110 + 'ms' : undefined,
          }}
        >
          {i === 0 && (
            <defs>
              <linearGradient id={id} x2="25%" y2="100%">
                <stop stopColor="#fffac2" />
                <stop offset=".35" stopColor="#ffc640" />
                <stop offset=".6" stopColor="#ed9815" />
                <stop offset=".9" stopColor="#ffe17b" />
              </linearGradient>
            </defs>
          )}
          <g strokeWidth="1.25" fill={'url(#' + id + ')'}>
            <ellipse cx="11" cy="7" rx="3.6" ry="5.4" transform="rotate(-12 11 7)" />
            <ellipse cx="21" cy="7" rx="3.6" ry="5.4" transform="rotate(12 21 7)" />
            <ellipse cx="4.5" cy="14" rx="3.2" ry="4.6" transform="rotate(-24 4.5 14)" />
            <ellipse cx="27.5" cy="14" rx="3.2" ry="4.6" transform="rotate(24 27.5 14)" />
            <path d="M16 14C11 14 5 23 6 26C8 33 12 28 16 28S25 33 26 26C27 23 21 14 16 14Z" />
          </g>
        </svg>
      ))}
      <b>×{value}</b>
    </span>
  );
}
function Ornament() {
  return (
    <svg className="filigree" viewBox="0 0 220 22" aria-hidden="true">
      {[false, true].map((flip) => (
        <g key={String(flip)} transform={flip ? 'translate(220) scale(-1 1)' : undefined}>
          <path
            d="M4 13Q45 9 66 13T100 11Q92 -2 82 6Q78 10 85 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M69 12Q58 2 49 5Q55 11 69 12M92 14Q80 13 73 20Q85 21 92 14" />
          <circle cx="40" cy="7" r="2" />
        </g>
      ))}
      <path d="M110 1Q111 10 119 11Q111 12 110 21Q109 12 101 11Q109 10 110 1" />
    </svg>
  );
}
export function ProfilePage({ score, onHome }: { score: Score; onHome: () => void }) {
  return (
    <main className="album profile-page">
      <header>
        <button aria-label="Torna alla Home" onClick={onHome}>
          <img src={back} alt="" />
        </button>
        <h1>Il mio profilo</h1>
      </header>
      <section>
        <Ornament />
        <img className="profile-avatar" src={magnus} alt="Magnus" width="512" height="512" />
        <div className="profile-points">
          <strong className="score-number">{score.total.toLocaleString('it-IT')}</strong>
          <span>Punti complessivi</span>
        </div>
        <Multiplier value={score.multiplier} />
        <Ornament />
      </section>
    </main>
  );
}
export function Victory({
  lives,
  applied,
  audio,
  motion,
  onDone,
}: {
  lives: number;
  applied: number;
  audio?: ReturnType<typeof createGameAudio>;
  motion: boolean;
  onDone: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The winning pointerup can deliver its synthetic click to this newly opened dialog.
  const pressedHere = useRef(false);
  const done = useRef(onDone);
  useLayoutEffect(() => {
    done.current = onDone;
  });
  const [animate] = useState(
    () => motion && !matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [count, setCount] = useState(animate ? 0 : lives);
  const [updated, setUpdated] = useState(!animate);
  const { points, nextMultiplier } = scoreResult('won', lives, applied);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    if (!document.hidden) audio?.play('victory');
    const timers = [setTimeout(() => done.current(), animate ? 1900 : 1400)];
    if (animate) {
      for (let i = 0; i < lives; i++)
        timers.push(
          setTimeout(
            () => {
              setCount(i + 1);
              audio?.chime(i);
            },
            580 + i * 280,
          ),
        );
      timers.push(setTimeout(() => setUpdated(true), 1360));
    }
    return () => timers.forEach(clearTimeout);
  }, [animate, lives, audio]);
  function skip() {
    audio?.stop();
    done.current();
  }
  return (
    <dialog
      ref={dialog}
      className="score-dialog"
      aria-labelledby="score-title"
      data-animate={animate}
      data-updated={updated}
      onCancel={skip}
      onPointerDown={() => {
        pressedHere.current = true;
      }}
      onPointerCancel={() => {
        pressedHere.current = false;
      }}
      onClick={(event) => {
        if (pressedHere.current || event.detail === 0) skip();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          skip();
        }
      }}
    >
      <h2 id="score-title">Ben fatto!</h2>
      <Ornament />
      <div className="score-hearts">
        {Array.from({ length: lives }, (_, i) => (
          <img key={i} src={heart} alt="Vita" data-lit={i < count} />
        ))}
        <span className="coin">×{applied}</span>
      </div>
      <strong className="score-number" data-final={count === lives} aria-label={points + ' punti'}>
        {count ? '+' + (count === lives ? points : count * applied) : 0}
      </strong>
      <Multiplier value={updated ? nextMultiplier : applied} />
      <Ornament />
    </dialog>
  );
}
