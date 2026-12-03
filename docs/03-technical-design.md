# Design tecnico v1.1

## Stack e confini
React, TypeScript strict, Vite, Node LTS, npm, React Router (hash routing per hosting statico), useReducer, CSS/SVG locali, vite-plugin-pwa, Vitest, React Testing Library, Playwright, ESLint, Prettier, GitHub Actions/Pages. Selezionare versioni stabili compatibili durante setup e fissarle nel lockfile. Nessun backend, database, Redux, Docker, account o servizi a pagamento. Orientamento portrait preferito, layout responsive e safe area iOS.

Lo SPK usa React, TypeScript strict, Vite, vite-plugin-pwa, Vitest e Playwright. La schermata demo è unica e salva un array JSON di 16 celle in `pawzzle.spike.board`. Moduli, routing, reducer e schema di salvataggio descritti qui sotto appartengono al progetto MVP.

### Audit dipendenze SPK · 3 dicembre 2026

`npm audit` segnala quattro pacchetti a severità moderata lungo la catena di sviluppo `vite-plugin-pwa@2.0.0 → workbox-build@7.4.1 → glob@11.1.0 → minimatch@10.2.6`. Le segnalazioni di vite-plugin-pwa e workbox-build derivano dalle dipendenze transitive. `npm audit --omit=dev` riporta zero vulnerabilità.

| Dipendenza | Impatto e correzione upstream |
|---|---|
| `glob@11.1.0` | L’annullamento può lasciare proseguire una scansione del filesystem. Correzioni disponibili in 13.0.7 e 14.0.2. [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) |
| `minimatch@10.2.6` | Pattern non fidati possono causare consumo eccessivo di risorse. Correzione in 11.0.1. [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) |
| `minimatch@10.2.6` | L’escape può produrre corrispondenze più ampie o più strette del testo letterale. Correzione in 11.0.8. [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) |

Nello SPK queste librerie elaborano file e pattern durante la build del precache. Il browser riceve il risultato di generazione e le librerie segnalate sono assenti da `dist`. Il rischio residuo riguarda quindi il processo di build, soprattutto se in futuro ricevesse file o pattern non fidati.

Mantenere la build su sorgenti e pattern fidati e verificare l’audit quando vite-plugin-pwa o Workbox offriranno un aggiornamento compatibile che includa le correzioni. Un eventuale override transitorio richiede una verifica esplicita di compatibilità con Workbox e l’intera regressione PWA. Il suggerimento automatico di npm comporta il downgrade a vite-plugin-pwa 1.1.0, che dichiara compatibilità fino a Vite 7. Il lockfile dello SPK conserva le versioni collaudate con Vite 8.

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
Pointer Events o equivalente verificato su iPhone. Un solo flusso di input, evitare duplicazione click/pointer. Gestire Pointer Events e tastiera accessibile. Usare pointer capture e `touch-action: pinch-zoom` sul tabellone per riservare al trascinamento il movimento a un dito, mantenere il pinch zoom ed evitare lo zoom da doppio tap. Evitare la selezione del testo. Il feedback di pressione è una lieve variazione di luminosità, indipendente dalla marcatura.
- Costante configurabile `DOUBLE_TAP_MS = 250`.
- Al primo rilascio valido senza trascinamento emettere subito SINGLE_TAP e salvare l’eventuale modifica. Conservare solo indice e timestamp monotono per riconoscere una possibile coppia.
- Un secondo rilascio sulla stessa cella entro 250 ms inclusi emette DOUBLE_TAP e imposta l’impronta. L’effetto del primo tap è visibile e può essere una croce. Oltre 250 ms il rilascio emette un nuovo SINGLE_TAP. Il riconoscimento usa i timestamp, senza timer.
- La pressione di un’altra cella, l’avvio di un trascinamento, le azioni esplicite e il passaggio in background azzerano il riconoscimento della coppia. Il primo singolo resta applicato. Dopo un doppio azzerare il riconoscimento, così il terzo tap è un nuovo singolo.
- In Prova un doppio tap è una sola operazione logica di Undo. Al primo tap registrare lo snapshot pre-mossa e riutilizzarlo se il secondo tap completa la coppia. Undo ripristina la cella allo stato precedente al primo tap. Una cella rivelata rimane immutabile e non produce Undo.
- Singolo: EMPTY→CROSS e CROSS→EMPTY. Solo in Prova PAW→EMPTY. In Normale PAW resta invariato a entrambi i tap. Il doppio imposta PAW sulle celle editabili e REVEALED_PAW rimane immutabile in entrambe le modalità. Lo SPK usa le regole di Normale e offre un reset generale con conferma.
- Trascinamento: partire al superamento della tolleranza del tap o all’ingresso in un’altra cella, senza attesa. Per ogni segmento, includere i campioni coalescenti disponibili e intersecare il percorso con le celle. Un contatto di solo vertice non attraversa la cella. Fissare la modalità allo stato della cella iniziale alla pressione: EMPTY seleziona INSERT_CROSS, CROSS seleziona REMOVE_CROSS, PAW e REVEALED_PAW impediscono l’avvio. Applicare subito la sola transizione EMPTY→CROSS per INSERT_CROSS o CROSS→EMPTY per REMOVE_CROSS, anche sulla prima cella, e salvare le modifiche della demo. La modalità resta fissa e i ripassi sono idempotenti.
- Uscita dal tabellone, pointercancel, perdita della cattura e multitouch terminano il trascinamento e conservano le modifiche già applicate. Ignorare l’eventuale rientro con lo stesso contatto e il tap al rilascio. Nella futura modalità Prova, conservare un solo snapshot pre-trascinamento se il gesto di inserimento o cancellazione modifica almeno una cella.

## Reducer e persistenza
Azioni semantiche SINGLE_TAP, DOUBLE_TAP, START_TRIAL, UNDO_TRIAL, COMMIT_TRIAL, CANCEL_TRIAL, VERIFY, REVEAL_HINT, RESET, START_LEVEL, ABANDON, TIMER_CHECKPOINT. Reducer puro; timestamp e scelta casuale forniti come input, non generati dentro reducer. Copiare array senza mutazioni. In Prova board consolidato resta immutato; workingBoard copia; history contiene snapshot pre-mossa solo per cambi reali. Conferma sostituisce board; Annulla scarta trial. Guardie anche nel reducer, non solo UI. Aiuto: candidato corretto mancante, saldo>0, Normale e partita in corso; aggiornare board+saldo+statistica insieme. Verifica: N paw, Normale, partita in corso; errori senza indicazioni di celle. Completamento aggiorna profilo e sessione insieme, idempotente. Il reset conserva paw rivelati e saldo; azzera tempo/errori secondo proposta funzionale. Replay mantiene storico e inizia nuova sessione.

Salvare un unico JSON `pawzzle.savegame` con schemaVersion iniziale 1. Validare shape, range, lunghezze, puzzleId, trial, saldo e integrità; gestione esplicita di dati incompatibili/corrotti (non sovrascrivere silenziosamente). Gestire quota/errore storage con messaggio e possibilità di riprovare; non dichiarare persistenza riuscita se fallisce. Inizializzazione profilo solo se realmente nuovo. Salvataggio dopo ogni azione persistente, checkpoint timer periodico (proposta 5 s) e visibilitychange/pagehide. Misurare solo schermata partita visibile e attiva, inclusa Prova; nessun tick mentre hidden/completed. Nessuna garanzia di recupero se il sistema cancella storage. Multi-tab: non supportare editing concorrente nell'MVP; avvisare in caso di modifica esterna e richiedere reload per evitare overwrite.

## PWA e hosting
Manifest name/short_name Pawzzle, display standalone, orientation portrait, start_url/scope coerenti con base path; icone originali PNG 192/512 e apple-touch-icon; theme/background provvisori. Precache app shell, bundle, livelli, CSS, asset; nessun CDN runtime. HTTPS. Hash routing per refresh su Pages; base relativa o /repository/ corretta in Vite, manifest e SW. Aggiornamenti senza reload durante una partita: segnalare update e applicarlo a richiesta dopo salvataggio; verificare migrazioni e compatibilità catalogo. Non cancellare localStorage aggiornando SW.

## Decisioni rimandate
Feedback aptico per una futura distribuzione nativa, Deduction Engine, economia aiuti, monetizzazione, account/cloud, generazione sul device, audio e rifiniture decorative. Non creare astrazioni speculative.
