# Strategia di testing

## Principi
Vitest per dominio/reducer/gesture con fake timers e clock iniettabile; React Testing Library per rendering e guardie; Playwright Chromium/WebKit per flussi e viewport iPhone. WebKit emulato non è Safari iOS reale. Eseguire i test da build di produzione per SW/offline. Nessun test deve dipendere da servizi esterni o RNG non controllato.

## Unit e component
| Area | Casi minimi |
|---|---|
| Gesture RF04/05/48 | t=0 nessun simbolo; t=299 ancora vuoto; scadenza 300 singolo; secondo a 299 doppio senza croce; secondo oltre soglia due singoli; confine 300 testare ordine eventi; celle diverse; triplo; PAW e CROSS; rivelato immutabile; pointercancel; drag; multitouch; cambio modalità/livello/background; no callback tardivo; una sola mossa Undo per doppio |
| Validator | soluzione valida; cardinalità; righe/colonne/regioni duplicate; contatto diagonale; indici/length invalidi; croci irrilevanti; paw rivelato valido |
| Solver | fixture unica, impossibile, multipla; maxSolutions=2; confronto con enumerazione brute force delle permutazioni per N piccoli; nessuna dipendenza da soluzione dichiarata |
| Generator | N 4..10; struttura, contiguità, soluzione e unicità; determinismo; budget esaurito; duplicati; benchmark separato |
| Prova | isolamento board, undo multiplo, commit, rollback, nessuna modifica rivelati; blocco aiuto/verifica; no-op non registrato; ripristino history |
| Aiuti | candidato vuoto/croce, saldo zero, no candidati, nessun limite per partita, paw errati non rimossi, aggiornamento atomico, reset, no consumo in prova |
| Progressione | primo livello; blocco livelli; unlock una volta; replay; ultimo livello; abbandono confermato/negato; statistiche first/latest |
| Persistenza | nuovo profilo, reload, trial, saldo, errori, schema non supportato/corrotto, quota, aggiornamento senza perdita, conflitto multi-tab |
| Timer | foreground, background, navigazione, prova, completamento, checkpoint, ripristino, no doppio conteggio |
| UI | stati e disabilitazioni coerenti, regioni distinguibili, modifica ipotesi anche cella svuotata, rivelato immutabile, niente feedback di errore prima di Verifica |

## E2E
| ID | Scenario |
|---|---|
| E2E01 | Avvio e completamento manuale fixture |
| E2E02 | Singolo differito/doppio senza croce intermedia |
| E2E03 | Verifica errata, +1 e messaggio generico |
| E2E04 | Prova, modifiche e undo multiplo |
| E2E05 | Conferma ipotesi senza verifica |
| E2E06 | Annullamento totale ipotesi |
| E2E07 | Consumo aiuto, immutabilità, saldo persistente |
| E2E08 | Reload partita e timer |
| E2E09 | Reload Prova e cronologia |
| E2E10 | Sblocco sequenziale, replay e abbandono |
| E2E11 | SW installato, offline, avvio e salvataggio |
| E2E12 | Aggiornamento app, dati preservati |
| E2E13 | Reset preserva paw rivelati |
| E2E14 | Verifica disabilitata fuori condizione N/Normale |

## Collaudo iPhone reale (utente)
Registrare modello, versione iOS, URL/build, esito. Aprire Safari HTTPS, aggiungere alla Home, avviare standalone; provare tap singolo/doppio rapido e lento, consecutivi su celle diverse, assenza zoom/flash; verificare comfort 4×4 e successivamente 10×10, safe area e assenza scroll necessario. Chiudere e riaprire, riavviare offline in modalità aereo dopo precache; modificare e ripristinare dati offline; deploy nuova build, applicare update senza perdita. Non dichiarare PASS senza prova reale. Se non passa, correggere prima di procedere.

## CI gate
npm ci → lint → typecheck → unit/component → build → E2E produzione → validazione catalogo (da F5; fixture prima) → deploy solo main e solo se verde. Conservare log e report. Non imporre soglie numeriche arbitrarie di coverage o performance; coprire invarianti e misurare baseline. Test falliti bloccano completamento della fase.
