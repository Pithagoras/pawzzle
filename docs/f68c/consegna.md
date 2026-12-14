# F6.8c · Suggerimento logico sul tabellone

Per la review grafica e funzionale di Alberto e ChatGPT. Baseline pulita su main `f5b34b1`, riferimento locale origin/main `c73a0ce`, esperimento `af59aa5`. Implementazione e test in `65fe86a`. Nessun push o deploy.

## Cosa cambia

Dopo la conferma, il gioco conserva intestazione, vite, griglia e medaglioni. «Suggerimento logico» sostituisce i tre comandi con due frasi e «Ho capito». Il riquadro usa carta avorio, inchiostro bruno, bottone oro, Nunito Sans e bordi arrotondati. Sotto 360 px il pulsante occupa una riga intera. Il tabellone rimane montato. La consultazione blocca Home e celle, interrompe il gesto pendente e lascia scorrere la pagina. Il pulsante riceve il focus senza scorrimento e ha come descrizione anche le coordinate delle azioni. Alla chiusura il focus torna ad Aiuto e si ripristinano i comandi. L’eventuale aggiornamento torna disponibile nello stesso momento.

Eliminati il vecchio layout, la legenda separata, i modelli estesi, «Spiegazione completa», la paginazione della prova e gli stili associati. Il pannello riceve soltanto `HintSuggestion`, dimensione e callback di chiusura. La traccia interna resta disponibile per certificazione e test. Invariati [selettore e precedenza](../f68b/consegna.md) T2 → T1 → T3/T4 → T5 → T6 → T7, algoritmi, politica D, palette inclusa ardesia, gesture ordinarie, contabilità, profilo, protezione concorrente e PWA. Generazione 11 attiva e consumo disattivato.

## Galleria di review

Catture a pagina intera di Chromium con i componenti effettivi Scene, Game, Board, RegionMedals e LogicalHintPanel. L’ingresso di regressione inizializza la partita e la risposta certificata con dati di test, senza scrivere un profilo. Il numero di livello dei campioni è illustrativo. La suite separata attraversa anche acquisto e salvataggio reali. Su 320×568 la parte inferiore della cattura richiede uno scorrimento.

| Schermata | Stato e punto da osservare |
| --- | --- |
| [T1 · 390×844](T1.png) | LEVEL_002-5 con impronta rivelata e un errore. Quattro esclusioni nella riga 6, due già rappresentate |
| [T2 · 360×800](T2.png) | legacy-LEVEL_001-0, regione di una sola cella |
| [T2 con X · 390×844](T2-X.png) | LEVEL_001-1, impronta di appoggio, X nel cerchio e X estranea |
| [T3 parziale · 390×844](T3.png) | A54-0 con sei delle otto esclusioni segnate. Restano riga 9 e 10 della colonna 10 |
| [T3 su 11×11 · 320×568](T3-11.png) | D58-0, nove esclusioni, pulsante sotto il testo |
| [T4 · 414×848](T4.png) | LEVEL_005-9, X tra le premesse, quattro alternative in colonna 4 |
| [T5 · 1280×900](T5.png) | LEVEL_005-17, due celle adiacenti a entrambe le alternative |
| [T6 coppia · 430×932](T6-coppia.png) | LEVEL_007-7, due regioni occupano due righe |
| [T6 tripla · 390×844](T6-tripla.png) | A55-7, tre righe occupano tre regioni |
| [T7 diretta · 390×844](T7-diretta.png) | LEVEL_001-0, prova isolata del motore descritta sotto |
| [T7 indiretta · 390×844](T7-indiretta.png) | A64-15, sedici passaggi interni e riga 6 senza candidati |

Il tratteggio indica premesse, eventuale impronta di appoggio o celle del conflitto ipotetico. Quattro angoli indicano le candidate. Le sole azioni residue hanno bordo continuo con filetto avorio, quadrato per escludere e cerchio per collocare. Questo segno prevale se l’azione coincide con la candidata unica o l’ipotesi. Le esclusioni già presenti restano a tinta piena senza cornice. Si attenua al 65% solo il fondo delle celle estranee. Nessun simbolo aggiunto sopra X, errori o impronte. Nessuna verifica della soluzione per segnalare o correggere X.

## Testi e prove

La seconda frase è «Escludi la cella incorniciata», «Escludi le celle incorniciate» o «Metti l’impronta nel cerchio», salvo T5. Le linee sono numerate da 1. Le regioni sono identificate visivamente.

| Tecnica | Esempio del testo effettivo |
| --- | --- |
| T1 | C’è già un’impronta nella riga 6. Escludi le celle incorniciate. Per il solo contatto si usa «La cella tocca l’impronta tratteggiata» o «Le celle toccano l’impronta tratteggiata». |
| T2 | Nella regione indicata, grazie all’impronta tratteggiata, resta un solo posto. Metti l’impronta nel cerchio. L’inciso compare soltanto con appoggio diretto. |
| T3 | Il gatto di questa regione deve stare nella colonna 10. Escludi le celle incorniciate. |
| T4 | Il gatto della colonna 4 deve stare nella regione indicata dagli angoli. Escludi le celle incorniciate. |
| T5 | Le celle incorniciate toccano tutte le posizioni possibili nella regione indicata. Escludile. Al singolare «La cella incorniciata tocca… Escludila». |
| T6 | I gatti delle tre righe indicate dagli angoli devono occupare tre regioni. Escludi le celle incorniciate. Il numero e i due tipi di unità derivano da sourceUnitCount e units. |
| T7 diretta | Senza un’impronta qui, la regione indicata resterebbe senza candidati. Metti l’impronta nel cerchio. |
| T7 indiretta | Con un’impronta qui, dopo altre deduzioni la riga 6 resterebbe senza candidati. Escludi la cella incorniciata. |

Tutte le sette T7 del [corpus](../f68b/misure.json) sono indirette. A55-17/18/19 escludono rispettivamente le celle 3/4/5 a indice zero dopo 8/4/2 passi, A55-23 conferma la 13 dopo 2. Il conflitto riguarda la riga 3. A64-13/14 escludono 0/1 dopo 15 passi ciascuna e A64-15 conferma 2 dopo 16. Il conflitto riguarda la riga 6. «Con» introduce l’ipotesi di collocazione, «Senza» quella di esclusione. La conseguenza opposta è l’azione. Gli altri conflitti previsti, impronte a contatto o doppie nella stessa unità, hanno modelli propri ma nessuna occorrenza fra queste sette prove.

La T7 diretta è ottenuta in test con `nextDeduction` abilitando solo T7 e verificando traccia vuota e conclusione identica alla T2 selezionata normalmente. La fixture proietta la prova nel contratto per esercitare la UI. Nessuna modifica alla precedenza. Le sintesi lunghe espongono il risultato ipotetico e non spiegano come si esaurisca la riga. È il principale punto da valutare con i giocatori.

## Geometria e ciclo di vita

Matrice di 36 combinazioni per motore. Un esempio per ciascuna dimensione 6–11 a 320×568, 360×800, 390×844, 414×848, 430×932 e 1280×900, più cinque esempi mirati per motore. Non è il prodotto cartesiano di ogni tecnica per ogni taglia. Confrontati scrollY e rettangoli di header, modalità con vite, griglia e medaglioni prima, durante e dopo, a parità di scorrimento. Controllati anche larghezza documento, separazione dal blocco regioni, visibilità almeno al 99% dopo scorrimento, altezza del pulsante di almeno 44 px e ricezione del tocco in quattro punti interni. Confrontati gli asset delle marcature, tutte le celle disabilitate e ogni ruolo rispetto alla risposta, poi il ripristino.

- Primo giro di hints.spec, 20/22. L’asserzione aggiunta confrontava la posizione iniziale con quella successiva allo scorrimento di Playwright per cliccare Aiuto. A 320 px la Y su WebKit passava da 161 a 140. Ora il confronto nel flusso reale parte immediatamente prima della conferma. La matrice usa clic DOM senza scorrimento implicito, misura anche prima di Aiuto e riporta la pagina alla posizione iniziale dopo la verifica di raggiungibilità.
- Giro integrato, 42/44. In due T7 WebKit il controllo di intersezione segnalava visibilità parziale pur con coordinate interne. Ripetendo solo lo scorrimento centrale sono rimasti due fallimenti. Impostando il viewport dell’esempio prima della navigazione e controllando anche i quattro punti, 24/24 nei casi mirati di layout e sospensione, inclusa la soglia originaria. Controllata anche la cattura WebKit. La causa interna della discordanza resta indeterminata.
- Prova aggiuntiva sulla build ordinaria con pagina già scorsa, 320×568, caratteri radice 20 px, margini simulati superiore 34 px e inferiore 24 px. In entrambi i motori prima e dopo l’apertura x 12, y 141, larghezza 296, altezza 296,047, scrollY 42. Dopo lo scorrimento per toccare «Ho capito», scrollY 82 e y 101. La posizione nel documento resta identica. La chiusura lascia lo scorrimento naturale entro i limiti della pagina ordinaria.
- Evento sintetico pagehide e pageshow, Home dopo chiusura, riapertura gratuita, ricarica offline, Prova e invalidazione, conflitto da scrittura esterna con pannello aperto. L’avviso prevale e il valore esterno resta identico. Nessuna simulazione equivale a sospendere una PWA installata su telefono.

## Controlli ripetibili

| Comando o scenario | Esito |
| --- | --- |
| Copia LF dell’indice, `npm ci --no-audit`, `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit`, `npm run build` | Superati. Audit separato con le sole eccezioni moderate già ammesse per glob, minimatch, vite-plugin-pwa e workbox-build. Precache di produzione 30 risorse |
| `npm run test` | 262/262, 25 file. Invariate le asserzioni del selettore, aggiunta verifica testuale dei 633 stati più 55 legacy |
| `npm run test:e2e -- --workers=2 --reporter=list` | Chromium e WebKit, 411 superati su 412 in 8,2 minuti. Nessun fallimento. Un solo skip preesistente per il drag touch via CDP su WebKit. Inclusi i sei aggiornamenti opzionali da F6.7 e c73a0ce |
| Copia isolata con HINT_CONSUMPTION_ENABLED true e porte separate | Build riuscita. Vitest su hints, logical-hint e hint-text 20/20. Playwright su hints.spec con un worker 24/24 |
| Test opzionale aggiunto durante Foundation, eseguito separatamente con PAWZZLE_PAID_HINTS sulla build isolata | 2/2. Aggiornamento in attesa durante l’aiuto, attivazione dopo chiusura, riapertura offline con consumo attivo, gioco e contatori preservati. Rieseguiti build con typecheck, lint e formato del file |

Per rigenerare le catture impostare PAWZZLE_HINT_SCREENSHOTS alla directory di destinazione e lanciare `npm run test:e2e -- hint-layout.spec.ts --project=chromium` dopo la build. Le due baseline opzionali della suite completa sono PAWZZLE_PREVIOUS_HINTS (c73a0ce) e PAWZZLE_F67_BASELINE (F6.7). Nessun cambiamento alle build pubblicate.

## File e raccomandazione

- In src/presentation, Game.tsx e Board.tsx conservano la griglia, LogicalHintPanel.tsx e style.css gestiscono box, testi e segni.
- In tests, e2e/hint-layout.spec.ts, e2e/hints.spec.ts, e2e/pwa-update.spec.ts, fixtures/regression-entry.tsx e unit/hint-text.test.ts.
- In docs, RF63 in 02-functional-requirements.md sostituisce la vecchia richiesta di navigazione. 04-puzzle-engine.md distingue la descrizione storica. Questa cartella contiene il rapporto e undici PNG.

Sottoporre a review prima di autorizzare F6.8d. Su iPhone e Android reali restano da valutare leggibilità delle X dentro il cerchio, distinzione tra angoli e tratteggio sulla tripla e su 11×11, comprensione del salto logico nelle tre T7 lunghe, scorrimento e ritorno al gioco. Nessuna verifica fisica in questa fase. F6.8d non avviata.
