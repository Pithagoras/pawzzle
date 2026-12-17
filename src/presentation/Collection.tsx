import { status, type Streak } from '../domain/streak';
import { memo, useState, useEffect } from 'react';
import {
  backgrounds,
  backgroundUrl,
  collectionProgress,
  isAvailable,
  requiredStreak,
} from '../data/backgrounds';
import type { Background } from '../data/backgrounds';
import { Command } from './Command';
import logo from '../assets/brand/logo-positive.svg';
import collection from '../assets/commands/collection.svg';
import confirm from '../assets/commands/confirm.svg';
import back from '../assets/commands/back.svg';

export const Scene = memo(function Scene({ item }: { item: Background }) {
  const [unavailable, setUnavailable] = useState(false);
  return unavailable ? null : (
    <img
      className="ambient-scene"
      src={backgroundUrl(item.scene)}
      width={item.width}
      height={item.height}
      alt=""
      aria-hidden="true"
      draggable={false}
      onError={() => setUnavailable(true)}
    />
  );
});

function Thumbnail({ item, described = false }: { item: Background; described?: boolean }) {
  const [unavailable, setUnavailable] = useState(false);
  return unavailable ? null : (
    <img
      className="ambient-thumb"
      src={backgroundUrl(item.thumbnail)}
      width={item.thumbnailWidth}
      height={item.thumbnailHeight}
      alt={described ? item.alt : ''}
      onError={() => setUnavailable(true)}
    />
  );
}

export function Collection({
  owned,
  streak,
  activeId,
  onSelect,
  onPreview,
  onHome,
}: {
  owned?: string[];
  streak?: Streak;
  activeId: string;
  onSelect: (item: Background) => void;
  onPreview: (item: Background) => void;
  onHome: () => void;
}) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const count = status(streak?.run, now).label === 'Interrotto' ? 0 : (streak?.run.count ?? 0);
  const { unlocked, next } = collectionProgress(backgrounds, owned);
  const goal = next ? requiredStreak(next)! : 0;
  const remaining = goal - count;
  return (
    <main className="collection-screen">
      <header className="ambient-panel">
        <button
          type="button"
          className="command collection-back"
          aria-label="Torna alla Home"
          onClick={onHome}
        >
          <span className="command-disc">
            <img src={back} alt="" />
          </span>
        </button>
        <img src={logo} alt="Pawzzle" />
      </header>
      <section className="ambient-panel">
        <h1>La mia collezione</h1>
        <p>
          Sfondi sbloccati: {unlocked}/{backgrounds.length}
        </p>
        {next ? (
          <div className="collection-next" data-locked>
            <h2>Prossima ricompensa</h2>
            <div className="collection-next-body">
              <Thumbnail key={next.id} item={next} />
              <div>
                <strong>{next.title}</strong>
                <p>{remaining === 1 ? 'Manca 1 giorno' : `Mancano ${remaining} giorni`}</p>
                <progress
                  aria-label="Progresso verso la prossima ricompensa"
                  value={count}
                  max={goal}
                />
                <p>
                  {count}/{goal} giorni in serie
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="collection-complete">
            <h2>Collezione completa!</h2>
            <p>Hai sbloccato tutti gli sfondi disponibili.</p>
          </div>
        )}
      </section>
      <div className="ambient-cards">
        {backgrounds.map((item) => {
          const available = isAvailable(item, owned);
          return (
            <article
              key={item.id}
              className="ambient-panel ambient-card"
              data-locked={!available || undefined}
            >
              <Thumbnail item={item} described={available} />
              <h2>{item.title}</h2>
              <p>
                {available
                  ? item.id === activeId
                    ? 'In uso'
                    : 'Disponibile'
                  : `Bloccato · Serie di ${requiredStreak(item)} giorni`}
              </p>
              {available && (
                <>
                  <button
                    className="ambient-select"
                    type="button"
                    aria-label={`Usa sfondo · ${item.title}`}
                    aria-pressed={item.id === activeId}
                    onClick={() => onSelect(item)}
                  />
                  <button
                    className="ambient-preview-button"
                    type="button"
                    aria-label={`Anteprima · ${item.title}`}
                    onClick={() => onPreview(item)}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z" />
                      <circle cx="12" cy="12" r="2.5" />
                    </svg>
                  </button>
                </>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}

export function Preview({
  item,
  selected,
  onSelect,
  onBack,
  backLabel,
  message,
}: {
  item: Background;
  selected: boolean;
  onSelect: () => void;
  onBack: () => void;
  backLabel: string;
  message: string;
}) {
  const [unavailable, setUnavailable] = useState(false);
  return (
    <main className="ambient-preview">
      <Command icon={back} onClick={onBack}>
        {backLabel}
      </Command>
      <div className="ambient-preview-content">
        {unavailable ? (
          <p role="status">Illustrazione non disponibile.</p>
        ) : (
          <img
            className="ambient-art"
            src={backgroundUrl(item.scene)}
            width={item.width}
            height={item.height}
            alt={item.alt}
            onError={() => setUnavailable(true)}
          />
        )}
        <footer className="ambient-panel">
          <h1>{item.title}</h1>
          <p>{item.description}</p>
          {!unavailable && (
            <a href={backgroundUrl(item.scene)} target="_blank" rel="noopener">
              Apri a piena risoluzione
            </a>
          )}
          <Command icon={confirm} disabled={selected || unavailable} onClick={onSelect}>
            {selected ? 'Sfondo in uso' : 'Usa questo sfondo'}
          </Command>
          {message && <p role="status">{message}</p>}
        </footer>
      </div>
    </main>
  );
}

export function Rewards({
  items,
  microanimations,
  onPreview,
}: {
  items: readonly Background[];
  microanimations: boolean;
  onPreview: (item: Background) => void;
}) {
  return items.map((item) => (
    <section
      key={item.id}
      className="ambient-panel ambient-reward"
      data-motion={microanimations ? 'reward' : undefined}
      aria-label="Ricompensa estetica"
    >
      <Thumbnail item={item} />
      <div>
        <strong>Sfondo sbloccato</strong>
        <p>{item.title}</p>
      </div>
      <Command icon={collection} onClick={() => onPreview(item)}>
        Osserva
      </Command>
    </section>
  ));
}
