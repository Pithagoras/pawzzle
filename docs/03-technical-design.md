# Design tecnico v1.1

## Stack e confini
React, TypeScript strict, Vite, Node LTS, npm, React Router (hash routing per hosting statico), useReducer, CSS/SVG locali, vite-plugin-pwa, Vitest, React Testing Library, Playwright, ESLint, Prettier, GitHub Actions/Pages. Selezionare versioni stabili compatibili durante setup e fissarle nel lockfile. Nessun backend, database, Redux, Docker, account o servizi a pagamento. Orientamento portrait preferito, layout responsive e safe area iOS.

## Moduli
```text
src/
  domain/models/
  domain/puzzle-validator.ts
  domain/puzzle-solver.ts
  domain/puzzle-generator.ts
  domain/hint-engine.ts
  application/game-reducer.ts
  application/trial-mode.ts
  application/gesture-handler.ts
  application/progression.ts
  application/game-timer.ts
  infrastructure/storage.ts
  infrastructure/puzzle-repository.ts
  presentation/components/
  presentation/screens/
  presentation/styles/
  assets/
  data/levels.json
  App.tsx
  main.tsx
scripts/
tests/
public/icons/
```
Struttura indicativa, non creare placeholder per funzionalità future. Dominio puro senza React/DOM/storage; applicazione orchestra transizioni e UI; infrastruttura gestisce I/O. Generator e Solver usati offline da CLI; evitare di includerli nel bundle runtime se non necessari.

## Modello dati
```ts
type Difficulty = 'BEGINNER' | 'EASY' | 'MEDIUM' | 'HARD';
interface PuzzleDefinition {
  id: string;
  size: number;
  regions: number[];
  solution: number[];
  difficulty: Difficulty;
  seed?: number;
  generatorVersion?: number;
}
enum CellState { EMPTY = 0, CROSS = 1, PAW = 2, REVEALED_PAW = 3 }
interface TrialState {
  workingBoard: CellState[];
  undoHistory: CellState[][];
}
interface GameSession {
  puzzleId: string;
  board: CellState[];
  errors: number;
  hintsUsed: number;
  elapsedMs: number;
  status: 'IN_PROGRESS' | 'COMPLETED';
  trial: TrialState | null;
  lastFailedPawSignature?: string;
}
interface LevelResult {
  puzzleId: string;
  elapsedMs: number;
  errors: number;
  hintsUsed: number;
  completedAt: string;
}
interface LevelHistory { first: LevelResult; latest: LevelResult; }
interface PlayerProfile {
  availableHints: number;
  highestUnlockedLevel: number; // posizione zero-based nel catalogo
  completedLevels: Record<string, LevelHistory>;
}
interface SaveGame {
  schemaVersion: number;
  profile: PlayerProfile;
  currentSession: GameSession | null;
}
```
Tabellone flat row-major, index = row * N + col; solution = indici dei paw. Catalogo ordinato, ID stabili e definizioni immutabili tra release (non sovrascrivere un puzzle esistente). Stati 2 e 3 contano entrambi come paw. Livello iniziale indice 0.

## AT04 — Gesture definitive (sostituisce ogni versione precedente)
Pointer Events o equivalente verificato su iPhone. Un solo flusso di input, evitare duplicazione click/pointer. Gestire pointercancel, trascinamento, multitouch (non considerarli tap) e tastiera accessibile. Usare `touch-action: manipulation` sulle celle, evitare selezione del testo e zoom involontario, senza disabilitare globalmente lo zoom accessibile.
- Costante configurabile `DOUBLE_TAP_MS = 300`.
- Primo tap valido: registrare indice, timestamp monotono e deadline; avviare timer. Non mutare board, Undo, storage o simbolo.
- Secondo tap stessa cella entro 300 ms: cancellare timer, emettere un solo evento DOUBLE_TAP; nessuna croce intermedia.
- Scadenza senza secondo tap: emettere SINGLE_TAP una sola volta.
- Tap differente: risolvere precedente come singolo, avviare nuova attesa. Tap dopo deadline: risolvere precedente e trattare nuovo tap autonomamente. Usare timestamp oltre al timer per evitare ritardi del loop.
- Triplo tap: doppio + singolo. Dopo doppio cancellare pending.
- Azioni esplicite (Undo/Conferma/Verifica/Prova/Aiuto): risolvere prima il tap pendente come singolo, poi valutare stato e azione; reset/abbandono confermato annulla pending; nessun callback obsoleto può agire su nuova sessione o modalità. Su background risolvere pending, checkpoint e cancellare timer; mai ripristinare timer pendenti.
- Cella rivelata: nessuna modifica; no-op non aggiunge Undo. In modalità Prova il doppio genera un solo snapshot.
- Singolo: EMPTY→CROSS; CROSS/PAW→EMPTY. Doppio: EMPTY/CROSS→PAW; PAW invariato. REVEALED_PAW invariato.

## Reducer e persistenza
Azioni semantiche SINGLE_TAP, DOUBLE_TAP, START_TRIAL, UNDO_TRIAL, COMMIT_TRIAL, CANCEL_TRIAL, VERIFY, REVEAL_HINT, RESET, START_LEVEL, ABANDON, TIMER_CHECKPOINT. Reducer puro; timestamp e scelta casuale forniti come input, non generati dentro reducer. Copiare array senza mutazioni. In Prova board consolidato resta immutato; workingBoard copia; history contiene snapshot pre-mossa solo per cambi reali. Conferma sostituisce board; Annulla scarta trial. Guardie anche nel reducer, non solo UI. Aiuto: candidato corretto mancante, saldo>0, Normale e partita in corso; aggiornare board+saldo+statistica insieme. Verifica: N paw, Normale, partita in corso; errori senza indicazioni di celle. Completamento aggiorna profilo e sessione insieme, idempotente. Il reset conserva paw rivelati e saldo; azzera tempo/errori secondo proposta funzionale. Replay mantiene storico e inizia nuova sessione.

Salvare un unico JSON `pawzzle.savegame` con schemaVersion iniziale 1. Validare shape, range, lunghezze, puzzleId, trial, saldo e integrità; gestione esplicita di dati incompatibili/corrotti (non sovrascrivere silenziosamente). Gestire quota/errore storage con messaggio e possibilità di riprovare; non dichiarare persistenza riuscita se fallisce. Inizializzazione profilo solo se realmente nuovo. Salvataggio dopo ogni azione persistente, checkpoint timer periodico (proposta 5 s) e visibilitychange/pagehide. Misurare solo schermata partita visibile e attiva, inclusa Prova; nessun tick mentre hidden/completed. Nessuna garanzia di recupero se il sistema cancella storage. Multi-tab: non supportare editing concorrente nell'MVP; avvisare in caso di modifica esterna e richiedere reload per evitare overwrite.

## PWA e hosting
Manifest name/short_name Pawzzle, display standalone, orientation portrait, start_url/scope coerenti con base path; icone originali PNG 192/512 e apple-touch-icon; theme/background provvisori. Precache app shell, bundle, livelli, CSS, asset; nessun CDN runtime. HTTPS. Hash routing per refresh su Pages; base relativa o /repository/ corretta in Vite, manifest e SW. Aggiornamenti senza reload durante una partita: segnalare update e applicarlo a richiesta dopo salvataggio; verificare migrazioni e compatibilità catalogo. Non cancellare localStorage aggiornando SW.

## Decisioni rimandate
Deduction Engine, economia aiuti, monetizzazione, account/cloud, generazione sul device, audio e rifiniture decorative. Non creare astrazioni speculative.
