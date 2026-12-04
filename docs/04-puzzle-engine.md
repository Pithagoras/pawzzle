# Puzzle Engine

## Definizione e validazione strutturale
Per i livelli giocabili N è intero da 6 a 10. `regions.length=N²`, con etichette intere da 0 a N−1 tutte presenti e regioni ortogonalmente connesse (BFS/DFS a 4 vicini). `solution` contiene N indici distinti validi. Verificare che ogni riga, colonna e regione contenga un paw e che nessuna coppia sia in contatto anche diagonale.

Il catalogo statico iniziale contiene quattro puzzle 6×6, due 7×7, due 8×8, uno 9×9 e uno 10×10. Gli ID sono univoci e stabili, l’ordine è esplicito e i primi livelli sono semplici. La validazione automatica verifica quantità, distribuzione, struttura e unicità di ogni puzzle tramite ricerca esaustiva nel caso di una sola soluzione. La soluzione trovata deve coincidere con quella dichiarata.

## Fixture 4×4 per test
```json
{"id":"FIXTURE_4X4","size":4,"regions":[0,0,1,1,2,0,1,1,2,3,3,3,2,2,3,3],"solution":[1,7,8,14],"difficulty":"BEGINNER"}
```
Indici row-major. La fixture resta nei test, fuori dal catalogo giocabile. Verificarla automaticamente anche in CI. I test delle funzioni di base possono usare griglie 4×4 per semplificare il confronto con un’enumerazione indipendente.

Il primo livello giocabile F1 è `LEVEL_001`, 6×6 e classificato manualmente come facile. Due regioni di una sola cella forniscono deduzioni immediate. Un test enumera tutte le permutazioni di colonna e filtra per adiacenza e regioni. Il test richiede un solo risultato, identico alla soluzione dichiarata. L’enumerazione resta nei test.

Il catalogo F3 vive in `src/data/catalog.ts` e riusa `LEVEL_001` invariato. La suite certifica ogni livello partendo da dimensione e regioni. Prima controlla le etichette e la connettività, poi enumera i piazzamenti riga per riga ed esclude in anticipo soltanto colonne, regioni e contatti vietati. Il test richiede esattamente la soluzione dichiarata. I livelli 2 e 3 sono risolvibili partendo dai candidati unici e propagando le esclusioni. I livelli 4 e 7 richiedono deduzioni ulteriori, mentre l’8 torna a consentire candidati unici per tutta la risoluzione. La classificazione è assegnata nei dati e resta provvisoria.

## Validator
`validateSolution(puzzle, board): {valid:boolean, violations:RuleViolation[]}`. Controllare dimensione e stati; contare paw (PAW o REVEALED_PAW) per riga/colonna/regione; richiedere esattamente N; controllare adiacenze a 8 vicini. O(N²). Le croci normali e di errore non contano come paw. La convalida strutturale e l’enumerazione certificano il puzzle. In Normale la singola posizione tentata è confrontata con gli indici della soluzione certificata, con croce di errore e costo in vite quando errata.

## Solver

Ogni puzzle giocabile deve avere esattamente una soluzione. Il Solver certifica partendo da dimensione e regioni, indipendentemente da qualunque soluzione dichiarata o costruita dal Generator. Il conteggio si ferma alla seconda soluzione. Solo l'esaurimento della ricerca con esattamente una soluzione certifica l'unicità. Puzzle ambigui, impossibili o con certificazione incompleta sono esclusi dalla distribuzione e dai fallback.

### Piano tecnico F5.1

1. **Contratto di dominio.** Aggiungere `src/domain/puzzle-solver.ts` e riusare `PuzzleLayout` come input. API `solvePuzzle(layout, { maxNodes?, isCancelled? })`. Restituire un'unione discriminata per input non valido, nessuna soluzione, soluzione unica, almeno due soluzioni e ricerca interrotta. Il caso unico include gli indici row-major in ordine di riga. L'interruzione indica se causata da cancellazione o budget. Tutti gli esiti riportano nodi visitati, soluzioni individuate (0–2) e piazzamenti scartati dai vincoli. Validare separatamente il budget, previsto come intero sicuro non negativo quando fornito.
2. **Validazione.** Verificare che N sia intero, la mappa contenga esattamente N² celle e le etichette intere da 0 a N−1 siano tutte presenti. Contare le celle per regione e confrontarle con la visita ortogonale da una sua cella. Accettare N da 1 a 11 nel dominio, riservando 1–5 alle fixture. Trattare un layout strutturalmente valido ma impossibile come ricerca con zero soluzioni.
3. **Ricerca.** Visitare una riga alla volta in ordine crescente, provando le colonne da sinistra a destra. Due maschere di bit, rispettivamente per colonne e regioni, permettono di scartare i valori occupati con un controllo ciascuna. Undici bit per maschera rientrano nelle operazioni bitwise di TypeScript. Nelle righe consecutive scartare le colonne a distanza al più uno dalla precedente. La scelta di un paw per riga rende sufficiente questo controllo locale per l'adiacenza. Dopo N scelte valide, colonne e regioni distinte sono necessariamente tutte rappresentate. Conservare una copia del primo piazzamento completo e fermarsi al secondo. Aggiungere ulteriori potature solo a fronte di misure.
4. **Budget e cancellazione.** Contare un nodo per ogni stato visitato, incluse radice e foglie complete. Prima di visitarlo, controllare cancellazione e disponibilità del budget. Propagare l'interruzione senza promuovere un risultato parziale a certificazione. Contare una potatura per candidato scartato, anche quando viola più vincoli. Il callback di cancellazione è interrogato cooperativamente. Il clock resta nel chiamante.
5. **Verifica indipendente.** Aggiungere `tests/unit/puzzle-solver.test.ts` per gli esiti, i limiti e le invarianti. In `tests/unit/game.test.ts` confrontare il risultato del Solver con l'enumerazione esaustiva esistente basata su Set e con la soluzione dichiarata, per ciascuno dei dieci livelli. Conservare l'enumeratore indipendente. Per fixture piccole usare anche l'enumerazione delle permutazioni di colonna.
6. **Benchmark e consegna.** Eseguire `node scripts/benchmark-solver.js [numero-esecuzioni]` su Node 24. Usare LEVEL_001 e fixture riproducibili da 6×6 a 11×11. Cronometrare l'intera chiamata dall'esterno, distinguere dimensioni e fixture, documentare riscaldamento e campione. Registrare la baseline nella strategia di testing. Eseguire i controlli Foundation e creare il commit locale dedicato F5.1 dopo la verifica.

### Contratto implementato

`solvePuzzle(layout: PuzzleLayout, options?: SolverOptions): SolverResult` in `src/domain/puzzle-solver.ts` restituisce uno di questi esiti.

| Stato | Dati specifici |
|---|---|
| `invalid` | `reason` è `size`, `regions` o `max-nodes` |
| `unsatisfiable` | Ricerca esaurita senza soluzioni |
| `unique` | `solution` contiene gli indici row-major in ordine di riga |
| `multiple` | Ricerca terminata alla seconda soluzione |
| `interrupted` | `reason` è `cancelled` o `node-limit` |

Ogni esito include `metrics` con `exploredNodes`, `solutionCount` e `prunedPlacements`. Il budget conta i nodi visitati, inclusi radice e piazzamenti completi. Il valore zero interrompe prima della radice e l’omissione lascia la ricerca senza limite esplicito. La cancellazione è controllata prima di entrare in ciascun nodo. Le misure di tempo sono responsabilità del chiamante.

## Generator

Generazione locale automatica e completamente offline. A parità di layout richiesto, opzioni, seed e versione dell'algoritmo, produrre lo stesso risultato. I puzzle generati sono persistiti e aggiungono livelli senza aggiornamenti dell'applicazione. Reset e sconfitta riutilizzano lo stesso puzzle. Validare struttura e unicità con il Solver confrontando solo a posteriori la soluzione trovata con quella eventualmente costruita. Accettare soltanto candidati certificati e risolvibili con le tecniche ammesse per la relativa fascia. Misurare tentativi, tempi e cause di scarto per le dimensioni previste.

### Piano tecnico F5.2

1. **API e limiti.** `generatePuzzle({ size, seed, maxCandidates, maxSolverNodes, maxWork, isCancelled? }, observeCertification?)` restituisce `success`, `invalid`, `budget-exhausted` o `cancelled`. Accetta solo dimensioni intere 6–10, seed uint32 e limiti interi sicuri non negativi. Un successo restituisce layout, soluzione, seed e versione. I candidati certificati in F5.2 attendono la certificazione deduttiva di F5.3 prima della distribuzione.
2. **Costruzione.** Usare Mulberry32 con stato locale e versione del generatore esplicita. Trovare una disposizione valida mediante backtracking per righe, provando le colonne in ordine mescolato. Seminare una regione per impronta. A ogni passo estrarre un arco casuale della frontiera ortogonale, scartandolo se la cella di destinazione è già assegnata. Ogni nuova cella eredita la regione di origine e aggiunge i propri archi verso celle libere. La connettività della griglia garantisce una frontiera finché esistono celle libere.
3. **Certificazione.** Consegnare al Solver solo dimensione e regioni. Il suo controllo strutturale precede la ricerca. Accettare esclusivamente `unique` con indici identici alla soluzione costruita. Contare separatamente ambiguità, certificazioni incomplete, invalidità, impossibilità e divergenze. Le ultime tre sono anomalie nel percorso solution-first.
4. **Budget e metriche.** Contare un'unità per stato visitato nella costruzione delle impronte, arco estratto durante la crescita e nodo del Solver. Controllare cancellazione e budget prima del lavoro. Limitare ogni certificazione al minore tra il budget per certificazione e il lavoro residuo. Limitare anche i candidati, così un ciclo produce un risultato entro limiti deterministici. Raccogliere nodi, scarti, contatori di lavoro e istogramma delle dimensioni delle regioni. Osservare l’inizio e la fine della certificazione per cronometrare dall’esterno.
5. **Verifica e benchmark.** Estrarre senza cambiare algoritmo il certificatore indipendente dei test di catalogo e riusarlo su un campione riproducibile dei risultati. La CLI misura 1.000 richieste per dimensione con seed espliciti, distinguendo successi e insuccessi. Contare duplicati normalizzando le etichette delle regioni in ordine di prima occorrenza. I test coprono determinismo, struttura, unicità indipendente, limiti, cancellazione e scarti senza soglie temporali.

### Contratto implementato

`generatePuzzle(options: GeneratorOptions, observeCertification?): GeneratorResult` in `src/domain/puzzle-generator.ts` genera al massimo un candidato certificato. I tre limiti `maxCandidates`, `maxSolverNodes` e `maxWork` sono espliciti. Un limite a zero consente di provare il relativo percorso di arresto senza assegnargli lavoro. La versione 1 identifica insieme la sequenza pseudocasuale, l’ordine delle scelte e la crescita della frontiera.

| Stato | Dati specifici |
|---|---|
| `success` | `puzzle` con dimensione, regioni, soluzione, seed e versione. `regionSizes` con minimo, massimo e istogramma delle dimensioni |
| `invalid` | `reason` è `size`, `seed` o `budget` |
| `budget-exhausted` | `reason` è `candidates` o `work` |
| `cancelled` | `reason` è `cancelled` |

Ogni esito include i contatori di generazione e certificazione. Il costo del lavoro è discreto. Ordinare le colonne e visitare i vicini ha un costo limitato dalla dimensione per unità di costruzione. Il Solver conta i nodi visitati e valida una mappa di al massimo 100 celle prima della ricerca. Il limite per singola certificazione scarta il candidato incompleto. Un budget complessivo residuo consente di tentare un altro candidato entro il limite dei candidati. L’osservatore facoltativo riceve `start` e `end` per ogni certificazione. La CLI misura il tempo totale attorno alla chiamata e usa gli eventi per sommare il tempo dedicato al Solver.

## Deduction Engine

Operare provvisoriamente da 6×6 a 10×10. Applicare tecniche logiche esplicite e motivabili a partire dai vincoli e dallo stato deduttivo. Produrre una sequenza verificabile di deduzioni con le relative motivazioni, senza consultare la soluzione certificata. La sequenza deve poter sostenere futuri suggerimenti che illustrano e motivano una mossa. Scartare i puzzle che richiedono tecniche fuori fascia per essere completati. Ogni puzzle accettato è completabile senza tentativi casuali.

## Difficulty Engine

Operare provvisoriamente da 6×6 a 10×10. Distinguere il carico di lavoro associato alla dimensione dalla complessità delle deduzioni. Introdurre 7×7 e 8×8 già nei primi livelli e stabilizzarsi gradualmente su 10×10 entro circa cento livelli. Rivalutare 11×11 dopo i benchmark dell’intero Puzzle Engine. L’estensione giocabile richiede anche il collaudo su iPhone reale. Prevedere livelli occasionalmente più semplici e una crescita di lungo periodo senza monotonia rigida. La progressione dell'MVP è indipendente dalle prestazioni del giocatore.

## Generazione locale in background

Usare un Web Worker per preservare la fluidità delle gesture e dell'interfaccia. Generare solo i puzzle necessari a riempire una riserva configurabile di cinque puzzle futuri certificati e sospendere la generazione quando è piena. Prevedere budget computazionali, cancellazione e gestione degli insuccessi con un termine alla ricerca di candidati accettabili. Misurare il consumo di risorse e la fluidità e valutare dai benchmark se sospendere o ridurre l'attività quando l'applicazione non è visibile. Tarare l'obiettivo di cinque puzzle sulle performance osservate. Eventuali fallback devono essere certificati. In F5.5 tenere conto del fatto che un Web Worker impegnato in una ricerca sincrona può elaborare un messaggio di cancellazione soltanto quando il controllo torna al suo event loop.

## Aiuti
`findRevealableCells(puzzle, board): number[]`: indici soluzione il cui stato è EMPTY/CROSS. Scelta casuale in applicazione con input RNG controllabile nei test. Rivelazione immutabile e consumo atomico dello stato; non correggere altri paw. Nessun limite per livello oltre al saldo e ai candidati. Nessun aiuto durante Prova. Una rivelazione è corretta e non costa vite. Se completa le N impronte, determina la vittoria automatica. Le impronte rivelate persistono durante sospensione e ripresa del tentativo. Un nuovo tentativo azzera tabellone e contatore degli aiuti utilizzati senza rimborsi al saldo globale.
