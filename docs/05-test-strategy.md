# Strategia di testing

## Principi
Vitest per dominio/reducer/gesture con clock iniettabile; React Testing Library per rendering e guardie; Playwright Chromium/WebKit per flussi e viewport iPhone. WebKit emulato non è Safari iOS reale. Eseguire i test da build di produzione per SW/offline. Nessun test deve dipendere da servizi esterni o RNG non controllato.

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
| Generator | Da F5.2: limiti dimensionali della sottofase, struttura, contiguità, unicità indipendente, determinismo per seed e versione, budget esaurito e benchmark separato |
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

Per F4, `tests/unit/hints.test.ts` usa una sorgente casuale controllata per verificare le candidate, i no-op, la vittoria e la migrazione F3 con Prova attiva. `tests/e2e/hints.spec.ts` copre dialogo, doppia conferma, immutabilità in Normale e Prova, Undo, Home, riapertura offline e layout a 320×568. Verifica inoltre la sessione conclusa alla sconfitta, il tabellone vuoto e le statistiche azzerate all’avvio del nuovo tentativo, il mancato rimborso e le statistiche di vittoria dopo più tentativi. La regressione di aggiornamento PWA verifica anche la conservazione di un’impronta rivelata e del saldo. Il test di fine catalogo a 320×568 verifica che il tap che completa il tabellone non attivi un comando della schermata successiva.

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
