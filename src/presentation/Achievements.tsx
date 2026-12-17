import back from '../assets/commands/back.svg';
import './achievements.css';

import { achievementFamilies } from '../data/achievements';

const total = achievementFamilies.reduce((sum, family) => sum + family.entries.length, 0);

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
        {achievementFamilies.map((f) => (
          <section key={f.name}>
            <h2>{f.name}</h2>
            {f.entries.map((slot) => (
              <article key={slot.id} data-achievement={slot.id}>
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
                  <h3>{slot.title}</h3>
                  <p>{slot.description}</p>
                  {slot.target && (
                    <div className="album-meter">
                      <progress value={0} max={slot.target} aria-label={slot.title} />
                      0/{slot.target}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
