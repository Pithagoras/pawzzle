# EXP11.6c — Validazione della candidata 2181e7b

## Decisione di rilascio

**NO-GO.** Due istanze che condividono il profilo possono far regredire la progressione e perdere puzzle già prodotti. Riprodotto anche sulla stabile 532b9ae. Il difetto preesistente viola il criterio di integrità della consegna. Sospendere la pubblicazione, sottoporre la correzione a review e ripetere i test di concorrenza prima di rivalutare il rilascio. Nessuna correzione applicativa in questa fase.

## Revisione del porting

Controllati il diff da 532b9ae (22 file compreso il verbale), quello rispetto ad af59aa5, i documenti 06a sul ramo sperimentale e [06b](06b-application-integration.md). I commit tecnici restano 1ec949f, 6c96280, 853d2c7 e 268cccb. Nessun aggiornamento di configurazioni, lockfile o dipendenze.

| Area | Riscontro |
|---|---|
| Dominio | Rispetto alla stabile si amplia il limite dimensionale di generatore, stato deduttivo, validazione e classificatore. Vettori canonici numerici per classificazione e analisi. Etichetta 10 delimitata, chiavi precedenti intatte. Stessi file dell’esperimento salvo il flag in production-balance. Nessuna variazione al Solver, Repair, T1–T7 o alle soglie |
| Selezione | Stessa funzione D e stessi fallback di EXP11. La candidata seleziona il profilo ordinario quando il flag è spento. Rimosso il campo opzionale occupancy di laboratorio. Worker ON e Worker sperimentale compilati identici, SHA-256 8d921dfeacfc672eaa3a0267fe2246a9468b2019fab9fd02a17a12fa2421d507 |
| Stato | procedural-storage come EXP11, target fino a 11 e validazione delle impronte recenti. profile-storage, demo-storage e game-storage restano quelli stabili, senza chiave iniettabile. Il filtro del prefisso compatibile nelle sole migrazioni legacy usa il profilo ordinario. La curva corrente non viene ricostruita |
| Worker e UI | Rispetto alla stabile restano invariati coda, App, schermate, gioco, gesture, audio, animazioni, aiuti e Worker sorgente. Rispetto a EXP11 mancano diagnostica, log, profili e comandi di laboratorio, hook di misura e selettori temporanei. Commento diverso nel flag aiuti. Ardesia, due SVG, classe CSS, commento sui medaglioni. Fragola e bordeaux già presenti |
| Test | Confermati i test Android. Rispetto alla stabile il server di test riconosce anche la directory sorella. In 6c le funzioni HTTP condivise sono estratte in local-deployment.ts. Nessun caso precedente rimosso. I due test di frontiera di 6b spostano l’invalidità a 12 e verificano lo stallo valido a 11 |

**Politica D.** Dal livello 51 incluso si contano i target ordinari di dimensione 10, comprese le recovery. Ogni settimo è pianificato. EASY consuma lo slot e non viene rinviato. La sequenza per C è 11/C, 10/C, 9/C, 10/categoria inferiore. Nessun quinto blocco o recupero. Restano preferenze, due tentativi aggiuntivi ove previsti, 12 per blocco, limite 48 e deroga EASY 64. Generator 256 candidati, 64 riparazioni, 50.000 nodi e 2.000.000 unità, analisi 250.000, riserva sequenziale 5, timeout 12 secondi. Riutilizzati i 142 replay di 6b, inclusi i sei fallback. Nessuna rivalutazione della soglia di resa mancata in EXP11.3.

## Matrice dei profili

Evidenze riferite al singolo scrittore salvo indicazione diversa. A e D indicano l’origine delle fixture, non una nuova versione dello schema. Stessa chiave pawzzle.savegame, schema 4, catalogo 2, curva 3, selezione 2.

| Caso | Evidenza 6b riutilizzata | Approfondimento 6c |
|---|---|---|
| Nuovo | Avvio, popolamento, salvataggio e ripresa nelle suite esistenti | Nessun nuovo caso necessario |
| Legacy | Lettori e migrazioni storiche, partita statica e procedurale, conservazione del prefisso compatibile | Ripetuto upgrade F6.7 con Prova e suggerimento |
| Sotto soglia e soglia | Statico L4, A51 | Avanzamento reale da L50 a L51 con A51–55 già prenotati, conservati A52–55 e aggiunto L56 |
| Coda piena | A54, riserva 55–59 | A54→55 conserva A58 da 10 e aggiunge L60 ordinario, senza recuperare L58. Anche OFF preserva la coda originale |
| Parziale e bloccata | A62 con 63–64 e ricerca 65 bloccata, round 1 | OFF conserva il blocco L58 al round 1 |
| Pendente e retry | Snapshot D57 con ricerca L58 | Con OFF, round 0 e 1 non bloccati, esito L58 da 10, ricerca chiusa, cinque posti ordinari |
| Attivi 10 e 11 | Prova, Undo, vittoria, medaglioni, sessione offline L58 ON/OFF | Aggiornamento reale in Prova a L52, verifica dopo reload e reintegro |
| Saldo zero e suggerimento | L58 offline, riapertura, rivelazione, statistiche 2/1 e saldo invariato dopo reload | Nessuna modifica alla qualità degli aiuti |
| Recenti e fallback | D59 con chiave 11, D65 con riserva D66 da 10 richiesto 11 | OFF rilegge entrambi e reintegra conservando prefisso, attivo e recenti |
| Coda mista e riattivazione | Consumo di D58 e reintegro offline su OFF | Ripetuta la catena stabile → ON → OFF → ON, compresa la verifica SHA-256 delle cache e dell’altra PWA |
| Più scrittori | Limite aperto in 6b | FAIL persistente dopo chiusura e riapertura |

## Concorrenza e aggiornamenti

Riproduzione su localhost in un contesto browser nuovo, nessun accesso ai salvataggi personali.

1. Preparare il profilo sintetico A52 con coda A53–57. Aprire due pagine A e B sullo stesso scope /pawzzle/. Lasciare B in Home.
2. Nel caso di aggiornamento sostituire i file serviti con la candidata, attendere lo stato installed del nuovo SW e usare Aggiorna Pawzzle in A. Nel controllo non cambiare build.
3. In A completare L52, avviare L53, attendere cinque puzzle e tornare alla Home. Il valore completed procedurale è 42 e la riserva copre L54–58.
4. In B usare Continua, marcare una cella e tornare alla Home. Rileggere la chiave condivisa. Chiudere entrambe le pagine e riaprire sullo stesso storage.
5. Il valore completed è sceso a 41, la partita è tornata a L52 e la coda a L53–57. La riapertura conferma la perdita. Un contatore di occupazione a 5/5 da solo nasconde il difetto.

| Scenario | Chromium | WebKit | Esito |
|---|---|---|---|
| Un solo client stabile, Prova e Undo durante upgrade | PASS | PASS | Salvataggio strutturalmente uguale, progressione e offline conservati |
| Due finestre 532b9ae | FAIL | FAIL | Perso L58 da 10 |
| Due finestre 2181e7b | FAIL | FAIL | Perso L58 da 11 |
| Due vecchie finestre, aggiornamento accettato da A | FAIL | FAIL | B prima dell’interazione già su index-DCgoztVf.js, stato in memoria arretrato |
| B congelata via Page.setWebLifecycleState prima dell’upgrade e riattivata dopo avanzamento | FAIL | Non eseguito, CDP | Anche qui B risulta sulla candidata al gesto. Il congelamento riguarda la pagina iniziale, senza garanzia di continuità del documento durante il reload |
| PWA installata insieme a scheda | Non eseguito | Non eseguito | Emulazione display-mode standalone non disponibile. Due pagine a storage comune provano la condizione di condivisione, non l’installazione fisica |
| Attivazione durante L58 | PASS | PASS | Pulsante reale con job inviato, risposta ancora assente al cambio di controller. L53 e L54–57 conservati, L58 prodotto da 11 |

**Causa e limiti.** In src/presentation/App.tsx il profilo iniziale è mantenuto localmente da ogni istanza. continueGame → publish → persist scrive anche riprendendo la stessa partita. persist aggiorna latest.current e writeProfile sostituisce la chiave completa senza confrontare la versione letta. Anche salvataggio del tempo (timer 5 s, visibilità, pagehide), risposta della coda e applyUpdate possono scrivere. Nessun aggiornamento dello stato React alla modifica della chiave da un altro documento. La seconda pagina può quindi sovrascrivere uno stato più recente e perfettamente valido. Il test dimostra l’effetto dell’interazione in B. Non stabilisce quale singola scrittura fra tutte quelle possibili abbia prevalso per prima.

Con due versioni, la sequenza osservata è index-BSLu0Q3V.js → index-DCgoztVf.js anche su B prima del gesto. Non si è dimostrata una scrittura post-attivazione da codice ancora 532b9ae. Il rischio di una copia vecchia resta, poiché non verifica il valore più recente prima di scrivere. I lettori precedenti rifiutano anche un solo target 11 in riserva, una chiave recente 11 o l’attivo 11, come verificato in 06a. Il nuovo lettore conserva questi casi. Non si tratta di un errore di certificazione o di un taglio selettivo dei puzzle 11.

**Proposta minima da autorizzare.** Confrontare prima di ogni scrittura, in un solo punto comune, il valore persistito con l’ultima copia letta o scritta con successo dal client. Al conflitto non scrivere, sospendere coda e salvataggi automatici, avvisare e consentire di riaprire lo stato più recente senza reset. Conservare la modifica locale finché l’utente decide. Coprire rimozione della chiave, errore di lettura, timer, comandi, ritorno da sospensione e attivazione SW. Un avviso tramite evento storage può anticipare il controllo ma non copre da solo il client sospeso. Lettura e scrittura separate non sono atomiche. Prima di considerare chiuso il rischio servono anche prove di scritture simultanee e una decisione sulla serializzazione se necessaria. Nessuna protezione nuova può correggere retroattivamente un client già aperto con codice vecchio. Nell’aggiornamento chiudere le altre istanze prima di continuare su una sola. Questa precauzione da sola non risolve il difetto. Nessun locking, nuovo storage o cambio di schema introdotto.

## Ritorno compatibile

Il flag di build controlla le richieste nuove del selettore v2. Non limita il lettore, la dimensione del generatore di dominio o il consumo delle partite salvate. Una pagina non aggiornata può ancora concludere un job con le vecchie regole. La coda già scritta resta valida, anche se include 11 o fallback. Una ricerca senza risultato definitivo conserva livello, round e blocked, senza target persistito. L’invio successivo calcola il profilo ordinario su OFF. Una ricerca bloccata resta tale fino a retry, il retry esplicito incrementa il round. Nei due round non bloccati testati a L58, entrambi i browser hanno prodotto 58–62 da 10. Nessuna nuova richiesta 11. Il passaggio successivo a ON riprende la cadenza assoluta senza compensazioni. Il ritorno non protegge da una scrittura concorrente.

Procedura locale dalla radice con working tree pulito e copie 6b disponibili. Usare un solo client, conservare i dati, non installare mai 532b9ae sopra un profilo aggiornato. In PowerShell, con Node 24 e dipendenze del progetto già installate:

```powershell
$path = 'src/domain/production-balance.ts'
$source = [IO.File]::ReadAllText($path)
$flag = 'GRID_11_GENERATION_ENABLED = true'
if (-not $source.Contains($flag)) { throw 'Verificare la candidata' }
try {
  [IO.File]::WriteAllText($path, $source.Replace($flag, 'GRID_11_GENERATION_ENABLED = false'), [Text.UTF8Encoding]::new($false))
  npm.cmd run build -- --outDir dist-regression/g6/off
  if ($LASTEXITCODE) { throw 'Build OFF fallita' }
} finally {
  [IO.File]::WriteAllText($path, $source, [Text.UTF8Encoding]::new($false))
}
npm.cmd run build
if ($LASTEXITCODE) { throw 'Build ON fallita' }
git diff --exit-code -- src/domain/production-balance.ts
$env:PAWZZLE_PREVIOUS = 'dist-regression/stable-public-532b9ae'
$env:PAWZZLE_SIBLING = 'dist-regression/exp11-pages'
$env:PAWZZLE_ROLLBACK = 'dist-regression/g6/off'
$env:PAWZZLE_F67_BASELINE = 'dist-regression/f67'
$env:PAWZZLE_RELEASE_PROBES = '1'
npm.cmd run test:e2e -- release-grid11.spec.ts pwa-update.spec.ts --workers=1 --reporter=list
```

Le directory devono contenere index.html alla radice. Il caso L66 legge in sola lettura mixed/jobs.json da af59aa5, necessario localmente. Le prove concurrency restano rosse per rendere visibile il blocco, senza test.fail. Il comando usa solo server locali. Per una verifica selettiva aggiungere `-g "timings|rollback pending|threshold and|activation during|ritorno sicuro"`. Dopo le prove chiudere la sessione PowerShell per non lasciare variabili di test attive. Nessun passaggio di pubblicazione.

## Distribuzioni e prestazioni

Byte non compressi. JS somma tutti i .js, inclusi Worker, SW e runtime.

| Build | Entry JS | JS totali | Worker puzzle | Totale | File | Precache byte | Voci |
|---|---:|---:|---:|---:|---:|---:|---:|
| Stabile 532b9ae | 323250 | 373254 | 26096 | 1958401 | 32 | 1940146 | 30 |
| OFF | 325473 | 375771 | 26390 | 1961004 | 32 | 1942749 | 30 |
| ON | 325473 | 375938 | 26557 | 1961171 | 32 | 1942916 | 30 |
| EXP11 adbae9c | 347537 | 397846 | 26557 | 1983495 | 32 | 1965396 | 30 |

ON aggiunge 2770 byte alla distribuzione stabile. Identità e manifest byte per byte uguali, start_url e scope ./, stessa base /pawzzle/, cacheId invariato nella configurazione stabile, chiave pawzzle.savegame. Controllati i nomi, i riferimenti del SW e le stringhe dei bundle ON e OFF. La precache contiene esattamente i file previsti esclusi sw.js e runtime Workbox. Zero delle 20 impronte di laboratorio presenti nei JS di entrambe le configurazioni, 20/20 rilevate nel controllo positivo EXP11. Nessun riferimento rilevato a profili, menu, pannello, parametri lab, script di deploy o directory private EXP11. Nessun corpus, anteprima, certificato, chiave privata o token GitHub individuato. Verifica statica per inventario e indicatori noti, senza pretesa di rilevare ogni possibile segreto. Conservati reset e ingresso di regressione stabile condizionato alla modalità dedicata. Hash SHA-256 di indice, manifest e SW dei due siti pubblici coincidenti con le copie locali.

**Misure desktop.** Windows, Intel Core i7-1255U, Node 24.13.0 e Playwright 1.65.2. Chromium e WebKit headless, tre ripetizioni per build e browser, ordine ruotato, contesti nuovi, un solo test alla volta. Profilo A54 seed 2026121301 senza riserva, stessa partita. Tempi performance.now dal postMessage alla risposta, dalla prima richiesta alla quinta risposta per il riempimento, esclusi avvio della pagina e ultima scrittura. L66 separato con nuovo Worker, tempo inclusivo della creazione, limite di osservazione 12 s. Ingresso D archiviato, seed 2026121301, round 0, selezione 2, esclusioni dei cataloghi e precedenti D51–65, ultime due firme. Stesso ingresso alle tre build anche se il profilo ordinario richiede 10. Mediane in ms su tre osservazioni.

| Browser | Build | L55 | L56 | L57 | L58 | L59 | Riempimento | L66 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Chromium | Stabile | 969 | 68 | 965 | 1802 | 753 | 4577 | 245 |
| Chromium | OFF | 989 | 71 | 938 | 1827 | 688 | 4549 | 247 |
| Chromium | ON | 1048 | 71 | 966 | 526 | 867 | 3480 | 4450 |
| WebKit | Stabile | 1160 | 82 | 1102 | 1992 | 787 | 5069 | 303 |
| WebKit | OFF | 1122 | 78 | 1054 | 2004 | 765 | 5059 | 315 |
| WebKit | ON | 1188 | 87 | 1085 | 577 | 957 | 3904 | 4723 |

Sul campione L58 accelera il riempimento con D. L66 invece passa da 4 tentativi ordinari a 18 con fallback 11→10, risultato esatto D66, massimo 4827 ms. Costo rilevante della politica già documentato, non attribuibile a un algoritmo diverso nel porting. Nessun timeout osservato nei campioni. OFF vicino alla stabile. Nessun P95 o previsione mobile. I 1628 ms fisici su iPhone 11 riguardano il primo riempimento di EXP11.5c, altra build e contesto. Nessuna misura fisica di L66.

[Dati grezzi](06c-evidence.json). Indici build nell’ordine della tabella, rep da 0. Per la concorrenza ogni stato sintetico riporta conteggio procedurale, livello attivo e coppie livello/dimensione della riserva. Gli script sono B iniziale, A e B finali. beforeAction identifica B prima della ripresa.

## Foundation e diagnosi delle prove

- Codice applicativo invariato da 2181e7b. Riutilizzate build e verifiche 6b su ON/OFF, 241/241 unitari per configurazione, 361 PASS e 1 esclusione touch CDP WebKit nella suite completa, ulteriori 6/6 OFF e 8/8 ON. Replay ordinario 140/140, D 142/142 e certificazioni indipendenti 25/25. Non sommare prove sovrapposte.
- In 6c nuovi controlli con lint, typecheck e audit superati. Eccezioni temporanee glob, minimatch, vite-plugin-pwa e workbox-build. Format standard segnala ancora 41 file CRLF. Con --end-of-line auto passa, come in 6b. Nessuna riscrittura massiva.
- Aggiornamenti F6.7 Prova e suggerimento, aggiornamento con due PWA e ritorno, attraversamento soglia, tempi e ritorno pendente superati su entrambi i motori. Prima esecuzione dei casi concorrenti con arresto di WebKit in avvio (3236495362). Ripetizione fuori sandbox e successiva esecuzione con browser avviato confermano la perdita di progressione. Il mancato avvio non prova un difetto del gioco.
- Prima prova di cambio SW con messaggio SKIP_WAITING diretto dopo invio del job, timeout di attesa navigazione a 60 s su entrambi. Causa dell’assenza di navigazione non accertata. Non è un timeout del Worker puzzle. Prova definitiva via pulsante Aggiorna Pawzzle dopo ritorno alla Home, con verifica del job L58 prima del click e al controllerchange, 2/2 PASS. Il metodo sintetico iniziale resta inconcludente.
- Sette riproduzioni bloccanti nella matrice finale, quattro Chromium e tre WebKit. Tre casi non eseguiti per limiti di emulazione. Conservati agli atti il confronto prematuro con la riserva della PWA sorella in 6b, risolto sincronizzando il test, e i cinque E2E storici di EXP11.1 seguiti da 5/5 seriali.

## Checklist dopo eventuale autorizzazione e pubblicazione

Tutte le righe sono **NON ESEGUITE** sulla candidata fisica. Per ciascuna registrare dispositivo, versione OS, esito, osservazione e schermata se utile. Annotare prima dell’aggiornamento livello, partita, preferenze, saldo e stato osservabile della coda. Usare un’unica istanza stabile. Non cancellare dati, non disinstallare, non forzare livelli. Se la coda non è direttamente osservabile, indicare il riscontro indiretto senza attestare l’identità dei puzzle non visibili.

### iPhone

| ID | Quando | Procedura ed esito atteso |
|---|---|---|
| I1 | Subito | Aggiornare la stabile esistente. Riaprire e confrontare progressione, partita, marcature, vite, tempo e preferenze |
| I2 | Subito | Riprendere Prova, fare Undo, annullare, verificare gli aiuti senza addebito e riapertura del suggerimento |
| I3 | Subito | Completare livelli normalmente, verificare continuità, consumo e reintegro anche offline. Riaprire in modalità aereo |
| I4 | Subito | Aprire separatamente EXP11, verificare profilo indipendente e avvio offline di entrambe |
| I5 | Alla prima assegnazione naturale 11 | Annotare livello, leggibilità, precisione, medaglioni, vittoria, salvataggio, Prova e aiuti. Verificare fluidità durante reintegro |

### Android

| ID | Quando | Procedura ed esito atteso |
|---|---|---|
| A1 | Subito | Aggiornare la PWA esistente della giocatrice e confrontare profilo e partita con quanto annotato. Conservare la progressione già validata nel precedente 8/8 |
| A2 | Subito | Avanzare al ritmo abituale. Controllare continuità della riserva, riapertura e gioco offline, saldo invariato dopo i due aiuti |
| A3 | Alla prima dimensione pertinente | Confrontare fragola e orchidea, riconoscere l’errore bordeaux e verificare tap, doppio tap e drag |
| A4 | Alla prima assegnazione naturale 11 | Controllare anche ardesia, medaglioni, comfort delle celle, gesti ai bordi e agli angoli, Prova, aiuti e ripristino offline |

## Registro e condizioni per riesame

1. **Bloccante** — regressione e perdita della coda fra istanze. Richiesta decisione sulla protezione minima, quindi test con scrittori sfalsati e simultanei, incluso un client sospeso in partita. Non basta disattivare D.
2. **Da approfondire** — scheda e PWA installata, pagine vecchie rimaste offline, client che non ricaricano il codice all’attivazione. Fermarsi davanti a qualunque perdita o incoerenza.
3. **Non bloccanti nelle misure correnti** — costo di L66, campione desktop piccolo, differenze CRLF e avvio browser. Nessuna modifica preventiva a budget o frequenza. Sul dispositivo fermarsi per riscaldamento anomalo o due timeout consecutivi.
4. Nessun push, deploy o intervento sui due siti. Generazione attiva e consumo disattivato. In attesa di review. Nessun avvio di EXP11.6d, F7 o difficulty-calibration.
