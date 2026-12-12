# F6.7c · Rifiniture post-collaudo

Il collaudo F6.7 su iPhone reale ha registrato **14 PASS e 2 FAIL**, senza regressioni percepite nella reattività. Il committente ha approvato l’onda, la sua intensità, l’abbinamento con il jingle e la selezione diretta. Ha chiesto di rallentare l’onda, correggere gli effetti al riavvio e rendere esplicito il ritorno dall’anteprima. Il ricollaudo è riportato nel [verbale di chiusura](#chiusura-f67).

## Onda e riavvio

La pulsazione ora dura **240 ms per cella**, con **460 ms** di propagazione normalizzata. La durata nominale totale è **700 ms** e i picchi restano **+9% di luminosità** e **+10% di saturazione**. L’inizio di un gesto sul tabellone interrompe l’onda. Il jingle mantiene durata e preferenza indipendenti.

La baseline `7b36d26` avviava il jingle dal percorso del nuovo tentativo e da un secondo percorso di reset. Il riavvio in partita chiudeva una conferma nativa e azzerava la partita all’interno dello stesso componente Game. L’onda usava un flag locale e rimontava soltanto la plancia. Con dieci conferme consecutive su desktop, Chromium e WebKit hanno entrambi registrato dieci avvii CSS. Il ricollaudo su iPhone ha confermato il ripristino degli effetti dopo il riavvio. La conferma ora usa un dialogo interno e il reset passa dallo stesso ingresso dei nuovi tentativi. Ogni tentativo creato rimonta Game con una nuova chiave, così il browser riceve una nuova animazione anche quando la precedente è ancora attiva. Annullare la conferma conserva il tentativo e i relativi effetti.

Il difetto audio è riproducibile separatamente. Una notifica `interrupted` consegnata durante `resume()` causava la cancellazione della richiesta di jingle appena creata. Su baseline il test strumentato ha contato cinque avvii audio invece di sei, in entrambi i motori e anche con l’onda disattivata. Il gestore delle transizioni del contesto ora ferma le sorgenti senza consumare la richiesta del tentativo corrente. La ripresa riuscita può eseguire una sola volta la richiesta ancora valida. Il riavvio sostituisce la richiesta e ferma le sorgenti precedenti. Il cambio pagina e la disattivazione audio continuano a cancellare anche le richieste pendenti. Restano gli stessi WAV, la stessa finestra di validità audio e le stesse priorità.

I conteggi dei jingle misurano le chiamate strumentate. Il ricollaudo su iPhone ha confermato il comportamento del jingle anche nei riavvii ravvicinati.

## Anteprima della Collezione

In F6.7 il controllo «Indietro» era presente e funzionante. Il testo generico ometteva la destinazione e il controllo scorreva con il contenuto. A 320×568, dopo lo scorrimento il suo bordo superiore passava da 24 px a −106 px e il pulsante usciva interamente dalla vista. Ora la freccia con etichetta **Torna alla Collezione** resta in alto a sinistra, fuori dall’area di scorrimento. Ha un’area interattiva di almeno 44×44 CSS px. L’anteprima conserva la scelta esplicita, il ritorno conserva lo sfondo attivo e l’accesso da una ricompensa torna al risultato.

[Screenshot dell’anteprima](anteprima.png)

## Benchmark mirato

Confronto fra build di produzione `7b36d26` e F6.7c, Chromium e WebKit headless su Windows, a 390×844 con audio e microanimazioni attivi. Sei contesti nuovi per motore, griglia, gesto e build, in ordine alternato. Per i gesti si misura dall’evento rilevante alla mutazione DOM e a un proxy visivo a due frame. Il drag tardivo è iniziato dopo una pausa di 600 ms, computata dopo la misura di apertura e il posizionamento del puntatore. Il log registra se il gesto ha incontrato l’onda. [192 campioni grezzi](benchmark.json)

Valori in ms, nell’ordine **mediana / p95 / massimo**. Con sei campioni il p95 coincide con il massimo.

| Motore | Griglia | Gesto | n per build | DOM F6.7 | DOM F6.7c | Frame F6.7 | Frame F6.7c | Onda F6.7 / F6.7c |
| --- | ---: | --- | ---: | --- | --- | --- | --- | --- |
| Chromium | 7×7 | Tap | 6 | 1.3 / 1.4 / 1.4 | 1.4 / 1.6 / 1.6 | 19.5 / 26.6 / 26.6 | 19.8 / 24.4 / 24.4 | 6 / 6 |
| Chromium | 7×7 | Doppio tap | 6 | 1.0 / 1.3 / 1.3 | 1.1 / 1.9 / 1.9 | 27.5 / 31.5 / 31.5 | 21.7 / 30.9 / 30.9 | 6 / 6 |
| Chromium | 7×7 | Drag iniziale | 6 | 3.0 / 3.7 / 3.7 | 3.5 / 4.2 / 4.2 | 32.7 / 34.4 / 34.4 | 33.4 / 34.0 / 34.0 | 6 / 6 |
| Chromium | 7×7 | Drag tardivo | 6 | 2.8 / 3.4 / 3.4 | 2.2 / 3.3 / 3.3 | 33.1 / 34.2 / 34.2 | 33.1 / 34.3 / 34.3 | 0 / 5 |
| Chromium | 10×10 | Tap | 6 | 1.5 / 1.8 / 1.8 | 1.4 / 1.6 / 1.6 | 20.4 / 24.6 / 24.6 | 24.8 / 28.5 / 28.5 | 6 / 6 |
| Chromium | 10×10 | Doppio tap | 6 | 1.1 / 1.4 / 1.4 | 1.2 / 1.7 / 1.7 | 19.9 / 29.4 / 29.4 | 22.9 / 27.7 / 27.7 | 6 / 6 |
| Chromium | 10×10 | Drag iniziale | 6 | 3.9 / 4.9 / 4.9 | 3.9 / 5.7 / 5.7 | 33.4 / 33.8 / 33.8 | 33.4 / 34.1 / 34.1 | 6 / 6 |
| Chromium | 10×10 | Drag tardivo | 6 | 2.8 / 3.4 / 3.4 | 3.1 / 4.1 / 4.1 | 33.2 / 33.7 / 33.7 | 33.3 / 34.6 / 34.6 | 0 / 6 |
| WebKit | 7×7 | Tap | 6 | 2.0 / 3.0 / 3.0 | 3.0 / 4.0 / 4.0 | 29.0 / 39.0 / 39.0 | 30.0 / 40.0 / 40.0 | 6 / 6 |
| WebKit | 7×7 | Doppio tap | 6 | 2.0 / 3.0 / 3.0 | 2.5 / 3.0 / 3.0 | 38.5 / 55.0 / 55.0 | 32.0 / 47.0 / 47.0 | 6 / 6 |
| WebKit | 7×7 | Drag iniziale | 6 | 7.5 / 9.0 / 9.0 | 7.0 / 9.0 / 9.0 | 39.5 / 48.0 / 48.0 | 32.0 / 63.0 / 63.0 | 6 / 6 |
| WebKit | 7×7 | Drag tardivo | 6 | 5.5 / 11.0 / 11.0 | 6.0 / 8.0 / 8.0 | 45.5 / 83.0 / 83.0 | 31.5 / 56.0 / 56.0 | 0 / 2 |
| WebKit | 10×10 | Tap | 6 | 3.0 / 4.0 / 4.0 | 3.0 / 3.0 / 3.0 | 34.0 / 51.0 / 51.0 | 36.5 / 51.0 / 51.0 | 6 / 6 |
| WebKit | 10×10 | Doppio tap | 6 | 2.5 / 4.0 / 4.0 | 3.5 / 4.0 / 4.0 | 45.5 / 53.0 / 53.0 | 52.0 / 58.0 / 58.0 | 6 / 6 |
| WebKit | 10×10 | Drag iniziale | 6 | 7.5 / 10.0 / 10.0 | 7.5 / 11.0 / 11.0 | 42.0 / 47.0 / 47.0 | 43.0 / 78.0 / 78.0 | 6 / 6 |
| WebKit | 10×10 | Drag tardivo | 6 | 5.0 / 7.0 / 7.0 | 6.5 / 8.0 / 8.0 | 43.5 / 65.0 / 65.0 | 36.5 / 58.0 / 58.0 | 0 / 0 |

Le mediane DOM dei gesti cambiano al massimo di 1,5 ms. Il drag tardivo ha incontrato l’onda in 13 dei 24 campioni F6.7c. I picchi del proxy di drag iniziale su WebKit sono più alti nella singola campagna, fino a 78 ms su 10×10 contro 47 ms, con mediana di 43 contro 42 ms. Il proxy include la cadenza dei frame desktop. Il ricollaudo su iPhone ha confermato la fluidità percepita. Chromium ha registrato un long task di 82 ms nella baseline e zero in F6.7c. WebKit non esponeva la Long Tasks API.

## Foundation

Sono passati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit` con le eccezioni moderate già approvate, `npm test` con **228 PASS** e `npm run build`. La suite `npm run test:e2e -- --workers=2 --reporter=dot` ha registrato **337 PASS e uno skip previsto** per il drag CDP di WebKit.

I 14 nuovi casi sono distribuiti sui due motori. Per ciascuna delle tre combinazioni di preferenze, il test esegue 11 riavvii in partita e un riavvio dalla sconfitta. Alterna effetti attivi e conclusi, conta gli avvii CSS e le chiamate audio, verifica l’annullamento e controlla che resti al massimo una sorgente audio attiva. Le altre prove esercitano il ritorno per entrambi gli sfondi nelle quattro viewport. Le verifiche esistenti di tap, doppio tap, drag, persistenza e aggiornamento offline restano nella suite.

## Checklist su iPhone reale

- Ricominciare almeno dieci volte, alternando conferme ravvicinate e conferme a effetti conclusi. Verificare che ogni tentativo approvato faccia partire l’onda e il jingle, con al massimo il suono del tentativo più recente.
- Ricominciare dopo una sconfitta. Poi annullare una conferma in una partita marcata e verificare che la partita sia conservata.
- Ripetere con Effetti sonori disattivati e poi con Microanimazioni disattivate. Provare tap, doppio tap e drag durante l’onda, anche verso la fine.
- Aprire le anteprime dello sfondo attivo e di quello inattivo. Scorrere fino ai comandi e tornare con la freccia. Controllare che la scelta attiva cambi solo con un comando esplicito.

## Chiusura F6.7

Il committente ha approvato la chiusura di F6.7a–F6.7c e della fase F6.7 dopo il ricollaudo F6.7c su iPhone reale. La baseline applicativa consolidata è `73eb7dd`.

| Area | Esito |
| --- | ---: |
| Onda Risveglio | 5/5 PASS |
| Riavvio e jingle | 5/5 PASS |
| Anteprima | 3/3 PASS |
| Totale | **13 PASS, 0 FAIL, 0 N/A, 0 non eseguiti** |

Sono approvati la durata di 700 ms, l’intensità e la propagazione dell’onda, il coordinamento con il jingle, la riproduzione degli effetti dopo «Ricomincia» anche con riavvii consecutivi e ravvicinati, la nuova conferma interna, la selezione diretta degli sfondi, la navigazione dall’anteprima e la fluidità delle interazioni. Le anomalie emerse nel primo collaudo F6.7 sono risolte.

Il committente ha accettato la variabilità prestazionale residua del benchmark F6.7c dopo il ricollaudo positivo. Le misure headless su Windows usano sei campioni per condizione e un proxy visivo a due frame. Il picco di 78 ms nel drag iniziale su WebKit 10×10 resta registrato. La Long Tasks API era assente in quel motore. I conteggi audio automatici misurano le chiamate strumentate. Restano aperte le verifiche di accessibilità già registrate e resta da documentare il collaudo su Android reale e il completamento dei blind test. [Backlog prestazionale](../backlog-prestazionale.md) · [Backlog di accessibilità](../backlog-accessibilita.md)

Foundation F6.7c registra **228 unit test superati e 337 E2E superati** su Chromium e WebKit, con **uno skip previsto** per il drag CDP su WebKit. Il workflow GitHub Actions sul commit `73eb7ddc4772a10f21cafc3dfc7c24ec3554cd1d` su `main` è completato con esito `success`. Sono riusciti il job `build`, con i controlli Foundation, e il job `deploy` di GitHub Pages. [Esecuzione 48895457133](https://github.com/Pithagoras/pawzzle/actions/runs/48895457133)

Nella verifica locale di chiusura, lint, formattazione Foundation, typecheck, audit, 228 unit test e build sono passati. La suite E2E completa ha registrato 336 PASS, uno skip previsto e un timeout WebKit nel test Impostazioni a 320×568 con Orizzonte orbitale. La ripetizione mirata del caso in isolamento ha dato 3/3 PASS.
