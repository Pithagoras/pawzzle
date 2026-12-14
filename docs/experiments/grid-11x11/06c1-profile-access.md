# EXP11.6c.1 — Integrità del profilo

**NO-GO alla pubblicazione.** La protezione vale fra client cooperativi. Rimane riproducibile la perdita di una partita quando scrive un contesto JavaScript della stabile 532b9ae rimasto attivo. Prima della distribuzione occorrono la decisione del committente sulla procedura di transizione e il collaudo installato.

## Perimetro e causa

La [verifica precedente](06c-release-validation.md) e i [dati storici](06c-evidence.json) partono da e736d80. Alla ripresa del lavoro main conteneva già a72171b e quattro file di prove ed evidenze in lavorazione. origin/main locale 532b9ae, esperimento af59aa5, distribuzione di riferimento adbae9c. Nessuna operazione remota Git o sui siti.

Ogni documento manteneva un profilo completo in memoria. Un gesto o un checkpoint della finestra B poteva riscrivere anche progressione e riserva ormai superate da A. La persistenza sincrona di un singolo valore non rende atomica una sequenza di lettura, confronto e scrittura.

| Percorso in App.tsx | Presidio |
|---|---|
| Inizializzazione, migrazione, avvio e ripresa partita | Lettura dello snapshot sotto lock, eventuale prima scrittura con persist |
| Tap, drag, Undo, Prova, conferma, annullamento, vittoria, sconfitta, ripartenza | change e gestione sessione attraverso publish o persist |
| Aiuto rivelazione e logico, avanzamento, consumo della riserva, preferenze, collezione, reset profilo di collaudo | publish o persist, compresi i comandi che richiedono successo prima di proseguire |
| Ricerca, ritentativo, completamento o blocco job, reintegro | syncQueue e callback controllano access.active, esito salvato con persist |
| Home, timer 5 s, visibilitychange, pagehide, pageshow | checkpoint e persist, rilascio dopo il salvataggio, confronto alla riacquisizione |
| Aggiornamento PWA | applyUpdate richiede persist riuscito prima di chiedere l'attivazione |

Unica chiamata applicativa a writeProfile in persist, con adattatore obbligato dal chiamante. Il serializzatore conserva il parametro opzionale per uso diretto, quindi futuri chiamanti devono passare anch'essi dal presidio. Demo, helper legacy e preparazione delle fixture di benchmark sono esterni al percorso del profilo di produzione. Nessuna scrittura del profilo dal Service Worker o dal Worker di generazione.

## Esclusione e recupero

Il commit a72171b modifica src/infrastructure/profile-access.ts, src/presentation/App.tsx e tests/unit/profile-access.test.ts. Web Locks in modalità esclusiva con ifAvailable sulla chiave pawzzle.savegame copre l'intera sessione attiva, inclusa la lettura iniziale. Si evita una richiesta asincrona per ogni gesto o durante la chiusura. Una seconda finestra visibile riceve subito l'avviso di occupazione, anche se non sono ancora avvenute modifiche. Sospensione e smontaggio invalidano richieste pendenti. In pausa la radice è inerte e la coda viene fermata.

Ogni setItem richiede possesso e uguaglianza della stringa completa, inclusa l'assenza del valore. Lo snapshot cambia solo dopo il successo. storage anticipa il controllo anche per clear. Alla divergenza o errore di lettura il blocco è definitivo nel documento, il gioco viene smontato, il Worker fermato e i callback tardivi ignorati. Anche timer e pagehide perdono la possibilità di scrivere. Chiudere le altre finestre e scegliere **Ricarica partita** per leggere nuovamente il profilo. Nessun merge, reset o salvataggio forzato. Gli errori di quota conservano il percorso di errore esistente.

L'[API Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) opera in contesto sicuro tra client che condividono il gestore dei lock. [WebKit ne documenta il supporto da Safari 15.4](https://webkit.org/blog/12445/new-webkit-features-in-safari-15-4/). Funziona localmente anche senza rete. HTTPS o loopback per le prove. Se manca, lancia eccezione o rifiuta la promessa, il gioco resta sospeso anche per un singolo utente. Nessun ripiego non atomico. La protezione richiede stessa partizione di storage, stesso lock e protocollo cooperativo. Installazioni isolate possono avere profili distinti. Nessun coordinamento fra dispositivi.

## Evidenze

Il commit 1fa18cf aggiorna tests/e2e/release-grid11.spec.ts e aggiunge profile-access.spec.ts e profile-versions.spec.ts. [Dati e misure](06c1-evidence.json). I test storici sono stati rieseguiti dalla versione e736d80 con il solo adattamento dei percorsi al bundle archiviato index-DCgoztVf.js. Tutti e sette falliscono l'asserzione originale alla riapertura, da 42 completati, L53, coda 54–58 a 41, L52, coda 53–57.

| Caso | Chromium | WebKit |
|---|---|---|
| Stabile/stabile, controllo negativo | perdita L58 da 10 | perdita L58 da 10 |
| ON/ON | conservato L58 da 11 | conservato L58 da 11 |
| Due stabili dopo attivazione ON | conservato L58 da 11 | conservato L58 da 11 |
| Pagina congelata via CDP e riattivata | conservato L58 da 11 | non eseguito |

Nei casi protetti si confrontano anche stringa completa alla riapertura e stato procedurale dopo il conflitto. L'ordine di acquisizione fra documenti aggiornati è libero. Il test di contesa libera insieme due richieste native da pagine distinte su profilo assente, conta le scritture per pagina e verifica un solo autore, riserva piena e identità alla riapertura. La contesa precede i due setItem, che non possono avvenire insieme tra client cooperativi.

Le prove offline iniettano da un altro documento un profilo D58 con ricerca bloccata al posto di A52. Per Undo in Prova, aiuto, avanzamento, reset profilo, timer e chiusura la notifica storage è intercettata per isolare il confronto sincrono. Una prova separata usa la notifica reale. Si confrontano i byte prima e dopo pagehide e ricarica, poi si riprende a giocare. Per la chiusura si riapre direttamente. Due produttori si avvicendano offline da quattro a cinque elementi, con risposta reale del primo trattenuta e riconsegnata dopo la sospensione. La riserva resta identica alla riapertura. Il test usa eventi di ciclo vita sintetici. Rimozione chiave, errore di lettura, quota e callback di lock superati sono coperti in unit.

## Aggiornamento

Il SW resta in attesa fino alla richiesta di aggiornamento nelle prove con client attivi. Dopo l'attivazione, nei casi multi-finestra osservati anche il secondo documento eseguiva index-P0hSjLdx.js al controllo. Il congelamento iniziale non dimostra continuità del documento. Con SW disabilitato per trattenere versioni JS diverse, OFF corretto e ON si escludono e si passano il controllo. Invece 532b9ae ancora in memoria riesce a riscrivere L52 dopo L53 di ON. Il nuovo client rileva la differenza troppo tardi per recuperare L53. Anche una scrittura vecchia fra confronto e setItem resta fuori garanzia.

**Procedura proposta per review.** Prima di avanzare con la nuova versione, terminare la partita nella sola finestra della stabile usata per giocare, tornare alla Home e verificare livello e progressi. Chiudere ogni vecchio contesto, comprese schede sospese e PWA. Se esistono già sessioni divergenti, fermarsi prima dell'aggiornamento perché persino la chiusura della vecchia versione può scrivere. Riaprire online una sola istanza, accettare l'aggiornamento e verificare il profilo dopo la ricarica e alla riapertura offline. Non riattivare pagine vecchie offline. Il solo ritorno ammesso è OFF protetto index-BY1Zdld1.js. Nessun ripristino di vecchie build. Nessuna cancellazione dati.

Su iPhone e Android reali ripetere installata più scheda, sospensione e ripresa, chiusura, aggiornamento con Prova e job, riapertura offline e prosecuzione, annotando se il profilo è condiviso. Emulazione standalone indisponibile in Chromium, CDP assente in WebKit. Nessun PASS su dispositivi fisici.

## Costo osservato

Due sessioni per variante e motore in ordine prima, dopo, dopo, prima. Per variante 80 tap, 72 movimenti drag con scrittura, 10 job. Millisecondi mediana / p95 empirico, prima → dopo. Misura del gestore evento fra capture e bubbling, inclusa la persistenza, e tempo invio-risposta del Worker. Nessuna misura del frame presentato.

| Motore | Tap | Drag | Worker |
|---|---|---|---|
| Chromium | 0,5/1,1 → 0,7/1,7 | 0,2/0,5 → 0,3/0,5 | 172,1/393,2 → 185,8/631,6 |
| WebKit | 2/5 → 2/4 | 0/1 → 1/1 | 230/910 → 310/739 |

82 scritture per sessione in entrambe le versioni, un lock iniziale da 11,8–15,3 ms in Chromium e 0–3 ms in WebKit. 5.000 riletture di controllo su stringa finale di 6.592 caratteri richiedono 1,1–1,9 e 1–3 ms nella candidata. I campioni piccoli e il carico variabile non permettono di attribuire le variazioni del Worker al presidio. Verificare fluidità e latenza sui dispositivi.

## Foundation e riproduzione

Node 24.13.0. Comandi npm run lint, npm run typecheck, npm run audit, npm test e npm run build superati. 246 unit in 23 file. Audit entro le eccezioni moderate autorizzate per glob, minimatch, vite-plugin-pwa e workbox-build. npm run format:check segnala 40 file nella copia Windows con CRLF. Lo stesso comando passa integralmente su indice Git esportato con git -c core.autocrlf=false checkout-index --all in una directory separata. Nessuna riformattazione di massa.

Configurazione finale GRID_11_GENERATION_ENABLED true e HINT_CONSUMPTION_ENABLED false. Schema 4, chiave, configurazione SW, nomi delle cache e dipendenze invariati. Build ON con 30 elementi precache. OFF ricostruito cambiando soltanto il primo flag in copia LF, JS identico alla build OFF provata. Differiscono index.html per i terminatori di riga e la corrispondente revisione in sw.js. Hash delle build effettivamente provate nel JSON.

Con le directory e variabili della [procedura 6c](06c-release-validation.md), impostare PAWZZLE_ROLLBACK a dist-regression/g6/c1-off, PAWZZLE_BEFORE_GUARD a dist-regression/g6/before-guard (solo confronto prestazionale), PAWZZLE_RELEASE_PROBES a 1. Usare le build archiviate della stabile, F6.7 ed EXP11 come in 6c.

- npm run test:e2e -- --workers=3 --reporter=list ha eseguito la suite completa con 405 successi, 3 fallimenti e 4 esclusioni su 412. Timeout Chromium audio offline e microanimazioni 430×932, attesa WebKit per il testo degli sfondi sbloccati con 11 completati. npx playwright test --last-failed --workers=1 --reporter=list ha superato tutti e tre senza modifiche. Restano esclusi standalone su entrambi, congelamento e iniezione drag touch CDP su WebKit.
- I log locali precedenti riportano anche una ripresa timer WebKit a 6.000 anziché 7.000 ms e un fallimento WebKit della contesa iniziale in una suite interrotta. Una seconda suite incompleta si ferma al test 246. Non conteggiate come suite superate. Il test di contesa attuale attende il primo salvataggio e il riempimento della coda prima di verificare gli autori.
- PWA su entrambi i motori con 532b9ae → ON durante Prova, Undo, ON → OFF → ON, avanzamento offline, profilo completo e SHA-256 degli asset, isolamento del profilo e della cache EXP11. Attivazione con job L58 pendente e reintegro completato. OFF conserva cronologia 11 di D59, fallback D66 da 10 richiesto 11, prefisso già assegnato e ricerca bloccata. Round 0 e 1 pendenti ripartono con L58 da 10.
- Replay locale di 6b tramite node dist-regression/g6/replay1.mjs off e on su dati archiviati, rispettivamente 140 e 142 corrispondenze, incluse le opportunità di fallback. 320 e 296 confronti delle chiavi legacy. Script temporaneo e build locali esclusi da Git.

Ripetizione finale con `npx playwright test -g "simultaneous initial writes|il timer sospende" --workers=1 --repeat-each=3 --reporter=list` superata 12/12 sui due motori.

Nessun push o deploy. In attesa di review del committente.
