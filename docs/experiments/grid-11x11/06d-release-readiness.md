# EXP11.6d — Preparazione della stabile

**GO condizionato per il playtest privato sui due dispositivi.** Alberto e ChatGPT approvano EXP11.6c.1. La decisione sostituisce il NO-GO per questo rilascio perché Alberto può coordinare entrambi gli aggiornamenti. Il rischio di scrittura da vecchi client è accettato solo con la procedura sotto. Una distribuzione pubblica richiederà una nuova valutazione. Push di main riservato ad Alberto dopo la review. Attendere il successo di CI e deploy prima di aggiornare.

## Evidenze e controlli locali

- Baseline pulita su main 6acf156, origin/main e main remoto 532b9ae, experiment/grid-11x11 af59aa5. Distribuzione EXP11 di riferimento adbae9c verificata localmente. Nessun intervento sui siti.
- Dopo a72171b sono cambiati solo test e documentazione. SHA-256 dei bundle principali e dei Service Worker locali ON, OFF, stabile precedente ed EXP11 corrispondenti alle [evidenze 6c.1](06c1-evidence.json). Manifest stabile identico alla 532b9ae. Configurazione Vite PWA, registrazione con prompt, scope, cache, dipendenze e workflow Pages invariati.
- Build stabile con catalogo v2, senza interfaccia, diagnostica o namespace EXP11. Il reset di collaudo già presente nella stabile resta disponibile e va evitato. Politica D invariata rispetto ad af59aa5, Worker identico a quello validato in 6c. GRID_11_GENERATION_ENABLED = true, HINT_CONSUMPTION_ENABLED = false, schema 4, pawzzle.savegame, lock esclusivo e controllo snapshot preservati.
- Workflow Pages con Node 24 e Playwright 1.65.2 allineato al lockfile. npm ci, lint, formato, typecheck, audit, unit, build ed E2E Chromium/WebKit precedono la pubblicazione di dist. Upload Pages e deploy solo su main con push o avvio manuale riuscito. In caso di errore fermarsi e analizzare il gate. CI di questo rilascio ancora da eseguire. Nessuna ripetizione locale delle suite o dei benchmark in 6d.

Restano validi il [verbale 6c](06c-release-validation.md), i [sette fallimenti storici](06c-evidence.json) e il [rapporto 6c.1](06c1-profile-access.md). Tutti e sette riprodotti prima della protezione, con regressione L53 → L52 e perdita di L58. Anche dopo la correzione, un documento 532b9ae ancora in memoria può sovrascrivere il profilo su entrambi i motori. L'attivazione del Service Worker non garantisce la sostituzione di ogni documento sospeso.

Suite 6c.1 su 412 casi, 405 PASS, 3 FAIL e 4 SKIP. Timeout Chromium audio offline e microanimazioni 430×932, attesa WebKit degli sfondi con 11 completati. Ripetizione separata 3/3 positiva. Nei log precedenti anche due suite incomplete e fallimenti WebKit su timer e contesa iniziale, poi 12/12 nelle ripetizioni mirate. Formato verde su indice LF, 40 segnalazioni CRLF nella copia Windows. Restano esclusi standalone su entrambi i motori, congelamento e iniezione touch via CDP su WebKit. Nessun collaudo fisico della candidata eseguito.

## Aggiornamento guidato per Alberto e la giocatrice Android

1. Prima del push, su ogni dispositivo usa solo la Pawzzle stabile abituale. Annota o fotografa livello, completati, griglia e marcature, vite, tempo, eventuale Prova, preferenze e saldo aiuti. Se trovi più partite divergenti fermati e avvisa Alberto prima di chiuderle. Anche la chiusura può salvare.
2. Torna alla Home, verifica il livello e chiudi tutte le vecchie schede della stabile e la PWA, incluse le finestre sospese. Conferma la chiusura ad Alberto e attendi il suo via libera. Lascia Pawzzle EXP11 separata e intatta.
3. Dopo la conferma del deploy, apri online una sola volta la stabile dal solito punto di accesso. Attendi **Aggiorna Pawzzle**, toccalo e attendi la ricarica. Se manca il pulsante, chiudi e riapri online. Se la versione resta incerta, sospendi il gioco e contatta Alberto.
4. Alberto verifica il codice caricato confrontando lo script principale del documento con quello dell'artefatto CI pubblicato, tramite ispezione remota se disponibile. Il riferimento locale è index-P0hSjLdx.js. In alternativa conferma il nuovo blocco con due finestre aggiornate nello stesso archivio come indicato sotto. La sola Home o l'assenza del pulsante non provano l'aggiornamento.
5. Confronta le annotazioni prima di giocare. Riprendi la partita, controlla marcature, vite, tempo, Prova, impostazioni e saldo. Fai una mossa reversibile, torna alla Home, chiudi e riapri. Verifica la mossa e annullala.
6. Se mancano dati, compare **Salvataggio non disponibile** o riappare una vecchia finestra, fermati e comunica ad Alberto dispositivo, livello e schermata. Evita reset, disinstallazione e cancellazione dei dati.

### Come verificare Web Locks e la seconda istanza

Alberto controlla, se disponibile tramite ispezione, che `typeof navigator.locks?.request === 'function'` nel documento aggiornato. L'ingresso nel gioco aggiornato e un salvataggio persistente verificano l'acquisizione effettiva. Per la contesa usa solo due documenti della nuova versione. Lascia A visibile sulla Home e apri B. Se condividono l'archivio e A mantiene il lock, B deve mostrare **Partita aperta altrove**. Chiudi A, scegli **Ricarica partita** in B e confronta i dati.

Se il dispositivo sospende A, B può acquisire il lock. Solo dopo aver confermato entrambe le versioni, fai una mossa reversibile in B, torna alla Home e chiudi B. Riprendi A ancora residente, verifica **Partita aggiornata altrove**, poi **Ricarica partita** e la mossa salvata. Se A è stata scaricata dal sistema, il semplice riavvio non dimostra l'avviso. Se PWA e browser hanno archivi separati, lascia intatto l'altro profilo. Prova con due schede aggiornate dello stesso browser e registra separatamente il limite della prova installata.

## Checklist iPhone — Alberto

**Subito, nella PWA dalla schermata Home**

- [ ] Aggiornamento confermato, livello, completati, partita attiva, preferenze e saldo conservati. Web Locks operativo.
- [ ] Gioco ordinario, tap, doppio tap e drag anche ai bordi. Prova, Undo e annullamento. Entrambi gli aiuti senza addebito.
- [ ] Passaggio in background, ripresa, chiusura e riapertura con stato conservato. Riapertura e salvataggio in modalità aereo.
- [ ] Seconda istanza aggiornata con Safari, protezione e recupero con Ricarica partita secondo la procedura. Annotare eventuale isolamento.
- [ ] Leggibilità, comfort e fluidità durante il gioco e la ripresa.

**Differito al normale avanzamento**

- [ ] Nel tratto procedurale, consumo e reintegro della riserva anche offline. Controllare continuità e fluidità.
- [ ] Al primo 11×11 naturale, distinguere ardesia, provare gesti agli angoli, Prova, aiuti, riapertura e completamento. Valutare comfort e fluidità.

## Checklist Android — giocatrice con Alberto

**Subito, nella PWA installata abituale**

- [ ] Confermare aggiornamento e Web Locks con Alberto. Confrontare progressione, partita attiva, preferenze e saldo con le foto.
- [ ] Giocare normalmente, provare tap, doppio tap, drag, Prova e Undo. Controllare che entrambi gli aiuti lascino invariato il saldo.
- [ ] Cambiare app e riprendere, chiudere dalla vista recenti e riaprire. Ripetere offline con una mossa salvata.
- [ ] Con Alberto provare una seconda istanza aggiornata in Chrome e Ricarica partita. Verificare che resti l'ultima mossa salvata.
- [ ] Riferire eventuali rallentamenti, difficoltà di lettura o tocchi imprecisi.

**Differito al normale avanzamento**

- [ ] Nel tratto procedurale, verificare con Alberto consumo e reintegro anche offline e fluidità passando al livello successivo.
- [ ] Al primo 11×11 naturale, riconoscere ardesia, giocare fino al completamento, provare gesti ai bordi, aiuti, Prova e riapertura. Riferire comfort e fluidità.

Registrare per ciascun dispositivo esito, livello e limiti. Per la riserva Alberto può leggere senza modifiche procedural.reserve in pawzzle.savegame prima e dopo l'avanzamento e verificare lo scorrimento e il ritorno a cinque elementi. Senza osservazione diretta registrare solo la continuità del gioco. Lasciare in sospeso le prove non eseguibili. Nessuna forzatura di livelli o profili.

## Ritorno sicuro, solo se autorizzato

Ripartire dalla versione protetta e cambiare esclusivamente GRID_11_GENERATION_ENABLED = false in src/domain/production-balance.ts. Conservare HINT_CONSUMPTION_ENABLED = false. Ricostruire, verificare la configurazione OFF, sottoporre a review e passare dagli stessi gate e dalla stessa procedura di aggiornamento. La build OFF locale verificata è index-BY1Zdld1.js. In 6c.1 ON → OFF → ON ha conservato profilo, protezione, 11×11 già assegnati, riserva, cronologia e fallback. Il flag riguarda solo le nuove assegnazioni. Mai ripristinare 532b9ae su profili con dati che il vecchio lettore non supporta.
