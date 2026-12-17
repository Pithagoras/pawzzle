import back from '../assets/commands/back.svg';
import './achievements.css';

interface Slot {
  title: string;
  description: string;
  target?: number;
  achievedOn?: string;
}

// Unnamed spaces are reserved for the remaining catalog entries.
const families: { name: string; size: number; entries: Slot[] }[] = [
  {
    name: 'Progressione',
    size: 3,
    entries: [
      { title: 'La prima impronta', description: 'Completa il primo puzzle' },
      { title: 'Zampe in cammino', description: 'Completa 10 puzzle', target: 10 },
      { title: 'Un gatto curioso', description: 'Completa 50 puzzle', target: 50 },
    ],
  },
  {
    name: 'Costanza',
    size: 5,
    entries: [{ title: 'Sette vite', description: 'Streak di 7 giorni' }],
  },
  { name: 'Velocità', size: 5, entries: [] },
  { name: 'Precisione', size: 5, entries: [] },
  { name: 'Maestria', size: 5, entries: [] },
  { name: 'Perseveranza', size: 5, entries: [] },
];
const total = families.reduce((sum, f) => sum + f.size, 0);

function Sprig() {
  return (
    <svg viewBox="0 0 35 24" aria-hidden="true">
      <path d="M2 3Q13 3 15 11Q6 11 2 3M5 17Q12 11 21 16Q12 22 5 17M15 0Q24 5 22 14Q14 9 15 0M26 6Q32 12 28 19Q23 13 26 6" />
      <path d="M10 8L34 22" fill="none" stroke="currentColor" />
    </svg>
  );
}

export function Achievements({ onHome }: { onHome: () => void }) {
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
          <b>0/{total}</b>
          <progress value={0} max={total} aria-label="Medaglie conquistate" />
        </div>
        {families.map((f) => (
          <section key={f.name}>
            <h2>{f.name}</h2>
            {Array.from({ length: f.size }, (_, i) => {
              const slot = f.entries[i];
              return (
                <article key={i}>
                  <div className="socket" role="img" aria-label="Medaglia da conquistare">
                    <svg viewBox="0 0 24 28" aria-hidden="true">
                      <rect x="2" y="11" width="20" height="16" rx="3" />
                      <path
                        d="M6 12V8a6 6 0 0 1 12 0v4"
                        stroke="currentColor"
                        fill="none"
                        strokeWidth="3"
                      />
                      <path d="M12 17v4" stroke="#ffe0ab" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className="album-copy">
                    <h3>{slot?.title ?? f.name + ' · ' + String(i + 1).padStart(2, '0')}</h3>
                    {slot && <p>{slot.description}</p>}
                    {slot?.target && (
                      <div className="album-meter">
                        <progress value={0} max={slot.target} aria-label={slot.title} />
                        0/{slot.target}
                      </div>
                    )}
                    {slot?.achievedOn && <time dateTime={slot.achievedOn}>{slot.achievedOn}</time>}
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
