# F6.2a · Reattività del tabellone

F6.2 e F6.2a sono chiuse. [Verbale di chiusura](verbale-chiusura.md) L’analisi parte dal rallentamento percepito dal committente su iPhone reale in tap singolo e doppio tap. Il trascinamento ha superato il collaudo. [Esito del committente](consegna.md#collaudo-del-committente-su-iphone-reale)

## Analisi delle cause

Il confronto riguarda la baseline pre-restyling `c56dba4` e la F6.2 consegnata, con codice in `903f455`. Il percorso di input di `Board.tsx`, il riconoscimento del gesto, `App`, il formato di profilo e il codice che scrive i salvataggi coincidono tra le due revisioni. Nel benchmark si osserva una scrittura per rilascio che cambia il tabellone. Il doppio tap in Normale ne esegue due complessive, una per la croce immediata e una per l’impronta. Un movimento che attraversa la riga in un unico evento produce una scrittura in entrambe le versioni.

Sonde aggiunte temporaneamente all’ingresso dei componenti in build diagnostiche di produzione, su 7×7 e 10×10 in Chromium. I conteggi comprendono la pressione e il rilascio. Il doppio tap comprende due pressioni e due rilasci.

| Lavoro osservato per gesto | Baseline singolo / doppio | F6.2 singolo / doppio |
|---|---:|---:|
| Render di Game | 1 / 2 | 1 / 2 |
| Render di Board | 2 / 4 | 2 / 4 |
| Valutazioni JSX delle celle 7×7 | 98 / 196 | 98 / 196 |
| Valutazioni JSX delle celle 10×10 | 200 / 400 | 200 / 400 |
| Render di GameActions | 1 / 2 | 1 / 2 |
| Render di RegionMedals | assente | 1 / 2 |

Ogni render di Board visita 49 o 100 celle. Le valutazioni JSX conteggiano le visite, anche quando React conserva l’elemento DOM. Il singolo cambia la marcatura di una cella. In F6.2 l’HUD dei medaglioni scansiona lo stato certificato e ricostruisce 7 o 10 elementi anche su inserimento e rimozione di croci. La prima metà del doppio tap ripete questo lavoro senza cambiare la regione. La seconda metà aggiorna anche il medaglione della nuova impronta. Vite e contatori inline vengono valutati durante Game; i comandi fanno gli stessi render della baseline.

### Asset e pipeline di rendering

Entrambe le build rappresentano le marcature come URL `data:image/svg+xml` costanti, importati da Vite. F6.2 aggiunge gli SVG dei medaglioni e aumenta il box delle marcature in base alla tavola approvata. Il browser riceve il sorgente SVG con il JavaScript. Le interazioni creano o aggiornano elementi `img` usando gli stessi URL, senza richieste SVG remote e senza parsing o decodifica espliciti nell’app. Il browser può rasterizzare di nuovo quando cambia un’immagine o una superficie. Il primo utilizzo osservato è distinto dalle ripetizioni per documento. La cache interna del processo browser può comunque riusare risorse.

Traccia separata Chromium su 10×10, Worker inattivo, una sequenza per build. Sono somme di durate degli eventi della traccia, in millisecondi, tra inizio della sequenza di input e secondo callback di animazione. Fasi su thread distinti possono sovrapporsi.

| Gesto | Build | Stile | Layout | Paint | Layerize | Commit compositing | Raster |
|---|---|---:|---:|---:|---:|---:|---:|
| Prima croce | Baseline | 0,352 | 0,508 | 0,384 | 0,086 | 0,203 | 0,712 |
| Prima croce | F6.2 | 0,392 | 0,710 | 0,492 | 0,099 | 0,189 | 0,784 |
| Prima croce | F6.2a | 0,762 | 1,221 | 1,090 | 0,205 | 0,405 | 1,036 |
| Croce successiva | Baseline | 0,177 | 0,275 | 0,137 | 0,083 | 0,145 | 0,080 |
| Croce successiva | F6.2 | 0,219 | 0,311 | 0,161 | 0,090 | 0,179 | 0,117 |
| Croce successiva | F6.2a | 0,346 | 0,319 | 0,259 | 0,135 | 0,196 | 0,167 |
| Prima impronta | Baseline | 0,392 | 0,654 | 0,417 | 0,077 | 0,129 | 0,344 |
| Prima impronta | F6.2 | 0,511 | 0,672 | 0,787 | 0,083 | 0,182 | 1,258 |
| Prima impronta | F6.2a | 1,303 | 2,875 | 2,459 | 0,174 | 0,339 | 2,040 |
| Impronta successiva | Baseline | 0,353 | 0,699 | 0,258 | 0,075 | 0,159 | 0,314 |
| Impronta successiva | F6.2 | 0,470 | 0,884 | 0,707 | 0,085 | 0,144 | 0,537 |
| Impronta successiva | F6.2a | 0,669 | 0,964 | 0,951 | 0,117 | 0,310 | 0,802 |

La traccia F6.2 mostra più paint e raster nel campione dell’impronta, anche sul 7×7. La cattura F6.2a è separata e ha durate assolute più alte in più fasi. Le singole catture descrivono il lavoro grafico osservato e risentono della variabilità tra esecuzioni. Il confronto delle latenze usa la matrice ruotata. Le immagini più grandi e il medaglione che cambia sono entrambi nel percorso grafico. La traccia non permette di assegnare la differenza a uno dei due. Non compaiono eventi di decodifica immagini separati nelle finestre campionate. Il benchmark ripetuto rileva separatamente ricalcolo di stile e layout attraverso CDP.

## Metodo del benchmark

`node scripts/benchmark-reactivity.js dist-regression/f62-baseline dist-regression/f62a-original dist`, con `PLAYWRIGHT_BROWSERS_PATH=0`. La baseline è la build prodotta dal commit `c56dba4`; la F6.2 originale è una build separata del codice di `903f455`. Tre contesti nuovi per combinazione, build alternate in ordine ruotato, viewport 390×844, livello 1 (7×7) e livello 9 (10×10) del catalogo reale. Misure raccolte in Normale. L’inserimento e la rimozione di croci usano celle alternate per mantenere distinta la gesture doppia.

Nel confronto sotto carico un Worker dello stesso bundle di produzione riceve richieste procedurali consecutive e identiche per ogni build. La coda automatica dell’app è esclusa in entrambe le condizioni per replicare il carico ed evitare che il riempimento della riserva interrompa i campioni. La condizione inattiva non invia richieste. I test Foundation coprono separatamente l’interazione con la coda reale.

La metrica DOM parte dall’evento ricevuto e termina alla mutazione della marcatura. La metrica **frame** arriva al callback di animazione dopo la prima opportunità di rendering con immagine disponibile. Per il doppio si parte dal rilascio che produce l’impronta; per il trascinamento dal movimento che cambia la cella di origine. I numeri includono il lavoro successivo all’handler e la fase rispetto al refresh. Il callback è un proxy della presentazione, senza timestamp del display fisico. Il desktop usa puntatore mouse, Chromium e WebKit per Windows. Il test non riproduce il touchscreen, l’hardware, il compositing e la frequenza effettiva di Safari su iPhone. I long task provengono da PerformanceObserver, quando supportato.

## Risultati nelle build di produzione

Per ciascuna cella, mediana / p95 / massimo in ms del proxy frame dopo il primo utilizzo. N è uguale per le tre build. Il primo campione per gesto e contesto è escluso da questa tabella. I dati completi riportano anche latenza DOM, primo utilizzo, long task, scritture, richieste Worker e contatori Chromium. [Dati del benchmark](reattivita-misure.jsonl)

| Browser | Griglia | Worker | Gesto | N | Baseline | F6.2 originale | F6.2a |
|---|---|---|---|---:|---:|---:|---:|
| Chromium | 7×7 | Inattivo | Inserisci croce | 33 | 30,0 / 30,9 / 31,0 | 29,7 / 31,3 / 31,5 | 29,7 / 31,0 / 31,0 |
| Chromium | 7×7 | Inattivo | Rimuovi croce | 33 | 29,8 / 32,1 / 32,1 | 30,1 / 31,7 / 31,8 | 30,1 / 31,2 / 31,2 |
| Chromium | 7×7 | Inattivo | Doppio tap | 15 | 28,5 / 29,4 / 29,4 | 28,7 / 30,8 / 30,8 | 28,5 / 29,5 / 29,5 |
| Chromium | 7×7 | Inattivo | Trascinamento | 15 | 33,5 / 35,2 / 35,2 | 33,3 / 34,2 / 34,2 | 33,1 / 35,6 / 35,6 |
| Chromium | 7×7 | Attivo | Inserisci croce | 33 | 29,9 / 31,8 / 32,0 | 30,1 / 31,3 / 31,4 | 30,1 / 32,2 / 32,4 |
| Chromium | 7×7 | Attivo | Rimuovi croce | 33 | 29,7 / 31,6 / 32,5 | 30,2 / 31,6 / 31,7 | 30,1 / 31,8 / 32,0 |
| Chromium | 7×7 | Attivo | Doppio tap | 15 | 29,1 / 30,3 / 30,3 | 28,7 / 30,9 / 30,9 | 28,5 / 30,7 / 30,7 |
| Chromium | 7×7 | Attivo | Trascinamento | 15 | 33,4 / 35,0 / 35,0 | 33,7 / 38,7 / 38,7 | 33,1 / 33,9 / 33,9 |
| Chromium | 10×10 | Inattivo | Inserisci croce | 33 | 29,5 / 30,8 / 31,3 | 29,3 / 30,8 / 31,2 | 29,6 / 30,9 / 31,0 |
| Chromium | 10×10 | Inattivo | Rimuovi croce | 33 | 29,6 / 30,8 / 31,1 | 29,6 / 31,3 / 31,7 | 29,6 / 31,0 / 31,6 |
| Chromium | 10×10 | Inattivo | Doppio tap | 24 | 27,6 / 29,3 / 29,6 | 27,6 / 29,6 / 30,2 | 28,1 / 29,5 / 30,0 |
| Chromium | 10×10 | Inattivo | Trascinamento | 15 | 33,1 / 34,5 / 34,5 | 33,4 / 34,9 / 34,9 | 33,2 / 35,0 / 35,0 |
| Chromium | 10×10 | Attivo | Inserisci croce | 33 | 30,1 / 31,6 / 31,6 | 30,3 / 31,7 / 31,9 | 29,6 / 31,1 / 31,8 |
| Chromium | 10×10 | Attivo | Rimuovi croce | 33 | 30,3 / 31,6 / 31,9 | 30,4 / 31,6 / 31,9 | 29,9 / 31,5 / 32,5 |
| Chromium | 10×10 | Attivo | Doppio tap | 24 | 28,3 / 30,8 / 31,0 | 28,3 / 29,6 / 29,7 | 27,7 / 29,1 / 29,6 |
| Chromium | 10×10 | Attivo | Trascinamento | 15 | 33,1 / 35,0 / 35,0 | 33,2 / 34,9 / 34,9 | 33,8 / 35,4 / 35,4 |
| WebKit | 7×7 | Inattivo | Inserisci croce | 33 | 24,0 / 26,0 / 26,0 | 24,0 / 25,0 / 26,0 | 24,0 / 25,0 / 25,0 |
| WebKit | 7×7 | Inattivo | Rimuovi croce | 33 | 25,0 / 26,0 / 26,0 | 24,0 / 26,0 / 26,0 | 24,0 / 26,0 / 26,0 |
| WebKit | 7×7 | Inattivo | Doppio tap | 15 | 19,0 / 29,0 / 29,0 | 20,0 / 30,0 / 30,0 | 19,0 / 20,0 / 20,0 |
| WebKit | 7×7 | Inattivo | Trascinamento | 15 | 31,0 / 50,0 / 50,0 | 32,0 / 53,0 / 53,0 | 30,0 / 56,0 / 56,0 |
| WebKit | 7×7 | Attivo | Inserisci croce | 33 | 23,0 / 25,0 / 25,0 | 22,0 / 25,0 / 25,0 | 22,0 / 24,0 / 25,0 |
| WebKit | 7×7 | Attivo | Rimuovi croce | 33 | 23,0 / 25,0 / 25,0 | 23,0 / 25,0 / 26,0 | 22,0 / 25,0 / 25,0 |
| WebKit | 7×7 | Attivo | Doppio tap | 15 | 27,0 / 42,0 / 42,0 | 25,0 / 33,0 / 33,0 | 28,0 / 30,0 / 30,0 |
| WebKit | 7×7 | Attivo | Trascinamento | 15 | 38,0 / 53,0 / 53,0 | 38,0 / 50,0 / 50,0 | 36,0 / 63,0 / 63,0 |
| WebKit | 10×10 | Inattivo | Inserisci croce | 33 | 24,0 / 25,0 / 25,0 | 23,0 / 26,0 / 28,0 | 24,0 / 25,0 / 28,0 |
| WebKit | 10×10 | Inattivo | Rimuovi croce | 33 | 23,0 / 25,0 / 26,0 | 24,0 / 25,0 / 25,0 | 24,0 / 25,0 / 25,0 |
| WebKit | 10×10 | Inattivo | Doppio tap | 24 | 18,0 / 19,0 / 29,0 | 17,0 / 29,0 / 30,0 | 18,0 / 19,0 / 29,0 |
| WebKit | 10×10 | Inattivo | Trascinamento | 15 | 38,0 / 53,0 / 53,0 | 36,0 / 54,0 / 54,0 | 37,0 / 41,0 / 41,0 |
| WebKit | 10×10 | Attivo | Inserisci croce | 33 | 22,0 / 24,0 / 24,0 | 21,0 / 24,0 / 24,0 | 22,0 / 27,0 / 34,0 |
| WebKit | 10×10 | Attivo | Rimuovi croce | 33 | 22,0 / 24,0 / 25,0 | 22,0 / 25,0 / 26,0 | 23,0 / 24,0 / 25,0 |
| WebKit | 10×10 | Attivo | Doppio tap | 24 | 22,5 / 30,0 / 31,0 | 24,0 / 29,0 / 39,0 | 27,0 / 30,0 / 30,0 |
| WebKit | 10×10 | Attivo | Trascinamento | 15 | 37,0 / 62,0 / 62,0 | 36,0 / 79,0 / 79,0 | 35,0 / 68,0 / 68,0 |

La matrice usa Chromium 159.0.8154.6 e WebKit 27.2. Non è emerso un peggioramento ripetibile del tap singolo a caldo su tutta la matrice. Il doppio tap WebKit 10×10 con Worker inattivo ha mostrato una coda più lunga in F6.2 in due prove distinte. Nel confronto ruotato il p95 passa da 19 a 29 ms e torna a 19 ms con F6.2a. Anche WebKit 7×7 inattivo scende da 30 a 20 ms con F6.2a, su 15 campioni per build. Sotto carico, WebKit 10×10 mostra una mediana del doppio tap di 22,5 / 24 / 27 ms tra le tre build, con p95 di 30 / 29 / 30 ms. Il p95 dell’inserimento in quella condizione passa da 24 a 27 ms tra F6.2 e F6.2a. Appare quindi un beneficio circoscritto, con code variabili e senza evidenza di recupero uniforme su iPhone.

Chromium non ha registrato long task nel confronto ruotato. WebKit non esponeva le voci long task in questo ambiente. Per ogni combinazione il primo utilizzo ha tre campioni separati. Le differenze oscillano anche in direzione opposta tra browser e condizioni. Il Worker ha completato richieste procedurali in ogni contesto della condizione attiva. Tutti i campioni della condizione attiva sono stati registrati con una richiesta al Worker in corso.

Esempio del primo utilizzo su WebKit 10×10 inattivo, mediana / p95 / massimo in ms, tre campioni per build.

| Gesto | Baseline | F6.2 originale | F6.2a |
|---|---:|---:|---:|
| Prima croce | 35 / 35 / 35 | 30 / 32 / 32 | 27 / 37 / 37 |
| Prima impronta | 25 / 32 / 32 | 28 / 29 / 29 | 27 / 32 / 32 |

Sulla sequenza Chromium 10×10 inattiva, le mediane delle durate CDP totali sono 9,4 / 10,7 / 10,6 ms per ricalcolo dello stile, 18,6 / 19,2 / 19,2 ms per layout e 59,8 / 63,3 / 62,1 ms per script, nell’ordine baseline, F6.2 e F6.2a. Il contatore script comprende l’intera finestra misurata e il codice delle sonde browser. La diminuzione è piccola e coerente con l’eliminazione di lavoro React. Ricalcolo e layout restano simili tra F6.2 e F6.2a.

## Intervento e verifica mirata

`Game.tsx` ricava una maschera delle regioni dal tabellone confermato. `RegionMedals.tsx` riceve soltanto il numero di regioni e la maschera. La memoizzazione di questo singolo componente salta il render quando cambia una croce o un’ipotesi ma la maschera resta uguale. Conferme, rivelazioni, rimozioni confermate e reset che cambiano la maschera continuano ad aggiornare i medaglioni. La maschera si ricava dallo stato esistente a ogni render di Game. Il profilo conserva il formato corrente. Hash identici rispetto a F6.2 per CSS di produzione, icone, font, manifest e bundle del Worker. Il diff applicativo riguarda solo i due componenti e gli SVG sorgenti restano identici.

La sonda dopo l’intervento registra zero render dei medaglioni su una croce e uno sul doppio tap corretto, a fronte di uno e due prima. Board e GameActions conservano i conteggi della baseline. È stato isolato il lavoro introdotto dal nuovo HUD. L’isolamento delle singole celle e il precaricamento esplicito degli SVG richiederebbero altre prove, dato che i conteggi delle celle coincidono con la baseline e non è emerso un costo ripetuto e identificabile di decodifica.

## Foundation

Superati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit`, `npm test` e `npm run build`. Il gate audit ha accettato soltanto le eccezioni moderate già registrate. Risultato unitario di 227 PASS.

`npm run test:e2e -- --workers=1` con `PLAYWRIGHT_BROWSERS_PATH=0` e `PAWZZLE_F62_BASELINE=dist-regression/f62-baseline` ha riportato 141 PASS e uno skip previsto per il drag touch via CDP su WebKit. Sono passati i controlli su gesto a 249/250/251 ms, trascinamento, geometrie da 6×6 a 10×10 nelle quattro viewport, medaglioni, persistenza, aggiornamento e offline.

## Riprova su iPhone

Per la riprova del committente, confrontare baseline, F6.2 e F6.2a sullo stesso iPhone e in condizioni simili. Ripetere primo inserimento, inserimento e rimozione su celle alternate, doppio tap corretto e trascinamento, almeno su 7×7 e 10×10. Ripetere durante preparazione della riserva e a riserva piena. Registrare versione iOS, modalità PWA, modello e differenze percepite per gesto. Il committente ha completato il collaudo mirato con 8/8 PASS e ha accettato il divario residuo rispetto alla baseline. [Backlog prestazionale](../backlog-prestazionale.md)
