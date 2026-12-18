# Strategia di testing

## Regressioni della curva 4

Verificare il contratto B-E, i digest dei profili iniziali e tardivi, i confini 50/51 e 150/151 e i replay del Worker con fallback. Per il cambio di curva eseguire anche la [prova con gli asset pubblicati](exp-dc/06d3-final-integration/verifiche.md) su profili isolati. Conservare i primi esiti.

## Gate audit

I test unitari del gate verificano l’accettazione dei quattro advisory espliciti e il rifiuto di un identificativo sconosciuto, di un aumento di severità, di una versione o catena diversa, di copie ulteriori di glob, dell’installazione in produzione e dei report incompleti o incoerenti. Per GHSA-c6wh-w8c3-cv3g l’unico perimetro ammesso è la copia di sviluppo di `glob@11.1.0` in `node_modules/glob`, sotto `vite-plugin-pwa@2.0.0 → workbox-build@7.4.1`.

Per la verifica dell’eccezione eseguire `npm run audit` e `npm audit --omit=dev`, quindi inventariare `dist` dopo la build PWA e confrontare gli URL del precache con gli asset effettivi. La CI pubblica l’intera directory `dist`.

## Migrazione della curva F5.5

Collaudo finale su iPhone reale, **15 PASS, 2 FAIL e 1 criterio non verificato**. Approvati deployment, migrazione, conservazione della partita, vittoria compatta, generazione procedurale e fluidità. Offline superato in precedenza e non ripetuto dopo la curva v2. Complessità e varietà percepite insufficienti restano due FAIL e passano al collaudo F5.7 con principianti e giocatori esperti. Nel collaudo finale il giocatore, con oltre 500 livelli di Meowdoku, ha raggiunto il livello 19.

La simulazione unitaria verifica 10.000 profili e controlla quote avanzate, intervalli defaticanti e lunghezza delle sequenze EXPERT o MASTER. Le fixture di profilo coprono sia una partita in Prova con Undo sia una vittoria persistita. La regressione browser imposta un profilo precedente offline, provoca un errore di scrittura, verifica che il record precedente resti intatto e controlla che il primo lavoro parta soltanto dopo il salvataggio della migrazione. Dopo la riapertura la riserva riempita resta disponibile. Il test della coda copre l’annullamento e le risposte obsolete. Il reset del profilo avvia la curva corrente.

## Principi
Vitest per dominio/reducer/gesture con clock iniettabile; React Testing Library per rendering e guardie; Playwright Chromium/WebKit per flussi e viewport iPhone. WebKit emulato non è Safari iOS reale. Eseguire i test da build di produzione per SW/offline. Nessun test deve dipendere da servizi esterni o RNG non controllato.

### Aiuti deduttivi F5.6

Collaudo finale della revisione F5.6 su iPhone reale concluso con 12 PASS su 12, zero FAIL e zero criteri non verificati. Approvati aiuti progressivi, pool condiviso da 10, consultazione e navigazione, evidenziazioni, blocco del tabellone, riapertura gratuita, indisponibilità in Prova, offline, persistenza e compatibilità con il gameplay.

I test esercitano tutte le tecniche T1–T7 su stati parziali, le cinque dimensioni giocabili, il recupero di esclusioni giustificate, le croci manuali errate, il budget e la cancellazione. Il riferimento indipendente dei test del Deduction Engine verifica la necessità logica delle conseguenze anche in stati con più configurazioni. In E2E verificare saldo condiviso, annullamento, doppia conferma, spiegazione gratuita alla riapertura offline, rifiuto della scrittura, invalidazione dopo Prova e statistiche di vittoria. Eseguire la stessa scelta su un puzzle procedurale già assegnato offline. Su iPhone rilevare eventuali pause e controllare che le spiegazioni lunghe siano leggibili con la griglia visibile.

Il collaudo iPhone ha dato 37 PASS, 1 FAIL di leggibilità e 1 criterio non verificato per gli aiuti in Prova. Offline procedurale con curva v2 superato. La regressione della revisione verifica indizio, spiegazione breve, prova navigabile, contorni coerenti con il passo, griglia bloccata a geometria invariata, scorrimento di pagina e ritorno al gioco. Ripetere su iPhone le prove di leggibilità e di indisponibilità dei due aiuti in Prova. La complessità percepita resta separata in F5.7.

### Analisi comparativa F5.7a

F5.7a approvata. Il riferimento unico secondo due certificatori è EXPERT v1 e si risolve con una prova T7 entro i limiti. I confronti geometrici e deduttivi si riferiscono a un solo livello esterno e a campioni Pawzzle. Il [report approvato](f57a-comparative-analysis.md) conserva frequenze, distribuzioni e risultati di confronto.

Le fixture geometriche coprono singoletta, rettangolo, linea, L, ramificazione, articolazioni e anello con cavità. Rotazione e riflessione preservano gli indicatori, salvo lo scambio esplicito tra righe e colonne. La traccia analitica verifica ripetibilità, raggruppamento di passi avanzati in episodi e conteggio dei candidati per famiglia di unità. Solver e enumeratore indipendente certificano il riferimento. Comandi, definizioni, seed e misure sono nel [report comparativo](f57a-comparative-analysis.md).

### Strategie sperimentali F5.7b

F5.7b approvata. La verifica conta 4.080 richieste, 4.000 certificati matematicamente, 3.935 accettabili e 60 controlli indipendenti concordanti. A+B è la priorità sperimentale e mantiene separati beneficio geometrico, resa, costo e limiti T7. Nessun cambio nella strategia distribuita.

I test verificano riproducibilità, ancore e connettività prima e dopo riparazione, cancellazione e budget. L’enumeratore indipendente ha confermato 60 puzzle della verifica con seed separati. Le metriche aggiuntive distinguono singolette strutturali e derivate, cascate di impronte e passi avanzati fra due conferme. Il [report F5.7b](f57b-growth-experiments.md) copre anche il catalogo statico.

### Difficulty Engine sperimentale F5.7c

F5.7c approvata. Il campione indipendente di 1.600 richieste produce 1.580 certificati, 1.566 ammissibili, 1.407 categorie invariate, 141 promozioni e 18 retrocessioni. Sono 219 gli EXPERT T6. Il riferimento rimane EXPERT, con cinque EASY e tre promozioni nel catalogo statico. Tempo medio v2 0,587 ms. La sensibilità alla rotazione, 10 casi su 100 contro 5 per v1 e al massimo un salto di categoria, resta un limite. La validazione rispetto alla percezione umana è rimandata al collaudo qualitativo.

Il confronto v1/v2 separa calibrazione e verifica per seed. I test coprono chiusura elementare, sequenza sostenuta senza T7, ambiguità residua, cascata sbloccata, accettabilità, interruzione e raggruppamento di effetti equivalenti. Il benchmark confronta riflessione, rotazione e rinominazione su cento layout ciascuna e rivaluta catalogo e riferimento. [Report e riproduzione](f57c-difficulty-model.md)

### Bilanciamento F5.7d.1

Collaudo qualitativo approvato su un singolo esperto. Dodici completati, zero abbandoni, zero reset, due errori e quattro valutazioni di divertimento almeno 4/5. Il campione non valida statisticamente la difficoltà. Il collaudo con principianti rimane nel backlog qualitativo. [Esito e fixture](f57d-qualitative.md)

I test verificano che simmetrie e rinominazioni producano la stessa forma canonica e che progression v3 rispetti dimensioni, frequenza di recupero e serie avanzate. La suite Chromium e WebKit apre la pagina autonoma offline e verifica tap, doppio tap, trascinamento, reset, rinuncia, completamento ed export. Il [report F5.7d.1](f57d-balance-proposal.md) conserva i benchmark e le istruzioni per la valutazione in cieco, che resta da eseguire con giocatori.

La Foundation organizza Vitest in `tests/unit` e Playwright in `tests/e2e`. La suite conserva la regressione SPK e aggiunge migrazione, dati incompatibili, gate audit e aggiornamento senza ricaricamento mentre il worker è in attesa. Il caso con iniezione touch via CDP gira solo su Chromium. Gli scenari MVP qui sotto si aggiungono nelle rispettive fasi.

In F1 Playwright prova il gioco e gli aggiornamenti su `dist`. Una build separata in `dist-regression/site` conserva la demo SPK e ospita le fixture per tutte le dimensioni. Il pacchetto Pages contiene solo `dist`. La verifica mobile 10×10 copre assenza di scroll alla viewport di test, spazi chiari uniformi da 2 px, tap, doppio tap e trascinamento in entrambe le direzioni di modifica. Il test di sconfitta controlla zero vite al terzo errore, tutti e tre i cuori esauriti, tutte le celle bloccate, esito persistito al reload e ripresa dell’input dopo il riavvio.

La certificazione del primo puzzle è in `tests/unit/game.test.ts` e gira con `npm test` prima della build. Su GitHub Actions, dopo `npm run build`, `npm run test:e2e` genera la build di regressione prima di avviare Playwright. La validazione immediata, gli esiti di vittoria e sconfitta e l’aggiornamento PWA sono testati su `dist`. Le fixture da 6×6 a 10×10 e la regressione della demo sono testate su `dist-regression/site`. Entrambe le suite sono prerequisiti dell’artifact Pages.

In F2, `tests/unit/trial.test.ts` copre le transizioni pure e `tests/unit/game-storage.test.ts` controlla la compatibilità F1 e lo schema v3. `tests/e2e/trial.spec.ts` esercita Annulla, Undo e Conferma su `dist`, incluso il ripristino offline della Prova e della cronologia dopo un drag interrotto. Verificare su iPhone reale il viola sulle celle svuotate, i comandi e un ripristino offline con ipotesi ancora attive.

Nel run GitHub [47164168971](https://github.com/Pithagoras/pawzzle/actions/runs/47164168971), Playwright avviava due CLI Vite preview con la stessa root, configurazione e modalità. Vite 8 considera questi processi duplicati anche con porte e `outDir` diversi. Il secondo processo si è fermato prima dell’avvio dei test. La preview principale mantiene la root del repository e la porta 4173. La preview di regressione usa la root `dist-regression`, serve `site` e ascolta sulla porta 4174. Playwright gestisce il ciclo di vita dei due processi. Le porte distinte isolano origin, storage, cache e registrazioni dei service worker.

## Unit e component
| Area | Casi minimi |
|---|---|
| Gesture RF04/05/48–49 | Singolo applicato e persistito al rilascio; a 249 e 250 ms il secondo tap riconosce il tentativo di paw; a 251 ms è un nuovo singolo; celle diverse senza ritardi; interruzione alla pressione di un’altra cella e all’avvio del drag; triplo; CROSS cancellabile con singolo; PAW immutabile tramite entrambi i tap in Normale e rimovibile con singolo in Prova; rivelato immutabile; cambio modalità/livello/background; in F2 un solo Undo per doppio con ripristino dello stato precedente al primo tap |
| Trascinamento RF50–53, RNF15–16 | Feedback alla pressione; inserimento immediato per completare righe, colonne e regioni parzialmente segnate; cancellazione multipla attraverso stati misti; modalità fissata dalla prima cella; ripassi e inversioni idempotenti; impronte e croci di errore protette, con avvio bloccato su entrambe; diagonale e svolte con pochi campioni; rilascio senza tap; pointercancel, multitouch e uscita con rientro; in F2 una sola operazione Undo per ciascun trascinamento in entrambe le modalità |
| Vite e validazione F1 | Croci normali senza penalità, impronta corretta, una sola vita per errore, croce di errore protetta da input e drag, sconfitta a zero, vittoria automatica con N impronte, blocco del tabellone, reset, persistenza v2 e migrazione v1 con croci di errore rosse, immutabili anche dopo il ripristino e senza penalità |
| Reset demo SPK | Annullamento preserva le celle; conferma azzera croci e impronte, anche dopo reload |
| Validator | soluzione valida; cardinalità; righe/colonne/regioni duplicate; contatto diagonale; indici/length invalidi; croci irrilevanti; paw rivelato valido |
| Solver | Vedi [verifiche F5.1](#verifiche-f51) |
| Generator | [Verifiche F5.2](#verifiche-f52) |
| Catalogo statico iniziale | Esattamente 10 livelli, distribuzione 4/2/2/1/1 sulle dimensioni da 6×6 a 10×10, esclusione delle fixture 4×4, verifica automatica di struttura, unicità di ogni puzzle e coincidenza con la soluzione dichiarata. Revisione manuale della semplicità dei livelli iniziali e della difficoltà |
| Prova | isolamento board, undo multiplo, commit, rollback, nessuna modifica rivelati; blocco aiuti; nessuna validazione, penalità o vittoria durante le ipotesi; conferma atomica, conversione di tutte le impronte errate, vite a minimo zero, sconfitta prioritaria; no-op non registrato; ripristino history |
| Aiuti | candidato vuoto/croce, saldo zero, no candidati, nessun limite per partita, paw errati non rimossi, aggiornamento atomico, reset, no consumo in prova |
| Progressione | primo livello, assenza di salti e replay, vittoria atomica e idempotente, tentativi illimitati, ultimo livello ed estensione del catalogo |
| Persistenza | nuovo profilo, reload, trial, saldo, errori, schema non supportato/corrotto, quota, aggiornamento senza perdita, conflitto multi-tab |
| Timer | foreground, background, navigazione, prova, completamento, checkpoint, ripristino, no doppio conteggio |
| UI | stati e disabilitazioni coerenti, regioni distinguibili, modifica ipotesi anche cella svuotata, rivelato immutabile, croce di errore rossa più spessa e cuori pieni o attenuati |

## Verifiche F5.1

- Input invalidi per dimensione, lunghezza, etichette o connettività. Fixture valide uniche, impossibili e ambigue. Verificare tutte le dimensioni da 6×6 a 11×11 e le fixture più piccole.
- Verificare esattamente un paw per riga, colonna e regione, assenza di contatti e arresto alla seconda soluzione. Per fixture piccole, confrontare con l'enumerazione delle permutazioni.
- Cancellazione prima e durante la ricerca, budget zero e budget esaurito. Verificare un'interruzione dopo la prima soluzione e prima del completamento della ricerca per escludere false certificazioni. A parità di input e budget, confrontare esiti e contatori senza usare il clock.
- In `tests/unit/game.test.ts` mantenere il certificatore indipendente del catalogo. Confrontare entrambi i risultati con la soluzione dichiarata di ciascuno dei dieci puzzle.
- Benchmark CLI separato dalla suite ordinaria, senza soglie temporali nei test. Registrare sistema operativo, CPU, versione Node, dimensione e fixture, riscaldamento, esecuzioni misurate, media, mediana, massimo, nodi esplorati e ricerche interrotte. A campione adeguato (almeno 100 misure per caso) riportare P95 e P99 e dichiarare il metodo di calcolo.
- Eseguire lint, verifica formattazione, typecheck, gate audit, unit, build PWA e regressione Chromium e WebKit. La chiusura F4 è registrata nella roadmap.

### Baseline F5.1

Misura locale del 4 dicembre 2026 su Windows x64, build 10.0.26300, Intel Core i7-1255U di 12ª generazione e Node 24.13.0. Comando `node scripts/benchmark-solver.js 100`. Ogni caso ha 20 chiamate di riscaldamento escluse dalle misure. Il tempo in millisecondi comprende l’intera chiamata, inclusa la validazione. P95 e P99 usano il rango `ceil(p × n)` sul campione ordinato.

Le regioni per riga sono casi ambigui e si fermano alla seconda soluzione. Nei casi impossibili, le ultime due righe contengono ciascuna una regione di una sola cella nella stessa colonna. La ricerca procede per righe e visita molti rami prima di esaurirli.

| Caso | Griglia | Esecuzioni | Media (ms) | Mediana | P95 | P99 | Massimo | Nodi per esecuzione | Interrotte |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| LEVEL_001 | 6×6 | 100 | 0.02964 | 0.01930 | 0.05240 | 0.38760 | 0.79410 | 33 | 0 |
| regioni per riga | 6×6 | 100 | 0.00569 | 0.00340 | 0.00540 | 0.08590 | 0.12500 | 9 | 0 |
| singoletti in conflitto | 6×6 | 100 | 0.00962 | 0.00805 | 0.01130 | 0.06830 | 0.07070 | 182 | 0 |
| regioni per riga | 7×7 | 100 | 0.00540 | 0.00390 | 0.00650 | 0.06490 | 0.06750 | 14 | 0 |
| singoletti in conflitto | 7×7 | 100 | 0.03335 | 0.03140 | 0.03500 | 0.10300 | 0.10890 | 1099 | 0 |
| regioni per riga | 8×8 | 100 | 0.00619 | 0.00500 | 0.00630 | 0.05590 | 0.06250 | 22 | 0 |
| singoletti in conflitto | 8×8 | 100 | 0.24099 | 0.23265 | 0.29410 | 0.35170 | 0.43850 | 7948 | 0 |
| regioni per riga | 9×9 | 100 | 0.00243 | 0.00240 | 0.00290 | 0.00300 | 0.00330 | 18 | 0 |
| singoletti in conflitto | 9×9 | 100 | 2.46895 | 2.45300 | 2.69240 | 2.72250 | 2.81100 | 66275 | 0 |
| regioni per riga | 10×10 | 100 | 0.00469 | 0.00260 | 0.00340 | 0.00880 | 0.19330 | 15 | 0 |
| singoletti in conflitto | 10×10 | 100 | 30.18641 | 24.44850 | 68.36650 | 73.52270 | 74.10450 | 623742 | 0 |
| regioni per riga | 11×11 | 100 | 0.01275 | 0.00860 | 0.01000 | 0.01770 | 0.38760 | 14 | 0 |
| singoletti in conflitto | 11×11 | 100 | 774.54171 | 767.32280 | 843.20300 | 861.78150 | 992.06000 | 6528999 | 0 |

Il caso impossibile 11×11 ha richiesto oltre 6,5 milioni di nodi per esecuzione. La misura evidenzia il costo delle ricerche esaustive e serve a dimensionare i budget nelle fasi successive. La baseline riguarda questi layout su Node e non include misure di Safari, iPhone o consumo energetico.

## Verifiche F5.2

I test in `tests/unit/puzzle-generator.test.ts` verificano dimensioni ammesse, struttura, connettività, regole di piazzamento, unicità, determinismo, diagnostica della geometria, ambiguità, cancellazione e limiti. L’enumeratore con Set e la verifica indipendente della connettività del catalogo sono riusati da `tests/fixtures/puzzle-reference.ts`. I test ordinari usano seed fissi e budget deterministici, senza soglie temporali.

La CLI `node scripts/benchmark-generator.js [richieste] [size] [maxCandidates] [maxSolverNodes] [maxWork] [strategia] [maxRepairs] [primoSeed]` usa Node 24 e carica il modulo TypeScript tramite Vite in modalità middleware. Il valore `0` nel secondo argomento seleziona tutte le dimensioni ammesse. La CLI mantiene `baseline` come strategia predefinita per riprodurre il comando storico. I valori predefiniti sono 1.000 richieste per dimensione, 1.024 candidati, 50.000 nodi per certificazione e 5.000.000 unità complessive per richiesta. Certifica con l’enumeratore di riferimento i primi dieci successi di ogni dimensione, o quelli disponibili, fuori dal tempo misurato. I duplicati sono layout accettati ripetuti dopo normalizzazione delle etichette, per dimensione e senza identificare rotazioni o riflessioni. La CLI riporta anche i duplicati tra le otto simmetrie del quadrato, la distribuzione delle dimensioni delle regioni e la frequenza dei singoletti tra i layout accettati. Le distribuzioni separano richieste riuscite e fallite e riportano i percentili a rango `ceil(p × n)` quando il gruppo ha almeno 100 misure.

### Baseline F5.2

Eseguita il 4 dicembre 2026 con `node scripts/benchmark-generator.js 1000` su Windows x64, build 10.0.26300, Intel Core i7-1255U di 12ª generazione e Node 24.13.0. Versione 1 del Generator. Seed da 0 a 999 per ciascuna dimensione, senza riscaldamento separato. Limiti per richiesta di 1.024 candidati, 50.000 nodi per certificazione e 5.000.000 unità complessive. I tempi sono misure locali e includono l’osservazione delle chiamate al Solver.

| Griglia | Richieste | Riuscite | Successo | Candidati | Accettati | Scartati | Ambigui | Certificazioni interrotte | Limite candidati | Limite lavoro | Duplicati |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6×6 | 1000 | 1000 | 100.00% | 23592 | 4.2387% | 95.7613% | 22592 | 0 | 0 | 0 | 0 |
| 7×7 | 1000 | 999 | 99.90% | 155704 | 0.6416% | 99.3584% | 154705 | 0 | 1 | 0 | 0 |
| 8×8 | 1000 | 584 | 58.40% | 679886 | 0.0859% | 99.9141% | 679302 | 0 | 416 | 0 | 0 |
| 9×9 | 1000 | 70 | 7.00% | 990914 | 0.0071% | 99.9929% | 990844 | 0 | 930 | 0 | 0 |
| 10×10 | 1000 | 8 | 0.80% | 1019773 | 0.0008% | 99.9992% | 1019729 | 36 | 992 | 0 | 0 |

Gli scarti derivano dall’ambiguità e, a 10×10, da 36 certificazioni interrotte dal limite di nodi per candidato. Zero candidati invalidi, impossibili o con soluzione divergente. L’accettazione è calcolata sui candidati costruiti in tutte le richieste.

#### Tempi e tentativi per richiesta

Tempi in millisecondi. La certificazione per richiesta somma tutte le chiamate al Solver, incluse quelle sui candidati scartati. La colonna per candidato divide quel totale per le certificazioni del gruppo. Il simbolo — indica un percentile omesso per campione inferiore a 100 misure.

| Griglia | Esito | Richieste | Tentativi medi | Media | Mediana | P95 | P99 | Max | Certificazione media per richiesta | Certificazione media per candidato |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6×6 | riuscite | 1000 | 23.59 | 0.28 | 0.19 | 0.82 | 1.36 | 2.48 | 0.08 | 0.0033 |
| 7×7 | riuscite | 999 | 154.83 | 2.36 | 1.59 | 7.16 | 11.45 | 15.32 | 0.79 | 0.0051 |
| 7×7 | fallite | 1 | 1024.00 | 17.34 | 17.34 | — | — | 17.34 | 6.15 | 0.0060 |
| 8×8 | riuscite | 584 | 434.76 | 26.18 | 23.61 | 56.92 | 74.03 | 80.74 | 11.34 | 0.0261 |
| 8×8 | fallite | 416 | 1024.00 | 62.80 | 59.83 | 80.97 | 98.99 | 255.76 | 27.15 | 0.0265 |
| 9×9 | riuscite | 70 | 551.34 | 60.26 | 60.22 | — | — | 179.36 | 35.91 | 0.0651 |
| 9×9 | fallite | 930 | 1024.00 | 107.19 | 105.47 | 130.06 | 147.87 | 222.75 | 63.81 | 0.0623 |
| 10×10 | riuscite | 8 | 495.62 | 116.13 | 117.23 | — | — | 241.33 | 89.81 | 0.1812 |
| 10×10 | fallite | 992 | 1024.00 | 237.82 | 233.45 | 285.37 | 359.90 | 527.34 | 183.89 | 0.1796 |

#### Nodi del Solver per richiesta

| Griglia | Esito | Min | Media | Mediana | P95 | P99 | Max |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 6×6 | riuscite | 22 | 854.59 | 599.0 | 2369 | 3659 | 5588 |
| 7×7 | riuscite | 75 | 9822.87 | 6753.0 | 30827 | 46828 | 62115 |
| 7×7 | fallite | 67651 | 67651.00 | 67651.0 | — | — | 67651 |
| 8×8 | riuscite | 656 | 59097.29 | 54194.0 | 126158 | 138800 | 150156 |
| 8×8 | fallite | 122983 | 138660.01 | 138590.0 | 148581 | 152449 | 157292 |
| 9×9 | riuscite | 21507 | 199766.04 | 203505.0 | — | — | 379838 |
| 9×9 | fallite | 303759 | 369246.00 | 368920.0 | 404832 | 421785 | 447820 |
| 10×10 | riuscite | 64170 | 573436.62 | 646319.0 | — | — | 1075946 |
| 10×10 | fallite | 938952 | 1176685.02 | 1169263.0 | 1320711 | 1380525 | 1449150 |

#### Certificazione indipendente

L’enumeratore con Set ha trovato la stessa soluzione unica per tutti i 48 candidati del campione. Seed ricertificati, per dimensione.

- 6×6 · 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
- 7×7 · 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
- 8×8 · 0, 1, 2, 3, 4, 5, 6, 7, 8, 10
- 9×9 · 1, 2, 75, 86, 94, 125, 140, 141, 143, 149
- 10×10 · 275, 288, 313, 464, 519, 561, 642, 927

Il calo di resa a 9×9 e 10×10 è il limite principale della crescita casuale in versione 1 con i limiti misurati. Il test indipendente per il seed 15 a 10×10 certifica anche un risultato ottenuto con un tetto più alto di 8.192 candidati. La baseline misura unicità matematica e lavoro su Windows. La risolvibilità deduttiva richiede la fase dedicata, e le prestazioni sul dispositivo richiedono misure successive.

## Benchmark comparativo F5.2b

Esecuzione locale del 4 dicembre 2026 su Windows x64, build 10.0.26300, Intel Core i7-1255U di 12ª generazione e Node 24.13.0. In tutti i gruppi, limite di 1.024 candidati, 50.000 nodi per certificazione, 5.000.000 unità complessive e 64 modifiche per candidato quando applicabili. La baseline storica F5.2 resta riportata sopra. La sua ripetizione ha prodotto gli stessi contatori, limiti esauriti, seed certificati e distribuzioni di tentativi e nodi.

```powershell
node scripts/benchmark-generator.js 1000 0 1024 50000 5000000 baseline 64 0
node scripts/benchmark-generator.js 1000 0 1024 50000 5000000 repair 64 0
node scripts/benchmark-generator.js 100 0 1024 50000 5000000 weighted-growth 64 2000
node scripts/benchmark-generator.js 100 0 1024 50000 5000000 repair 64 4096
```

I seed 0–999 sono gli stessi della baseline. I seed 2000–2099 appartengono al confronto esplorativo della crescita pesata. Nel primo confronto esplorativo 10×10 su questi stessi seed, la riparazione ha concluso 100 richieste su 100 e la crescita pesata 25. I seed 4096–4195 sono il campione di conferma della riparazione, tenuto separato dal confronto esplorativo.

### Resa e tempi

Tempi in millisecondi, misurati attorno a ogni richiesta, senza riscaldamento separato. L’ultima colonna divide il tempo totale delle richieste, comprese quelle fallite, per i risultati ottenuti. Il controllo indipendente e il calcolo delle simmetrie sono fuori dal cronometro. La CLI separa anche le distribuzioni delle richieste riuscite e fallite.

| Strategia | Griglia | Successi | Media | Mediana | P95 | P99 | Max | ms per risultato |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline | 6×6 | 1000/1000 (100.0%) | 0.75 | 0.43 | 2.38 | 4.34 | 14.26 | 0.75 |
| Baseline | 7×7 | 999/1000 (99.9%) | 8.35 | 4.75 | 28.31 | 48.15 | 80.23 | 8.36 |
| Baseline | 8×8 | 584/1000 (58.4%) | 42.58 | 49.15 | 75.01 | 87.37 | 133.28 | 72.91 |
| Baseline | 9×9 | 70/1000 (7.0%) | 106.03 | 106.26 | 137.32 | 152.46 | 172.99 | 1514.70 |
| Baseline | 10×10 | 8/1000 (0.8%) | 112.12 | 89.12 | 253.89 | 292.16 | 482.64 | 14015.24 |
| Riparazione | 6×6 | 1000/1000 (100.0%) | 0.08 | 0.05 | 0.20 | 0.48 | 2.68 | 0.08 |
| Riparazione | 7×7 | 1000/1000 (100.0%) | 0.18 | 0.13 | 0.47 | 0.78 | 1.07 | 0.18 |
| Riparazione | 8×8 | 1000/1000 (100.0%) | 0.69 | 0.52 | 1.90 | 2.87 | 3.96 | 0.69 |
| Riparazione | 9×9 | 1000/1000 (100.0%) | 8.14 | 4.96 | 26.80 | 46.40 | 65.42 | 8.14 |
| Riparazione | 10×10 | 1000/1000 (100.0%) | 77.85 | 50.69 | 233.17 | 368.99 | 727.15 | 77.85 |
| Crescita pesata | 6×6 | 100/100 (100.0%) | 0.58 | 0.24 | 1.57 | 7.46 | 9.13 | 0.58 |
| Crescita pesata | 7×7 | 100/100 (100.0%) | 1.08 | 0.82 | 3.04 | 3.97 | 6.49 | 1.08 |
| Crescita pesata | 8×8 | 100/100 (100.0%) | 5.01 | 3.63 | 13.80 | 18.90 | 19.70 | 5.01 |
| Crescita pesata | 9×9 | 77/100 (77.0%) | 45.59 | 42.35 | 124.28 | 132.85 | 139.48 | 59.21 |
| Crescita pesata | 10×10 | 25/100 (25.0%) | 225.07 | 236.01 | 318.98 | 352.50 | 359.31 | 900.30 |
| Riparazione · conferma | 6×6 | 100/100 (100.0%) | 0.21 | 0.11 | 0.63 | 1.36 | 2.67 | 0.21 |
| Riparazione · conferma | 7×7 | 100/100 (100.0%) | 0.20 | 0.16 | 0.47 | 0.64 | 0.66 | 0.20 |
| Riparazione · conferma | 8×8 | 100/100 (100.0%) | 0.70 | 0.53 | 1.87 | 2.54 | 3.19 | 0.70 |
| Riparazione · conferma | 9×9 | 100/100 (100.0%) | 3.49 | 2.33 | 11.00 | 14.08 | 18.26 | 3.49 |
| Riparazione · conferma | 10×10 | 100/100 (100.0%) | 48.37 | 24.93 | 165.09 | 287.79 | 417.57 | 48.37 |

### Costo e cause di arresto

I budget esauriti si riferiscono a richieste concluse senza risultato. Le certificazioni interrotte sono tentativi individuali che hanno incontrato il limite di nodi. I candidati contano le costruzioni iniziali e le riparazioni riuscite sono i trasferimenti seguiti da unicità certificata.

| Strategia | Griglia | Candidati | Riparazioni tentate | Riparazioni riuscite | Chiamate al Solver | Nodi totali | Limiti candidati / lavoro | Certificazioni interrotte |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline | 6×6 | 23592 | 0 | 0 | 23592 | 854586 | 0 / 0 | 0 |
| Baseline | 7×7 | 155704 | 0 | 0 | 155704 | 9880697 | 1 / 0 | 0 |
| Baseline | 8×8 | 679886 | 0 | 0 | 679886 | 92195383 | 416 / 0 | 0 |
| Baseline | 9×9 | 990914 | 0 | 0 | 990914 | 357382403 | 930 / 0 | 0 |
| Baseline | 10×10 | 1019773 | 0 | 0 | 1019773 | 1171859035 | 992 / 0 | 36 |
| Riparazione | 6×6 | 1551 | 5101 | 939 | 6652 | 352882 | 0 / 0 | 0 |
| Riparazione | 7×7 | 2156 | 12411 | 985 | 14567 | 1730728 | 0 / 0 | 0 |
| Riparazione | 8×8 | 3498 | 31581 | 1000 | 35079 | 10708856 | 0 / 0 | 0 |
| Riparazione | 9×9 | 5664 | 72888 | 1000 | 78552 | 73093929 | 0 / 0 | 0 |
| Riparazione | 10×10 | 8769 | 155933 | 1000 | 164702 | 526119465 | 0 / 0 | 31 |
| Crescita pesata | 6×6 | 887 | 0 | 0 | 887 | 35838 | 0 / 0 | 0 |
| Crescita pesata | 7×7 | 2913 | 0 | 0 | 2913 | 213492 | 0 / 0 | 0 |
| Crescita pesata | 8×8 | 12151 | 0 | 0 | 12151 | 1850386 | 0 / 0 | 0 |
| Crescita pesata | 9×9 | 54673 | 0 | 0 | 54673 | 21100484 | 23 / 0 | 0 |
| Crescita pesata | 10×10 | 91508 | 0 | 0 | 91508 | 104244587 | 75 / 0 | 1 |
| Riparazione · conferma | 6×6 | 158 | 461 | 93 | 619 | 33066 | 0 / 0 | 0 |
| Riparazione · conferma | 7×7 | 197 | 1208 | 97 | 1405 | 177916 | 0 / 0 | 0 |
| Riparazione · conferma | 8×8 | 328 | 2989 | 100 | 3317 | 974798 | 0 / 0 | 0 |
| Riparazione · conferma | 9×9 | 539 | 7209 | 100 | 7748 | 6629238 | 0 / 0 | 0 |
| Riparazione · conferma | 10×10 | 940 | 16720 | 100 | 17660 | 56386963 | 0 / 0 | 2 |

### Geometria e varietà

Le dimensioni contano le celle per regione. Le classi riportano il numero di regioni di taglia 2–4, 5–9, 10–19 e 20 o più. La colonna dei singoletti per mappa conta i layout con 0, 1, 2 e almeno 3 regioni di una cella. I duplicati esatti ignorano la rinomina delle regioni e quelli per simmetria includono anche rotazioni e riflessioni. Il report JSON della CLI include l’istogramma di ogni dimensione.

| Strategia | Griglia | Min–max | Regioni di una cella | Regioni per classe | Singoletti per mappa | Duplicati esatti / simmetria |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Baseline | 6×6 | 1–23 | 15.70% | 1834 / 1922 / 1283 / 19 | 268 / 537 / 180 / 15 | 0 / 0 |
| Baseline | 7×7 | 1–30 | 15.89% | 1885 / 1966 / 1833 / 198 | 203 / 497 / 283 / 16 | 0 / 0 |
| Baseline | 8×8 | 1–38 | 15.71% | 1240 / 1167 / 1128 / 403 | 103 / 255 / 201 / 25 | 0 / 0 |
| Baseline | 9×9 | 1–46 | 16.67% | 151 / 143 / 148 / 83 | 9 / 26 / 27 / 8 | 0 / 0 |
| Baseline | 10×10 | 1–40 | 20.00% | 24 / 11 / 12 / 17 | 0 / 1 / 6 / 1 | 0 / 0 |
| Riparazione | 6×6 | 1–23 | 9.68% | 1955 / 2277 / 1179 / 8 | 498 / 426 / 73 / 3 | 0 / 0 |
| Riparazione | 7×7 | 1–26 | 8.44% | 2059 / 2399 / 1856 / 95 | 501 / 414 / 78 / 7 | 0 / 0 |
| Riparazione | 8×8 | 1–34 | 8.96% | 2086 / 2424 / 2402 / 371 | 423 / 447 / 120 / 10 | 0 / 0 |
| Riparazione | 9×9 | 1–37 | 8.39% | 2119 / 2553 / 2777 / 796 | 403 / 457 / 122 / 18 | 0 / 0 |
| Riparazione | 10×10 | 1–46 | 7.73% | 2206 / 2526 / 3238 / 1257 | 405 / 434 / 145 / 16 | 0 / 0 |
| Crescita pesata | 6×6 | 1–27 | 23.17% | 177 / 147 / 118 / 19 | 12 / 43 / 39 / 6 | 0 / 0 |
| Crescita pesata | 7×7 | 1–33 | 21.86% | 205 / 147 / 146 / 49 | 11 / 41 / 34 / 14 | 0 / 0 |
| Crescita pesata | 8×8 | 1–50 | 21.62% | 250 / 138 / 136 / 103 | 6 / 36 / 41 / 17 | 0 / 0 |
| Crescita pesata | 9×9 | 1–54 | 23.09% | 203 / 119 / 104 / 107 | 5 / 21 / 24 / 27 | 0 / 0 |
| Crescita pesata | 10×10 | 1–54 | 22.80% | 69 / 41 / 35 / 48 | 1 / 4 / 12 / 8 | 0 / 0 |
| Riparazione · conferma | 6×6 | 1–21 | 9.00% | 202 / 226 / 117 / 1 | 52 / 42 / 6 / 0 | 0 / 0 |
| Riparazione · conferma | 7×7 | 1–24 | 7.71% | 226 / 217 / 192 / 11 | 51 / 44 / 5 / 0 | 0 / 0 |
| Riparazione · conferma | 8×8 | 1–29 | 9.38% | 209 / 241 / 235 / 40 | 37 / 51 / 12 / 0 | 0 / 0 |
| Riparazione · conferma | 9×9 | 1–41 | 7.89% | 222 / 246 / 284 / 77 | 44 / 41 / 15 / 0 | 0 / 0 |
| Riparazione · conferma | 10×10 | 1–41 | 7.80% | 244 / 242 / 293 / 143 | 36 / 50 / 14 / 0 | 0 / 0 |

### Certificazione e scelta

L’enumeratore con Set ha ricertificato 198 layout del campione, con la stessa soluzione unica in ogni verifica. Nessun candidato invalido, impossibile o con soluzione divergente. Seed verificati.

- Baseline · 6×6 `0,1,2,3,4,5,6,7,8,9` · 7×7 `0,1,2,3,4,5,6,7,8,9` · 8×8 `0,1,2,3,4,5,6,7,8,10` · 9×9 `1,2,75,86,94,125,140,141,143,149` · 10×10 `275,288,313,464,519,561,642,927`
- Riparazione · 6×6 `0,1,2,3,4,5,6,7,8,9` · 7×7 `0,1,2,3,4,5,6,7,8,9` · 8×8 `0,1,2,3,4,5,6,7,8,9` · 9×9 `0,1,2,3,4,5,6,7,8,9` · 10×10 `0,1,2,3,4,5,6,7,8,9`
- Crescita pesata · 6×6 `2000,2001,2002,2003,2004,2005,2006,2007,2008,2009` · 7×7 `2000,2001,2002,2003,2004,2005,2006,2007,2008,2009` · 8×8 `2000,2001,2002,2003,2004,2005,2006,2007,2008,2009` · 9×9 `2000,2001,2002,2003,2004,2005,2006,2007,2008,2009` · 10×10 `2003,2004,2008,2012,2013,2020,2022,2025,2028,2032`
- Riparazione · conferma · 6×6 `4096,4097,4098,4099,4100,4101,4102,4103,4104,4105` · 7×7 `4096,4097,4098,4099,4100,4101,4102,4103,4104,4105` · 8×8 `4096,4097,4098,4099,4100,4101,4102,4103,4104,4105` · 9×9 `4096,4097,4098,4099,4100,4101,4102,4103,4104,4105` · 10×10 `4096,4097,4098,4099,4100,4101,4102,4103,4104,4105`

La riparazione è selezionata come strategia predefinita dell’API. A 10×10 ha concluso 1000 richieste su 1.000, con 77.85 ms per risultato, rispetto a 8 successi e 14015.24 ms per risultato nella ripetizione della baseline. Ha confermato il risultato con 100 successi su 100 seed separati, a 48.37 ms per risultato. La crescita pesata ha raggiunto 25 successi su 100 e ha concentrato più regioni di una cella.

A 10×10 la riparazione soddisfa entrambi gli obiettivi sperimentali sul PC. Il massimo resta distinto dalla media, e le ricerche interrotte al limite di nodi vengono scartate. Le prove misurano unicità e geometria. La verifica della complessità deduttiva richiede F5.3, mentre costi e fluidità sullo smartphone richiedono i benchmark dell’integrazione.

## Verifiche F5.3

Le fixture indipendenti in `tests/unit/puzzle-deduction.test.ts` filtrano tutte le configurazioni prodotte dall’enumeratore con Set secondo le premesse. Per ogni tecnica verificano che tutte le configurazioni residue impongano le conseguenze proposte. Coprono stati ambigui e parziali, trasposizione, assenza di premesse, contraddizioni, gruppi di due e tre unità, riproduzione di una prova T7 e interruzione prima del conflitto. Il replay di una traccia su uno stato ambiguo mantiene l’insieme delle soluzioni. Sul catalogo i test verificano anche la corrispondenza con la soluzione dichiarata. Il motore e la CLI di benchmark ragionano sui soli layout.

### Baseline F5.3

Comando `node scripts/benchmark-deduction.js 1000` eseguito il 4 dicembre 2026 su Windows x64, build 10.0.26300, Intel Core i7-1255U di 12ª generazione e Node 24.13.0. Il Generator F5.2b in versione 2 ha prodotto 1.000 layout certificati per dimensione, con seed 0–999 e i limiti F5.2b di 1.024 candidati, 50.000 nodi per certificazione matematica e 5.000.000 unità complessive. Ciascun gruppo ha analizzato gli stessi layout a partire da griglia vuota, con 250.000 unità di lavoro per analisi. Le misure includono la creazione dello stato e della traccia, senza riscaldamento separato.

| Griglia | Tecniche | Risolti | Stallo | Interrotti | Contraddizioni |
| --- | --- | ---: | ---: | ---: | ---: |
| 6×6 | T1–T2 | 90 (9.0%) | 910 (91.0%) | 0 (0.0%) | 0 (0.0%) |
| 6×6 | T1–T5 | 787 (78.7%) | 213 (21.3%) | 0 (0.0%) | 0 (0.0%) |
| 6×6 | T1–T6 | 917 (91.7%) | 83 (8.3%) | 0 (0.0%) | 0 (0.0%) |
| 6×6 | T1–T7 | 1000 (100.0%) | 0 (0.0%) | 0 (0.0%) | 0 (0.0%) |
| 7×7 | T1–T2 | 58 (5.8%) | 942 (94.2%) | 0 (0.0%) | 0 (0.0%) |
| 7×7 | T1–T5 | 654 (65.4%) | 346 (34.6%) | 0 (0.0%) | 0 (0.0%) |
| 7×7 | T1–T6 | 870 (87.0%) | 130 (13.0%) | 0 (0.0%) | 0 (0.0%) |
| 7×7 | T1–T7 | 1000 (100.0%) | 0 (0.0%) | 0 (0.0%) | 0 (0.0%) |
| 8×8 | T1–T2 | 39 (3.9%) | 961 (96.1%) | 0 (0.0%) | 0 (0.0%) |
| 8×8 | T1–T5 | 608 (60.8%) | 392 (39.2%) | 0 (0.0%) | 0 (0.0%) |
| 8×8 | T1–T6 | 849 (84.9%) | 151 (15.1%) | 0 (0.0%) | 0 (0.0%) |
| 8×8 | T1–T7 | 1000 (100.0%) | 0 (0.0%) | 0 (0.0%) | 0 (0.0%) |
| 9×9 | T1–T2 | 24 (2.4%) | 976 (97.6%) | 0 (0.0%) | 0 (0.0%) |
| 9×9 | T1–T5 | 498 (49.8%) | 502 (50.2%) | 0 (0.0%) | 0 (0.0%) |
| 9×9 | T1–T6 | 809 (80.9%) | 191 (19.1%) | 0 (0.0%) | 0 (0.0%) |
| 9×9 | T1–T7 | 1000 (100.0%) | 0 (0.0%) | 0 (0.0%) | 0 (0.0%) |
| 10×10 | T1–T2 | 15 (1.5%) | 985 (98.5%) | 0 (0.0%) | 0 (0.0%) |
| 10×10 | T1–T5 | 370 (37.0%) | 630 (63.0%) | 0 (0.0%) | 0 (0.0%) |
| 10×10 | T1–T6 | 766 (76.6%) | 234 (23.4%) | 0 (0.0%) | 0 (0.0%) |
| 10×10 | T1–T7 | 1000 (100.0%) | 0 (0.0%) | 0 (0.0%) | 0 (0.0%) |

#### Tempi e costo per risultato

Tempi in millisecondi. Media, mediana, P95, P99 e massimo misurano il Deduction Engine; i percentili usano il rango `ceil(p × n)`. Il costo combinato divide il tempo totale delle richieste al Generator e delle analisi per i puzzle risolti da quel gruppo, contando anche il lavoro sugli stalli.

| Griglia | Tecniche | Media | Mediana | P95 | P99 | Max | Generazione + deduzione per accettato |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 6×6 | T1–T2 | 0.029 | 0.021 | 0.071 | 0.140 | 0.378 | 1.10 |
| 6×6 | T1–T5 | 0.072 | 0.068 | 0.120 | 0.207 | 0.332 | 0.18 |
| 6×6 | T1–T6 | 0.084 | 0.072 | 0.157 | 0.247 | 0.588 | 0.17 |
| 6×6 | T1–T7 | 0.107 | 0.079 | 0.249 | 0.482 | 1.854 | 0.18 |
| 7×7 | T1–T2 | 0.024 | 0.018 | 0.074 | 0.093 | 0.266 | 3.31 |
| 7×7 | T1–T5 | 0.083 | 0.084 | 0.125 | 0.267 | 0.422 | 0.38 |
| 7×7 | T1–T6 | 0.114 | 0.103 | 0.193 | 0.343 | 0.893 | 0.32 |
| 7×7 | T1–T7 | 0.145 | 0.105 | 0.324 | 0.923 | 2.549 | 0.31 |
| 8×8 | T1–T2 | 0.031 | 0.023 | 0.082 | 0.160 | 0.360 | 17.54 |
| 8×8 | T1–T5 | 0.105 | 0.111 | 0.160 | 0.284 | 0.426 | 1.25 |
| 8×8 | T1–T6 | 0.139 | 0.132 | 0.201 | 0.319 | 0.415 | 0.93 |
| 8×8 | T1–T7 | 0.216 | 0.140 | 0.465 | 1.642 | 7.901 | 0.87 |
| 9×9 | T1–T2 | 0.088 | 0.069 | 0.207 | 0.435 | 0.698 | 418.81 |
| 9×9 | T1–T5 | 0.397 | 0.373 | 0.741 | 1.032 | 1.396 | 20.80 |
| 9×9 | T1–T6 | 0.515 | 0.494 | 0.855 | 1.169 | 1.522 | 12.95 |
| 9×9 | T1–T7 | 0.855 | 0.545 | 2.074 | 7.224 | 21.192 | 10.82 |
| 10×10 | T1–T2 | 0.105 | 0.082 | 0.240 | 0.484 | 1.031 | 5223.64 |
| 10×10 | T1–T5 | 0.396 | 0.323 | 0.831 | 1.082 | 2.945 | 212.56 |
| 10×10 | T1–T6 | 0.633 | 0.607 | 1.061 | 1.393 | 2.429 | 102.98 |
| 10×10 | T1–T7 | 1.227 | 0.767 | 3.011 | 8.489 | 30.106 | 79.48 |

#### Passi e ipotesi

Le colonne T1–T7 contano gli effetti applicati sull’analisi effettiva. I passi medi complessivi includono gli stalli. Le prove ipotetiche riportano il lavoro totale, incluso quello che non porta a conflitto, e il sottoinsieme del lavoro che giustifica le deduzioni T7.

| Griglia | Tecniche | T1 | T2 | T3 | T4 | T5 | T6 | T7 | Passi medi | Passi medi risolti | Passi max risolti | Ipotesi | Lavoro ipotesi | Lavoro prove |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6×6 | T1–T2 | 1027 | 1128 | 0 | 0 | 0 | 0 | 0 | 2.15 | 10.88 | 11 | 0 | 0 | 0 |
| 6×6 | T1–T5 | 3813 | 4806 | 1943 | 465 | 1543 | 0 | 0 | 12.57 | 14.49 | 22 | 0 | 0 | 0 |
| 6×6 | T1–T6 | 4361 | 5558 | 2014 | 510 | 1716 | 221 | 0 | 14.38 | 15.00 | 23 | 0 | 0 | 0 |
| 6×6 | T1–T7 | 4682 | 5956 | 2032 | 524 | 1773 | 226 | 141 | 15.33 | 15.33 | 27 | 253 | 17076 | 3740 |
| 7×7 | T1–T2 | 1053 | 1123 | 0 | 0 | 0 | 0 | 0 | 2.18 | 12.79 | 13 | 0 | 0 | 0 |
| 7×7 | T1–T5 | 3990 | 4836 | 2171 | 449 | 1661 | 0 | 0 | 13.11 | 16.90 | 26 | 0 | 0 | 0 |
| 7×7 | T1–T6 | 5063 | 6257 | 2324 | 557 | 1937 | 368 | 0 | 16.51 | 17.68 | 27 | 0 | 0 | 0 |
| 7×7 | T1–T7 | 5623 | 6909 | 2381 | 583 | 2046 | 387 | 289 | 18.22 | 18.22 | 34 | 698 | 81621 | 13512 |
| 8×8 | T1–T2 | 1245 | 1287 | 0 | 0 | 0 | 0 | 0 | 2.53 | 14.92 | 15 | 0 | 0 | 0 |
| 8×8 | T1–T5 | 4522 | 5340 | 2444 | 486 | 1717 | 0 | 0 | 14.51 | 19.25 | 27 | 0 | 0 | 0 |
| 8×8 | T1–T6 | 5906 | 7124 | 2600 | 596 | 2070 | 495 | 0 | 18.79 | 20.14 | 29 | 0 | 0 | 0 |
| 8×8 | T1–T7 | 6546 | 7907 | 2659 | 627 | 2182 | 531 | 402 | 20.85 | 20.85 | 40 | 1395 | 200849 | 18242 |
| 9×9 | T1–T2 | 1301 | 1328 | 0 | 0 | 0 | 0 | 0 | 2.63 | 16.88 | 17 | 0 | 0 | 0 |
| 9×9 | T1–T5 | 4595 | 5250 | 2551 | 396 | 1781 | 0 | 0 | 14.57 | 21.58 | 28 | 0 | 0 | 0 |
| 9×9 | T1–T6 | 6625 | 7798 | 2823 | 580 | 2214 | 654 | 0 | 20.69 | 22.69 | 32 | 0 | 0 | 0 |
| 9×9 | T1–T7 | 7544 | 8858 | 2899 | 624 | 2348 | 697 | 547 | 23.52 | 23.52 | 40 | 1743 | 254422 | 36209 |
| 10×10 | T1–T2 | 1315 | 1330 | 0 | 0 | 0 | 0 | 0 | 2.65 | 19.00 | 19 | 0 | 0 | 0 |
| 10×10 | T1–T5 | 4374 | 4845 | 2561 | 337 | 2010 | 0 | 0 | 14.13 | 23.97 | 32 | 0 | 0 | 0 |
| 10×10 | T1–T6 | 7285 | 8417 | 2971 | 548 | 2610 | 923 | 0 | 22.75 | 25.50 | 36 | 0 | 0 | 0 |
| 10×10 | T1–T7 | 8505 | 9808 | 3075 | 622 | 2771 | 990 | 748 | 26.52 | 26.52 | 46 | 2260 | 355940 | 56701 |

#### Catalogo esistente

| Puzzle | Dimensione | T1–T2 | T1–T5 | T1–T6 | T1–T7 |
| --- | --- | ---: | ---: | ---: | ---: |
| LEVEL_001 | 6 | STALLED | SOLVED | SOLVED | SOLVED |
| LEVEL_002 | 6 | SOLVED | SOLVED | SOLVED | SOLVED |
| LEVEL_003 | 6 | SOLVED | SOLVED | SOLVED | SOLVED |
| LEVEL_004 | 6 | STALLED | STALLED | SOLVED | SOLVED |
| LEVEL_005 | 7 | SOLVED | SOLVED | SOLVED | SOLVED |
| LEVEL_006 | 7 | SOLVED | SOLVED | SOLVED | SOLVED |
| LEVEL_007 | 8 | STALLED | SOLVED | SOLVED | SOLVED |
| LEVEL_008 | 8 | SOLVED | SOLVED | SOLVED | SOLVED |
| LEVEL_009 | 9 | STALLED | SOLVED | SOLVED | SOLVED |
| LEVEL_010 | 10 | STALLED | SOLVED | SOLVED | SOLVED |

T1–T6 risolvono tutti i dieci puzzle del catalogo. Nel campione 10×10 generato, l’aggiunta di T3–T5 porta i risolti da 15 a 370, poi T6 a 766 e T7 a 1.000. Con T7 sono state valutate 2260 ipotesi e applicate 748 prove a un solo livello. Il tempo deduttivo medio 10×10 con T7 è 1.227 ms. Il benchmark misura la risolvibilità con le tecniche abilitate. La classificazione della difficoltà umana e le misure su smartphone richiedono le fasi dedicate.

## Verifiche F5.4

I test in `tests/unit/puzzle-difficulty.test.ts` verificano riproducibilità, invarianti del modello, separazione della dimensione dalla logica, tracce incomplete e contraddittorie, incompatibilità matematiche e deduttive e limiti delle prove. Esercitano anche Generator e Deduction Engine col gate di candidatura e simulano 10.000 profili, con verifica delle quote e delle distanze tra i defaticanti.

### Benchmark di classificazione F5.4

Misure del 4 dicembre 2026 su Windows x64, build 10.0.26300, Intel Core i7-1255U di 12ª generazione e Node 24.13.0. Generator versione 2 e classificazione versione 1. Comandi riproducibili dalla root.

```powershell
node scripts/benchmark-difficulty.js classify 1000
node scripts/benchmark-difficulty.js select 12 24
node scripts/benchmark-difficulty.js profiles 10000
```

Per la classificazione sono stati generati 1.000 puzzle per dimensione con seed 0–999. Tutti sono stati classificati. 43 layout MASTER sono fuori dai limiti di candidatura; la colonna fuori limite li riporta a parte. I tempi di classificazione includono le analisi progressive e l’aggregazione della traccia, mentre la generazione è misurata nella selezione. Tutti i percentili usano il rango `ceil(p × n)`.

| Griglia | EASY | NORMAL | HARD | EXPERT | MASTER | Fuori limite | Non classificabili |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6×6 | 90 | 379 | 415 | 110 | 6 | 0 | 0 |
| 7×7 | 58 | 359 | 381 | 177 | 21 | 4 | 0 |
| 8×8 | 39 | 397 | 310 | 211 | 38 | 5 | 0 |
| 9×9 | 24 | 331 | 324 | 259 | 49 | 13 | 0 |
| 10×10 | 15 | 249 | 335 | 309 | 71 | 21 | 0 |

#### Distribuzione delle metriche deduttive

I valori di ogni cella corrispondono a mediana, P95 e massimo su tutti i layout classificati. La sequenza avanzata conta effetti consecutivi T6–T7. La complessità delle prove conta le celle determinate da T2–T6 nella prova più lunga.

| Griglia | Passi | Conferme iniziali | Quota T3–T5 | Quota T6 | Quota T6–T7 | Sequenza avanzata | Contraddizioni | Effetti per prova |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6×6 | 15.00 / 20.00 / 27.00 | 1.00 / 6.00 / 6.00 | 27.8% / 55.6% / 66.7% | 0.0% / 11.1% / 30.6% | 0.0% / 13.9% / 30.6% | 0.00 / 4.00 / 10.00 | 0.00 / 1.00 / 4.00 | 0.00 / 2.00 / 10.00 |
| 7×7 | 18.00 / 24.00 / 34.00 | 0.00 / 7.00 / 7.00 | 26.5% / 51.0% / 65.3% | 0.0% / 14.3% / 30.6% | 0.0% / 16.3% / 32.7% | 0.00 / 6.00 / 12.00 | 0.00 / 2.00 / 9.00 | 0.00 / 3.00 / 22.00 |
| 8×8 | 21.00 / 27.00 / 40.00 | 1.00 / 4.00 / 8.00 | 25.0% / 50.0% / 73.4% | 0.0% / 18.8% / 40.6% | 0.0% / 20.3% / 40.6% | 0.00 / 9.00 / 26.00 | 0.00 / 3.00 / 11.00 | 0.00 / 4.00 / 13.00 |
| 9×9 | 23.00 / 29.00 / 40.00 | 1.00 / 4.00 / 9.00 | 23.5% / 46.9% / 67.9% | 0.0% / 21.0% / 39.5% | 1.2% / 23.5% / 40.7% | 1.00 / 14.00 / 28.00 | 0.00 / 4.00 / 13.00 | 0.00 / 6.00 / 33.00 |
| 10×10 | 26.00 / 33.00 / 46.00 | 1.00 / 4.00 / 10.00 | 23.0% / 44.0% / 65.0% | 4.0% / 24.0% / 49.0% | 5.0% / 26.0% / 51.0% | 5.00 / 18.00 / 42.00 | 0.00 / 4.00 / 16.00 | 0.00 / 7.00 / 37.00 |

Frequenza per tecnica e gruppo minimo. Le colonne T1–T7 contano i puzzle la cui traccia usa la tecnica, anche dentro una prova T7. Le colonne finali indicano il primo gruppo progressivo riuscito.

| Griglia | T1 | T2 | T3 | T4 | T5 | T6 | T7 | Fino a T2 | Fino a T5 | Fino a T6 | Fino a T7 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6×6 | 1000 | 1000 | 869 | 371 | 697 | 184 | 83 | 90 | 697 | 130 | 83 |
| 7×7 | 1000 | 1000 | 911 | 438 | 758 | 297 | 130 | 58 | 596 | 216 | 130 |
| 8×8 | 1000 | 1000 | 927 | 466 | 785 | 348 | 151 | 39 | 569 | 241 | 151 |
| 9×9 | 1000 | 1000 | 960 | 460 | 804 | 453 | 191 | 24 | 474 | 311 | 191 |
| 10×10 | 1000 | 1000 | 962 | 450 | 861 | 579 | 234 | 15 | 355 | 396 | 234 |

#### Tempi ed esempi

| Griglia | Media ms | Mediana | P95 | P99 | Max |
| --- | ---: | ---: | ---: | ---: | ---: |
| 6×6 | 0.162 | 0.104 | 0.439 | 0.823 | 2.379 |
| 7×7 | 0.201 | 0.133 | 0.484 | 1.194 | 2.721 |
| 8×8 | 0.289 | 0.186 | 0.693 | 1.940 | 7.544 |
| 9×9 | 1.002 | 0.683 | 2.734 | 5.874 | 22.169 |
| 10×10 | 1.686 | 1.098 | 4.058 | 9.983 | 29.862 |

Primo seed candidabile rilevato per categoria a 10×10. L’output JSON della CLI include gli esempi anche per le altre dimensioni.

| Categoria | Seed | Gruppo minimo | Passi | Quota T3–T5 | Quota T6 | Contraddizioni | Effetti max per prova |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| EASY | 4 | T2 | 19 | 0.0% | 0.0% | 0 | 0 |
| NORMAL | 2 | T5 | 25 | 29.0% | 0.0% | 0 | 0 |
| HARD | 10 | T6 | 25 | 12.0% | 11.0% | 0 | 0 |
| EXPERT | 1 | T6 | 31 | 37.0% | 13.0% | 0 | 0 |
| MASTER | 0 | T7 | 28 | 16.0% | 4.0% | 5 | 5 |

Classificazione dei puzzle statici secondo la versione 1, con metadati storici del catalogo preservati.

| Puzzle | Dimensione | Categoria | Gruppo minimo |
| --- | --- | --- | --- |
| LEVEL_001 | 6×6 | NORMAL | T5 |
| LEVEL_002 | 6×6 | EASY | T2 |
| LEVEL_003 | 6×6 | EASY | T2 |
| LEVEL_004 | 6×6 | HARD | T6 |
| LEVEL_005 | 7×7 | EASY | T2 |
| LEVEL_006 | 7×7 | EASY | T2 |
| LEVEL_007 | 8×8 | NORMAL | T5 |
| LEVEL_008 | 8×8 | EASY | T2 |
| LEVEL_009 | 9×9 | HARD | T5 |
| LEVEL_010 | 10×10 | NORMAL | T5 |

### Selezione a budget per categoria

12 richieste per ogni combinazione griglia–categoria, massimo 24 puzzle generati da valutare per richiesta. Per ogni combinazione i seed partono da 100.000 più un offset di un milione per coppia griglia–categoria. I limiti interni del Generator sono 1.024 candidati, 50.000 nodi per certificazione e 5.000.000 unità complessive. Il gate ricontrolla l’unicità e la compatibilità deduttiva. La media dei tentativi comprende i fallimenti. L’ultima colonna divide il tempo totale delle richieste per i risultati ottenuti. Mediana, P95, P99 e massimo misurano il tempo per richiesta in ms. Con 12 richieste P95 e P99 coincidono col massimo e sono indicativi.

| Griglia | Categoria | Successi | Compatibili | Tentativi medi | Fallite | Mediana | P95 | P99 | Max | ms per ottenuto |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6×6 | EASY | 11/12 | 12.2% | 7.50 | 8.3% | 2.59 | 20.27 | 20.27 | 20.27 | 4.82 |
| 6×6 | NORMAL | 12/12 | 38.7% | 2.58 | 0.0% | 0.50 | 2.29 | 2.29 | 2.29 | 0.81 |
| 6×6 | HARD | 12/12 | 63.2% | 1.58 | 0.0% | 0.27 | 1.41 | 1.41 | 1.41 | 0.42 |
| 6×6 | EXPERT | 11/12 | 10.0% | 9.17 | 8.3% | 1.51 | 8.77 | 8.77 | 8.77 | 2.66 |
| 6×6 | MASTER | 2/12 | 0.7% | 22.25 | 83.3% | 5.56 | 9.23 | 9.23 | 9.23 | 34.25 |
| 7×7 | EASY | 8/12 | 5.1% | 13.00 | 33.3% | 5.47 | 10.11 | 10.11 | 10.11 | 8.29 |
| 7×7 | NORMAL | 12/12 | 34.3% | 2.92 | 0.0% | 1.22 | 4.83 | 4.83 | 4.83 | 1.55 |
| 7×7 | HARD | 12/12 | 32.4% | 3.08 | 0.0% | 0.81 | 5.34 | 5.34 | 5.34 | 1.28 |
| 7×7 | EXPERT | 12/12 | 25.5% | 3.92 | 0.0% | 0.86 | 5.59 | 5.59 | 5.59 | 1.75 |
| 7×7 | MASTER | 3/12 | 1.2% | 20.67 | 75.0% | 9.57 | 11.78 | 11.78 | 11.78 | 35.37 |
| 8×8 | EASY | 7/12 | 3.1% | 18.67 | 41.7% | 21.05 | 26.76 | 26.76 | 26.76 | 32.89 |
| 8×8 | NORMAL | 12/12 | 44.4% | 2.25 | 0.0% | 1.75 | 6.37 | 6.37 | 6.37 | 2.49 |
| 8×8 | HARD | 12/12 | 33.3% | 3.00 | 0.0% | 3.42 | 15.64 | 15.64 | 15.64 | 4.44 |
| 8×8 | EXPERT | 12/12 | 22.6% | 4.42 | 0.0% | 5.65 | 22.88 | 22.88 | 22.88 | 7.65 |
| 8×8 | MASTER | 5/12 | 2.1% | 19.42 | 58.3% | 24.66 | 37.37 | 37.37 | 37.37 | 55.64 |
| 9×9 | EASY | 4/12 | 1.7% | 19.58 | 66.7% | 106.08 | 154.45 | 154.45 | 154.45 | 276.84 |
| 9×9 | NORMAL | 12/12 | 48.0% | 2.08 | 0.0% | 4.08 | 31.54 | 31.54 | 31.54 | 9.52 |
| 9×9 | HARD | 12/12 | 25.5% | 3.92 | 0.0% | 13.59 | 50.56 | 50.56 | 50.56 | 15.89 |
| 9×9 | EXPERT | 12/12 | 21.4% | 4.67 | 0.0% | 13.71 | 100.46 | 100.46 | 100.46 | 23.89 |
| 9×9 | MASTER | 7/12 | 3.7% | 15.67 | 41.7% | 202.92 | 398.35 | 398.35 | 398.35 | 339.57 |
| 10×10 | EASY | 0/12 | 0.0% | 24.00 | 100.0% | 2103.97 | 3163.11 | 3163.11 | 3163.11 | — |
| 10×10 | NORMAL | 12/12 | 30.8% | 3.25 | 0.0% | 244.27 | 754.33 | 754.33 | 754.33 | 276.75 |
| 10×10 | HARD | 12/12 | 34.3% | 2.92 | 0.0% | 177.59 | 576.71 | 576.71 | 576.71 | 229.33 |
| 10×10 | EXPERT | 12/12 | 31.6% | 3.17 | 0.0% | 243.28 | 670.11 | 670.11 | 670.11 | 263.99 |
| 10×10 | MASTER | 10/12 | 6.9% | 12.08 | 16.7% | 924.20 | 2214.81 | 2214.81 | 2214.81 | 1310.49 |

Risultati ottenuti **236 su 300**. Le prime cinque colonne di categoria contano le classificazioni osservate tra tutti i tentativi, inclusi quelli respinti. Le ultime cinque contano i risultati effettivamente ottenuti. Le dimensioni sono esattamente quelle richieste, con esiti accettati sempre nella categoria indicata.

| Griglia | EASY osservati | NORMAL osservati | HARD osservati | EXPERT osservati | MASTER osservati | EASY ottenuti | NORMAL ottenuti | HARD ottenuti | EXPERT ottenuti | MASTER ottenuti |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6×6 | 45 | 205 | 206 | 56 | 5 | 11 | 12 | 12 | 11 | 2 |
| 7×7 | 25 | 219 | 168 | 101 | 10 | 8 | 12 | 12 | 12 | 3 |
| 8×8 | 18 | 209 | 199 | 132 | 15 | 7 | 12 | 12 | 12 | 5 |
| 9×9 | 19 | 166 | 180 | 153 | 33 | 4 | 12 | 12 | 12 | 7 |
| 10×10 | 4 | 151 | 180 | 160 | 50 | 0 | 12 | 12 | 12 | 10 |

EASY 10×10 ha chiuso 0 richieste su 12 dopo 288 candidati. EASY 8×8 ne ha chiuse 7 a 32,90 ms per risultato e EASY 9×9 ne ha chiuse 4 a circa 277 ms. Per NORMAL, tutti i campioni 8×8, 9×9 e 10×10 hanno chiuso 12 richieste su 12, con circa 2,5, 9,5 e 277 ms per risultato. Queste misure motivano i defaticanti piccoli. MASTER è raro soprattutto a 6×6 e 7×7. A 10×10 MASTER ha chiuso 10 richieste su 12 con un costo di circa 1,31 s per risultato. La CLI conserva tempi distinti per richieste riuscite e fallite e ragioni di scarto.

### Progressione simulata

10.000 profili con seed 20261204, riprodotti in un secondo calcolo. L’ultima colonna è la media dell’ordine delle categorie da 0 a 4, utilizzata soltanto per riassumere l’evoluzione delle quote nei diversi intervalli.

| Livelli | 6×6 | 7×7 | 8×8 | 9×9 | 10×10 | EASY | NORMAL | HARD | EXPERT | MASTER | Defaticanti | Ordine medio |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–10 | 4 | 2 | 2 | 2 | 0 | 6 | 3 | 1 | 0 | 0 | 2 | 0.50 |
| 11–25 | 0 | 2 | 9 | 4 | 0 | 3 | 9 | 2 | 1 | 0 | 3 | 1.07 |
| 26–50 | 0 | 0 | 3 | 12 | 10 | 4 | 10 | 5 | 4 | 2 | 5 | 1.60 |
| 51–100 | 0 | 0 | 2 | 22 | 26 | 3 | 22 | 18 | 4 | 3 | 10 | 1.64 |
| 101–10000 | 0 | 0 | 1405 | 575 | 7920 | 990 | 1485 | 3861 | 2574 | 990 | 1980 | 2.11 |

I 2.000 defaticanti rappresentano il 20%. Distanza minima 3, mediana 5, P95 7 e massima 7. La sequenza più lunga di EXPERT o MASTER è di 2 livelli. Dopo il 100, l’80% delle griglie è 10×10 e le quote di categoria sono 10/15/39/26/10. Nessun profilo fuori dalle dimensioni ammesse o con categoria incompatibile per un defaticante.

Il modello misura proprietà di un percorso deduttivo deterministico. Le quote e le soglie restano sperimentali fino al confronto con giocatori reali e i tempi sono relativi al PC di riferimento.

## Verifiche F5.5

Le prove unitarie esercitano determinismo, certificazione indipendente, impronta digitale invariante per simmetria e rinomina, scarto dei duplicati, fallback, esaurimento, ritardo massimo del Worker, cancellazione e risposte obsolete. I test browser coprono la vittoria al livello 10, la migrazione da catalogo completato, la creazione della riserva offline dopo installazione, lo stop a riserva piena, il consumo e il riempimento, il riavvio a puzzle invariato, il saldo aiuti e l’avanzamento a 12. Il caso di errore quota verifica che l’assegnazione conservi la riserva finché la scrittura non riesce. Il caso di budget esaurito usa un Worker controllato, verifica il blocco dopo ricarica e infine Riprova. Il ciclo PWA è verificato sia con partita statica sia con puzzle procedurale, conservando aiuti e marcature offline.

Il precache della build di produzione include il bundle `puzzle.worker-*.js`. La prova offline parte con riserva vuota e Worker sospeso; attiva la generazione soltanto dopo avere disattivato la rete e ripristinato la visibilità. Questo verifica la disponibilità offline del codice del Worker, oltre a quella dei salvataggi.

### Baseline di integrazione F5.5

Eseguita il 4 dicembre 2026 con `npm run build` e `node scripts/benchmark-integration.js 6` su Windows x64, Intel Core i7-1255U, Node 24.13.0 e Chromium headless 159.0.8154.6. Il confronto usa la stessa partita statica, alternando 6 prove con Worker attivo e 6 prove con le richieste al Worker trattenute dallo strumento. Ogni prova esegue 60 clic alternati. Il calcolo della riserva parte durante la stessa partita. Si misura da `pointerup` alla mutazione dell’etichetta della cella, non fino alla presentazione video. Lo stato del Worker è registrato al momento dell’interazione.

| Condizione | Campioni | Media ms | Mediana | P95 | Max |
| --- | ---: | ---: | ---: | ---: | ---: |
| Worker attivo o riserva piena | 360 | 0.40 | 0.40 | 0.70 | 2.00 |
| Solo durante un lavoro attivo | 30 | 0.49 | 0.40 | 0.90 | 1.20 |
| Worker senza esecuzione | 360 | 0.34 | 0.30 | 0.60 | 1.40 |

Il campione con Worker effettivamente impegnato comprende 30 interazioni. Il browser espone le long task e lo strumento non ne ha osservate nelle due condizioni. CDP ha riportato un tempo medio di task del processo pagina di 208.30 ms con generazione attiva e 199.68 ms senza esecuzione, nel tratto che comprende avvio e 60 clic. L’heap JS medio a fine tratto era 4.73 MB e 4.65 MB rispettivamente. Queste misure non isolano la memoria del Worker. Il test non misura batteria, termica o consumo su smartphone.

La riserva si è riempita in 6/6 avvii. Dal primo invio al salvataggio del quinto puzzle, media 109.75 ms, mediana 109.00 ms, massimo 161.90 ms. Con riserva piena all’avvio della prova di avanzamento, 0 vittorie su 10 hanno trovato la riserva vuota. La riserva fredda si osserva invece nella prova offline prima della ripresa del Worker.

Le scritture sincrone `setItem` hanno avuto P95 di 0.10 ms con generazione e 0.10 ms senza, escluso il costo di serializzazione. Il record ha raggiunto 4106 byte durante il gioco statico con riserva e 5720 byte durante la progressione procedurale. In quest’ultima prova il P95 della scrittura è stato 0.20 ms.

#### Durata dei lavori per profilo richiesto

I primi 30 lavori derivano dagli avvii su sei seed consecutivi a partire da 20261204. Il secondo campione invia al bundle di produzione 20 lavori in ordine per i livelli 101–120, con seed 20261204. Le misure includono andata, elaborazione e risposta del Worker.

| Livelli | Profilo | Lavori | Media ms | Max ms |
| --- | --- | ---: | ---: | ---: |
| 11–15 | 8×8 NORMAL | 7 | 15.94 | 37.10 |
| 11–15 | 7×7 EASY | 1 | 14.00 | 14.00 |
| 11–15 | 9×9 NORMAL | 2 | 34.55 | 38.00 |
| 11–15 | 9×9 HARD | 4 | 40.55 | 73.90 |
| 11–15 | 8×8 HARD | 4 | 9.82 | 18.80 |
| 11–15 | 7×7 NORMAL | 4 | 5.30 | 15.80 |
| 11–15 | 9×9 EASY | 2 | 38.15 | 55.70 |
| 11–15 | 8×8 EASY | 5 | 28.52 | 60.30 |
| 11–15 | 8×8 EXPERT | 1 | 12.20 | 12.20 |
| 101–120 | 8×8 EASY | 2 | 4.60 | 5.80 |
| 101–120 | 8×8 NORMAL | 1 | 16.10 | 16.10 |
| 101–120 | 9×9 NORMAL | 1 | 11.00 | 11.00 |
| 101–120 | 10×10 EXPERT | 7 | 112.90 | 305.50 |
| 101–120 | 10×10 HARD | 6 | 57.27 | 121.70 |
| 101–120 | 10×10 MASTER | 2 | 340.45 | 455.40 |
| 101–120 | 10×10 NORMAL | 1 | 88.50 | 88.50 |

Nel primo campione si sono osservati 5/30 fallback, tutti verso EASY 6×6 a partire da EASY 8×8 o 9×9. Nel secondo sono riusciti tutti i 20 lavori, con 2 fallback, media 96.98 ms e massimo 455.40 ms. Fallback tardivi osservati: livello 106 da 10×10 MASTER a 10×10 EXPERT; livello 108 da 10×10 EXPERT a 9×9 EXPERT. Il campione tardivo conserva dimensione e categoria richieste nella maggioranza dei casi. Servono campioni più ampi e il collaudo di giocabilità per valutare la curva effettiva.

### Segnalazione cromatica durante il collaudo F5.5

Il collaudo su iPhone reale si è interrotto al LEVEL_010. Le coordinate a partire da 1 (4, 3) e (10, 1) corrispondono agli indici 32 e 90 e alle regioni logiche 3 e 9. Entrambe sono nella soluzione dichiarata `[7,19,24,32,45,58,66,71,83,90]`. L’enumeratore indipendente e il Solver confermano connettività, validità e unicità. A nove impronte, il tentativo errato sulla cella 33 lascia la partita attiva e costa una vita. La cella 32 completa invece una soluzione valida e determina la vittoria.

Le regole CSS associavano alle regioni 3 e 9 i colori `#cbc3e4` e `#dac2ed`, corrispondenti agli RGB segnalati. La loro distanza euclidea OKLab era 0,0259. La palette pastello rivista porta la distanza della coppia a 0,1268 e la distanza minima tra tutte le 45 coppie a 0,0750. Il contrasto minimo calcolato sul fondo delle regioni è 5,51:1 per le croci normali e 3,09:1 per quelle rosse. Il simbolo dorato mantiene il tratto scuro sul proprio fondo chiaro con 5,26:1. L’OKLab è un controllo preliminare della separazione percettiva. Rimane il collaudo visivo della palette su iPhone reale.

### Reset del profilo di collaudo

Le Impostazioni della build di collaudo espongono temporaneamente **Strumenti di collaudo**. Verificare annullamento, conferma, sostituzione atomica del record corrente, ripristino di livello 1 e 10 aiuti, ripresa della riserva offline e scarto delle risposte del Worker precedente. I test conservano una chiave legacy valida e una chiave estranea e verificano che nessuna venga cancellata e che il profilo appena scritto impedisca la reimportazione legacy. La Release Candidate deve disabilitare entrambi i reset con `VITE_ENABLE_PROFILE_RESET=false` o rimuoverli.

### Accettazione della revisione F5.5

Verificare palette e raggio visivo di 6 px in Normale e Prova su griglie 6×6–10×10, conservando geometria, gap e hit testing quadrato. In vittoria confrontare colori, posizione, dimensioni e marcature prima e dopo l’ultima mossa. Il tabellone resta visibile e disabilitato, con tutte le impronte, croci e celle vuote. Esercitare vittoria al tap, con aiuto e con conferma Prova, statistiche, assenza di avanzamento automatico e click residuo ignorato. Verificare anche la riserva mancante al livello 10, la navigazione esplicita e il puzzle procedurale. Verificare la riga delle statistiche tra banner e plancia, il comando di esito dopo i medaglioni e Home nell’intestazione. Includere il tempo non disponibile e controllare che le statistiche precedano la ricompensa senza spostare la griglia. I contenuti in coda possono richiedere scorrimento. Su iPhone reale ripetere la verifica del layout e della stabilità del tabellone.

## E2E
| ID | Scenario |
|---|---|
| E2E01 | Avvio e vittoria automatica di un puzzle certificato su griglia giocabile |
| E2E02 | Singolo immediato, doppio entro 250 ms inclusi e nuovo singolo oltre la finestra |
| E2E03 | Impronta errata, perdita di una vita e croce di errore immutabile |
| E2E04 | Prova, modifiche e undo multiplo |
| E2E05 | Conferma ipotesi con validazione, conversione, costo in vite ed esito |
| E2E06 | Annullamento totale ipotesi |
| E2E07 | Consumo aiuto, immutabilità, saldo persistente |
| E2E08 | Reload partita e timer |
| E2E09 | Reload Prova e cronologia |
| E2E10 | Home e ripresa integrale anche in Prova, vittoria e livello successivo, sconfitta e nuovo tentativo, ultimo livello e navigazione offline |
| E2E11 | SW installato, offline, avvio e salvataggio |
| E2E12 | Installazione di una nuova versione senza reload durante l’uso, impronte, croci di errore e vite preservate dopo attivazione, riapertura e avvio offline. Comando volontario facoltativo |
| E2E13 | Reset e nuovo tentativo dopo sconfitta svuotano il tabellone e azzerano le statistiche del tentativo. Saldo globale conservato senza rimborsi e vittoria con statistica del solo tentativo concluso |
| E2E14 | Sconfitta a vite esaurite e blocco dell’input dopo entrambi gli esiti |

Per F4, `tests/unit/hints.test.ts` usa una sorgente casuale controllata per verificare le candidate, i no-op, la vittoria e la migrazione F3 con Prova attiva. `tests/e2e/hints.spec.ts` copre dialogo, doppia conferma, immutabilità in Normale e Prova, Undo, Home, riapertura offline e layout a 320×568. Verifica inoltre la sessione conclusa alla sconfitta, il tabellone vuoto e le statistiche azzerate all’avvio del nuovo tentativo, il mancato rimborso e le statistiche di vittoria dopo più tentativi. La regressione di aggiornamento PWA verifica anche la conservazione di un’impronta rivelata e del saldo. Il test di vittoria a 320×568 verifica che il tap che completa il tabellone non attivi un comando celebrativo.

Per F3, `tests/unit/progression.test.ts` verifica idempotenza, salvataggi v3, tempo sconosciuto, inizializzazione della sessione con saldo globale conservato e profilo con catalogo esteso. `tests/e2e/progression.spec.ts` percorre Home, partita Prova ed esiti offline. Il clock controllato verifica la pausa in Home, la sequenza visibilitychange/pagehide, il checkpoint periodico, il reload e l’arresto all’esito. La verifica del decimo livello esercita una griglia 10×10 e la schermata finale a 320×568.

## Collaudo iPhone reale (utente)
Registrare modello, versione iOS, URL/build, esito. Aprire Safari HTTPS, aggiungere alla Home, avviare standalone; provare tap singolo/doppio rapido e lento, consecutivi su celle diverse, assenza di zoom involontario e feedback di luminosità; provare inserimento e cancellazione rapidi in ogni direzione, svolte e ripassi, stati misti, avvio da impronta, rilascio, multitouch e uscita dalla griglia; verificare il comfort delle griglie giocabili 6×6 e 10×10, la safe area e l’assenza di scroll necessario. Chiudere e riaprire, riavviare offline in modalità aereo dopo precache; modificare e ripristinare dati offline; deploy nuova build, applicare update senza perdita. Non dichiarare PASS senza prova reale. Se non passa, correggere prima di procedere.

## Verifica del ciclo di aggiornamento SPK

Prova locale eseguita il 3 dicembre 2026 su Chromium e WebKit con la build di produzione. Sullo stesso URL di loopback sono state servite la build e una variante con un marcatore HTML e una nuova revisione dello stesso documento nel precache. La variante usa la stessa logica applicativa e lo stesso codice del service worker.

Su entrambi i browser, dopo il controllo aggiornamenti, il nuovo worker si è installato ed è rimasto in `waiting`. La scheda aperta ha mostrato **Aggiorna Pawzzle**, mantenuto lo stesso controller e salvato un’altra marcatura, con zero navigazioni e zero eventi `controllerchange`. Chiusa la scheda, la versione aggiornata si è aperta con entrambe le marcature, che sono rimaste disponibili anche dopo il reload offline. La prova ha seguito l’attivazione naturale senza usare il comando facoltativo. Gli esiti del dispositivo reale sono nella [roadmap](06-development-roadmap.md#collaudo-finale-pwa-su-iphone-reale).

## CI gate
La CI esegue, in ordine, `npm ci`, ESLint, verifica Prettier, typecheck, gate audit, unit test, build di produzione ed E2E Chromium/WebKit. Il job di build usa un runner GitHub-hosted `ubuntu-24.04` con `mcr.microsoft.com/playwright:v1.65.2-noble`, disponibile per Linux amd64 e allineato al lockfile. L’immagine include browser e librerie di sistema. `setup-node@v4` seleziona Node 24, mantiene la cache npm e lascia a `npm ci` l’installazione del pacchetto Playwright. Il container Noble fornisce l’ambiente Linux per le action Node e per l’archiviazione Pages con `sh` e `tar`. Il job di deploy resta sul runner Ubuntu. Aggiornare il tag insieme alla versione Playwright del lockfile. [Dockerfile v1.65.2](https://github.com/microsoft/playwright/blob/v1.65.2/utils/docker/Dockerfile.noble) · [Job in container](https://docs.github.com/en/actions/how-tos/write-workflows/choose-where-workflows-run/run-jobs-in-a-container)

Il limite è 10 minuti per gli E2E, 60 per il job di build e 10 per il deploy. Dopo il primo run con il container, confrontare durata del job `build`, inizializzazione e pull dell’immagine, cache npm ed E2E con questi run precedenti. Il run fallito è un dato diagnostico, mentre i due run riusciti sono la baseline del confronto.

| Run | Job build | Dipendenze Linux | Download browser | E2E |
|---|---:|---:|---:|---:|
| [47174068181](https://github.com/Pithagoras/pawzzle/actions/runs/47174068181) | 142 s | 73 s | 10 s | 27 s |
| [47171780604](https://github.com/Pithagoras/pawzzle/actions/runs/47171780604) | 90 s | 32 s | 14 s | 26 s |
| [47164168971, fallito](https://github.com/Pithagoras/pawzzle/actions/runs/47164168971) | 1.589 s | 1.562 s complessivi con download | Incluso nello step precedente | 3 s, errore all’avvio |

Gli step diagnostici possono conservare i report dopo un errore. L’artifact Pages richiede il successo dei controlli e un evento `push` o `workflow_dispatch` sul branch `main`. Il job `deploy` applica le stesse condizioni e dipende dal successo di `build`. Le pull request eseguono la CI senza pubblicazione. Gli avvii manuali sugli altri branch non pubblicano. La validazione fixture e catalogo si aggiunge nelle fasi previste dalla roadmap.

La verifica di unicità copre il puzzle giocabile in F1 e si estende all’intero catalogo dalla sua introduzione. Conservare log e report. Coprire le invarianti e misurare la baseline. Test falliti bloccano il completamento della fase.

### Verifica F5.7d.2

La suite unit certifica i dieci nuovi livelli e verifica il campione di 10.000 profili e le migrazioni statiche e procedurali. La regressione esercita le coordinate storiche sulla build dedicata e il catalogo v2 sulla build di produzione, con assegnazione offline, mancata scrittura atomica, aggiornamento PWA e conservazione della sessione legacy. Il benchmark e i criteri manuali per iPhone sono nel [report di integrazione](f57d2-integration.md).

### Collaudo finale F5.7d.2 su iPhone reale

Il collaudo ha prodotto 25 PASS, un FAIL e nessun criterio non verificato. Sono approvati pipeline remota e WebKit, deployment e aggiornamento PWA, migrazione, catalogo v2, nuove assegnazioni da 7×7, accessibilità iniziale per chi ha provato il gioco, varietà geometrica, progressione procedurale, maggiore frequenza di 9×9 e 10×10, momenti di riflessione, divertimento superiore, assenza di frustrazione eccessiva, fluidità delle gesture, reattività degli aiuti, assenza di riscaldamento anomalo percepito, offline e persistenza. Il livello massimo raggiunto non è indicato.

Il solo FAIL, difficoltà percepita ancora insufficiente, è trasferito a F5.7e. Accessibilità e giudizi qualitativi si riferiscono al singolo giocatore esperto. Il collaudo con principianti resta da effettuare.

> Tutto migliorato, tranne un comportamento: sono ancora troppe le mosse che a cascata lasciano il singolo quadrato per colore. Succede che magari 5 o 6 mosse ti permettono di cancellare tutti i quadrati di un colore tranne 1. Questo comportamento è accettato, ma il singolo quadrato non implica nessun ragionamento, quindi metà del puzzle viene risolto automaticamente. Questo comportamento tende a diminuire dal livello 10, ma rimane troppo frequente.

### Verifica sperimentale F5.7e

Confronto A/B/C su 100 richieste per configurazione, divise in campione esplorativo e conferma con seed distinti. Verifica browser su build sperimentali, comprese assegnazioni offline, con un Worker e cinque puzzle in riserva. Foundation superata. Regressione Chromium e WebKit con un worker, 123 PASS e uno skip previsto. Il collaudo qualitativo con principianti resta da effettuare. [Formule, misure e limiti](f57e-experiment.md)

### Accettazione F5.7e e F5.7

Chiuse con accettazione funzionale e prestazionale. Il collaudo F5.7d.2 conserva 25 PASS e un FAIL sulla difficoltà percepita. Per ciascuna politica A/B/C, 100 richieste riuscite su 100 e 7 puzzle prevalentemente meccanici su 100 secondo la definizione sperimentale. B e C riducono la copertura elementare iniziale senza un beneficio sufficiente per l’attivazione. Riempimento mediano della riserva su Chromium desktop pari a 937/934/1.145 ms per A/B/C, senza riserva vuota nelle dieci transizioni offline per politica. Le verifiche hanno prodotto 227 test unitari e 123 E2E superati, con uno skip previsto. Le misure browser hanno un campione ridotto e il riscontro qualitativo proviene da un solo esperto. Il collaudo con principianti resta in backlog. [Report e limiti](f57e-experiment.md)

### Verifiche previste per F6

Verificare i due stati dei medaglioni per la regione corretta, anche su profili legacy 6×6 e durante Prova. Provare feedback grafici, microanimazioni per croci e impronte, suoni delle marcature, errori, perdita di vite e vittoria. Su iPhone reale verificare il supporto aptico della PWA e il comportamento sui dispositivi privi di supporto. Verificare la disattivazione indipendente dei feedback supportati e la risposta a tap, doppio tap e trascinamento, anche su sequenze rapide.

### Checkpoint F6.1 e verifiche previste

Verificare il prototipo separato, navigazione tra nove viste, viewport 320×568, 390×844, 430×932 e desktop, contrasto dei token, geometria invariata nelle viste di confronto e comandi da almeno 44 px. La build distribuita deve escludere la tavola e i placeholder. Il collaudo su iPhone reale e la verifica di contrasti su asset definitivi restano da svolgere.

### Collaudo F6.2 su dispositivo reale

Usare la [checklist F6.2](f62/consegna.md#checklist-usata-per-il-collaudo-su-iphone-reale). Registrare gli esiti visivi per avorio sulle regioni (minimo 1,46:1 sul giallo) e cuori vuoti (1,93:1) nel [backlog di accessibilità](backlog-accessibilita.md). I rapporti restano rilievi oggettivi aperti. Il collaudo estetico autonomo F6.1 ha ricevuto 25/25 PASS dal committente. [Verbale](f61/verbale-chiusura.md)

### Verifica F6.3

Foundation superata con 227 unitari e 163 E2E, uno skip touch CDP previsto. Verificati in Chromium e WebKit installazione, passaggio da F6.2a, revisione simulata del manifesto, sblocco e anteprima offline, fallback, persistenza e stabilità del tabellone. Il collaudo F6.3 su iPhone reale è ancora da effettuare. [Consegna, misure e checklist](f63/consegna.md)

### Verifica F6.3a

Confrontare la griglia interna prima e dopo la rifinitura nelle quattro viewport previste, per tutte le griglie 6×6–10×10 e con entrambe le immagini. Verificare che il padding esterno al nodo della griglia lasci intatte le hitbox. Confrontare la posizione del tabellone in Normale, Prova, aiuto logico ed esito, anche con statistiche di un salvataggio migrato. Verificare l’accesso a «Come si gioca» e il ritorno alla Home. [Screenshot, misure e risultati](f63/layout.md)

### Verifica F6.3b

Confrontare posizione della griglia, distanza tra righe dei comandi e spazio inferiore per ogni viewport. Il tabellone mantiene la geometria in Normale, Prova, aiuto e vittoria. Verificare che il layout normale entri nelle viewport da 390×844, 430×932 e 1280×900 e che i comandi restino raggiungibili scorrendo su 320×568. In laboratorio simulare gli inset iOS di 44 px sopra e 34 px sotto. [Misure e collaudo F6.3b](f63/distribuzione-verticale.md)

### Verifiche F6.3 e F6.6

Per F6.11.3 verificare Il rifugio gratuito, Orizzonte orbitale alla serie di 7 giorni, conservazione degli sblocchi precedenti e assenza di nuovi sblocchi al livello 10. Verificare catalogo completo e progressione oltre il livello 10 senza soglie di contenuti futuri. Verificare anteprima non ritagliata, permanenza della selezione, distinzione tra reset del tentativo e del profilo, errore di scrittura, asset assente, cache incompleta, ripresa offline e aggiornamento interrotto. Verificare che nuovi asset si aggiungano senza migrazioni specifiche. F6.6 dovrà verificare peso, memoria, decodifica, fluidità, cache e compatibilità PWA su iPhone. [Mockup e criteri](f61/direzione-artistica.md)

### Verifica F6.3c

Confrontare con `ae7ee03` su Chromium e WebKit a 320×568, 390×844, 430×932 e 1280×900, griglie 6×6–10×10 ed entrambe le ambientazioni. Controllare ordine dei tre comandi, Home da tastiera e touch, conservazione di partita e Prova, vite nel banner, medaglioni certificati e assenza di overflow orizzontale. Confrontare la geometria con Prova, aiuto, sconfitta, vittoria e ricompensa, anche con statistiche migrate. Verificare inset simulati, benchmark di produzione e collaudo estetico su iPhone reale. [Consegna F6.3c](f63/semplificazione-gameplay.md)

### Verifica F6.3e

Verificare le dieci soglie da 10 a 500 puzzle, le vittorie immediatamente precedenti e successive e la conservazione dei diritti. Controllare [prima](collection/prima.png) e [dopo](collection/dopo.png) il decimo puzzle, la sequenza con partecipazione, recupero e medaglie e il riepilogo completo a 11/11 sfondi. Verificare su Chromium e WebKit le viewport 320×568, 390×844, 430×932 e 1280×900. Ripetere dopo reset e offline. Verificare che gli sblocchi preesistenti e le soglie trascorse siano esclusi dalla prossima ricompensa. [Consegna F6.3e](f63/prossima-ricompensa.md)

### Verifica F6.4

La suite mirata controlla gli effetti sugli eventi certificati, la preferenza e il ripristino offline, il movimento ridotto, la geometria nelle quattro viewport e la ripresa del gioco durante gli effetti. Il confronto di produzione usa F6.3 `3a20c64` come baseline e misura gli effetti F6.4 sia disattivati sia attivi. [Consegna e checklist](f64/consegna.md)

### Verifica F6.5

La suite browser osserva le chiamate Web Audio e Vibration API per verificare eventi, priorità, recupero, preferenze e soppressione nel drag. L’aggiornamento dalla baseline F6.4 verifica i sette file offline e il profilo precedente. Il confronto di produzione separa la conferma visiva dalla chiamata di partenza del suono. La checklist su hardware reale copre ascolto, interruzioni iOS e vibrazione fisica. [Consegna F6.5](f65/consegna.md)

### Verifica F6.6

La matrice geometrica usa un caso per viewport e griglia. Il collaudo comprende i trigger di Risveglio, la ripresa silenziosa e le preferenze accessibili nelle quattro viewport. Le prove PWA usano anche la build F6.5a.1, due finestre, una partita procedurale con riserva e gli otto WAV verificati offline. [Consegna F6.6](f66/consegna.md)


### Verifica F6.7

La suite dell’onda verifica le diagonali sulle griglie da 6×6 a 10×10, nelle quattro viewport di riferimento e nei due motori. Gli eventi sono verificati durante ripresa, transizione, riavvio, Prova e interazioni sul tabellone. Per la Collezione si controllano la scelta diretta, l’anteprima separata e il mantenimento della partita offline. [Consegna, benchmark e collaudo F6.7](f67/consegna.md)

Per F6.7c, Foundation registra 228 unit test superati e 337 E2E superati su Chromium e WebKit, con uno skip previsto per il drag CDP su WebKit. Il ricollaudo del committente su iPhone reale ha ottenuto 13/13 PASS. Restano da documentare il collaudo su Android reale e il completamento dei blind test. [Verbale di chiusura F6.7 e pipeline](f67c/consegna.md#chiusura-f67)

## F6.11.3

[Registro delle verifiche](f6113/verifiche.md) e [collaudo fisico](f6113/collaudo.md). Verificare date distinte, soglie 7 e 14, replay, giorni non consecutivi, perdita e recupero, premi simultanei e separati. Esercitare migrazione, assenza di accrediti retroattivi per la partecipazione, cambio sfondo, riapertura offline, controlli concorrenti e layout mobile.

## F6.11.4

Confrontare ogni soglia col giorno precedente. Riaprire un profilo con record 365 e serie 2. Verificare tutte le selezioni offline e i 22 percorsi nella cache, con spotlight e tabellone sui sei viewport del [registro](f6114/verifiche.md).
