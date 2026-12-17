import { backgrounds, backgroundUrl, isAvailable, requiredStreak } from '../data/backgrounds';
import { participationReward } from '../domain/participation';
import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { type Decision, status, requestId, streakMilestones, type Streak } from '../domain/streak';
import './streak.css';

function duration(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
export function StreakPanel({
  data,
  owned,
  played,
  onTestFreeze,
}: {
  data?: Streak;
  owned?: string[];
  played: number;
  onTestFreeze: () => boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [now, setNow] = useState(Date.now);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);

  const { label, left } = status(data?.run, now);
  const count = label === 'Interrotto' ? 0 : (data?.run.count ?? 0);
  const target = streakMilestones.find((m) => m.target > count)?.target;
  const next = streakMilestones
    .filter((m) => m.target > count)
    .map((m) => backgrounds.find((item) => item.id === m.backgroundId))
    .find((item) => item && !isAvailable(item, owned));
  const progress = played ? ((played - 1) % participationReward.days) + 1 : 0;

  return (
    <>
      <button
        className="flame"
        aria-label={
          'Serie giornaliera, ' + count + (label === 'In scadenza' ? ', in scadenza' : '')
        }
        onClick={() => {
          setNow(Date.now());
          setMessage('');
          dialog.current?.showModal();
        }}
      >
        <svg width="29" height="34" viewBox="0 0 32 38" aria-hidden="true">
          <path
            fill="#fa863d"
            stroke="#743821"
            strokeWidth="2.2"
            strokeLinejoin="round"
            d="M13 2Q25 7 24 18L28 13C38 40 1 43 2 23Q2 17 10 11L10 17Q17 12 13 2Z"
          />
          <path fill="#fff09a" d="M16 17C15 24 8 24 11 31Q16 37 22 30Q24 24 16 17" />
        </svg>
        {count}
        {label === 'In scadenza' && <b>!</b>}
      </button>
      <dialog className="series" ref={dialog} aria-label="Serie giornaliera">
        <h2>Serie giornaliera</h2>
        <strong>
          {count} in serie · Record {data?.record ?? 0}
        </strong>
        <p>
          {!count
            ? 'Vinci in due giorni diversi entro 24 ore per iniziare la serie.'
            : label + (left ? ' · ' + duration(left) : '')}
        </p>
        <div role="status">{message}</div>
        <section className="streak-goal">
          {next && <img src={backgroundUrl(next.thumbnail)} alt="" />}
          <div>
            <strong>
              {target ? 'Prossimo traguardo · ' + target + ' giorni' : 'Traguardi completati'}
            </strong>
            {target && <progress value={count} max={target} aria-label="Verso il traguardo" />}
            {next && (
              <span>
                {next.title}
                {requiredStreak(next) !== target ? ' · ' + requiredStreak(next) + ' giorni' : ''}
              </span>
            )}
          </div>
        </section>
        <section className="attendance">
          <strong>Premio di partecipazione</strong>
          <div className="day-track" aria-hidden="true">
            {Array.from({ length: participationReward.days }, (_, i) => (
              <i key={i} data-filled={i < progress} />
            ))}
          </div>
          <span>
            {progress}/{participationReward.days} giornate · +{participationReward.hints} aiuti
          </span>
        </section>
        <div className="freeze-balance">
          <Snow /> Streak Freeze · {data?.freezes ?? 0}
        </div>
        {import.meta.env.MODE === 'regression' && data && (
          <button
            onClick={() =>
              setMessage(onTestFreeze() ? 'Saldo di prova aggiornato' : 'Salvataggio non riuscito')
            }
          >
            +1 Freeze · solo test
          </button>
        )}
        <button onClick={() => dialog.current?.close()}>Chiudi</button>
      </dialog>
    </>
  );
}
function Snow() {
  return (
    <svg
      width="24"
      height="24"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path key={angle} transform={'rotate(' + angle + ' 12 12)'} d="M12 12V2 M9 4L12 7L15 4" />
      ))}
    </svg>
  );
}
export function RecoveryDialog({
  data,
  onChoose,
}: {
  data: Streak;
  onChoose: (key: string, choice: Decision) => boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [now, setNow] = useState(Date.now);
  const [failed, setFailed] = useState(false);
  const key = requestId(data.run);
  const { left, label } = status(data.run, Math.max(now, data.waitingWin?.at ?? 0));
  const test = import.meta.env.MODE === 'regression';
  function select(choice: Decision) {
    if (!onChoose(key, choice)) setFailed(true);
  }
  useLayoutEffect(() => {
    ref.current?.showModal();
  }, []);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  useEffect(() => {
    if (label === 'Interrotto' && !failed) select('expired');
  }, [label, failed]);
  return (
    <dialog
      ref={ref}
      className="series rescue"
      aria-labelledby="rescue-title"
      onCancel={(e) => e.preventDefault()}
      onClose={() => ref.current?.showModal()}
    >
      <div className="rescue-count">{data.run.count}</div>
      <h2 id="rescue-title">Salva la tua serie</h2>
      <p>
        {data.waitingWin ? 'Vittoria salvata! Scegli come contarla.' : 'Scegli come continuare.'}
      </p>
      <strong>Tempo rimasto · {duration(left)}</strong>
      <button disabled={!test || !left} onClick={() => select('rewarded')}>
        Guarda una pubblicità<small>{test ? 'Simulazione · solo test' : 'Non disponibile'}</small>
      </button>
      <button className="ice" disabled={!data.freezes || !left} onClick={() => select('freeze')}>
        <Snow /> Usa uno Streak Freeze
        <small>
          Saldo · {data.freezes}
          {!data.freezes ? ' — Non disponibile' : ''}
        </small>
      </button>
      <button className="skip" onClick={() => select('decline')}>
        Continua senza recuperare
      </button>
      <small>
        {data.waitingWin ? 'La vittoria inizierà una nuova serie.' : 'La serie ripartirà da zero.'}{' '}
        Il record resta tuo.
      </small>
      {failed && <p role="alert">Salvataggio non riuscito. Riprova.</p>}
    </dialog>
  );
}
