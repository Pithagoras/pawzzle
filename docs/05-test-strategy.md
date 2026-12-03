# Strategia di testing

## Principi
Vitest per dominio/reducer/gesture con clock iniettabile; React Testing Library per rendering e guardie; Playwright Chromium/WebKit per flussi e viewport iPhone. WebKit emulato non è Safari iOS reale. Eseguire i test da build di produzione per SW/offline. Nessun test deve dipendere da servizi esterni o RNG non controllato.

La Foundation organizza Vitest in `tests/unit` e Playwright in `tests/e2e`. La suite conserva la regressione SPK e aggiunge migrazione, dati incompatibili, gate audit e aggiornamento senza ricaricamento mentre il worker è in attesa. Il caso con iniezione touch via CDP gira solo su Chromium. Gli scenari MVP qui sotto si aggiungono nelle rispettive fasi.

In F1 Playwright prova il gioco e gli aggiornamenti su `dist`. Una build separata in `dist-regression/site` conserva la demo SPK e ospita le fixture per tutte le dimensioni. Il pacchetto Pages contiene solo `dist`. La verifica mobile 10×10 copre assenza di scroll alla viewport di test, confini delle regioni, tap, doppio tap e trascinamento in entrambe le direzioni di modifica.

La certificazione del primo puzzle è in `tests/unit/game.test.ts` e gira con `npm test` prima della build. Su GitHub Actions, dopo `npm run build`, `npm run test:e2e` genera la build di regressione prima di avviare Playwright. La verifica manuale, la vittoria e l’aggiornamento PWA sono testati su `dist`. Le fixture da 6×6 a 10×10 e la regressione della demo sono testate su `dist-regression/site`. Entrambe le suite sono prerequisiti dell’artifact Pages.

Nel run GitHub [47164168971](https://github.com/Pithagoras/pawzzle/actions/runs/47164168971), Playwright avviava due CLI Vite preview con la stessa root, configurazione e modalità. Vite 8 considera questi processi duplicati anche con porte e `outDir` diversi. Il secondo processo si è fermato prima dell’avvio dei test. La preview principale mantiene la root del repository e la porta 4173. La preview di regressione usa la root `dist-regression`, serve `site` e ascolta sulla porta 4174. Playwright gestisce il ciclo di vita dei due processi. Le porte distinte isolano origin, storage, cache e registrazioni dei service worker.

## Unit e component
| Area | Casi minimi |
|---|---|
| Gesture RF04/05/48–49 | Singolo applicato e persistito al rilascio; a 249 e 250 ms il secondo tap sostituisce il primo risultato con paw; a 251 ms è un nuovo singolo; celle diverse senza ritardi; interruzione alla pressione di un’altra cella e all’avvio del drag; triplo; CROSS cancellabile con singolo; PAW immutabile tramite entrambi i tap in Normale e rimovibile con singolo in Prova; rivelato immutabile; cambio modalità/livello/background; in F2 un solo Undo per doppio con ripristino dello stato precedente al primo tap |
| Trascinamento RF50–53, RNF15–16 | Feedback alla pressione; inserimento immediato per completare righe, colonne e regioni parzialmente segnate; cancellazione multipla attraverso stati misti; modalità fissata dalla prima cella; ripassi e inversioni idempotenti; impronte protette e avvio da impronta bloccato; diagonale e svolte con pochi campioni; rilascio senza tap; pointercancel, multitouch e uscita con rientro; in F2 una sola operazione Undo per ciascun trascinamento in entrambe le modalità |
| Reset demo SPK | Annullamento preserva le celle; conferma azzera croci e impronte, anche dopo reload |
| Validator | soluzione valida; cardinalità; righe/colonne/regioni duplicate; contatto diagonale; indici/length invalidi; croci irrilevanti; paw rivelato valido |
| Solver | fixture unica, impossibile, multipla; maxSolutions=2; confronto con enumerazione brute force delle permutazioni per N piccoli; nessuna dipendenza da soluzione dichiarata |
| Generator | N da 6 a 10, rifiuto delle dimensioni fuori intervallo, struttura, contiguità, soluzione e unicità, determinismo, budget esaurito, duplicati e benchmark separato |
| Catalogo statico iniziale | Esattamente 10 livelli, distribuzione 4/2/2/1/1 sulle dimensioni da 6×6 a 10×10, esclusione delle fixture 4×4, verifica automatica di struttura, unicità di ogni puzzle e coincidenza con la soluzione dichiarata. Revisione manuale della semplicità dei livelli iniziali e della difficoltà |
| Prova | isolamento board, undo multiplo, commit, rollback, nessuna modifica rivelati; blocco aiuto/verifica; no-op non registrato; ripristino history |
| Aiuti | candidato vuoto/croce, saldo zero, no candidati, nessun limite per partita, paw errati non rimossi, aggiornamento atomico, reset, no consumo in prova |
| Progressione | primo livello; blocco livelli; unlock una volta; replay; ultimo livello; abbandono confermato/negato; statistiche first/latest |
| Persistenza | nuovo profilo, reload, trial, saldo, errori, schema non supportato/corrotto, quota, aggiornamento senza perdita, conflitto multi-tab |
| Timer | foreground, background, navigazione, prova, completamento, checkpoint, ripristino, no doppio conteggio |
| UI | stati e disabilitazioni coerenti, regioni distinguibili, modifica ipotesi anche cella svuotata, rivelato immutabile, niente feedback di errore prima di Verifica |

## E2E
| ID | Scenario |
|---|---|
| E2E01 | Avvio e completamento manuale di un puzzle certificato su griglia giocabile |
| E2E02 | Singolo immediato, doppio entro 250 ms inclusi e nuovo singolo oltre la finestra |
| E2E03 | Verifica errata, +1 e messaggio generico |
| E2E04 | Prova, modifiche e undo multiplo |
| E2E05 | Conferma ipotesi senza verifica |
| E2E06 | Annullamento totale ipotesi |
| E2E07 | Consumo aiuto, immutabilità, saldo persistente |
| E2E08 | Reload partita e timer |
| E2E09 | Reload Prova e cronologia |
| E2E10 | Sblocco sequenziale, replay e abbandono |
| E2E11 | SW installato, offline, avvio e salvataggio |
| E2E12 | Installazione di una nuova versione senza reload durante l’uso, dati preservati dopo attivazione e riapertura. Comando volontario facoltativo |
| E2E13 | Reset preserva paw rivelati |
| E2E14 | Verifica disabilitata fuori condizione N/Normale |

## Collaudo iPhone reale (utente)
Registrare modello, versione iOS, URL/build, esito. Aprire Safari HTTPS, aggiungere alla Home, avviare standalone; provare tap singolo/doppio rapido e lento, consecutivi su celle diverse, assenza di zoom involontario e feedback di luminosità; provare inserimento e cancellazione rapidi in ogni direzione, svolte e ripassi, stati misti, avvio da impronta, rilascio, multitouch e uscita dalla griglia; verificare il comfort delle griglie giocabili 6×6 e 10×10, la safe area e l’assenza di scroll necessario. Chiudere e riaprire, riavviare offline in modalità aereo dopo precache; modificare e ripristinare dati offline; deploy nuova build, applicare update senza perdita. Non dichiarare PASS senza prova reale. Se non passa, correggere prima di procedere.

## Verifica del ciclo di aggiornamento SPK

Prova locale eseguita il 3 dicembre 2026 su Chromium e WebKit con la build di produzione. Sullo stesso URL di loopback sono state servite la build e una variante con un marcatore HTML e una nuova revisione dello stesso documento nel precache. La variante usa la stessa logica applicativa e lo stesso codice del service worker.

Su entrambi i browser, dopo il controllo aggiornamenti, il nuovo worker si è installato ed è rimasto in `waiting`. La scheda aperta ha mostrato **Aggiorna Pawzzle**, mantenuto lo stesso controller e salvato un’altra marcatura, con zero navigazioni e zero eventi `controllerchange`. Chiusa la scheda, la versione aggiornata si è aperta con entrambe le marcature, che sono rimaste disponibili anche dopo il reload offline. La prova ha seguito l’attivazione naturale senza usare il comando facoltativo. Gli esiti del dispositivo reale sono nella [roadmap](06-development-roadmap.md#collaudo-finale-pwa-su-iphone-reale).

## CI gate
La CI esegue, in ordine, `npm ci`, ESLint, verifica Prettier, typecheck, gate audit, unit test, build di produzione ed E2E Chromium/WebKit. Il run fallito dichiarava `ubuntu-latest` e lo step Playwright aggregato è durato 26 minuti e 2 secondi. I job usano ora `ubuntu-24.04`. Il job di build registra l’immagine effettiva, mantiene la cache npm di `setup-node` e separa `playwright install-deps` dal download dei browser. Il limite è 30 minuti per le dipendenze di sistema, 10 per i browser, 10 per gli E2E e 60 per il job di build. Il job di deploy ha un limite di 10 minuti.

Gli step diagnostici possono conservare i report dopo un errore. L’artifact Pages richiede il successo dei controlli e un evento `push` o `workflow_dispatch` sul branch `main`. Il job `deploy` applica le stesse condizioni e dipende dal successo di `build`. Le pull request eseguono la CI senza pubblicazione. Gli avvii manuali sugli altri branch non pubblicano. La validazione fixture e catalogo si aggiunge nelle fasi previste dalla roadmap.

La verifica di unicità copre il puzzle giocabile in F1 e si estende all’intero catalogo dalla sua introduzione. Conservare log e report. Coprire le invarianti e misurare la baseline. Test falliti bloccano il completamento della fase.
