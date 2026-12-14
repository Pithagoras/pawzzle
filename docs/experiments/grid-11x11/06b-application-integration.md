# EXP11.6b — Integrazione locale degli 11×11

## Esito e perimetro

Candidata su main, in attesa di review. Nessun push o deploy. Punto di partenza 532b9ae, riferimento sperimentale af59aa5 (applicazione e30f058), antenato dfd1623. Conservati sul ramo sperimentale i rapporti 06a, i laboratori, i benchmark e il materiale grafico di prova. Restano valide le limitazioni di 06a, incluso il mancato raggiungimento della soglia originaria dell’80% in EXP11.3. L’approvazione riguarda la generazione mista.

### Porting e inventario rispetto a 532b9ae

- **1ec949f**. Unico cherry-pick, e9e7ff0 autonomo. In src/assets/visual-tokens.css, src/presentation/style.css e src/assets/hud/region-10-{pending,complete}.svg si aggiunge l’ardesia #8294B6. Invariati indici 0–9, fragola, bordeaux, geometria e interazioni.
- **6c96280**. Lettura prima della produzione. In src/domain, deduction-state.ts, experimental-difficulty.ts, puzzle-difficulty.ts e puzzle-generator.ts estendono i limiti a 11. procedural-puzzle.ts, production-balance.ts e scripts/analysis/balance-candidate.js usano il vettore numerico canonico. src/infrastructure/procedural-storage.ts accetta target 11 e controlla le chiavi recenti. In src/presentation/RegionMedals.tsx cambia solo il commento. tests/unit/puzzle-{generator,deduction}.test.ts aggiornano il confine e il caso valido. tests/fixtures/grid11.ts congela 17 risultati A/D, seed 2026121301, 15 geometrie distinte. tests/unit/grid11.test.ts e tests/e2e/grid11.spec.ts verificano lettore e gioco con selezione ancora ordinaria.
- **853d2c7**. In src/domain/production-balance.ts si separa il sorteggio dimensionale già esistente e si calcola la cadenza. In src/application/procedural-selection.ts il flag sceglie il profilo per i nuovi job v2. tests/unit/policy-d.test.ts e tests/unit/grid11.test.ts coprono cadenza, fallback, retry e impronte congelate.
- **268cccb**. tests/e2e/pwa-update.spec.ts affianca alla suite Android una prova locale con entrambe le PWA. tests/e2e/grid11.spec.ts estende la verifica offline.

Nessun cambiamento a Solver, Repair, tecniche, soglie, Worker, coda, gesture, audio, onda, aiuti, dipendenze, manifest o workflow. HINT_CONSUMPTION_ENABLED resta false. Nessun profilo, menu, pannello, distribuzione o configurazione EXP11 importato. I test usano il lettore stabile e il Worker reale.

## Chiavi e politica

Per ogni simmetria del quadrato si rinumerano le regioni in ordine di prima occorrenza. Si prende il minimo lessicografico numerico. Per N ≤ 10 la concatenazione resta identica. Per 11 si usa il prefisso storico di formato `exp1:11:` e 121 interi separati da virgole. Il prefisso identifica il formato, indipendente dal namespace di salvataggio. Il lettore verifica lunghezza, cardinalità e ricodifica canonica. La classificazione riceve i numeri, evitando di spezzare 10. Similarità e deduplicazione continuano a usare rispettivamente la geometria e le impronte.

La candidata usa `GRID_11_GENERATION_ENABLED = true`. Dal livello 51 incluso si contano i target ordinari 10, recovery comprese, ricalcolati da livello e seed. Ogni settimo è un’opportunità. EASY consuma la posizione senza tentativo. Nessun recupero dopo esclusione o fallback. Sequenza per categoria C ammessa, 11/C → 10/C → 9/C → 10/categoria inferiore. Restano 12 tentativi per blocco, limite 48, eccezioni EASY ordinarie fino a 64, preferenze e arresti esistenti. Invariati 256 candidati, 64 riparazioni, 50.000 nodi, 2.000.000 unità, 250.000 per analisi, timeout 12 s e coda sequenziale di cinque.

## Compatibilità e ritorno sicuro

Salvataggio 4 in `pawzzle.savegame`, catalogo 2, curva 3, selezione 2. Nessuna nuova migrazione. Il controllo del prefisso compatibile nelle migrazioni legacy continua a usare productionProfile. I profili correnti non passano da quel taglio. Nessuna sostituzione di attivo o riserva, anche quando il target odierno sarebbe diverso. Il saldo zero resta zero.

Prove di scrittura e rilettura con confronto dell’intero profilo, inclusi i casi di 06a ricostruiti con fixture congelate.

| Caso | Verifica |
|---|---|
| Statico L4 e procedurale L51 | Progressione e sessione conservate. Suite storica per profili legacy |
| A54 | Coda piena 55–59, incluso il vecchio 10 a L58, cronologia 51–54 |
| A62 | Cronologia corta, 63–64 in coda, ricerca 65 bloccata al round 1 |
| D57 | L58 già in coda oppure ricerca L58 round 1 bloccata o pendente |
| D58 | Attivo 11, suggerimento attivo e statistiche. Prova e Undo verificati separatamente |
| D59 | Chiave 11 tra i recenti |
| D65 | L66 in coda con richiesta 11 ed esito 10 |
| Dati illeggibili o scrittura negata | Rifiuto del formato corrotto, errore di quota propagato |

### Procedura operativa per una futura build di ritorno

1. Partire dal codice compatibile. Portare a false il solo GRID_11_GENERATION_ENABLED in src/domain/production-balance.ts. Ricostruire con `npm run build` e verificare la build con il flag coerente nei test. Il comando `npm run build -- --outDir dist-regression/g6/off` conserva separatamente il pacchetto di prova. Nessuna distribuzione in questa fase.
2. Il flag è compilato. Una pagina ancora aperta può terminare e salvare il job precedente. Prima del passaggio salvare e chiudere le altre istanze della stessa PWA, applicare l’aggiornamento e riaprire con un solo client. Una pagina rimasta offline conserva il codice precedente fino all’aggiornamento. Nessuno stop remoto o arbitraggio fra più scrittori.
3. Gli esiti già memorizzati restano giocabili, anche quelli con solo il target 11. Una ricerca conserva livello, round e blocco. Al prossimo invio il Worker della build caricata calcola la richiesta ordinaria, anche al retry. Il flag agisce sulla selezione di produzione, il Generator resta dimensionalmente capace. Nessun recupero degli slot consumati. Non cancellare dati o cache e non ridistribuire 532b9ae, che può rifiutare l’intero profilo già alla prima scrittura di un 11 in riserva.
4. Per riattivare D ripristinare true e ricostruire. La cadenza dipende dai target originari fino al livello corrente, senza contatore persistito. Ripetere i controlli di upgrade e salvaguardia della coda prima di qualsiasi rilascio autorizzato.

## Regressione e riproducibilità

- Prima di attivare D, tre test unitari mirati e quattro E2E Chromium/WebKit hanno verificato lettura e partita, consumo di D58 dalla coda di D57, reintegro offline, Prova, Undo dopo reload e vittoria. A L58 senza preassegnazione il target era 10. Gli errori iniziali di preparazione riguardavano il tipo del target archiviato (ha anche level e version), due geometrie ripetute fra A e D e il conteggio dei livelli completati nella fixture vinta. Corretti prima della prova.
- Replay locale di scripts/exp11/replay.js letto da af59aa5, con confronto contro 532b9ae e righe mixed/jobs.json dello stesso ramo. Ingressi con round 0, cataloghi esclusi, fino a 16 impronte e due firme geometriche pregresse come nel laboratorio. Per 11–50 confronto diretto della risposta del selettore col codice precedente. Per 51–150 confronto del puzzle completo e del numero di chiamate con la sequenza archiviata, seed 2026121301. In questa seconda finestra si ricostruisce la storia della campagna a partire da 51.
- Prima della politica e poi con politica disattivata, 140/140 confronti A in ciascuna esecuzione. Identiche le 320 chiavi legacy confrontate con il codice precedente, inclusi i cataloghi 6–10. La suite congela anche lo SHA-256 della sequenza delle 20 chiavi dei due cataloghi.
- Con D, 142/142 riscontri compresi i sei fallback a 10. Seed 2026121301 ai livelli 66 (18 tentativi), 76, 84 e 148. Seed 2026121303 ai livelli 75 e 137. Nessuna richiesta di ripetere i tempi. Altre 296 impronte di dimensione precedente confrontate (insieme D con cataloghi, sovrapposto a quello A). Il test della cadenza copre 4 seed × 250 livelli, inclusi recovery ed EASY. Il test di coda comprende timeout, retry e sospensione.
- Enumeratore indipendente scripts/exp11/oracle.js di af59aa5, 24 geometrie 11 distinte delle uscite D e una nuova del retry L58 round 1 con esclusione del precedente D58. Tutte uniche, stessa soluzione come insieme di celle. Verifiche di simmetria e rinomina, rigetto della chiave ambigua, classificazione canonica v2 e medaglioni. Nessuna campagna massiva o rivalutazione della difficoltà.

## PWA e pacchetti

Simulazione locale su un’unica origine, scope /pawzzle/ e /pawzzle-exp11/. Copie locali degli artefatti stabili 532b9ae e sperimentali adbae9c. SHA-256 di index.html, sw.js e manifest.webmanifest confrontati anche con ciascun sito pubblico. Nessuna scrittura remota.

Il caso usa un profilo L52, riserva piena L53–57, preferenze, tempo pregresso, saldo zero e una Prova con modifica. Aggiornamento reale tramite Service Worker in attesa e pulsante dell’app, confronto strutturale del salvataggio prima e dopo ogni aggiornamento. Undo, annullamento, vittoria e passaggio a L53 producono L58 di dimensione 11 in coda. La build di ritorno conserva L58, anche dopo avanzamento e reintegro offline. Riattivazione e riapertura offline con L58 ancora intatto. Per l’altra PWA confronto della chiave di profilo, dello script di controllo, dei nomi cache, degli URL e degli hash SHA-256 dei contenuti. La prima esecuzione mirata ha avuto un errore Chromium confrontando il profilo EXP11 mentre era ancora in riempimento, WebKit superato. Corretto il sincronismo del test attendendo 5/5 e inizializzando il profilo stabile prima dell’avvio. Nessuna modifica applicativa per la ripetizione.

| Build | File | Byte complessivi | Voci precache | Worker puzzle |
|---|---:|---:|---:|---|
| D attiva | 32 | 1961171 | 30 | puzzle.worker-DLt61qlw.js |
| Ritorno | 32 | 1961004 | 30 | puzzle.worker-DtMKMbNG.js |

Manifest identico byte per byte alla stabile, stesso elenco dei percorsi al netto degli hash. Tutti i file tranne sw.js e runtime Workbox compaiono nella precache. Controllate le revisioni non nulle contro gli MD5 locali. Ardesia presente. Nessun match per namespace o menu EXP11, parametri lab, messaggi diagnostici, chiavi private o impronta di prova D58. Fixture esclusivamente sotto tests, nessuna importazione da src. La suite di aggiornamento Android resta attiva con la baseline opzionale F6.7.

### Ripetizione locale delle prove di aggiornamento

Conservare fuori dal versionamento i tre pacchetti nelle directory indicate (ciascuna con index.html alla radice). Preparare la build di ritorno come sopra e ripristinare true prima della build candidata. Da PowerShell nella radice del progetto, con le copie di riferimento disponibili:

```powershell
$env:PAWZZLE_PREVIOUS = 'dist-regression/stable-public-532b9ae'
$env:PAWZZLE_SIBLING = 'dist-regression/exp11-pages'
$env:PAWZZLE_ROLLBACK = 'dist-regression/g6/off'
$env:PAWZZLE_F67_BASELINE = 'dist-regression/f67'
npm.cmd run build
npm.cmd run test:e2e -- --workers=1 --reporter=list
```

Le prime tre variabili abilitano congiuntamente la prova di aggiornamento fra pacchetti. Senza di esse la normale suite non dipende da copie di distribuzioni esterne.

## Foundation ed evidenze finali

| Controllo | Risultato |
|---|---|
| npm run lint, npm run typecheck | Superati |
| npm run audit | Superato con sole eccezioni temporanee già autorizzate per glob, minimatch, vite-plugin-pwa e workbox-build |
| npm run format:check | Sul checkout Windows segnala 41 file. Per tutti e 41 basta sostituire CRLF con LF in memoria. Verifica Prettier in memoria su 131 file riconosciuti superata, come npm run format:check -- --end-of-line auto. Nessuna normalizzazione massiva |
| npm run build e npm test | Entrambi i valori del flag, build riuscite e 241/241 test in 22 file per ciascun valore |
| npm run test:e2e con variabili sopra, seriale | 361 PASS, 0 FAIL, 1 esclusione prevista in 8,1 minuti. Chromium 181/181, WebKit 180 PASS e solo spike.spec.ts touch CDP riservato a Chromium |
| Verifiche integrative sulle build definitive | Dopo il passaggio della suite sui file interessati, aggiunti caso L58 attivo e confronto degli hash della cache stabile. Ripetuti grid11.spec.ts su OFF (6/6) e grid11.spec.ts più aggiornamento fra pacchetti su ON (8/8), entrambi i browser. Conteggi parzialmente sovrapposti alla suite |

Per ciascun aggiornamento il test integrativo confronta i digest SHA-256 delle 30 risorse nella cache stabile con la build attesa, oltre al controllo della cache sorella. A L58 su entrambe le configurazioni, a rete disattivata, verificati 121 pulsanti, 11 medaglioni caricati sulla stessa riga senza sovrapposizioni e assenza di overflow orizzontale a 320×568, 390×844, 430×932 e 1280×900. Verificati suggerimento, riapertura, rivelazione, statistiche 2/1 e saldo zero dopo reload. Nessuna valutazione qualitativa degli aiuti.

## Limiti e stato di consegna

- Test locali su browser desktop con emulazione per WebKit. Nessun aggiornamento fisico eseguito in questa fase. Da verificare in seguito, previa autorizzazione, dispositivi reali iPhone e Android, profilo della giocatrice, precisione, contrasto e prestazioni, incluso il caso L66. Restano le limitazioni quantitative già accettate in 06a.
- L’aggiornamento testato usa un client stabile per volta e una PWA sorella. Restano da approfondire schede stabili simultanee, pagine sospese durante lo scambio di versione e code lunghe su mobile. Il calcolo della cadenza ha costo lineare rispetto al livello. Nessun intervento preventivo su frequenza o budget.
- Restano da riesaminare in ambiente LF il comando standard di format e, prima di ogni pubblicazione, i controlli di rilascio. Il difetto storico di instabilità E2E di EXP11.1 resta agli atti sul ramo sperimentale. Nessun precedente fallimento è riclassificato.
- Main locale con quattro commit tecnici e il presente verbale, senza modifiche pendenti alla consegna. origin/main 532b9ae, experiment/grid-11x11 af59aa5, refs/exp11/pages e gh-pages sperimentale adbae9c invariati. Nessun aggiornamento delle distribuzioni. EXP11.6c, F7 e difficulty-calibration non avviate.
