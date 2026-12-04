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
`solvePuzzle(layout, maxSolutions=2): {solutions:number[][], solutionCount:number, exploredNodes:number, exhausted:boolean}`. Input: size e regions validi, non usare solution come scorciatoia. Backtracking per riga, candidati colonne; escludere colonne e regioni già usate, e colonne con distanza <=1 dal paw nella riga precedente. Nessun vincolo di diagonale a lunga distanza. Bitmask o Set, KISS. Al raggiungimento del limite interrompere; 1 soluzione certifica unicità soltanto se exhausted. Timeout/limite di ricerca non certifica unicità. Misure di tempo effettuate dal chiamante. Per N=10 spazio delle permutazioni di colonne <=10!; pruning riduce la ricerca. Benchmark prima di ottimizzare.

## Generatore offline
CLI: `npm run puzzles:generate -- --size 6 --count 100 --seed 123 --max-attempts 10000` (interfaccia proposta). PRNG deterministico esplicito; versionare algoritmo PRNG e generatore. A parità di seed, N, opzioni e versione, stesso output (escludere timing/date).
L’opzione `--size` accetta soltanto interi da 6 a 10 inclusi. Valori fuori intervallo causano un errore esplicito prima della generazione.
1. Generare N paw mediante backtracking randomizzato per riga, senza duplicare colonne e senza adiacenze.
2. Assegnare una regione distinta a ciascun paw come seme.
3. Espandere regioni scegliendo con PRNG coppie (regione, cella libera ortogonalmente adiacente); ogni cella assegnata una sola volta, fino a copertura completa.
4. Validare struttura, chiamare solver con maxSolutions=2, accettare solo ricerca esaustiva con esattamente una soluzione coincidente con quella generata.
5. Scartare layout non univoci, duplicati esatti (normalizzare etichette regioni), riprovare entro budget. Esaurimento budget: errore esplicito, niente catalogo incompleto pubblicato come successo.
6. Esportare candidati JSON, revisionare manualmente difficoltà e qualità, assegnare ID e ordine stabili. Non sovrascrivere livelli distribuiti; validare catalogo completo prima del deploy.

La crescita casuale non garantisce qualità o tasso di successo accettabile. Misurare per N da 6 a 10 e registrare tentativi, tempi e cause di scarto. Eventuali strategie migliorative solo dopo benchmark. Nessuna generazione runtime nell'MVP.

## Aiuti
`findRevealableCells(puzzle, board): number[]`: indici soluzione il cui stato è EMPTY/CROSS. Scelta casuale in applicazione con input RNG controllabile nei test. Rivelazione immutabile e consumo atomico dello stato; non correggere altri paw. Nessun limite per livello oltre al saldo e ai candidati. Nessun aiuto durante Prova. Una rivelazione è corretta e non costa vite. Se completa le N impronte, determina la vittoria automatica. Le impronte rivelate persistono durante sospensione e ripresa del tentativo. Un nuovo tentativo azzera tabellone e contatore degli aiuti utilizzati senza rimborsi al saldo globale.

## Difficoltà
Manuale per MVP, non equiparare dimensione e difficoltà. Futuro Deduction Engine: esclusione per riga/colonna/regione e adiacenza, candidati unici, intersezioni regioni-linee, gruppi e contraddizioni. Suggerimenti devono spiegare perché una croce è deducibile; non implementare oggi. Unicità non implica risolvibilità mediante un insieme ristretto di tecniche umane.
