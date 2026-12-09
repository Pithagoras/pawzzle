import { memo, useState } from 'react';
import { backgrounds, backgroundUrl, isAvailable } from '../data/backgrounds';
import type { Background } from '../data/backgrounds';
import { Command } from './Command';
import logo from '../assets/brand/logo-positive.svg';
import home from '../assets/commands/home.svg';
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
  completed,
  activeId,
  onPreview,
  onHome,
}: {
  completed: number;
  activeId: string;
  onPreview: (item: Background) => void;
  onHome: () => void;
}) {
  return (
    <main className="collection-screen">
      <header className="ambient-panel">
        <img src={logo} alt="Pawzzle" />
      </header>
      <section className="ambient-panel">
        <h1>La mia collezione</h1>
        <p>
          {backgrounds.filter((item) => isAvailable(item, completed)).length} su{' '}
          {backgrounds.length} sbloccati
        </p>
      </section>
      <div className="ambient-cards">
        {backgrounds.map((item) => {
          const available = isAvailable(item, completed);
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
                  : `Bloccato · Completa il livello ${item.requiredCompleted}`}
              </p>
              {available && (
                <Command
                  icon={collection}
                  aria-label={`Anteprima · ${item.title}`}
                  onClick={() => onPreview(item)}
                >
                  Anteprima
                </Command>
              )}
            </article>
          );
        })}
      </div>
      <Command icon={home} onClick={onHome}>
        Torna alla Home
      </Command>
    </main>
  );
}

export function Preview({
  item,
  selected,
  onSelect,
  onBack,
  message,
}: {
  item: Background;
  selected: boolean;
  onSelect: () => void;
  onBack: () => void;
  message: string;
}) {
  const [unavailable, setUnavailable] = useState(false);
  return (
    <main className="ambient-preview">
      <Command icon={back} onClick={onBack}>
        Indietro
      </Command>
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
    </main>
  );
}

export function Rewards({
  items,
  onPreview,
}: {
  items: readonly Background[];
  onPreview: (item: Background) => void;
}) {
  return items.map((item) => (
    <section
      key={item.id}
      className="ambient-panel ambient-reward"
      aria-label="Ricompensa estetica"
    >
      <Thumbnail item={item} />
      <div>
        <strong role="status">Nuovo sfondo sbloccato!</strong>
        <p>{item.title}</p>
      </div>
      <Command icon={collection} onClick={() => onPreview(item)}>
        Osserva
      </Command>
    </section>
  ));
}
