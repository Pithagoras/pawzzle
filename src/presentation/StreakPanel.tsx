import { useEffect, useRef, useState } from 'react';
import {
  claimable,
  status,
  recoverable,
  requestId,
  nextReward,
  type Streak,
} from '../domain/streak';
import './streak.css';

function duration(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
export function StreakPanel({
  data,
  onAction,
}: {
  data?: Streak;
  onAction: (kind: 'claim' | 'recover' | 'decline', id: string) => boolean;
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
  const old = data && recoverable(data, now);
  const { label, left } = status(data?.run, now);
  const count = label === 'Interrotto' ? 0 : (data?.run.count ?? 0);
  const [target, hints] = nextReward(count);
  const gift = data?.milestones.find((m) => claimable(data, m, now));
  const history = data?.history.slice(-7).reverse();
  return (
    <>
      <button
        className="flame"
        data-recovery={!!old}
        aria-label={
          'Serie giornaliera, ' +
          count +
          ', ' +
          label +
          (old ? ', recupero disponibile' : '') +
          (gift ? ', premio disponibile' : '')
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
        {old && ' ↺'}
        {gift && <small>+{gift.hints}</small>}
      </button>
      <dialog className="series" ref={dialog} aria-label="Serie giornaliera">
        <h2>Serie giornaliera</h2>
        <strong>
          {count} in serie · Record {data?.record ?? 0}
        </strong>
        <p>
          {!data ? 'Vinci un puzzle per iniziare.' : label + (left ? ' · ' + duration(left) : '')}
        </p>
        {old && (
          <section>
            {old === data?.pending && (
              <p>
                Serie precedente di {old.count} recuperabile per {duration(status(old, now).left)}.
                Le nuove vittorie restano valide.
              </p>
            )}
            {import.meta.env.MODE === 'regression' ? (
              <button
                onClick={() =>
                  setMessage(
                    onAction('recover', requestId(old))
                      ? 'Recupero simulato riuscito'
                      : 'Recupero non riuscito',
                  )
                }
              >
                Simula recupero · solo test
              </button>
            ) : (
              <p>Recupero con pubblicità facoltativa ancora indisponibile.</p>
            )}
          </section>
        )}
        {old && old === data?.pending && (
          <button
            onClick={() =>
              setMessage(
                onAction('decline', requestId(old))
                  ? 'Nuova serie confermata'
                  : 'Rinuncia non riuscita',
              )
            }
          >
            Rinuncia al recupero
          </button>
        )}
        {gift && (
          <section>
            <strong>Traguardo di {gift.target} raggiunto!</strong>
            <button
              onClick={() =>
                setMessage(
                  onAction('claim', gift.id)
                    ? 'Premio aggiunto al saldo!'
                    : 'Riscossione non riuscita. Riprova.',
                )
              }
            >
              Riscuoti {gift.hints} {gift.hints === 1 ? 'aiuto' : 'aiuti'}
            </button>
          </section>
        )}
        <div role="status">{message}</div>
        <p>
          Prossimo traguardo a {target} · +{hints} {hints === 1 ? 'aiuto' : 'aiuti'}
        </p>
        <progress value={count} max={target} aria-label="Verso il traguardo" />
        {!!history?.length && (
          <>
            <h3>Giorni recenti</h3>
            {history.map((e) => (
              <div key={e.id}>
                {e.date.split('-').reverse().join('/')} ·{' '}
                {e.kind === 'played' ? 'Vittoria' : 'Recupero'}
              </div>
            ))}
          </>
        )}
        <button onClick={() => dialog.current?.close()}>Chiudi</button>
      </dialog>
    </>
  );
}
