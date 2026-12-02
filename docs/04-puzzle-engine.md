# Puzzle Engine

## Definizione e validazione strutturale
N intero 4..10; regions.length=N²; interi 0..N-1, ciascuno presente; regioni ortogonalmente connesse (BFS/DFS a 4 vicini). solution contiene N indici distinti validi. Verificare che ogni riga, colonna e regione contenga un paw, nessuna coppia in contatto anche diagonale. Catalogo: ID univoci e stabili, ordine esplicito, difficoltà manuale. Unicità certificata dal solver, soluzione dichiarata uguale a quella trovata. Non fidarsi di esempi illustrativi precedenti.

## Fixture verificata
```json
{"id":"LEVEL_001","size":4,"regions":[0,0,1,1,2,0,1,1,2,3,3,3,2,2,3,3],"solution":[1,7,8,14],"difficulty":"BEGINNER"}
```
Indici row-major. Fixture da verificare automaticamente anche in CI. Non usare dati illustrativi non certificati come livelli distribuiti.

## Validator
`validateSolution(puzzle, board): {valid:boolean, violations:RuleViolation[]}`. Controllare dimensione e stati; contare paw (PAW o REVEALED_PAW) per riga/colonna/regione; richiedere esattamente N; controllare adiacenze a 8 vicini. O(N²). Le croci non influiscono sulla vittoria. Nessuna informazione di dettaglio mostrata in UI a seguito di fallimento.

## Solver
`solvePuzzle(layout, maxSolutions=2): {solutions:number[][], solutionCount:number, exploredNodes:number, exhausted:boolean}`. Input: size e regions validi, non usare solution come scorciatoia. Backtracking per riga, candidati colonne; escludere colonne e regioni già usate, e colonne con distanza <=1 dal paw nella riga precedente. Nessun vincolo di diagonale a lunga distanza. Bitmask o Set, KISS. Al raggiungimento del limite interrompere; 1 soluzione certifica unicità soltanto se exhausted. Timeout/limite di ricerca non certifica unicità. Misure di tempo effettuate dal chiamante. Per N=10 spazio delle permutazioni di colonne <=10!; pruning riduce la ricerca. Benchmark prima di ottimizzare.

## Generatore offline
CLI: `npm run puzzles:generate -- --size 6 --count 100 --seed 123 --max-attempts 10000` (interfaccia proposta). PRNG deterministico esplicito; versionare algoritmo PRNG e generatore. A parità di seed, N, opzioni e versione, stesso output (escludere timing/date).
1. Generare N paw mediante backtracking randomizzato per riga, senza duplicare colonne e senza adiacenze.
2. Assegnare una regione distinta a ciascun paw come seme.
3. Espandere regioni scegliendo con PRNG coppie (regione, cella libera ortogonalmente adiacente); ogni cella assegnata una sola volta, fino a copertura completa.
4. Validare struttura, chiamare solver con maxSolutions=2, accettare solo ricerca esaustiva con esattamente una soluzione coincidente con quella generata.
5. Scartare layout non univoci, duplicati esatti (normalizzare etichette regioni), riprovare entro budget. Esaurimento budget: errore esplicito, niente catalogo incompleto pubblicato come successo.
6. Esportare candidati JSON, revisionare manualmente difficoltà e qualità, assegnare ID e ordine stabili. Non sovrascrivere livelli distribuiti; validare catalogo completo prima del deploy.

La crescita casuale non garantisce qualità o tasso di successo accettabile; misurare per N 4..10, registrare tentativi, tempi e cause di scarto. Eventuali strategie migliorative solo dopo benchmark. Nessuna generazione runtime nell'MVP.

## Aiuti
`findRevealableCells(puzzle, board): number[]`: indici soluzione il cui stato è EMPTY/CROSS. Scelta casuale in applicazione con input RNG controllabile nei test. Rivelazione immutabile e consumo atomico dello stato; non correggere altri paw. Nessun limite per livello oltre al saldo e ai candidati. Nessun aiuto durante Prova.

## Difficoltà
Manuale per MVP, non equiparare dimensione e difficoltà. Futuro Deduction Engine: esclusione per riga/colonna/regione e adiacenza, candidati unici, intersezioni regioni-linee, gruppi e contraddizioni. Suggerimenti devono spiegare perché una croce è deducibile; non implementare oggi. Unicità non implica risolvibilità mediante un insieme ristretto di tecniche umane.
