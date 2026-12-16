# Puzzle Engine

## Contratto operativo EXP-DC.6d.3

Questa specifica prevale sulle descrizioni storiche di F5. Catalogo v2 ai livelli 1–10. Target invariati fino al 50. Dal 51, in blocchi allineati di cento, mescolare venti recovery NORMAL e gli ottanta ordinari (5 NORMAL, 45 HARD, 24 EXPERT, 6 MASTER) mantenendo cadenze ed estrazioni anche a parità di categoria. D conta dal 51 i target dimensionali base 10, inclusi i recovery. Ogni settimo è promosso a 11 se diverso da EASY. Nessun recupero di opportunità saltate. Conservare i fallback dimensionali e di categoria, incluso NORMAL verso EASY.

B-E esegue la base A del Difficulty Engine v2 con limite 250000 su ciascuna vista indipendentemente. Restano invariati ammissione, pesi, soglie e limiti T7. Solo per HARD, EXPERT o MASTER classificati entro i limiti si esegue E da stato vuoto, senza soluzione, con ulteriori 250000 unità. Enumerare interamente e applicare la prima deduzione idonea a ogni iterazione. Sono valide T1 e T2 e, per T3 o T5, soltanto due candidate attuali della stessa regione ortogonalmente adiacenti, anche emerse. Escludere diagonali e confinamenti estesi. Superare il budget interrompe prima di applicare il passo.

Solo con arresto solved entro budget, N impronte e N² celle stabilite, sostituire categoria con NORMAL e motivo con SATURATION_CAP. Preservare ogni altro campo. Negli altri casi conservare A integralmente. Verificare la categoria canonica contro il target effettivo e l’ammissione anche sulla vista di gioco. B-Eplus e C-origin-E restano varianti di archivio.

## Definizione e validazione strutturale
Per le nuove assegnazioni N è intero da 7 a 11. `regions.length=N²`, con etichette intere da 0 a N−1 tutte presenti e regioni ortogonalmente connesse (BFS/DFS a 4 vicini). `solution` contiene N indici distinti validi. Verificare che ogni riga, colonna e regione contenga un paw e che nessuna coppia sia in contatto anche diagonale.

Il catalogo statico storico contiene quattro puzzle 6×6, due 7×7, due 8×8, uno 9×9 e uno 10×10. Gli ID sono univoci e stabili, l’ordine è esplicito e i primi livelli sono semplici. La validazione automatica verifica quantità, distribuzione, struttura e unicità di ogni puzzle tramite ricerca esaustiva nel caso di una sola soluzione. La soluzione trovata deve coincidere con quella dichiarata.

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
| `multiple` | Ricerca terminata alla seconda soluzione. Con `includeWitnesses: true`, `witnesses` contiene le prime due soluzioni distinte in ordine di visita. |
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
| `invalid` | `reason` è `size`, `seed`, `budget` o `strategy`. |
| `budget-exhausted` | `reason` è `candidates` o `work` |
| `cancelled` | `reason` è `cancelled` |

Ogni esito include i contatori di generazione e certificazione. Il costo del lavoro è discreto. Ordinare le colonne e visitare i vicini ha un costo limitato dalla dimensione per unità di costruzione. Il Solver conta i nodi visitati e valida una mappa di al massimo 100 celle prima della ricerca. Il limite per singola certificazione scarta il candidato incompleto. Un budget complessivo residuo consente di tentare un altro candidato entro il limite dei candidati. L’osservatore facoltativo riceve `start` e `end` per ogni certificazione. La CLI misura il tempo totale attorno alla chiamata e usa gli eventi per sommare il tempo dedicato al Solver.

### Piano tecnico F5.2b

La baseline ha prodotto 70 successi a 9×9 e 8 a 10×10 su 1.000 richieste per dimensione. A 10×10 sono state interrotte 36 certificazioni su oltre un milione di candidati. Quasi tutti gli scarti derivano dall’ambiguità, quindi aumentare il budget non risolve il basso rendimento per candidato. I fallimenti 10×10 hanno richiesto 237,82 ms in media. Includendo i fallimenti, il tempo medio per risultato ottenuto è circa 29,6 s.

1. **Riferimento.** Conservare la versione 1 con lo stesso ordine delle scelte casuali e mantenere selezionabili le strategie sperimentali. Conservare le misure F5.2 e rieseguire la versione 1 con la stessa CLI e lo stesso strumento temporale delle alternative.
2. **Riparazione guidata.** Permettere al Solver di restituire, su richiesta, le due soluzioni che determinano `multiple`. Il Solver continua a ricevere solo il layout. Usare un testimone diverso dalla disposizione costruita. Spostare una sua impronta non coincidente con le ancore verso una regione adiacente che contiene già un’altra impronta del testimone. Verificare che il distacco lasci connessa la regione di origine. L’ancora originale rimane in ogni regione, e la destinazione cresce solo per contatto ortogonale.
3. **Controlli e arresto.** Tenere traccia delle mappe già certificate per ogni candidato. Imporre un limite configurabile di riparazioni per candidato e addebitare al budget comune la valutazione dei trasferimenti e i nodi del Solver. Quando nessuna mossa ammissibile è disponibile, o una ricerca resta incompleta, passare al candidato successivo entro i limiti. Una mossa blocca il testimone scelto e può introdurre altre soluzioni. Certificare ogni layout modificato e accettare soltanto l’esito unico coincidente con la soluzione costruita.
4. **Crescita alternativa.** Confrontare con una crescita che assegna velocità pseudo-casuali alle regioni prima di espandere la frontiera. Valutare se l’eterogeneità così introdotta aumenta la resa senza concentrare le regioni nelle taglie più piccole. Esaminare minimi, massimi, istogrammi e singoletti delle mappe accettate. Le prove deduttive appartengono alla F5.3.
5. **Esperimento.** Usare prima un campione separato per confrontare i meccanismi. Misurare poi 1.000 richieste per dimensione con i seed e i limiti della baseline, più un campione di conferma. Registrare tempi e costo per puzzle ottenuto includendo gli insuccessi, candidati, riparazioni, chiamate e nodi del Solver, limiti, anomalie e duplicati dopo rinomina e simmetrie del quadrato. Certificare indipendentemente un sottoinsieme riproducibile per ogni strategia. Valutare a 10×10 l’obiettivo sperimentale di 95% di successo e al massimo 500 ms per risultato, insieme a unicità, validità e varietà.

### Strategie F5.2b implementate

`GeneratorOptions.strategy` seleziona `baseline` (versione 1, selezionabile per riprodurre le richieste F5.2), `repair` (versione 2, predefinita nell’API) o `weighted-growth` (versione 3). `maxRepairs` limita le modifiche per candidato e ha valore predefinito 64. Con zero riparazioni, la strategia di riparazione usa la stessa sequenza costruttiva della baseline. La crescita pesata assegna a ogni regione una propensione estratta tra ¼, ½, ¾ e 1. Un arco ancora libero può restare in frontiera se la prova casuale lo rinvia. Anche i rinvii consumano lavoro.

Una riparazione sposta una cella occupata in almeno un testimone e libera nella soluzione costruita. Ogni regione di destinazione contiene già un’altra impronta del testimone, quindi il trasferimento blocca quel piazzamento. Il controllo di connettività parte dall’ancora della regione di origine. Tra i trasferimenti provati hanno precedenza quelli che non creano una regione di una sola cella. In assenza di tali mosse valide si possono provare gli altri trasferimenti. Questo ordine influenza la ricerca, mentre l’accettazione continua a richiedere unicità certificata. Le etichette sono ancorate alla soluzione costruita e ogni mappa visitata è registrata durante la catena di riparazioni.

`solverCalls` conta tutte le invocazioni, incluse le ricertificazioni. `repairsAttempted` conta i trasferimenti applicati e sottoposti a ricertificazione. `repairsSucceeded` conta i trasferimenti che hanno condotto a un esito unico e accettato. `ambiguous` conta gli esiti ambigui del Solver, che possono superare i candidati iniziali. La scansione dei due testimoni opera al più su 20 impronte e quattro vicini ciascuna. Ogni trasferimento verificato consuma lavoro, anche quando il controllo di connettività o il registro delle mappe lo esclude.

## Deduction Engine

La pianificazione corrente è descritta in apertura. Le curve e misure precedenti documentano l’evoluzione del motore.

### Piano tecnico F5.3

1. **Baseline e confini.** Il Generator ottimizzato rende disponibile un campione 6×6–10×10 matematicamente certificato, con 1.000 successi su 1.000 a 10×10 e 77,85 ms per risultato sul PC di riferimento. Le misure F5.2b descrivono resa e geometria. La risolvibilità logica resta da misurare. Il modulo deduttivo riceve solo dimensione e regioni, con struttura validata, e non importa il Solver o la soluzione del puzzle.
2. **Stato e API.** `createDeductionState(layout, premises?)` costruisce la topologia separando righe, colonne, regioni e vicinato a otto. Le celle sono candidate, escluse o confermate. Le premesse indicano esplicitamente le impronte confermate e le esclusioni certificate. Le croci manuali restano fuori dalle premesse. `nextDeduction(state, options?)` cerca il primo passo. `applyDeduction(state, step)` applica un passo prodotto per quello stato, verificando che produca progresso. `analyzeDeduction(layout, premises?, options?)` analizza in sequenza e restituisce stato, traccia ordinata e metriche. I limiti dei puzzle sono 6–10, con fixture più piccole.
3. **Regole deterministiche.** Esaminare T1–T7 in ordine, con celle e unità in ordine stabile. T1–T2 propagano impronte e candidati unici. T3–T4 proiettano i candidati di un’unità su un’unità di tipo diverso. T5 interseca i vicinati dei candidati di un’unità. T6 verifica coppie e terne di unità disgiunte dello stesso tipo, proiettate su unità di un altro tipo. Quando la proiezione ha cardinalità uguale al gruppo, le altre unità di origine non possono occuparla.
4. **Ipotesi e arresti.** T7 prova una singola impronta o esclusione su una copia dello stato e propaga solo le tecniche T1–T6 abilitate. Completamenti e stalli ipotetici non dimostrano contraddizione. Una contraddizione conserva l’ipotesi, la sequenza locale e il conflitto conclusivo. Il budget condiviso conta verifiche di regola, combinazioni di unità e ipotesi e viene controllato insieme alla cancellazione. Un’interruzione produce INDETERMINATE senza usare effetti ipotetici parziali. Gli altri esiti sono SOLVED, STALLED, CONTRADICTION e INVALID.
5. **Traccia e metriche.** Ogni passo conserva codice stabile della tecnica, indici delle premesse, unità coinvolte, conferme ed esclusioni. I conflitti distinguono unità vuote, impronte duplicate e contatti vietati. Contare passi per tecnica, conferme, esclusioni, tecnica più alta utilizzata, ipotesi e lavoro ipotetico. La sequenza ordinata è sufficiente per analizzare inizialmente la concatenazione senza un grafo di dipendenze.
6. **Verifica e benchmark.** Usare l’enumeratore di riferimento per filtrare tutte le configurazioni compatibili con le premesse di fixture piccole, uniche o ambigue. Verificare che ogni conseguenza valga in tutte le configurazioni residue e che ogni prova T7 sia riproducibile fino al conflitto. Analizzare il catalogo esistente e gli stessi candidati generati con T1–T2, T1–T5, T1–T6 e T1–T7. Misurare esiti, tempi, tecniche e costo per risultato deduttivamente accettato, senza collegare la certificazione all’app.

### Contratto implementato

L’API è esposta da `src/domain/puzzle-deduction.ts`. `createDeductionState` valida e copia la topologia, accetta premesse per le impronte confermate e le esclusioni certificate e restituisce lo stato oppure `null`. `nextDeduction` restituisce `DEDUCTION` con un passo applicabile, oppure uno degli esiti di arresto. `applyDeduction` applica un passo prodotto per quello stato, a una copia delle celle. Rifiuta effetti vuoti, ripetuti o rivolti a celle già determinate. `analyzeDeduction` restituisce l’esito di arresto, l’ultimo stato disponibile, la traccia ordinata e le metriche.

| Esito | Significato |
|---|---|
| `SOLVED` | Confermate N impronte senza conflitti |
| `STALLED` | Esaurite le deduzioni consentite sullo stato corrente |
| `CONTRADICTION` | Conflitto dimostrato e restituito con celle e unità pertinenti |
| `INDETERMINATE` | Budget esaurito o cancellazione, con motivo esplicito |
| `INVALID` | Layout, premesse o configurazione non validi |

`techniques` abilita un sottoinsieme, valutato sempre in ordine T1–T7. `maxWork` ha valore predefinito 250.000. Una unità di lavoro corrisponde a un controllo di stato, a una verifica di regola su una premessa o combinazione, oppure all’apertura di un’ipotesi. La cancellazione è interrogata a ogni unità. Ogni ipotesi usa lo stesso budget dell’analisi e le sole T1–T6 abilitate. Il lavoro delle ipotesi e il sottoinsieme che produce prove sono riportati separatamente. Le conferme e le esclusioni nelle metriche contano gli effetti applicati, esclusi i valori iniziali delle premesse. `nextDeduction` propone il passo senza applicarlo.

### Esempi di traccia

Gli indici sono zero-based, con celle in ordine di riga. Nella fixture 5×5 parziale, T3 rileva che i candidati `[21,22,23,24]` della regione 4 appartengono tutti alla riga 4. Il passo registra le due unità ed esclude la cella 20, che appartiene alla riga ma è fuori dalla regione. Per T6 la traccia separa le unità di origine dalle unità di destinazione con `sourceUnitCount`. Le esclusioni già usate come premessa sono in `premiseExclusions`.

Con T1, T2 e T7 abilitate, la stessa fixture consente di provare l’ipotesi `{cell: 18, value: 'confirmed'}`. Il sottopasso T1 esclude, tra le altre, le celle 14, 19 e 24. La colonna 4 resta vuota perché 4 e 9 erano già escluse dalle premesse. La traccia T7 registra l’ipotesi, il sottopasso e il conflitto `empty-unit`, quindi esclude 18 nello stato effettivo.

## Difficulty Engine

La pianificazione corrente è descritta in apertura. Le curve e misure precedenti documentano l’evoluzione del motore.

### Piano tecnico F5.4

1. **Calibrazione separata.** Analizzare 120 puzzle per dimensione con seed 5000–5119, separati dal benchmark principale. Per ogni layout usare la prima risoluzione riuscita tra T1–T2, T1–T5, T1–T6 e T1–T7. A 10×10, nel campione pilota, 1 puzzle richiede al massimo T2, 51 arrivano a T5, 40 a T6 e 28 a T7. Nei risolti fino a T5 gli effetti T3–T5 occupano una quota mediana del 18% a 10×10 e del 23–25% nelle altre dimensioni. Nei risolti fino a T6 la mediana degli effetti T6 è tra il 7,8% e il 10%. Nei 10×10 risolti con T7 la mediana è di 2 contraddizioni e il P75 è di 5. Nel pilota 9×9 compaiono fino a 14 contraddizioni e prove con 27 effetti diversi dalla semplice propagazione T1.
2. **Carico e logica.** `analyzeDifficultyTrace(size, trace)` separa area, passi e celle determinate dalla complessità logica. Quest’ultima conserva il gruppo minimo riuscito, effetti per tecnica e loro frequenze, disponibilità iniziale di passi elementari, sequenze avanzate e prove per contraddizione. Le quote usano celle determinate anziché righe di traccia. La lunghezza delle prove usa conferme ed esclusioni T2–T6, così la suddivisione della propagazione T1 non incide sulla categoria.
3. **Classificazione sperimentale, versione 1.** T1–T2 determina EASY. Con gruppo minimo T1–T5, la quota T3–T5 dal 30% in su determina HARD, altrimenti NORMAL. Con gruppo minimo T1–T6, una quota T6 dal 12% in su determina EXPERT, altrimenti HARD. Con gruppo minimo T1–T7, almeno 4 prove o una prova con più di 8 effetti T2–T6 determinano MASTER, altrimenti EXPERT. Le soglie per T5 e T6 separano la parte più intensa delle distribuzioni pilota. Il limite candidatura è di 8 prove e 20 effetti T2–T6 nella prova più lunga, per escludere la coda del pilota senza introdurre ipotesi annidate. La classificazione conserva la categoria anche quando segnala il superamento dei limiti.
4. **API e candidatura.** `classifyDifficulty(layout, options?)` procede per gruppi, fermandosi al primo SOLVED o a un arresto diverso da STALLED. `difficultyTarget(size, category, recovery?)` costruisce un profilo esplicito, `profileForLevel(level, seed, config?)` determina quello desiderato. `checkDifficultyCompatibility(layout, target, options?)` richiede certificazione matematica indipendente dal Solver, analisi deduttiva completata, categoria e dimensione esatte, tecniche ammesse e limiti sulle prove. Il Solver è usato esclusivamente come gate matematico e i suoi tempi e nodi restano fuori dal modello.
5. **Progressione.** Usare cinque fasce dimensionali, con 8–9 prevalenti dall’11 al 25, 9–10 dal 26 al 50, poi 10 prevalente. Inserire un defaticante ogni blocco di cinque nelle posizioni interne, con seed deterministico, categoria EASY o NORMAL e possibile griglia più piccola. Oltre il 100, assegnare quote configurabili 10/15/39/26/10 per blocchi di cento e distribuire EXPERT e MASTER tra posizioni che consentono al massimo due livelli impegnativi consecutivi. I profili sono indipendenti dalla partita e possono essere calcolati direttamente dal numero di livello.
6. **Misure.** Classificare 1.000 candidati per dimensione con seed 0–999 e i dieci layout statici. Usare richieste a budget per ogni combinazione griglia–categoria e confrontare in particolare i livelli defaticanti 8×8, 9×9 e 10×10. Simulare e riprodurre 10.000 profili e controllare quote, dimensioni, frequenza e distanza dei defaticanti e sequenze impegnative. Pubblicare soglie, frequenze, tempi indicativi e categorie rare senza stimare la difficoltà percepita.

### Contratto implementato

| API | Risultato |
|---|---|
| `analyzeDifficultyTrace(size, trace)` | Carico e caratteristiche logiche separate |
| `classifyDifficulty(layout, options?)` | Categoria versionata, primo gruppo trovato, caratteristiche e rispetto dei limiti. In assenza di risoluzione restituisce il motivo |
| `difficultyTarget(size, category, recovery?)` | Profilo con dimensione, categoria, tecniche, limiti sulle prove e indicatore defaticante |
| `profileForLevel(level, seed, config?)` | Profilo deterministico per livello oppure `null` per input o quote incompatibili |
| `checkDifficultyCompatibility(layout, target, options?)` | Esito motivato del gate matematico, deduttivo e di profilo |

Il carico include area, passi per tecnica e conferme ed esclusioni. Le quote logiche dividono gli effetti per il totale delle celle effettivamente determinate nella traccia. Le tecniche usate nel gate includono quelle interne alle prove. L’apertura elementare conta le conferme precedenti al primo passo T3–T7. La sequenza avanzata conta il massimo numero di celle determinate da passi consecutivi T6–T7. Apertura e sequenza sono diagnostiche. Il gruppo minimo è quello trovato tra i quattro gruppi provati e il costo delle prove appartiene a quella traccia deterministica.

Il gate ricontrolla l’unicità con un budget predefinito di 50.000 nodi, poi richiede la risoluzione deduttiva. Il classificatore usa il budget del Deduction Engine per ciascun gruppo. Un arresto diverso da STALLED termina la ricerca dei gruppi se non c’è già un risultato SOLVED. EASY, NORMAL e HARD consentono rispettivamente T1–T2, T1–T5 e T1–T6. EXPERT e MASTER consentono T1–T7. Il profilo EXPERT limita le prove a 3 e gli effetti T2–T6 in ciascuna prova a 8. MASTER li limita rispettivamente a 8 e 20. Questi limiti globali valgono anche se un profilo è costruito con limiti più permissivi.

La configurazione tarda `lateWeights` richiede quote intere con somma 100. EASY e NORMAL devono sommare almeno 20 per riempire i defaticanti. EXPERT e MASTER insieme possono arrivare a 46, numero minimo di posti garantiti dalla disposizione che interrompe le strisce di livelli impegnativi. Dal livello 101, i defaticanti EASY usano 8×8 e i NORMAL usano 8×8 o 9×9. Gli altri profili tardivi usano 10×10. I profili descrivono obiettivi per il futuro catalogo procedurale. I dieci livelli esistenti conservano la classificazione storica.

## Generazione locale in background

Usare un Web Worker per preservare la fluidità delle gesture e dell'interfaccia. Generare solo i puzzle necessari a riempire una riserva configurabile di cinque puzzle futuri certificati e sospendere la generazione quando è piena. Prevedere budget computazionali, cancellazione e gestione degli insuccessi con un termine alla ricerca di candidati accettabili. Misurare il consumo di risorse e la fluidità e valutare dai benchmark se sospendere o ridurre l'attività quando l'applicazione non è visibile. Tarare l'obiettivo di cinque puzzle sulle performance osservate. Eventuali fallback devono essere certificati. In F5.5 tenere conto del fatto che un Web Worker impegnato in una ricerca sincrona può elaborare un messaggio di cancellazione soltanto quando il controllo torna al suo event loop.

### Piano tecnico F5.5

1. **Baseline.** I dieci livelli statici e gli ID salvati rimangono invariati. Il profilo F4 memorizza un prefisso sequenziale e una sessione. Estendere questo record in modo compatto. I benchmark F5.4 favoriscono EASY 8×8 rispetto a EASY 10×10, che ha esaurito 12 richieste su 12, mentre MASTER 10×10 ha ottenuto 10 risultati su 12 a circa 1,31 s per risultato. Usare limiti espliciti, fallback tracciati e una prova di reattività separata dalla velocità del Worker.
2. **Pipeline e protocollo.** Un Worker di modulo Vite riceve una richiesta per livello con ID, seed di profilo, numero di tentativo e impronte digitali da evitare. Determina il profilo, usa il Generator versione 2 e riusa l’unicità attestata dal suo esito positivo. Classifica il candidato mediante il Deduction Engine e applica il gate di difficoltà F5.4, incluse le prove. Restituisce la definizione completa e i profili richiesto ed effettivo, oppure un esito di esaurimento o errore. Il thread UI usa il risultato solo se l’ID è ancora attivo e il livello è ancora quello richiesto.
3. **Riserva e cancellazione.** Una richiesta attiva e un Worker alla volta, con riempimento sequenziale fino a cinque puzzle disponibili, anche durante i livelli statici. Un evento di invisibilità o uscita termina il Worker. Tornando visibili si riprende dalla prima posizione mancante, mantenendo la riserva persistita. La terminazione è necessaria perché un lavoro sincrono non può ricevere cancellazioni finché non restituisce il controllo. Completamento della riserva, errori e timeout liberano il Worker.
4. **Budget e fallback.** Limitare lavoro del Generator e analisi deduttiva per candidato, numero di candidati per profilo, somma delle selezioni per livello e durata di una richiesta. Provare la fascia richiesta, poi una griglia più piccola, poi una categoria meno impegnativa. Per EASY partire al più da 8×8, conservando il profilo originale per diagnosi. Un fallback mantiene il carattere defaticante e passa gli stessi gate. Dopo un insuccesso, l’UI mostra Riprova quando il livello è necessario. Ogni azione avvia un solo nuovo tentativo limitato con seed distinto. L’assenza di retry automatici evita cicli intensivi e attese imposte al giocatore.
5. **Persistenza e assegnazione.** Lo schema 3 conserva il prefisso statico già esistente, il numero di livelli procedurali completati, seed, sessione, puzzle corrente, riserva contigua e memoria di 12 impronte digitali recenti. Le impronte ignorano rinomina e simmetrie del quadrato. Versioni e diagnosi si salvano insieme alle definizioni complete. Consumare il primo elemento della riserva e assegnare la nuova sessione in una scrittura. La vittoria incrementa il contatore una sola volta. Reset, sconfitta e riapertura mantengono lo stesso layout e lo stesso saldo aiuti, con gli azzeramenti di tentativo già approvati. Conservare il risultato concluso fino alla prossima assegnazione.
6. **Interfaccia, offline e misure.** Riutilizzare Home e vittoria con uno stato discreto di preparazione o Riprova solo a riserva necessaria e vuota. Conservare il ritorno alla Home e il blocco contro il tap residuo. Verificare che il bundle del Worker sia nel precache e provare generazione e progressione a rete disattivata, anche dopo reload. Misurare resa per profilo, riempimento, fallback, tempi e byte di persistenza, latenza delle interazioni e long task con Worker attivo e inattivo. Riportare la copertura desktop separatamente dal futuro collaudo su iPhone.

### Limiti operativi F5.5

Un lavoro seleziona un solo puzzle. Il Generator può costruire al massimo 256 candidati interni per invocazione, con 50.000 nodi per certificazione e 2.000.000 unità complessive. Il Deduction Engine ha 250.000 unità per gruppo. Il Worker prova fino a 12 layout generati per ciascuna fascia iniziale del fallback, poi usa il budget residuo nell’ultima fascia. Il limite complessivo è di 48 invocazioni del Generator per livello e tentativo, o 64 per EASY. In EASY si prova prima la dimensione richiesta fino a 8×8 e poi 6×6. L’estensione a 64 usa il fallback più economico: nel confronto preliminare un EASY destinato al livello 13 aveva esaurito 48 candidati ed è riuscito al candidato 62 in 6×6. Le categorie diverse da EASY tentano dimensione richiesta, un lato in meno, categoria precedente a dimensione originale e categoria precedente con lato ridotto, saltando i profili ripetuti. Un fallback a EASY rispetta il tetto 8×8.

Il controller termina un lavoro che non risponde entro 12 secondi e conserva l’esito di blocco per quel livello. Riprova avvia un singolo round con seed deterministico distinto. La pausa per visibilità annulla solo il lavoro in corso. Alla ripresa, un risultato già persistito non viene richiesto nuovamente. Il Worker esclude i layout equivalenti ai dieci puzzle statici, ai puzzle assegnati o in riserva e agli ultimi dodici assegnati. La memoria limitata permette ripetizioni dopo un intervallo più lungo.

### Analisi preliminare della difficoltà dopo il collaudo F5.5

Riproduzione con `node scripts/benchmark-early-progression.js`. Quattro seed da 20261204 a 20261207, livelli 11–30, round iniziale, 80 richieste per strategia. All’epoca della misura la variante era caricata soltanto nel benchmark. La CLI ora confronta le due configurazioni esplicite usando gli stessi budget. Esclude i duplicati già ottenuti per ciascun seed. I tempi includono generazione e certificazioni in Node 24.13.0 su Windows, Intel Core i7-1255U. Il totale dei primi cinque livelli stima il lavoro di selezione per una riserva vuota. La misura esclude scheduling del Worker, scritture e interazioni sul dispositivo.

| Misura | Curva distribuita | Variante accelerata |
|---|---:|---:|
| Categorie ottenute EASY / NORMAL / HARD / EXPERT / MASTER | 15 / 36 / 22 / 6 / 1 | 0 / 43 / 30 / 7 / 0 |
| Dimensioni ottenute 6 / 7 / 8 / 9 / 10 | 8 / 9 / 35 / 22 / 6 | 0 / 7 / 28 / 30 / 15 |
| Gruppo minimo T2 / T5 / T6 / T7 | 15 / 51 / 10 / 4 | 0 / 57 / 18 / 5 |
| Passi T6 / T7 | 21 / 8 | 28 / 10 |
| Fallback di dimensione / categoria | 10 / 0 | 1 / 0 |
| Richieste fallite entro budget | 0/80 | 0/80 |
| Media / mediana / P95 / P99 e massimo, ms | 29,0 / 8,5 / 82,4 / 869,3 | 38,7 / 9,1 / 159,5 / 777,2 |
| Selezione primi cinque livelli per seed, intervallo ms | 36–109 | 20–47 |

La curva distribuita ha prodotto 51 EASY o NORMAL su 80. Nei NORMAL le tecniche T1–T2 determinano in media l’83% delle celle. Tra i 22 HARD, 15 terminano con T1–T5 e sette richiedono T6. Le tecniche elementari determinano mediamente il 59% delle celle HARD, con una sequenza massima misurata di 18 passi T1–T2. Nei sei EXPERT le tecniche elementari determinano il 55% delle celle e si contano in media 2,17 passi T6–T7. I fallback del campione riducono la dimensione mantenendo la categoria. La componente più evidente è la prevalenza dei profili iniziali leggeri. La varietà dentro HARD e la frequenza dei passaggi meccanici motivano una verifica percettiva più ampia nella F5.7.

La variante prova NORMAL/HARD ai livelli 11–20, più HARD/EXPERT ai 21–35, poi introduce MASTER e anticipa la distribuzione avanzata al livello 51. I 10.000 profili simulati per seed 20261204 mantengono 2.000 livelli defaticanti distanziati 3–7 livelli e al massimo due EXPERT o MASTER consecutivi. Dal livello 51 risultano 7.960 griglie 10×10 su 9.950 con quote vicine a 10/15/39/26/10. Ai livelli 36–50, 8 profili su 15 sono 10×10 e due sono MASTER. La simulazione di quel tratto descrive profili richiesti. Il campione di puzzle effettivamente generati termina al 30.

### Curva accelerata approvata in via sperimentale

La curva 1 usava le fasce 11–25, 26–50 e 51–100, con quote avanzate dal livello 101. La curva 2 usa 11–20, 21–35 e 36–50, con quote avanzate dal livello 51. I pesi delle tre fasce iniziali, nell’ordine EASY/NORMAL/HARD/EXPERT/MASTER, passano da 18/38/38/6/0, 10/26/45/16/3, 7/18/42/26/7 a 0/42/58/0/0, 0/24/52/24/0, 0/20/48/26/6. Quote avanzate 10/15/39/26/10, catalogo statico, modello di classificazione v1, tecniche, fallback e budget restano quelli approvati. Le differenze di distribuzione iniziale si applicano dal livello 11. Il 20% defaticante mantiene distanze di 3–7 livelli. La sequenza avanzata è limitata a due EXPERT o MASTER consecutive.

Lo schema profilo 3 salva ora `procedural.curveVersion`, separato dalla versione del classificatore. Il campo mancante identifica la curva 1. La lettura valida il record, conserva seed, puzzle assegnato, sessione anche conclusa, progressione, saldo, vite, marcature, timer, statistiche, Prova, Undo e memoria recente. La migrazione salva atomicamente la versione 2 con riserva e ricerca futura azzerate. Il nuovo Worker parte solo dopo una scrittura riuscita. L’uscita dal documento termina il Worker precedente e la coda scarta le risposte per richieste annullate. Se la scrittura fallisce, il record precedente resta disponibile e il riempimento è sospeso. Dopo una scrittura riuscita, la riapertura legge direttamente la versione 2. Il reset di collaudo crea già un profilo sulla curva 2.

#### Benchmark di integrazione della curva 2

`node scripts/benchmark-early-progression.js --bands` usa i quattro seed già documentati. Per fascia esegue quattro sequenze consecutive di cinque richieste, con due seed all’inizio della fascia e due negli ultimi cinque livelli. Consulta le esclusioni del catalogo e dei layout già ottenuti nella stessa sequenza. Sono 100 tentativi per curva. Entrambe completano 100/100. I fallback dimensionali scendono da 13 a 7 e quelli di categoria da 1 a 0. I gruppi minimi T6 o T7 salgono da 27 a 44.

| Fascia | Categorie richieste e ottenute E/N/H/EX/M | Griglie richieste 6/7/8/9/10 → ottenute | Gruppo minimo T2/T5/T6/T7 | Puzzle con T6 / T7 | Fallback dimensione / categoria | Falliti |
|---|---|---|---|---|---|---|
| 11–20 | 0/11/9/0/0 | 0/4/10/6/0 → uguale | 0/16/4/0 | 4 / 0 | 0 / 0 | 0/20 |
| 21–35 | 0/8/10/2/0 | 0/0/2/11/7 → uguale | 0/11/8/1 | 9 / 1 | 0 / 0 | 0/20 |
| 36–50 | 0/10/9/1/0 | 0/0/1/8/11 → uguale | 0/13/7/0 | 7 / 0 | 0 / 0 | 0/20 |
| 51–100 | 2/2/12/3/1 | 0/0/3/1/16 → 1/0/2/2/15 | 2/7/8/3 | 10 / 3 | 2 / 0 | 0/20 |
| 101–140 | 3/2/5/6/4 | 0/0/3/1/16 → 3/0/0/3/14 | 3/4/6/7 | 11 / 7 | 5 / 0 | 0/20 |

| Fascia | Selezione curva 2 in ms, media / mediana / P95 / P99 / max | Lavoro per cinque puzzle, min–max ms |
|---|---|---|
| 11–20 | 4,9 / 1,9 / 16,7 / 16,8 / 16,8 | 14–33 |
| 21–35 | 64,4 / 16,7 / 239,4 / 354,5 / 354,5 | 128–552 |
| 36–50 | 144,8 / 60,2 / 386,9 / 470,7 / 470,7 | 524–869 |
| 51–100 | 119,0 / 53,0 / 456,6 / 551,7 / 551,7 | 346–746 |
| 101–140 | 104,2 / 44,4 / 321,7 / 541,8 / 541,8 | 225–859 |

La curva 2 ha richiesto rispettivamente 7/0, 11/3, 10/0, 13/7 e 23/29 passi T6/T7 nelle cinque fasce. Le quattro finestre della fascia 36–50 non hanno estratto MASTER. Il campione ridotto descrive la resa dei seed misurati. Con 20 richieste per fascia il P99 coincide con il massimo.

La build PWA provata con `node scripts/benchmark-integration.js 2` su Chromium 159 ha riempito due riserve iniziali su due, in 99–129 ms, e la simulazione di dieci vittorie consecutive dal livello 11 non ha trovato una riserva vuota. La latenza P95 delle interazioni è risultata 1,1 ms sia con generazione attiva sia con generazione disattivata, con una sola interazione osservata mentre il Worker era effettivamente occupato. Nei 20 lavori del Worker dal livello 101 al 120, 20/20 riusciti, un fallback dimensionale e nessun downgrade. Media 195 ms, mediana 79 ms, P95 578 ms, massimo 1.159 ms. Queste misure desktop non quantificano l’impatto su batteria o fluidità su iPhone. Il prossimo collaudo dovrà verificare soprattutto la coda dei tempi, i profili rari e la complessità percepita. Le soglie restano materia della F5.7.

## Aiuti
`findRevealableCells(puzzle, board): number[]`: indici soluzione il cui stato è EMPTY/CROSS. Scelta casuale in applicazione con input RNG controllabile nei test. Rivelazione immutabile e consumo atomico dello stato; non correggere altri paw. Nessun limite per livello oltre al saldo e ai candidati. Nessun aiuto durante Prova. Una rivelazione è corretta e non costa vite. Se completa le N impronte, determina la vittoria automatica. Le impronte rivelate persistono durante sospensione e ripresa del tentativo. Un nuovo tentativo azzera tabellone e contatore degli aiuti utilizzati senza rimborsi al saldo globale.

### F5.6 · Aiuti deduttivi

> Nota storica. Per selezione e presentazione prevalgono [F6.8b](f68b/consegna.md) e [F6.8c](f68c/consegna.md). La precedenza contestuale vale solo per gli aiuti. Le prove restano interne. La UI presenta un solo passo, senza istruzioni specifiche per le X manuali.

`findLogicalHint(layout, board, options?)` usa il layout, le impronte già confermate e le croci rosse certificate. Le croci manuali entrano nel ragionamento solo quando una deduzione le dimostra. Il selettore usa l’ordine T1–T7 del motore e salta un passo se tutte le sue conseguenze sono esclusioni già segnate. Conserva i passi ricostruiti per motivare le premesse. Una conferma utile resta tale anche quando la cella contiene una croce manuale. Ad esempio, «In riga 4 resta un solo candidato: riga 4, colonna 3» è seguito dall’indicazione di sostituire l’eventuale croce. Per T7 si mostrano l’ipotesi, la sequenza che porta al conflitto e la conseguenza opposta.

La ricerca ha un budget condiviso di 50.000 unità tra tutti i passi e accetta cancellazione cooperativa. L’interfaccia la esegue nella conferma dell’aiuto, in modo sincrono, sullo stato corrente. Assenza di una deduzione, esaurimento del budget o errore di persistenza lasciano intatto il saldo.

La consultazione F5.6 sostituisce temporaneamente titolo, comandi e contatori del gioco con testo, griglia bloccata, legenda e comandi di consultazione. La griglia riusa le misure del gioco. Una spiegazione diretta resta in una pagina quando basta un solo passo. Le esclusioni ricostruite e le prove T7 hanno passaggi navigabili. Per T7 l’ipotesi, le conseguenze intermedie, il conflitto e la deduzione finale sono ricavati dalla traccia. I contorni tratteggiati e doppi distinguono premesse ed effetti del passo corrente. Se necessario scorre la pagina. La chiusura ripristina il layout di gioco e lascia disponibile l’aiuto acquistato.

Il profilo salva il saldo e la sessione in una sola scrittura. La sessione conserva il totale già usato dalla vittoria, il numero di suggerimenti logici e un marcatore versionato dell’acquisto attivo. I salvataggi precedenti usano la sola statistica delle rivelazioni. La riapertura ricostruisce gratuitamente la stessa deduzione deterministica dal tabellone invariato. Il marcatore è valido solo in Normale con partita attiva ed è rimosso quando cambia il tabellone, quando si entra in Prova o quando il tentativo termina. Chiudere il pannello lascia disponibile la spiegazione già acquistata. Reset e nuovo tentativo azzerano i contatori del tentativo.

`node scripts/benchmark-logical-hints.js` ha misurato 158 ricerche sul 10×10 da 38 puzzle generati su 40 seed, 20261204–20261243. Baseline su Windows x64, Node 24.13.0 e Intel i7-1255U. Media 0,46 ms, mediana 0,15 ms, P95 2,94 ms, P99 3,63 ms e massimo 4,25 ms. Tutte le ricerche hanno trovato una deduzione, con un massimo di 15 passi ricostruiti. Per i 44 stati selezionati vicino a una T7, P95 3,54 ms e massimo 4,25 ms. La scelta sincrona si basa su questa misura desktop. Verificare su iPhone costo percepito e leggibilità delle prove lunghe.

La configurazione applicativa F5.7d.2 adotta il catalogo v2, il Difficulty Engine v2 canonico e la curva progression v3. Il limite assegnabile 7×7–10×10 vale anche per i fallback. Le descrizioni precedenti del catalogo e dei budget restano disponibili come baseline. Per miscela, fallback aggiornato, migrazione e misure vedere [il report F5.7d.2](f57d2-integration.md).
