# Pawzzle · Consegna F6.3

F6.3 attende review e collaudo del committente. Implementazione e test nel commit `d200a2c`. Baseline applicativa `9fa6364`. Riferimento visivo [tavola F6.1 approvata](../f61/mockups.html).

Il collaudo aveva richiesto una rifinitura del layout. F6.3a ha ottenuto 10/10 PASS su iPhone reale. Rimane aperto il riscontro sulla distribuzione verticale F6.3b. [Rifinitura F6.3a](layout.md) · [Distribuzione verticale F6.3b](distribuzione-verticale.md)

## Piano seguito

1. Integrare il manifesto v1, le due scene e le due miniature WebP già approvate. Verificare che gli asset e il manifesto coincidano con la consegna F6.1.
2. Derivare disponibilità e ricompense dalla progressione esistente. Persistire solo l’identificativo scelto. Conservare il profilo e offrire un fallback in caso di ID o risorsa indisponibile.
3. Integrare Home, Collezione, anteprima integrale e avviso facoltativo di sblocco. Preservare geometria e comandi di F6.2a.
4. Precaricare il catalogo con Workbox e verificare prima installazione, aggiornamento, uso offline e revisione simulata del manifesto.
5. Confrontare le build di produzione per reattività, peso e costi di apertura delle nuove schermate. Eseguire Foundation e regressioni mirate.

## Componenti, asset e profilo

| Area | Integrazione |
|---|---|
| Catalogo | `public/backgrounds-manifest.json` riprende la versione 1 approvata. Il rifugio è disponibile da subito e Orizzonte orbitale dopo 10 livelli completati. Ogni voce conserva ID, titolo, famiglia, descrizione, soglia, percorsi, dimensioni, revisione e testo alternativo. `src/data/backgrounds.ts` usa il manifesto come fonte della build. |
| Illustrazioni | `public/art/backgrounds` contiene le due scene 941×1672 e le miniature 300×533 approvate. Quattro WebP, 1.188.410 byte. I PNG delle illustrazioni restano fuori dalla distribuzione. |
| Home e gioco | `App`, `Home`, `Scene` e CSS integrano lo sfondo fisso con cover centrato e superfici avorio opache. Il medesimo nodo immagine sopravvive al passaggio da Home alla partita e ai gesti. Solo la griglia e gli elementi funzionali ricevono aggiornamenti durante il gioco. |
| Collezione e anteprima | `Collection` mostra due carte, miniature, stato e conteggio. Le miniature bloccate sono attenuate come nella tavola. `Preview` mostra l’intera scena con contain, titolo, descrizione, link alla piena risoluzione e scelta esplicita. |
| Vittoria | `Rewards` annuncia «Nuovo sfondo sbloccato!» con miniatura e «Osserva». Il riquadro è sotto i comandi e fuori dalla schermata di gioco compatta. L’avviso vive nella sessione UI della vittoria, viene consumato aprendo l’anteprima e non ricompare dopo ricarica. |
| Persistenza | Un campo opzionale `backgroundId` nel profilo esistente. Stesse versioni di schema e stessa chiave. Il reset del tentativo conserva il campo. Il reset del profilo torna alla disponibilità iniziale e allo sfondo predefinito. |
| Fallback | Un ID sconosciuto o bloccato resta salvato e il gioco usa Il rifugio. Se la scena è indisponibile si vede la superficie neutra. L’anteprima informa dell’errore e disabilita la scelta. Una scrittura fallita conserva la selezione precedente. |

Lo sblocco usa il numero totale dei livelli completati, senza un inventario persistito o un flag per la notifica. Per estendere il catalogo basta aggiornare il manifesto e aggiungere i derivati WebP nelle cartelle pubbliche. Il gatto nascosto resta un dettaglio dell’opera.

## Cache e aggiornamenti

Workbox include in precache il manifesto F6.3 e le quattro risorse WebP insieme alla shell. Il codice della build importa il manifesto della stessa revisione. Il file pubblico è consultabile anche offline. Installazione e aggiornamento usano il ciclo di vita PWA esistente. La disponibilità offline segue la preparazione del precache e la permanenza della cache del browser. Un’installazione con cache rimossa o incompleta può ricadere nella superficie neutra se la shell è ancora disponibile.

## Peso e prestazioni

| Misura | F6.2a | F6.3 |
|---|---:|---:|
| Build completa | 510.771 byte | 1.708.739 byte |
| Precache Workbox | 477,10 KiB / 17 voci | 1.645,41 KiB / 22 voci |
| Scene e miniature | — | 1.188.410 byte |

La build cresce di 1.197.968 byte. SHA-256 dei quattro WebP uguali agli originali approvati F6.1. Il bundle del Worker ha lo stesso SHA-256 in entrambe le build.

### Gameplay a caldo

`node scripts/benchmark-reactivity.js dist-regression/f63-baseline dist` confronta le build di produzione in una viewport 390×844, ordine ruotato, tre contesti per condizione. Chromium 159.0.8154.6 e WebKit 27.2 su Windows. Il test usa i puzzle 7×7 e 10×10 del catalogo reale, persistenza attiva e carico procedurale controllato sul Worker. Misura dall’evento del puntatore fino al secondo callback di animazione, con immagine disponibile. La metrica è un proxy della presentazione a schermo. La misura del DOM e i primi utilizzi delle marcature sono separati nei dati. [Misure complete](reattivita-misure.jsonl)

Ogni cella indica mediana / p95 / massimo in ms, dopo il primo gesto per contesto.

| Browser | Griglia | Worker | Gesto | N | F6.2a | F6.3 |
|---|---|---|---|---:|---:|---:|
| Chromium | 7×7 | Inattivo | Inserisci croce | 33 | 29,9 / 31,0 / 32,2 | 29,8 / 31,0 / 31,9 |
| Chromium | 7×7 | Inattivo | Rimuovi croce | 33 | 29,9 / 31,0 / 31,3 | 30,2 / 31,5 / 31,7 |
| Chromium | 7×7 | Inattivo | Doppio tap | 15 | 28,4 / 29,4 / 29,4 | 28,5 / 30,2 / 30,2 |
| Chromium | 7×7 | Inattivo | Trascinamento | 15 | 33,4 / 35,1 / 35,1 | 33,6 / 34,5 / 34,5 |
| Chromium | 7×7 | Attivo | Inserisci croce | 33 | 30,1 / 31,4 / 31,5 | 29,9 / 31,4 / 31,5 |
| Chromium | 7×7 | Attivo | Rimuovi croce | 33 | 29,8 / 32,2 / 32,5 | 30,5 / 31,9 / 32,8 |
| Chromium | 7×7 | Attivo | Doppio tap | 15 | 28,8 / 29,7 / 29,7 | 28,6 / 30,1 / 30,1 |
| Chromium | 7×7 | Attivo | Trascinamento | 15 | 33,6 / 35,1 / 35,1 | 33,0 / 34,8 / 34,8 |
| Chromium | 10×10 | Inattivo | Inserisci croce | 33 | 30,1 / 30,9 / 31,0 | 29,9 / 30,9 / 31,3 |
| Chromium | 10×10 | Inattivo | Rimuovi croce | 33 | 30,1 / 30,9 / 31,2 | 30,0 / 31,1 / 31,2 |
| Chromium | 10×10 | Inattivo | Doppio tap | 24 | 28,4 / 29,4 / 30,0 | 28,1 / 29,6 / 29,9 |
| Chromium | 10×10 | Inattivo | Trascinamento | 15 | 33,0 / 34,7 / 34,7 | 33,8 / 35,1 / 35,1 |
| Chromium | 10×10 | Attivo | Inserisci croce | 33 | 30,2 / 30,9 / 31,3 | 30,0 / 31,2 / 31,4 |
| Chromium | 10×10 | Attivo | Rimuovi croce | 33 | 30,1 / 31,4 / 31,6 | 29,9 / 31,8 / 32,0 |
| Chromium | 10×10 | Attivo | Doppio tap | 24 | 28,0 / 29,8 / 30,2 | 28,2 / 30,1 / 30,2 |
| Chromium | 10×10 | Attivo | Trascinamento | 15 | 33,6 / 35,2 / 35,2 | 33,6 / 34,6 / 34,6 |
| WebKit | 7×7 | Inattivo | Inserisci croce | 33 | 24,0 / 26,0 / 26,0 | 24,0 / 26,0 / 26,0 |
| WebKit | 7×7 | Inattivo | Rimuovi croce | 33 | 25,0 / 26,0 / 26,0 | 25,0 / 26,0 / 26,0 |
| WebKit | 7×7 | Inattivo | Doppio tap | 15 | 19,0 / 20,0 / 20,0 | 19,0 / 20,0 / 20,0 |
| WebKit | 7×7 | Inattivo | Trascinamento | 15 | 29,0 / 55,0 / 55,0 | 38,0 / 44,0 / 44,0 |
| WebKit | 7×7 | Attivo | Inserisci croce | 33 | 22,0 / 28,0 / 37,0 | 22,0 / 32,0 / 34,0 |
| WebKit | 7×7 | Attivo | Rimuovi croce | 33 | 23,0 / 24,0 / 26,0 | 22,0 / 29,0 / 38,0 |
| WebKit | 7×7 | Attivo | Doppio tap | 15 | 17,0 / 30,0 / 30,0 | 29,0 / 39,0 / 39,0 |
| WebKit | 7×7 | Attivo | Trascinamento | 15 | 32,0 / 57,0 / 57,0 | 37,0 / 70,0 / 70,0 |
| WebKit | 10×10 | Inattivo | Inserisci croce | 33 | 24,0 / 25,0 / 26,0 | 24,0 / 26,0 / 26,0 |
| WebKit | 10×10 | Inattivo | Rimuovi croce | 33 | 24,0 / 25,0 / 26,0 | 24,0 / 26,0 / 28,0 |
| WebKit | 10×10 | Inattivo | Doppio tap | 24 | 18,0 / 28,0 / 30,0 | 17,5 / 19,0 / 29,0 |
| WebKit | 10×10 | Inattivo | Trascinamento | 15 | 38,0 / 51,0 / 51,0 | 37,0 / 71,0 / 71,0 |
| WebKit | 10×10 | Attivo | Inserisci croce | 33 | 21,0 / 28,0 / 42,0 | 22,0 / 29,0 / 36,0 |
| WebKit | 10×10 | Attivo | Rimuovi croce | 33 | 21,0 / 24,0 / 24,0 | 22,0 / 24,0 / 25,0 |
| WebKit | 10×10 | Attivo | Doppio tap | 24 | 28,5 / 33,0 / 33,0 | 27,5 / 37,0 / 39,0 |
| WebKit | 10×10 | Attivo | Trascinamento | 15 | 36,0 / 65,0 / 65,0 | 37,0 / 69,0 / 69,0 |

Chromium registra scarti di p95 entro 0,8 ms e zero long task. WebKit per Windows non espone le voci long task. La durata del frame WebKit è più variabile. Il primo confronto ha mostrato su 7×7 con Worker attivo un p95 del doppio tap da 30 a 39 ms e del drag da 57 a 70 ms. Su 10×10 inattivo il p95 del drag passa da 51 a 71 ms. Le verifiche desktop non sostituiscono il collaudo di touch, memoria e risposta percepita su iPhone.

Una ripetizione mirata WebKit 7×7 con Worker attivo, cinque contesti per build, conferma lo scarto in coda di alcuni tap. Il drag mostra lo stesso p95. La ripetizione usa lo stesso script, limitato a WebKit, griglia 7×7 e condizione sotto carico.

| Gesto | N per build | F6.2a mediana / p95 / massimo | F6.3 mediana / p95 / massimo |
|---|---:|---:|---:|
| Inserisci croce | 55 | 22 / 25 / 25 ms | 22 / 34 / 42 ms |
| Rimuovi croce | 55 | 22 / 25 / 25 ms | 21 / 25 / 26 ms |
| Doppio tap | 25 | 20 / 29 / 29 ms | 27 / 38 / 43 ms |
| Trascinamento | 25 | 34 / 53 / 54 ms | 36 / 53 / 55 ms |

Il rilievo resta aperto per il collaudo F6.3 su iPhone. Questi dati misurano il comportamento complessivo del browser desktop e non isolano la causa dello scarto.

In tutti i campioni F6.3, il nodo del fondale è rimasto collegato alla pagina e le voci di rete della scena non sono aumentate durante i gesti. Una traccia Chromium separata dopo il caricamento, con 20 tap, doppio tap e drag, ha rilevato eventi di gestione della cache immagini, senza un evento di decodifica della scena attribuibile alle gesture in quella finestra. Il browser gestisce la propria cache di decodifica. Il codice non esegue richieste o decodifiche della scena nel percorso delle gesture.

### Caricamento e navigazione F6.3

`node scripts/benchmark-collection.js` usa sette contesti nuovi per browser, rete locale e service worker bloccato per misurare il primo caricamento. I tempi includono l’azione Playwright, decodifica delle immagini presenti e attesa di frame. Le schermate Collezione e Anteprima e la scelta dello sfondo sono nuove in F6.3.

| Operazione | Chromium mediana / p95 / massimo | WebKit mediana / p95 / massimo |
|---|---:|---:|
| Prima Home con Il rifugio | 175,7 / 218,5 / 218,5 ms | 229,7 / 255,9 / 255,9 ms |
| Apertura Collezione e miniature | 82,8 / 84,2 / 84,2 ms | 103,0 / 159,6 / 159,6 ms |
| Prima anteprima Orizzonte orbitale | 100,6 / 101,4 / 101,4 ms | 123,2 / 218,8 / 218,8 ms |
| Conferma selezione | 66,5 / 68,0 / 68,0 ms | 87,4 / 153,5 / 153,5 ms |
| Ritorno a Home con la scena selezionata | 61,4 / 63,2 / 63,2 ms | 66,7 / 85,0 / 85,0 ms |

## Foundation, regressioni e aggiornamento

| Controllo | Esito |
|---|---|
| `npm run lint`, `npm run format:check`, `npm run typecheck` | PASS |
| `npm run audit` e `npm audit --omit=dev` | Gate superato con le sole eccezioni moderate già approvate. Zero vulnerabilità nel perimetro di produzione. `npm ls glob --all` e `npm explain glob` confermano la catena già autorizzata. |
| `npm test` | 227 PASS |
| `npm run build` | PASS, 24 file distribuiti e 22 voci in precache. |
| `npm run test:e2e -- --workers=1` | 163 PASS, uno skip previsto del drag touch via CDP su WebKit. |

La regressione usa `PLAYWRIGHT_BROWSERS_PATH=0`, `PAWZZLE_F62_BASELINE=dist-regression/f62-baseline` e `PAWZZLE_F63_BASELINE=dist-regression/f63-baseline`. La build F6.2a è stata compilata prima delle modifiche con `npx vite build --outDir dist-regression/f63-baseline`.

- `collection.spec.ts` ha superato 20 esecuzioni su Chromium e WebKit. Copre profili nuovi e precedenti con 9, 10 e 11 completamenti, vittoria e sblocco offline, assenza di duplicati, selezione, anteprima, scrittura fallita, entrambi i reset, fallback e progressione dopo il completamento della collezione.
- La matrice esistente conferma 6×6–10×10 alle viewport 320×568, 390×844, 430×932 e 1280×900. La matrice nuova confronta il 6×6 legacy con le due immagini sostituite sulla stessa scena di gioco, poiché un profilo legacy del primo livello non può già avere il livello 10 completato. Sul livello 1 della build di produzione, quota verticale, larghezza e coordinata orizzontale coincidono con F6.2a in tutte le viewport su entrambi i browser.
- `pwa-update.spec.ts` passa su entrambi i browser da F6.2a a F6.3, verifica la selezione offline e applica una seconda revisione simulata. La versione e il titolo revisionati del manifesto sono visibili offline, con lo stesso ID selezionato e la progressione preservata. Continuano a passare i casi di aggiornamento con Prova, Undo e suggerimento acquistato.
- I test della prima installazione scaricano il precache, interrompono la rete e decodificano tutte e quattro le immagini. Il percorso di errore media è esercitato separatamente senza cache. Il flusso di partita rimane disponibile.

## Checklist su iPhone reale

- [ ] Installare e aprire prima online, poi riaprire offline. Controllare miniature, anteprime complete, peso del precache e disponibilità di entrambe le scene.
- [ ] Aggiornare un’installazione F6.2a con progressi e partita salvata. Verificare profilo, riserva, Prova e Undo, sblocco retroattivo e selezione dopo riapertura.
- [ ] Completare il livello 10 offline. Controllare la ricompensa una volta, aprire facoltativamente l’anteprima e tornare alla vittoria con tabellone, marcature, statistiche e comandi accessibili. Lo sfondo resta quello scelto fino a una nuova scelta esplicita.
- [ ] Confrontare Il rifugio e Orizzonte orbitale su Home e gioco. Controllare posizione e dimensioni della griglia, medaglioni, comandi, modalità Prova e leggibilità delle marcature. I rapporti di contrasto già registrati restano aperti. [Backlog di accessibilità](../backlog-accessibilita.md)
- [ ] Ripetere tap, doppio tap e drag a freddo e a caldo, anche con riserva in preparazione. Registrare modello, versione iOS, modalità PWA, tempi percepiti ed eventuali ritardi o pressione di memoria. [Backlog prestazionale](../backlog-prestazionale.md)
