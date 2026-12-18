# Design tecnico v1.1

## Stack e confini
React, TypeScript strict, Vite, Node LTS, npm, CSS/SVG locali, vite-plugin-pwa, Vitest, React Testing Library, Playwright, ESLint, Prettier, GitHub Actions/Pages. Selezionare versioni stabili compatibili durante setup e fissarle nel lockfile. Nessun backend, database, Redux, Docker, account o servizi a pagamento. Orientamento portrait preferito, layout responsive e safe area iOS.

Lo SPK usa React, TypeScript strict, Vite, vite-plugin-pwa, Vitest e Playwright. La Foundation mantiene le versioni dirette e aggiunge ESLint, il parser Babel per TS/TSX, Prettier e le definizioni Node usate dai test browser. TypeScript 7 esegue il typecheck e controlla le dichiarazioni inutilizzate. Il parser Babel consente il lint sintattico con TypeScript 7 senza un secondo compilatore.

La demo F0 ha un entry point `src/main.tsx` e quattro moduli: `domain` contiene stati e transizioni della cella, `application` contiene riconoscimento del tap e geometria del drag, `presentation` contiene la schermata React e il collegamento ai Pointer Events, `infrastructure` contiene persistenza e registrazione PWA. Domain e Application sono indipendenti da React, DOM e storage. I modelli di sessione, routing e reducer descritti qui sotto appartengono al progetto MVP.

### Audit dipendenze SPK · 3 dicembre 2026

`npm audit` segnala quattro pacchetti a severità moderata e tre advisory distinti. La catena di sviluppo è `vite-plugin-pwa@2.0.0 → workbox-build@7.4.1 → glob@11.1.0 → minimatch@10.2.6`. Le segnalazioni di vite-plugin-pwa e workbox-build derivano dalle dipendenze transitive. La copia separata di minimatch 5.1.9 sotto filelist è fuori dagli intervalli dei due advisory. `npm audit --omit=dev` riporta zero vulnerabilità. `npm outdated` non elenca aggiornamenti delle dipendenze dirette. Il registry consultato indica come correnti vite-plugin-pwa 2.0.0 e workbox-build 7.4.1.

| Advisory e dipendenza | Condizioni, impatto effettivo e raccomandazione | Correzione |
|---|---|---|
| CVE-2026-118773 · `glob@11.1.0` · moderata | Una scansione con annullamento tramite `AbortSignal` può continuare a consumare I/O e CPU dopo il timeout. Workbox chiama `globSync` senza passare un segnale nel percorso di generazione esaminato. Nessun impatto osservato su Pawzzle. Accettare temporaneamente e correggere quando disponibile lungo la catena supportata. | 13.0.7 o 14.0.2, entrambe fuori da `^11.0.1` dichiarato da Workbox. [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) |
| CVE-2026-118764 · `minimatch@10.2.6` · moderata | Un pattern costruito per amplificare il lavoro di matching può esaurire CPU o memoria con `optimizationLevel >= 2`. Glob abilita il livello 2, ma Pawzzle usa pattern controllati dal repository. La griglia e i salvataggi non forniscono pattern. Mitigare mantenendo fidati i pattern di build. | 11.0.1, fuori da `^10.1.1` dichiarato da glob 11.1.0. Puntare almeno a 11.0.8 per coprire entrambi gli advisory. [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) |
| CVE-2026-140006 · `minimatch@10.2.6` · moderata | Serve un flusso che chiami `minimatch.escape()` su testo non fidato e usi il risultato per un match letterale. In alcuni casi il match è più ampio o più stretto, con possibili errori di selezione di file. Nel percorso Workbox esaminato i glob sono configurati dalla build e manca tale flusso di input. Accettare temporaneamente. | 11.0.8, fuori da `^10.1.1` dichiarato da glob 11.1.0. [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) |

**Esposizione per ambiente.** In sviluppo le librerie coinvolte sono installate con la toolchain e il percorso esaminato le usa nella build locale di produzione. In CI/CD il job di build genera il precache usando configurazione e sorgenti del repository. La pubblicazione è riservata ai push su `main` e agli avvii manuali da `main` dopo i controlli. Limitare l’eventuale esposizione mantenendo fidati questi input. Nell’app distribuita il browser riceve il service worker e il manifest di precache generati. Glob e minimatch sono strumenti Node del processo di build e non vengono eseguiti dalla PWA.

**Decisione approvata.** Si accettano temporaneamente soltanto i tre advisory moderati documentati sopra, nelle versioni e nella catena analizzate. L’accettazione si fonda sull’esposizione limitata alla build e resta valida con sorgenti, configurazioni e pattern fidati. Esclude override, downgrade e aggiornamenti forzati. Riesaminare il rischio quando saranno disponibili correzioni compatibili o cambieranno catena, gravità o condizioni di esposizione. Eventuali nuovi advisory richiedono valutazione esplicita. Le segnalazioni high o critical impediscono la pubblicazione.

In F0 `npm run audit` esamina il JSON di npm e il lockfile. L’eccezione verifica gli advisory, la severità moderata, le versioni, i percorsi installati e la catena approvata, comprese le segnalazioni transitive. Ogni rilievo fuori dall’eccezione, oppure un report non valido, fa fallire il gate. La CI conserva `audit-report.json`.

### Eccezione temporanea F5.5 · approvata il 6 dicembre 2026

GHSA-c6wh-w8c3-cv3g (CVE-2026-144291, moderata) si aggiunge ai tre advisory già approvati. L’accettazione riguarda una sola copia di sviluppo di `glob@11.1.0` in `node_modules/glob`, nella catena `vite-plugin-pwa@2.0.0 → workbox-build@7.4.1 → glob@11.1.0`. [Advisory ufficiale](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g)

Il difetto può rendere inefficace un’esclusione assoluta se il percorso `root` o `cwd` contiene parentesi graffe interpretate dal matcher. Workbox esegue `globSync` in `dist` per il precache con esclusioni relative per `node_modules`, `sw.js` e `workbox-*.js`. La checkout locale verificata è priva di graffe. Il workflow usa la checkout standard e percorsi e pattern di build che i visitatori della PWA non controllano. `npm ls glob --all` e `npm explain glob` confermano l’unica copia di sviluppo. `npm audit --omit=dev` riporta zero vulnerabilità. La revisione ha rilevato 11 asset attesi in `dist`, nove nel precache, e nessun file riservato. Il rischio residuo è basso nella configurazione esaminata.

Il registro npm non offre una correzione compatibile. La versione corretta `14.0.6` è fuori da `^11.0.1`, dichiarato dall’ultima versione disponibile di Workbox, già usata dall’ultima versione del plugin. L’eccezione accetta temporaneamente il rischio residuo e la vulnerabilità rimane aperta. Rivalutarla alla disponibilità di aggiornamenti compatibili, a ogni modifica delle dipendenze interessate, della configurazione PWA, delle directory o dei pattern di scansione e prima della Release Candidate F7.

## Moduli

Il selettore F5.6 in `application/logical-hint.ts` accetta solo layout e marcature e riusa il motore deduttivo puro. `presentation/LogicalHintPanel.tsx` traduce le tracce in spiegazioni italiane. L’acquisto logico aggiorna nello stesso record saldo, contatori e marcatore di disponibilità. Il profilo con i soli aiuti di rivelazione mantiene il formato precedente. La modifica delle marcature e l’ingresso in Prova invalidano il marcatore senza cambiare il totale del tentativo. [Modello e benchmark](04-puzzle-engine.md#f56--aiuti-deduttivi)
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
Struttura indicativa, non creare placeholder per funzionalità future. Dominio puro senza React/DOM/storage; applicazione orchestra transizioni e UI; infrastruttura gestisce I/O. In F5.1 il Solver è un modulo TypeScript di dominio, usato da unit test e CLI locale di benchmark. In F5.5 la generazione offline usa un Web Worker con limiti e cancellazione, una riserva configurabile e persistenza locale dei puzzle. Il contratto e le condizioni di integrazione sono nel [disegno del motore](04-puzzle-engine.md).

## Modello dati
```ts
type Difficulty = 'BEGINNER' | 'EASY' | 'MEDIUM' | 'HARD';
interface PuzzleDefinition {
  id: string;
  level: number;
  size: number;
  regions: number[];
  solution: number[];
  difficulty: Difficulty;
  seed?: number;
  generatorVersion?: number;
}
enum CellState { EMPTY = 0, CROSS = 1, PAW = 2, REVEALED_PAW = 3, ERROR_CROSS = 4 }
interface TrialState {
  workingBoard: CellState[];
  undoHistory: CellState[][];
}
interface GameSession {
  puzzleId: string;
  board: CellState[];
  errors: number;
  lives: number;
  hasUnknownPriorTime: boolean;
  hintsUsed: number;
  elapsedMs: number;
  status: 'playing' | 'won' | 'lost';
  trial: TrialState | null;
}
interface PlayerProfile {
  availableHints: number;
  completedLevelIds: string[]; // prefisso del catalogo, in ordine
}
interface SaveGame {
  schemaVersion: number;
  profile: PlayerProfile;
  currentSession: GameSession | null;
}
```
Tabellone flat row-major, index = row * N + col; solution = indici dei paw. Catalogo ordinato, ID stabili e definizioni immutabili tra release (non sovrascrivere un puzzle esistente). PAW e REVEALED_PAW contano come paw. ERROR_CROSS è immutabile fino al reset. I valori dello schema MVP qui illustrato sono distinti dai valori testuali della F1. Livello iniziale indice 0.

I livelli di nuova assegnazione hanno dimensione intera da 7 a 10. Il catalogo statico v2 ha dieci definizioni, con distribuzione 2/3/3/2 sulle quattro dimensioni. Le partite legacy utilizzano il catalogo storico. La verifica automatica del catalogo controlla dimensioni, distribuzione, struttura e unicità di ogni soluzione. Le fixture 4×4 restano nei dati di test, separate dai livelli distribuiti.

## AT04 — Gesture definitive (sostituisce ogni versione precedente)
Pointer Events o equivalente verificato su iPhone. Un solo flusso di input, evitare duplicazione click/pointer. Gestire Pointer Events e tastiera accessibile. Usare pointer capture e `touch-action: pinch-zoom` sul tabellone per riservare al trascinamento il movimento a un dito, mantenere il pinch zoom ed evitare lo zoom da doppio tap. Evitare la selezione del testo. Il feedback di pressione è una lieve variazione di luminosità, indipendente dalla marcatura.
- Costante configurabile `DOUBLE_TAP_MS = 250`.
- Al primo rilascio valido senza trascinamento emettere subito SINGLE_TAP e salvare l’eventuale modifica. Conservare solo indice e timestamp monotono per riconoscere una possibile coppia.
- Un secondo rilascio sulla stessa cella entro 250 ms inclusi emette DOUBLE_TAP e tenta l’impronta. L’effetto del primo tap è visibile e può essere una croce. Oltre 250 ms il rilascio emette un nuovo SINGLE_TAP. Il riconoscimento usa i timestamp, senza timer.
- La pressione di un’altra cella, l’avvio di un trascinamento, le azioni esplicite e il passaggio in background azzerano il riconoscimento della coppia. Il primo singolo resta applicato. Dopo un doppio azzerare il riconoscimento, così il terzo tap è un nuovo singolo.
- In Prova un doppio tap è una sola operazione logica di Undo. Al primo tap registrare lo snapshot pre-mossa e riutilizzarlo se il secondo tap completa la coppia. Undo ripristina la cella allo stato precedente al primo tap. Una cella rivelata rimane immutabile e non produce Undo.
- Singolo: EMPTY→CROSS e CROSS→EMPTY. Solo in Prova PAW→EMPTY. In Normale PAW resta invariato a entrambi i tap. Il doppio tenta PAW sulle celle editabili. REVEALED_PAW ed ERROR_CROSS rimangono immutabili in entrambe le modalità. La demo storica SPK conserva le proprie transizioni.
- Trascinamento: partire al superamento della tolleranza del tap o all’ingresso in un’altra cella, senza attesa. Per ogni segmento, includere i campioni coalescenti disponibili e intersecare il percorso con le celle. Un contatto di solo vertice non attraversa la cella. Fissare la modalità allo stato della cella iniziale alla pressione: EMPTY seleziona INSERT_CROSS, CROSS seleziona REMOVE_CROSS, PAW, REVEALED_PAW ed ERROR_CROSS impediscono l’avvio. Applicare subito la sola transizione EMPTY→CROSS per INSERT_CROSS o CROSS→EMPTY per REMOVE_CROSS, anche sulla prima cella, e salvare le modifiche della demo. La modalità resta fissa e i ripassi sono idempotenti.
- Uscita dal tabellone, pointercancel, perdita della cattura e multitouch terminano il trascinamento e conservano le modifiche già applicate. Ignorare l’eventuale rientro con lo stesso contatto e il tap al rilascio. Nella futura modalità Prova, conservare un solo snapshot pre-trascinamento se il gesto di inserimento o cancellazione modifica almeno una cella.

## Reducer e persistenza

La demo F0 salva `{ schemaVersion: 1, board }` in `pawzzle.demo` sullo stesso origin. Se la chiave manca, una copia legacy valida di 16 celle in `pawzzle.spike.board` viene letta e salvata in v1. La copia legacy viene conservata. Le scritture successive, incluso il reset, aggiornano v1. Dati corrotti, versioni sconosciute o errori di lettura non vengono sovrascritti automaticamente. Il reset confermato permette di sostituirli. Se una scrittura fallisce, l’interfaccia avvisa e conserva le modifiche in memoria. Lo schema della demo è indipendente da `SaveGame`.

### Persistenza MVP

F1 salva schema v2 in `pawzzle.core.<id>.v2`. Lo stato contiene tabellone, vite, errori interni ed esito. Lo schema verifica le invarianti delle vite e della griglia durante la lettura, senza applicare penalità. Se v2 manca, il salvataggio v1 valido in `pawzzle.core.<id>` viene migrato conservando impronte corrette, croci normali ed errori storici. Le vecchie impronte errate diventano ERROR_CROSS rosse e immutabili tramite tap, doppio tap e trascinamento, fino al reset. La lettura di v2 ammette più croci di errore che vite consumate per conservare le conversioni senza penalità. Tutte le vite sono disponibili e la vittoria è ricalcolata dalle impronte corrette presenti. La copia v1 resta intatta. L’interfaccia segnala la migrazione e le conversioni. V2 ha precedenza su v1 e una copia v2 illeggibile non viene sostituita automaticamente. Il reset confermato permette di partire con uno stato pulito. La demo conserva le chiavi esistenti nella build di regressione.

Le transizioni F1 sono pure. In Normale una croce non richiede validazione. Un doppio tap su cella editabile tenta un’impronta sulla soluzione certificata. Una transizione errata aggiorna insieme ERROR_CROSS, vite ed errori. `INITIAL_LIVES` è definita nel dominio. Zero vite determina la sconfitta. Altrimenti N impronte corrette determinano la vittoria. Entrambi gli esiti bloccano le modifiche.

Per l’MVP, timestamp e scelta casuale provengono dal chiamante. In Prova il board consolidato resta immutato. Il working board ammette impronte ipotetiche errate, conserva croci di errore e paw rivelati e registra solo mosse effettive. Annulla scarta la copia, lasciando intatti anche vite, errori ed esito. COMMIT_TRIAL convalida tutte le impronte del risultato, trasforma tutte le errate in ERROR_CROSS e incrementa gli errori una volta per impronta convertita. Sottrae altrettante vite con minimo zero. Zero vite determina la sconfitta, altrimenti N impronte corrette determinano la vittoria. La valutazione è atomica. Durante Prova nessuna validazione, perdita di vite o vittoria.

F2 usa un record atomico `pawzzle.core.<id>.v3` con lo stato effettivo e `trial`. Un valore `null` indica Normale, mentre in Prova l’oggetto contiene `workingBoard` e `undoHistory`. La lettura valida dimensioni e celle protette in tutti gli snapshot. Il ripristino carica lo stato senza convalidare le ipotesi o rigiocare eventi. V3 ha precedenza su v2 e la copia F1 resta conservata. In assenza di v3 un v2 valido viene aperto in Normale con vite ed esito invariati. Il percorso legacy v1 conserva le regole F1. La prima modifica salva in v3.

Il primo cambiamento del drag registra lo snapshot, i campioni successivi dello stesso gesto riutilizzano la voce. Le interruzioni lasciano disponibile quell’Undo. Il doppio tap aggiorna la voce del primo singolo quando ha prodotto un cambiamento e la elimina se l’esito netto è invariato. La finestra del doppio tap resta transitoria e riparte vuota al reload. La UI evidenzia in viola le sole differenze fra copia e tabellone effettivo, anche se la cella è stata svuotata.

In F4 `revealHint` riceve una sorgente di casualità dal chiamante. Il dialogo nativo è chiuso sincronicamente prima di eseguire il comando e una seconda conferma dello stesso dialogo è ignorata. La transizione controlla di nuovo modalità, esito, saldo e candidati. Tabellone, saldo, statistica ed eventuale avanzamento sono scritti con una sola operazione prima di mostrare la modifica. Un errore di scrittura lascia l’aiuto disponibile. Ricomincia confermato e l’avvio dopo sconfitta creano una sessione pulita per lo stesso puzzle. La transizione usa un tabellone vuoto, tre vite, modalità Normale, ipotesi e Undo assenti e contatori di tempo, errori e aiuti a zero. Il saldo globale resta quello del profilo, senza rimborsi. La sconfitta salva la sessione conclusa fino alla ripartenza.

Salvare un unico record versionato pawzzle.savegame. Validare struttura, valori, prefisso completato, puzzleId, sessione e snapshot Prova. Se il profilo manca, migrare LEVEL_001 con il lettore v3, mantenendo la compatibilità v2 e legacy e conservando le copie originali. Se v3 indica vittoria, includere LEVEL_001 nel prefisso completato. Il tempo pregresso resta sconosciuto. Il timer aggiunge solo gli intervalli monotoni di gioco visibile e salva dopo le azioni persistenti, con checkpoint periodici e alle transizioni di schermata, visibilitychange e pagehide. La vittoria salva sessione finale e avanzamento nello stesso record. Il componente di gioco condivide la geometria per Normale, Prova, consultazione degli aiuti e gli esiti. Il banner mantiene altezza costante e ospita i cuori a destra. La fascia tra banner e plancia ospita le statistiche finali. La sua altezza è il massimo tra lo spazio adattivo esistente e 46 px in tutti gli stati. I comandi restano sotto i medaglioni con il loro spazio adattivo, calcolato in base a `100dvh`, inset, geometria della griglia e ingombro dei gruppi. Il padding inferiore usa l’inset iOS più 16 px. Spiegazioni e ricompense sono in flusso e possono estendere il documento. I comandi di esito conservano la protezione contro il click residuo. Home conserva la sessione. Continua riusa una sessione in corso o avvia un nuovo tentativo del livello corrente. Proteggere i record incompatibili dalle sovrascritture silenziose e segnalare eventuali errori di salvataggio.

L’implementazione F3 separa il flusso Home/partita/esito in `presentation/App.tsx` dal collegamento alle gesture in `presentation/Game.tsx`. `application/progression.ts` contiene le transizioni pure e il clock iniettabile. `infrastructure/profile-storage.ts` legge il record con `schemaVersion: 1` e riusa la validazione della sessione F2. La Home è la schermata iniziale anche dopo un esito. Durante una partita migrata si continua a sommare il tempo misurabile, ma il risultato mostra «Non disponibile» finché il tentativo comprende tempo pregresso sconosciuto. Il checkpoint periodico è ogni cinque secondi. Una chiusura forzata priva di eventi del browser può perdere il tempo dopo l’ultimo checkpoint, senza aggiungere il tempo a PWA chiusa.

F4 mantiene la stessa chiave del profilo e scrive lo schema v2. La migrazione v1 conserva sessione, timer, progressione e snapshot Prova, inizializzando `availableHints` dalla costante `INITIAL_HINTS`. La statistica del tentativo coincide con il numero di impronte rivelate nella sessione e viene mostrata alla vittoria. La lettura dello schema v2 convalida saldo e statistica e conserva il saldo zero. Le sessioni salvate prima della revisione si riprendono con tabellone e contatori salvati. Le regole di azzeramento si applicano dal nuovo tentativo, senza migrazione dello schema.

### Schema 3 e Worker F5.5

La chiave `pawzzle.savegame` contiene un solo record. Mantiene il prefisso degli ID statici, il saldo, la sessione, il numero di livelli procedurali completati, il seed iniziale, il puzzle procedurale assegnato e la riserva contigua. Il lettore riconosce le versioni 1 e 2 e la chiave legacy di LEVEL_001. La migrazione salva lo schema 3 prima di avviare il Worker. I layout persistiti sono verificati per struttura, impronte, sequenza, metadati e impronta digitale. Il puzzle è accettato originariamente solo dopo la certificazione matematica e deduttiva del Worker.

L’assegnazione aggiorna sessione, puzzle corrente, memoria recente e riserva con una sola scrittura. Se la scrittura fallisce, l’assegnazione resta sospesa e la riserva mantiene il candidato. La vittoria fa avanzare il contatore una sola volta e conserva la sessione conclusa fino alla prossima assegnazione. Le definizioni completate escono dal profilo quando il giocatore avvia il livello successivo. Si conservano al massimo un puzzle assegnato, cinque futuri e 12 impronte digitali recenti, indipendentemente dal numero di vittorie. Le sessioni in Prova conservano la cronologia già prevista.

Un Worker Vite di modulo impacchetta Solver, Generator, Difficulty Engine e Deduction Engine. Il controller gestisce una richiesta alla volta e scarta risposte con ID obsoleto. Sospensione, timeout, chiusura e riserva piena terminano il Worker. Gli insuccessi bloccano quel livello fino a Riprova; il nuovo round usa un seed derivato distinto. Il bundle del Worker è incluso nel precache Workbox.

## PWA e hosting
Manifest name/short_name Pawzzle, display standalone, orientation portrait, start_url/scope coerenti con base path; icone Carta stampata standard 192/512/1024, maskable 192/512 e Apple Touch 180; tema e sfondo neutri #EEE5DC. Precache app shell, bundle, livelli, CSS, asset; nessun CDN runtime. HTTPS. Base relativa o /repository/ corretta in Vite, manifest e SW. Gli aggiornamenti devono preservare i salvataggi e l’uso in corso. Nello SPK `registerType: 'prompt'` lascia il nuovo worker in attesa finché esistono client controllati, salvo richiesta esplicita. `clientsClaim` opera all’attivazione. Il comando facoltativo **Aggiorna Pawzzle** tenta il salvataggio prima di chiedere `SKIP_WAITING`. Per l’MVP verificare anche migrazioni e compatibilità del catalogo.

## Decisioni rimandate
Feedback aptico per una futura distribuzione nativa, economia aiuti, monetizzazione, account/cloud, audio e rifiniture decorative. Non creare astrazioni speculative.

## Configurazione applicativa EXP-DC.6d.3

Il profilo mantiene lo schema 4. La curva 4 identifica la nuova pianificazione. Le assegnazioni procedurali registrano classifierId B-E separatamente dalla base matematica v2. Il lettore protegge i profili della curva precedente sospendendo gioco, generazione e salvataggio ordinario. La ripartenza richiede conferma esplicita. Un Worker mantiene cinque puzzle offline con selezione v2, politica D e budget invariati. Vedi [contratto operativo](04-puzzle-engine.md) e [transizione](exp-dc/06d3-final-integration/transizione.md).

## Asset F6.2 e F6.3

La tavola sorgente e le illustrazioni vivono sotto `docs/f61`. F6.2 distribuisce gli asset del kit usati dalla PWA e Nunito Sans locale. I medaglioni leggono il tabellone certificato, con lo schema del profilo corrente. [Inventario e verifiche](f62/consegna.md)

La Collezione combina il manifesto v3 degli asset con le soglie in puzzle completati e gli identificativi acquisiti. Il profilo usa il campo opzionale `backgroundId` con le versioni di schema correnti. Il fallback conserva la preferenza e lascia il gioco disponibile. Il precache comprende manifesto, undici scene WebP e undici miniature. L’illustrazione in gioco è un’immagine fissa e isolata dai render delle celle. La collezione carica solo miniature e l’anteprima mostra una singola scena a pieno formato. [Consegna F6.3](f63/consegna.md)

In F6.2 il pattern di precache scandisce la stessa cartella `dist` con estensioni fisse. La verifica ha rilevato 19 file attesi e 17 voci in precache. Gli input di build restano quelli del repository. `npm ls glob --all` e `npm explain glob` confermano la catena di sviluppo autorizzata. `npm audit --omit=dev` riporta zero vulnerabilità e il gate Foundation conferma le sole eccezioni moderate già approvate.

### Riepilogo della Collezione

Il pannello della Collezione calcola il totale sbloccato e la prima soglia futura con uno sfondo ancora bloccato. La barra usa completedCount (puzzle statici più procedurali) e la soglia come massimo. Il pannello usa la miniatura già disponibile offline e si aggiorna anche se una versione futura del manifesto amplia il catalogo. Il riepilogo è derivato al rendering, senza campi del profilo dedicati.

## F6.11.3 · Persistenza di serie, partecipazione e collezione

Il [contratto aggiornato](f6113/consegna.md) conserva streak v2. run.count 1 è visibile per 24 ore dall’ultima vittoria, senza preavviso o recupero. waitingWin registra un risultato già acquisito in attesa di attribuzione alla serie. La partecipazione v1 è separata e registra subito la data della vittoria. Il totale deriva dalle date univoche, senza ricostruire lo storico precedente. ProfileAccess protegge la scrittura unica di profilo, partecipazione, saldo aiuti, sblocchi e consumo di Freeze. Gli id degli sfondi sono indipendenti dalla selezione. Le vecchie ricevute restano leggibili. backgroundMilestones in src/data/backgrounds.ts associa i totali agli ID del manifesto. registerWin aggiunge a unlockedBackgrounds solo il premio corrispondente al nuovo totale esatto. La lettura non ricostruisce diritti dal record o dal totale. In presenza di waitingWin il premio è già salvato e solo la notifica rimane in memoria fino alla decisione. Nessun servizio remoto. RewardedService rimane un contratto. Le simulazioni sono confinate alla build regression.

## F6.12b–c · Medaglie persistenti

Il campo opzionale `achievements` fa parte dello stesso salvataggio del risultato. Il dominio conserva vittorie, serie impeccabile, vittorie HARD o superiori senza aiuti, livello e numero di sconfitte, identificativo serie, giorni maturati e date locali per ID. Le chiavi lastWin e dayLevel distinguono la vittoria dalla sua eventuale conferma differita nello streak. La prima data per ID resta immutabile. Il lettore valida i contatori e gli ID. Nessuna migrazione o scansione delle vittorie storiche.

Dopo la scrittura protetta, la presentazione accoda soltanto i nuovi ID in memoria. Il Service Worker include i WebP nella precache. La fanfara sintetizzata con Web Audio usa il contesto audio di gioco. [Verifiche e immagini](f612bc/consegna.md).

## F6.13 · Risultato e persistenza del punteggio

La funzione pura scoreResult in src/domain/score.ts restituisce punti della singola partita e moltiplicatore successivo. Non dipende dal totale, dal profilo, dalla data o dalla difficoltà. I punti restituiti sono riutilizzabili in un futuro sprint.

Il profilo contiene il campo opzionale score con total e multiplier. Il lettore valida interi sicuri, totale non negativo e moltiplicatore tra 1 e 5. L’assenza del campo equivale a zero e ×1 senza migrazioni. saveSession aggiorna entrambi solo nel passaggio da partita aperta a esito definitivo per il puzzle corrente. L’avanzamento del puzzle impedisce di accreditare di nuovo una vittoria. La scrittura protetta del profilo include esito, saldo, avanzamento, serie e riconoscimenti. Nessuna seconda scrittura per i punti e nessun registro aggiuntivo. La presentazione conserva in memoria il fattore del tentativo per mostrare il calcolo corretto anche dopo l’aggiornamento del saldo.

La presentazione avvia Victory soltanto dopo la scrittura riuscita e attende la risoluzione di waitingWin. Il componente usa scoreResult con il fattore del tentativo. I timer animano il solo conteggio locale, vengono annullati allo smontaggio e non scrivono nel profilo. Il clic sintetico successivo al rilascio del dito sulla griglia non chiude il dialogo. Le note sono sintetizzate con Web Audio sul canale degli effetti di gioco. Multiplier condivide le cinque impronte SVG tra partita, risultato e profilo.

Il profilo importa direttamente src/assets/magnus.webp (512×512 con trasparenza). Vite include il ritratto nella precache PWA degli asset WebP. Non occorre alcun campo nel salvataggio.

## F6.14 · Home Storybook

La Home riusa la scena selezionata e mantiene il centro libero con un layout flessibile entro le aree sicure. Il logo WebP deriva dal PNG approvato ed è indipendente dal supporto SVG. Entrambi sono locali e disponibili offline. Home e tabellone condividono Difficulty, che legge la categoria del puzzle assegnato. Il nome accessibile del pulsante include il livello e la descrizione annuncia la difficoltà. Gli strumenti passano a Impostazioni con gli stessi callback di conferma e il flag VITE_ENABLE_PROFILE_RESET.
