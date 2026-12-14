# F6.8d · Preparazione al playtest privato

**GO per la pubblicazione privata dopo review e CI verde.** Alberto eseguirà il push di main. Il workflow Pages richiede il successo dei controlli prima del deploy. In caso di errore fermare la pubblicazione e analizzare il gate. Nessun push o deploy in questa fase. Nessun giudizio di accettazione fisica o di distribuzione pubblica.

Per ogni aiuto usare la [scheda neutra](scheda.md). Della [checklist iPhone e Android](checklist.md) comunicare prima soltanto la procedura di aggiornamento. Conservare il resto per l’osservatore dopo le risposte spontanee.

## Decisione e perimetro

Alberto e ChatGPT hanno approvato la [resa effettiva](../f68c2/confronto.png), la [tavola Vivace](../f68c2/palette.png) e la [disposizione](../f68c2/stabilita.png). Spotlight oscura uniformemente al 50% le celle estranee. Le sole esclusioni residue ricevono la X originale in versione a contorno bruno con interno trasparente. Il posizionamento usa luce e testo, senza simboli aggiuntivi, anche su X manuale. Un messaggio di una o due frasi e «Ho capito» sostituiscono i comandi inferiori. Nessuna legenda o mossa automatica. Restano valide RF61 e RF63.

Baseline locale pulita su main `0c381f6`, ultima modifica applicativa `710175f`. Riferimento locale origin/main `c73a0ce`, experiment/grid-11x11 `af59aa5`. Confronto su copie locali, senza interrogare o modificare le distribuzioni. EXP11 resta disponibile ed EXP11.6d resta in collaudo fisico.

`git diff --stat c73a0ce..0c381f6` e revisione del diff danno 67 file, di cui 49 documentali, 8 test, 2 script di misura e 8 sorgenti o asset.

- `src/application/logical-hint.ts` seleziona un solo HintSuggestion utilizzabile con precedenza T2 → T1 → T3/T4 → T5 → T6 → T7 e budget condiviso di 50.000. Le X manuali non certificano premesse.
- `src/domain/deduction-rules.ts` espone un visitatore opzionale per le alternative T1–T6. Restano invariati predicati, addebiti di lavoro e primo risultato senza visitatore. Il percorso ordinario in puzzle-deduction, inclusa la ricerca in T7, continua senza visitatore. Ordine e semantica per generazione e classificazione invariati. Nessun diff in application e domain da `f5b34b1`. Riutilizzati i replay ordinario 140/140 e politica D 142/142.
- In `src/presentation` cambiano Board, Game, LogicalHintPanel, spotlight e style.css per messaggio, layout, blocco delle interazioni durante l’aiuto e anteprime. Si aggiunge `src/assets/cross-preview.svg`. Restano invariati gesto ordinario e soglia di 250 ms, palette, X ordinaria, audio e microanimazioni.
- Nessun intervento su Solver, Generator, Repair, Difficulty Engine, politica D, budget del motore, protezione concorrente, schema 4, chiave `pawzzle.savegame`, configurazione PWA, CI o dipendenze.

## Misure consolidate

Dall’[analisi](../f68a/analisi-aiuto-logico.md) alla [selezione](../f68b/consegna.md). Nelle [misure F6.8b](../f68b/misure.json) le frecce confrontano selettore precedente e nuovo sullo stesso campione. Le violazioni sono misurate sui fatti ricostruiti. Le esclusioni riproposte contano azioni, non partite.

| Campione | Violazioni della precedenza | Esclusioni già fatte riproposte | Deduzioni parziali selezionate |
| --- | ---: | ---: | ---: |
| 633 originali, 7–11 | 94 → 0 | 1.870 → 0 | 177 → 86 |
| 55 aggiuntivi, 6×6 | 11 → 0 | 84 → 0 | 10 → 4 |

688/688 stati verificati. Nessuna conclusione errata o perdita di copertura osservata. Il campione non garantisce ogni incrocio fra tecnica e dimensione.

Nella [verifica delle anteprime F6.8c.2](../f68c2/consegna.md) sui 688 stati, 255 suggerimenti di esclusione producono 1.118 X vuote. Nelle 90 deduzioni parziali, 299 esclusioni già rappresentate restano fuori dalle anteprime. Questo conteggio riguarda le conclusioni del nuovo selettore. I 433 posizionamenti (431 T2 e 2 T7) non producono X vuote.

## Evidenze riutilizzate da F6.8c.2

| Controllo | Esito registrato |
| --- | --- |
| Lint, formato, typecheck, audit, build | PASS con sole eccezioni ammesse per audit |
| Unit | 262/262 in 25 file |
| Verifiche grafiche | 24/24 |
| Geometria | 36 combinazioni per browser, griglie 6–11 a 320×568, 360×800, 390×844, 414×848, 430×932 e 1280×900 |
| Chromium e WebKit completi | 415 PASS, 1 SKIP drag touch via CDP su WebKit, 0 FAIL. Incluse prove PWA opzionali, numerosità CI potenzialmente diversa |
| Consumo attivo in copia isolata | 20/20 unit e 26/26 E2E |
| Aggiornamento durante il suggerimento in sessione separata | 4/4 su due motori, livello 1 posizionamento e livello 10 otto X, passaggio al consumo attivo e riapertura offline senza doppio addebito |

Le ripetizioni positive lasciano visibili gli esiti intermedi nei verbali collegati. In F6.8b restano le tre attese T1 superate, la fixture condivisa mutata, la lacuna iniziale 6×6, i 18 fallimenti su 22 per porta errata e il primo aggiornamento 3/6 con anomalia di attesa su Chromium F6.7. In [F6.8c](../f68c/consegna.md) restano 20/22 e 42/44 con problemi di scorrimento e visibilità di due T7 WebKit, causa esatta non isolata. La prova con viewport prima della navigazione e controlli di raggiungibilità ha dato 24/24. [F6.8c.1](../f68c1/consegna.md) conserva il confronto delle intensità. In F6.8c.2 restano documentati l’errore TypeScript su Node.remove nel test e le etichette della tavola coperte, poi corretti con verifica mirata 6/6.

## Nuove verifiche mirate F6.8d

Nessuna ripetizione integrale di Foundation. Controlli locali in copie temporanee sotto `dist-regression/g6`. I risultati seguenti restano separati dai totali precedenti.

1. Confronto di sorgenti, risorse, script, test e configurazioni con `git ls-tree -r` e hash dei contenuti normalizzati. Stabile d1-ci 207/207, candidata c2-ci 213/214. L’unica differenza è l’estensione opzionale di `tests/e2e/pwa-update.spec.ts` per il consumo attivo, verificata separatamente nel 4/4. Nessuna differenza applicativa. La copia a consumo attivo isola flag e porte.
2. In c2-ci, `npx vite build --outDir dist-regression/d-prod` riproduce byte per byte 32/32 file archiviati, inclusi Service Worker e Workbox. Precache di 30 risorse, 1895,60 KiB. Entry stabile `index-P0hSjLdx.js`, candidata `index-QS8B3vsA.js`. SHA-256 di sw.js candidato `373a07cdd9f9c58b159698fa98fd8aac522f935c469a862ccf825ea3c161554d`.
3. `GRID_11_GENERATION_ENABLED = true` e `HINT_CONSUMPTION_ENABLED = false`. Inventario, percorsi di import e ricerca nel bundle escludono corpus di laboratorio, fixture, screenshot, strumenti di cattura, selettori comparativi e strumenti EXP11. Il CSS usa il valore predefinito del 50%, senza sostituzioni 35/65 in produzione. Resta disponibile Reset profilo della stabile, da evitare nel playtest.
4. `npx playwright test hint-layout.spec.ts --project=chromium --workers=1` con catture temporanee su build di regressione, 12/12. Delle 16 PNG archiviate, 13 sono identiche byte per byte. Dimensioni concordi per tutte. Confronto pixel per pixel delle altre tre, 25 pixel diversi in T1, 33 in T6-tripla e 33 in T7-esclusione, tutti periferici e fuori dalla griglia. Causa non determinata. Originali approvati conservati.

### Aggiornamento locale da c73a0ce

La prova già acquisita su entrambi i motori a livello 2 conserva a saldo zero il diritto acquistato. La vecchia T1 diventa T2 sulla cella di indice 38. Riapertura offline senza consumo aggiuntivo, partita invariata e contatori hintsUsed e logicalHintsUsed entrambi a 1.

Prova aggiuntiva temporanea `npx playwright test -c dist-regression/g6/d-check.config.ts --output=dist-regression/g6/d-results --reporter=list --workers=1`, **2/2 Chromium e WebKit**. Procedura per ripeterla sulle due build locali nello stesso spazio di archiviazione:

1. Sulla stabile caricare il profilo di test A52 con riserva A53–A57, 12.345 ms, saldo 8, audio, aptica e microanimazioni disattivati e sfondo orizzonte-orbitale. Usare una rivelazione, mettere una X, entrare in Prova, modificare una casella e tornare alla Home. Acquisire il profilo dopo queste azioni.
2. Servire la candidata, richiedere update della registrazione e scegliere «Aggiorna Pawzzle». Confrontare in profondità il profilo intero dopo il cambio e dopo un’ulteriore ricarica offline. Identità in entrambi i confronti, incluse progressione, partita, segni, Prova e cronologia, riserva, saldo, statistiche e preferenze.
3. Verificare la collezione 2/2, rientrare e annullare la mossa in Prova. Ripristinato il tabellone di partenza della prova e svuotata la cronologia, conservate partita di base e riserva.

## Rischi e decisione dopo il playtest

| Rischio residuo | Come trattarlo |
| --- | --- |
| Comprensione della mossa senza comprensione del motivo | Raccogliere separatamente azione e ragione senza istruzioni preventive. Alberto ha già visto le catture. Tenere separati i risultati della giocatrice Android |
| Catene indirette | Sette T7 nel corpus, cinque esclusioni e due posizionamenti. A64-13, A64-14 e A64-15 richiedono 15, 15 e 16 passaggi. Registrare separatamente il punto di incomprensione, senza aggiungere spiegazioni preventive |
| Visibilità e fluidità reali | Emulazione desktop, nessun telefono verificato in F6.8d. Controllare colori, 10×10, 11×11, drag, sospensione e margini del dispositivo al primo incontro naturale |
| Aggiornamento o salvataggio anomalo | Le due build provate cooperano. Nessuna garanzia contro codice anteriore non cooperativo. Chiudere le altre istanze e interrompere in caso di perdita dati o mosse automatiche, senza reset o reinstallazione |

Per l’accettazione umana verificare azione rapida, motivazione comprensibile, X riconoscibili senza legenda, assenza di ripetizioni e di ricostruzioni dall’inizio, fluidità e integrità del gameplay e dei dati. I casi mancanti restano aperti. Il GO riguarda solo il playtest privato. Nessun avvio di F7 o difficulty-calibration.
