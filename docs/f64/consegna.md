# Pawzzle · F6.4 Microanimazioni e feedback visivi

F6.4 chiusa dopo il collaudo del committente. Il commit `3a20c64` è la baseline di produzione F6.3.

## Piano seguito

1. Verifica della pipeline del commit baseline e chiusura documentale di F6.3.
2. Collegamento degli effetti CSS alle azioni di gioco e salvataggio della preferenza nel profilo esistente.
3. Controlli mirati, Foundation e confronto delle build di produzione in Chromium e WebKit.
4. Registrazione dei risultati e preparazione del collaudo su iPhone.

## Effetti

| Evento | Durata | Implementazione |
|---|---:|---|
| Inserimento di una croce | Immediato | Scala e opacità scartate dopo il confronto esplorativo su WebKit. Il primo giro ha mostrato code più alte nel drag a effetti attivi. |
| Rimozione di una croce | Immediata | Dissolvenza esclusa per evitare un elemento residuo da gestire quando la stessa casella è già disponibile e il dito copre il simbolo. |
| Impronta corretta o rivelata | 180 ms | Scala 0,75 → 1,09 → 1 sul simbolo, con sigillo dorato invariato quando rivelata. |
| Impronta errata | 240 ms | Croce e sigillo rosso immediati e un singolo impulso di opacità su un contorno rosso interno alla cella. |
| Perdita di vite | 240 ms | Cuore vuoto immediato e scala fino a 1,16 per ciascuna vita persa nella stessa conferma. |
| Completamento della regione | 180 ms | Medaglione completato immediato e scala fino a 1,08 sul solo medaglione certificato. I due asset approvati restano i due stati grafici. |
| Vittoria | 350 ms | Scala da 0,97 e opacità da 0,8 sul banner. Statistiche e comando sono disponibili subito. |
| Sblocco | 320 ms | Opacità da 0,78 sul pannello e traslazione da 4 px su miniatura e testo. Il pulsante Osserva mantiene la sua posizione. Ambientazione selezionata invariata. |

Le croci del trascinamento e le marcature di Prova hanno riscontro istantaneo. La conferma anima soltanto le nuove certificazioni e le vite perse. L’interfaccia deriva gli effetti dagli eventi in corso e ricostruisce le partite salvate senza avviarli. Le nuove certificazioni sostituiscono il riscontro precedente, senza coda di effetti. Le croci lasciano invariati gli argomenti del componente memoizzato dei medaglioni. Le animazioni CSS lasciano indipendenti aggiornamenti, salvataggi e comandi. Impostazioni offre **Microanimazioni**, attive per impostazione predefinita e disattivabili; la preferenza di movimento ridotto del sistema prevale.

## Foundation

Sono stati eseguiti `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit`, `npm test`, `npm run build` e `npm run test:e2e` con le baseline PWA già usate per F6.2 e F6.3. Lint, formattazione, typecheck, audit e build superati. **228 test unitari passati.** Il gate audit ha ammesso soltanto le eccezioni moderate già approvate.

Le esecuzioni E2E con tre, due e un worker hanno registrato 208 PASS, incluso il passaggio dei 18 casi F6.4 nella suite seriale, lo skip previsto del drag touch via CDP su WebKit e il timeout del test geometrico WebKit a 1280×900. La ripetizione isolata con `npx playwright test --project=webkit-iphone --workers=1 -g "kit e geometria 6–10 a 1280×900"` è passata in 29,6 secondi. Tutti i casi applicabili hanno evidenza di PASS tra suite completa e ripetizione mirata. Il timeout resta riproducibile nel giro completo a 30 secondi e il test conserva tutte le asserzioni e il limite originali.

## Benchmark di produzione

`node scripts/benchmark-reactivity.js --f64 dist-regression/f64-baseline dist dist` confronta A (commit F6.3), B (F6.4, preferenza disattiva) e C (F6.4, preferenza attiva). Tre contesti per condizione, ordine A/B/C ruotato, viewport 390×844, browser headless su Windows e input da puntatore. Il carico attivo usa lo stesso Worker di produzione con richieste ripetute e seed fisso. Per provare Orizzonte orbitale, il profilo di laboratorio riusa le griglie certificate dopo il completamento della collezione.

La misura DOM parte dal rilascio del puntatore (secondo rilascio nel doppio tap), dal movimento del drag o dal click di conferma. La colonna frame registra il secondo callback di animazione dopo la mutazione osservata e dopo la disponibilità dell’immagine. È una stima della prima presentazione della marcatura. La durata CSS rimane quella della tabella degli effetti. I dati includono mediana, p95, massimo, numerosità, primo campione e long task se esposti dal browser. I campioni di conferma e vittoria sono tre per singola condizione, perciò in quelle righe p95 e massimo coincidono.

Nel primo confronto C includeva l’animazione di comparsa della croce. Sul 10×10 con Worker inattivo e Il rifugio, WebKit ha registrato un p95 del trascinamento pari a 56/80/105 ms per A/B/C. La differenza già presente in B e la variabilità tra condizioni impediscono di attribuire tutto lo scarto all’effetto. Il beneficio ridotto sul touch ha comunque motivato l’esclusione di entrambe le transizioni della croce dalla build consegnata. [Misure esplorative](benchmark-esplorativo.jsonl)

Il confronto finale comprende 948 misure per configurazione e browser, 5.688 complessive. In C il benchmark ha rilevato un effetto ancora in corso al momento della preparazione di 180 doppi tap e 24 passaggi alla vittoria per browser. In Chromium 159.0.8154.6 l’aumento massimo del p95 visivo di C rispetto ad A è 2,8 ms e sono stati osservati zero long task. WebKit 27.2 su Windows non espone le voci long task. [Mediana, p95, massimo, numerosità e latenza DOM per tutte le condizioni](benchmark-abc.jsonl)

WebKit, griglia 10×10, Il rifugio, Worker inattivo. Valori frame in ms come mediana / p95 / massimo.

| Interazione | n per configurazione | A | B | C |
|---|---:|---:|---:|---:|
| Inserimento | 36 | 22 / 45 / 45 | 22 / 43 / 47 | 22 / 43 / 52 |
| Rimozione | 36 | 23 / 34 / 36 | 22,5 / 32 / 39 | 22 / 29 / 44 |
| Doppio tap | 27 | 44 / 58 / 60 | 42 / 59 / 62 | 43 / 57 / 58 |
| Trascinamento | 18 | 49 / 80 / 80 | 52,5 / 68 / 68 | 44,5 / 60 / 60 |
| Conferma Prova | 3 | 31 / 37 / 37 | 30 / 34 / 34 | 35 / 36 / 36 |
| Vittoria | 3 | 58 / 60 / 60 | 59 / 60 / 60 | 47 / 57 / 57 |

In WebKit le mediane di inserimento e rimozione sono rimaste entro 1 ms fra A e C. Il maggiore scarto positivo di p95 per il drag è stato sul 7×7, Il rifugio e Worker inattivo, 56/55/72 ms, con mediana 39,5/39/38,5 ms. Il precedente scarto del drag sul 10×10 non si è riprodotto nella build consegnata. I risultati WebKit dipendono anche dalla variabilità del proxy di frame.

La ripetizione mirata WebKit sul 10×10 a Worker attivo ha usato entrambe le ambientazioni e sette contesti per condizione (84 inserimenti, 84 rimozioni, 63 doppi tap, 42 drag, 7 conferme e 7 vittorie per configurazione e ambientazione). Comando `node scripts/benchmark-reactivity.js --f64 --worker-10 dist-regression/f64-baseline dist dist` con `PAWZZLE_REACTIVITY_RUNS=7` e `PAWZZLE_REACTIVITY_ENGINE=webkit`. Sul Rifugio il p95 della conferma è 48/54/50 ms e quello della vittoria è 59/66/61 ms. In Orizzonte orbitale sono rispettivamente 38/42/46 ms e 58/68/60 ms. Gli scarti di 20 ms del giro principale non si sono riprodotti. Sul Rifugio, per il doppio tap il p95 DOM è 3/3/3 ms, mentre il p95 del proxy di frame è 49/55/58 ms. La coda e la variabilità WebKit restano da confrontare con il touch su iPhone reale. I dati desktop sostengono il mantenimento dei sei effetti per il collaudo. [Ripetizione mirata](benchmark-webkit-10x10.jsonl)

## Collaudo su iPhone reale

- [ ] Annotare modello, versione iOS e modalità Safari o PWA installata. Provare entrambe le ambientazioni, griglie 7×7 e 10×10, riserva in preparazione e a riposo.
- [ ] Confrontare le build A, B e C. Provare tap singolo, rimozione, doppio tap, sequenze rapide e trascinamento nelle due modalità, inclusi passaggi sopra le marcature permanenti. Verificare che l’effetto precedente lasci rispondere subito il comando o la cella successiva e che la pagina non faccia zoom.
- [ ] Verificare impronta, rivelazione, sigilli, contorno rosso, cuore vuoto, medaglione e leggibilità senza effetti. Confrontare con i rilievi oggettivi nel [backlog di accessibilità](../backlog-accessibilita.md).
- [ ] In Prova creare ipotesi corrette ed errate, usare Undo e Annulla, quindi confermare più errori insieme. Verificare neutralità prima della conferma e feedback sulle sole vite e regioni interessate.
- [ ] Verificare geometria e comandi in gioco, vittoria e sconfitta. Al primo sblocco controllare pannello, comando immediato e sfondo scelto. Se la collezione è già completa, usare un profilo di collaudo separato oppure registrare N/A.
- [ ] Disattivare Microanimazioni nelle Impostazioni e riaprire offline. Riattivarle, attivare Riduci movimento di iOS e ripetere. Controllare ripristino delle marcature, esito e assenza di replay dopo riapertura, reset e cambio di sfondo.

## Peso della build di produzione

| Misura | F6.3 | F6.4 |
|---|---:|---:|
| Tutti i file in dist | 1.710.791 B | 1.713.130 B |
| JavaScript principale, gzip Vite | 93,77 kB | 94,19 kB |
| CSS principale, gzip Vite | 3,31 kB | 3,62 kB |
| Precache | 22 voci, 1.647,41 KiB | 22 voci, 1.649,70 KiB |

Le build B e C usano gli stessi file, con valori diversi della preferenza. Il totale cresce di 2.339 byte.

## Rilievi aperti

Il collaudo F6.3e su iPhone riguarda la ricompensa. Il collaudo F6.4 su iPhone ha confermato una reattività percepita invariata rispetto a F6.3. Restano registrati i rapporti di contrasto, il lieve divario rispetto al pre-restyling e il timeout occasionale della geometria WebKit a 1280×900. [Accessibilità](../backlog-accessibilita.md) · [Prestazioni](../backlog-prestazionale.md) · [Verifiche F6.3e](../f63/prossima-ricompensa.md)

## File della consegna

- Preferenza e schermate in `src/application/progression.ts`, `src/infrastructure/profile-storage.ts`, `src/presentation/App.tsx` e `src/presentation/Screens.tsx`.
- Feedback in `src/presentation/Game.tsx`, `Board.tsx`, `RegionMedals.tsx`, `Collection.tsx` e `style.css`.
- Verifiche in `tests/e2e/microanimations.spec.ts` e `scripts/benchmark-reactivity.js`. Misure e checklist in `docs/f64/`, con riferimenti in strategia di test e roadmap.

## Collaudo e chiusura F6.4

Il committente ha registrato **21 PASS su 22, 0 FAIL, 1 N/A e 0 non verificati** su iPhone reale. Ha verificato disattivazione, riattivazione, persistenza della preferenza e rispetto di Riduci movimento di iOS. L’animazione di sblocco dell’ambientazione è N/A su iPhone perché la collezione era completa. La prova automatizzata della decima vittoria su Chromium e WebKit verifica l’animazione della ricompensa, la posizione di Osserva e l’assenza di ripetizione.

La reattività percepita è invariata rispetto a F6.3. Il committente giudica gradevoli e poco percepibili le sei animazioni e le approva con intensità e durate attuali. Inserimento e rimozione delle croci restano istantanei. Build, Foundation e deploy del commit `0c8cd02` sono passati. [Pipeline F6.4](https://github.com/Pithagoras/pawzzle/actions/runs/48582834774)
