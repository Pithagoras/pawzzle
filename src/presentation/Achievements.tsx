import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { emptyAlbum, progress, medals, type Album } from '../domain/achievements';
import { status, type Streak } from '../domain/streak';
const image = (id: string) => import.meta.env.BASE_URL + 'art/medals/' + id + '.webp';
import { achievementFamilies } from '../data/achievements';
import back from '../assets/commands/back.svg';
import './achievements.css';

const total = medals.length;

function Sprig() {
  return (
    <svg viewBox="0 0 35 24" aria-hidden="true">
      <path d="M2 3Q13 3 15 11Q6 11 2 3M5 17Q12 11 21 16Q12 22 5 17M15 0Q24 5 22 14Q14 9 15 0M26 6Q32 12 28 19Q23 13 26 6" />
      <path d="M10 8L34 22" fill="none" stroke="currentColor" />
    </svg>
  );
}

export function Achievements({
  album = emptyAlbum(),
  run,
  onHome,
}: {
  album?: Album;
  run?: Streak['run'];
  onHome: () => void;
}) {
  const count = Object.keys(album.dates).length;
  const current = status(run, Date.now()).label === 'Interrotto' ? { ...album, days: 0 } : album;
  return (
    <main className="album">
      <header>
        <button type="button" aria-label="Torna alla Home" onClick={onHome}>
          <img src={back} alt="" />
        </button>
        <h1>
          <Sprig />I miei traguardi
          <Sprig />
        </h1>
      </header>
      <div className="album-pages" tabIndex={0} role="region" aria-label="Medaglie">
        <div className="album-total">
          <strong>Medaglie conquistate</strong>
          <b>
            {count}/{total}
          </b>
          <progress value={count} max={total} aria-label="Medaglie conquistate" />
        </div>
        {achievementFamilies.map((f) => (
          <section key={f.name}>
            <h2>{f.name}</h2>
            {f.entries.map((slot) => {
              const date = album.dates[slot.id];
              const amount = date ? slot.target : progress(slot.id, current);
              return (
                <article key={slot.id} data-achievement={slot.id}>
                  <div
                    className="socket"
                    role="img"
                    aria-label={date ? 'Medaglia conquistata' : 'Medaglia da conquistare'}
                  >
                    {date ? (
                      <img src={image(slot.id)} alt="" />
                    ) : (
                      <svg viewBox="0 0 24 28" aria-hidden="true">
                        <rect x="2" y="11" width="20" height="16" rx="3" />
                        <path
                          d="M6 12V8a6 6 0 0 1 12 0v4"
                          stroke="currentColor"
                          fill="none"
                          strokeWidth="3"
                        />
                        <path
                          d="M12 17v4"
                          stroke="#ffe0ab"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="album-copy">
                    <h3>{slot.title}</h3>
                    <p>{slot.description}</p>
                    {slot.target && (
                      <div className="album-meter">
                        <progress value={amount} max={slot.target} aria-label={slot.title} />
                        {amount}/{slot.target}
                      </div>
                    )}
                    {date && <time dateTime={date}>{date.split('-').reverse().join('/')}</time>}
                  </div>
                </article>
              );
            })}
          </section>
        ))}
      </div>
    </main>
  );
}

// Mount the whole queue up front. Each medal decodes the very image it will display.
function MedalArt({ id, active }: { id: string; active: boolean }) {
  const ref = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<'pending' | 'ready' | 'fallback'>('pending');
  const src = image(id);
  useEffect(() => {
    const img = ref.current!;
    let mounted = true;
    void img.decode().then(
      () => {
        if (mounted) setState('ready');
      },
      () => {
        if (mounted) setState('fallback');
      },
    );
    return () => {
      mounted = false;
    };
  }, []);
  return (
    <div hidden={!active} className={active ? 'medal-art' : undefined} data-image={state}>
      <img ref={ref} src={src} alt="" />
      {active && state === 'ready' && (
        <>
          <i style={{ maskImage: 'url(' + src + ')', WebkitMaskImage: 'url(' + src + ')' }} />
          <span aria-hidden="true">✦</span>
          <span aria-hidden="true">✦</span>
          <span aria-hidden="true">✦</span>
          <span aria-hidden="true">✦</span>
        </>
      )}
    </div>
  );
}

export function Celebration({
  ids,
  motion,
  sound,
  onDone,
}: {
  ids: string[];
  motion: boolean;
  sound?: () => void;
  onDone: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const slot = medals.find((m) => m.id === ids[index])!;
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => sound?.(), motion ? 300 : 0);
    return () => window.clearTimeout(timer);
  }, [sound, index, motion]);
  return (
    <dialog
      ref={ref}
      className="medal-dialog"
      data-motion={motion}
      aria-labelledby="award-heading"
      onCancel={(event) => event.preventDefault()}
    >
      <h2 id="award-heading">Nuovo traguardo!</h2>
      <div aria-live="polite" aria-atomic="true">
        {ids.map((id, position) => (
          <MedalArt key={id} id={id} active={position === index} />
        ))}
        <h3>{slot.title}</h3>
        <p>{slot.description}</p>
        {ids.length > 1 && (
          <small>
            {index + 1} / {ids.length}
          </small>
        )}
      </div>
      <button
        type="button"
        onClick={() => (index + 1 === ids.length ? onDone() : setIndex(index + 1))}
      >
        Continua
      </button>
    </dialog>
  );
}
