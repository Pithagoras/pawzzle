# EXP11.6d.1 — Timeout alla riapertura offline

## Evidenza CI

Il [run 49325992154](https://github.com/Pithagoras/pawzzle/actions/runs/49325992154) ha usato 3dc6afb44a3e7692195489accf06705a805b2360, coincidente con main locale, origin/main e main remoto all'avvio. Albero pulito. GitHub conferma il fallimento di npm run test:e2e e il deploy saltato. Ultimo deployment riuscito 532b9ae, sito stabile ancora su index-BSLu0Q3V.js. Nessuna modifica al branch af59aa5 o alla distribuzione EXP11 adbae9c.

Dal log comunicato da Alberto, 380 PASS, 1 FAIL e 1 SKIP su 382 con due worker in 6,4 minuti. Il test WebKit ha esaurito i 45 s complessivi alla riga 117 di profile-access.spec.ts. L'artefatto playwright-report 16775451620 è elencato da GitHub, ma il download anonimo restituisce HTTP 401. Senza error-context.md manca la schermata al timeout.

## Diagnosi

1. A apre A52 con riserva completa, acquisisce il lock esclusivo pawzzle.savegame e avvia la partita. B è ancora un SVG della stessa origine, senza JavaScript di Pawzzle. Dopo la presa di controllo del Service Worker il contesto passa offline.
2. B scrive direttamente D58 con sette aiuti e ricerca L59 bloccata. A ignora intenzionalmente la notifica storage. Durante la chiusura, se consegnati, visibilitychange e pagehide possono tentare il checkpoint. Il confronto dello snapshot impedisce di riscrivere A52. La pausa risolve la promessa del lock, che viene liberato anche alla distruzione del documento.
3. La prima uguaglianza integrale dopo page.close() è passata anche in CI. Il timeout segue il ritorno di goto. La seconda uguaglianza non è stata raggiunta. Non c'è evidenza di perdita del profilo in quel run.
4. B deve caricare l'app offline, acquisire il lock e leggere un profilo con puzzle corrente perché Home mostri .home-continue. Con ifAvailable una richiesta che trova il lock occupato riceve null e mostra l'avviso permanente fino alla ricarica. Nessun nuovo tentativo è in coda. Un'app non avviata, un errore di accesso, una richiesta incompleta o una Home senza puzzle possono anch'essi lasciare assente il pulsante.

**Causa CI non accertata.** Prima della modifica, 10/10 Chromium e 10/10 WebKit filtrando il solo caso con due worker, poi 24/24 nella suite profile-access. In una copia diagnostica locale del test originale, navigator.locks.query() ha dato questi risultati per tutte le sei ripetizioni per motore. Ogni coppia indica lock detenuti e richieste pendenti per la chiave del profilo.

| Motore | Prima di close | Durante close | Dopo close | Al ritorno di goto | Home visibile |
|---|---|---|---|---|---|
| Chromium | 1/0 | 1/0 | 0/0 | 1/0 | 1/0 |
| WebKit | 1/0 | 1/0 | 0/0 | 0/0 | 1/0 |

Nessun errore pagina o richiesta fallita nelle 12 prove. Le letture sono puntuali e possono influire sui tempi. Dimostrano che navigazione e acquisizione sono fasi distinte. Non dimostrano un ritardo nel rilascio dopo close, un difetto di WebKit o un rallentamento del runner.

## Intervento e verifica

Solo il ramo close di tests/e2e/profile-access.spec.ts cambia comportamento. Dopo il primo confronto dei byte, B osserva dall'SVG che non rimangano proprietari o richieste per la chiave. Dopo la navigazione verifica un proprietario e zero richieste, poi il pulsante visibile e gli stessi byte. Il test ora distingue la fase di rilascio da quella di acquisizione e dalla visualizzazione della Home. Nessuna attesa fissa, nuovo tentativo di navigazione o modifica del timeout complessivo. Applicazione, workflow e flag ON per D e OFF per consumo aiuti invariati.

Replica locale Windows, Node 24.13.0 e Playwright 1.65.2 con due worker, contro Ubuntu nel container Playwright 1.65.2 della CI. Indice esportato in LF con il test aggiornato identico per SHA-256, npm ci, lint, format:check, typecheck, audit entro le eccezioni ammesse, 246/246 unit e build superati.

La build pubblicabile dist ha 30 voci precache (1893,30 KiB in LF). npm run test:e2e genera separatamente dist-regression/site in modalità regression. Il ramo di src/main.tsx importa la fixture regression-entry in un chunk aggiuntivo, con entry principale diversa. Risultato riprodotto di 31 voci e 1893,34 KiB. Pages usa solo dist.

Il confronto di playwright test --list conferma 382 test standard e 412 con le variabili opzionali di [6c.1](06c1-profile-access.md). Si aggiungono 18 casi release-grid11, 6 profile-versions e 6 pwa-update contando entrambi i progetti. Nessuna esclusione nuova dalla CI.

## Risultati dopo la modifica

- `npm run test:e2e -- --workers=2 --reporter=list` con CI=true ha dato 381 PASS, 0 FAIL, 1 SKIP su 382 in 5,2 minuti. Unica esclusione prevista per il drag touch via CDP su WebKit. Il caso close ha richiesto 760 ms su Chromium e 1,5 s su WebKit.
- `npx playwright test profile-access.spec.ts -g "stale snapshot close" --project=webkit-iphone --workers=1 --repeat-each=10` superato 10/10.
- Prove estese a due worker con le variabili di 6c.1 su profile-access, profile-versions, pwa-update e release-grid11, esclusi i benchmark timings, save overhead e threshold and booked slots. 48 PASS, 1 FAIL e 3 SKIP su 52. Superati tutti i 24 casi profile-access, i controlli di concorrenza eseguibili, il ritorno OFF e la coesistenza con EXP11. Standalone escluso su entrambi i motori, congelamento CDP escluso su WebKit. I controlli negativi riproducono ancora la perdita prevista sulle vecchie versioni.

**Rilievo separato aperto.** In Chromium, activation during dispatched job ha fallito a release-grid11.spec.ts:365. Al controllerchange il job 58 era pendente. Dopo la ricarica erano corretti A53 e il prefisso L54–57, ma L58 era da 10 anziché da 11. Un completamento della vecchia generazione fra controllerchange e uscita dal documento è possibile. Il log originale non registra quel tratto. In 6 prove Chromium strumentate a due worker e 5 seriali, al pagehide erano presenti solo L54–57, senza risposta del vecchio Worker, poi L58 da 11. Ripetizione separata del test originale a un worker 2/2 positiva su Chromium e WebKit. Causa non confermata, asserzione invariata. Questo caso è opzionale e assente dal run CI fallito.

**Raccomandazione.** Prima del push riesaminare il rilievo PWA con Alberto, perché main pubblica automaticamente al superamento dei gate. Per la verifica CI eseguire l'intera pipeline sul commit dedicato dopo la review. In caso di nuovo timeout conservare error-context.md e individuare quale delle tre attese è fallita. Nessuna modifica applicativa, push o deploy in questa fase.
