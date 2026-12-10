# Pawzzle · F6.5 Effetti sonori e feedback aptico

F6.5 chiusa dopo il collaudo funzionale e artistico del committente. Baseline di produzione F6.4 `0c8cd02`.

## Piano seguito

1. Verifica della pipeline F6.4, registrazione del collaudo iPhone e build della baseline.
2. Inventario degli effetti approvati, copia dei WAV individuali e inclusione nel precache esistente.
3. Collegamento di audio e aptica agli eventi di gioco, verifica delle priorità e del ciclo di vita, preferenze indipendenti.
4. Test di gameplay, profilo, aggiornamento e offline. Confronto di produzione A/B/C e checklist per dispositivi reali.

## Inventario F6.5 prima della rifinitura

L’inventario corrente è nel [verbale F6.5a](rifinitura-audio.md).

Il committente ha consegnato `pawzzle-audio-prototipi.zip` nella cartella `Documents/pawzzle/art-delivery`. SHA-256 `2908939210651b788a6a97931b1068a299c3d6aa5ec1e77918ce60ed42a396d3`. I sette effetti sono originali, generati mediante sintesi digitale e approvati dal committente. Ogni file in `public/audio/` corrisponde byte per byte alla voce dello ZIP. Formato WAV PCM lineare mono, 44.100 Hz, 16 bit. Il file dimostrativo cumulativo `00-ascolto-completo.wav` è escluso.

| File | Evento | Durata in ms | Byte | Picco PCM normalizzato |
|---|---|---:|---:|---:|
| 01-croce-inserita.wav | Croce inserita | 75,01 | 6.660 | 0,200 |
| 02-croce-rimossa.wav | Croce rimossa | 85,01 | 7.542 | 0,150 |
| 03-impronta-corretta.wav | Impronta certificata o rivelata | 160,00 | 14.156 | 0,320 |
| 04-impronta-errata.wav | Impronta errata | 205,01 | 18.126 | 0,250 |
| 05-vita-persa.wav | Riepilogo di conferma Prova con vite perse | 245,01 | 21.654 | 0,220 |
| 06-vittoria.wav | Vittoria | 545,01 | 48.114 | 0,280 |
| 07-sfondo-sbloccato.wav | Nuova ambientazione disponibile | 430,00 | 37.970 | 0,240 |

## Riproduzione

Un solo AudioContext per l’istanza dell’app e un guadagno comune di 0,75. Dopo il comando Continua o il primo evento sonoro utile, il contesto è attivato da un’interazione reale e i sette buffer sono richiesti e decodificati in modo asincrono una volta. Eventi arrivati prima della disponibilità del rispettivo buffer o durante un’interruzione vengono saltati. Il successivo gesto reale può riattivare il contesto. L’uscita dalla schermata, il passaggio in background, il reset e l’aggiornamento fermano le sorgenti. Nessuna azione funzionale attende l’audio.

La priorità è vittoria e sblocco, errore e vita, timbro, poi croci. Una priorità uguale o superiore sostituisce la riproduzione corrente. Quella inferiore si scarta. Lo sblocco è l’unica sorgente programmata in anticipo e parte dopo la durata del buffer di vittoria. Le due sorgenti non suonano insieme e si possono interrompere insieme. Il massimo picco teorico dopo il guadagno è circa 0,24, con una sola sorgente udibile.

Il primo tap suona la croce subito. Il secondo produce timbro o errore e l’ultima impronta lascia la priorità alla vittoria. L’errore ordinario usa il proprio suono. La conferma Prova con errori produce un solo riepilogo di vita. In Prova le croci hanno i suoni neutri e le impronte ipotetiche sono silenziose. Undo e Annulla non generano nuove riproduzioni. Nel drag, il primo cambiamento del gesto può emettere un suono, poi serve un intervallo di almeno 100 ms. Le modifiche funzionali sono tutte applicate e i suoni soppressi non si accumulano.

In Impostazioni gli **Effetti sonori** sono attivi per impostazione predefinita. Il **Feedback aptico** è facoltativo e inizialmente disattivato, visibile quando esiste `navigator.vibrate`. Gli impulsi singoli sono 8 ms per le croci, 12 ms per l’impronta corretta e 20 ms per l’errore. Il trascinamento non vibra. Il controllo segnala il supporto esposto dalla piattaforma. La verifica fisica richiede hardware compatibile. Le preferenze usano il profilo esistente e restano indipendenti dalle microanimazioni. [Standard Web Audio](https://www.w3.org/TR/webaudio/) · [Standard Vibration API e posizione WebKit](https://www.w3.org/TR/vibration/)

## Build e offline

| Misura | F6.4 | F6.5 |
|---|---:|---:|
| Tutti i file in dist | 1.713.130 B | 1.871.002 B |
| JavaScript principale, gzip Vite | 94,19 kB | 95,33 kB |
| CSS principale, gzip Vite | 3,62 kB | 3,62 kB |
| Precache | 22 voci, 1.649,70 KiB | 29 voci, 1.803,33 KiB |

Incremento della build 157.872 byte, di cui 154.222 byte di WAV. Il collaudo di aggiornamento installa F6.4, salva una marcatura e la preferenza delle microanimazioni, applica F6.5 e legge offline i sette WAV. I test di prima installazione provano disattivazione, riattivazione ed effetti dopo una riapertura offline.

## Foundation

Sono passati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit`, `npm test` e `npm run build`. L’audit ha ammesso soltanto le eccezioni moderate già approvate. Tutti i 228 unit test sono passati.

`npm run test:e2e -- --workers=3` con le baseline locali F6.2, F6.3 e F6.4 ha registrato **222 PASS**, incluso il passaggio dei 14 nuovi casi, lo skip previsto del drag touch via CDP su WebKit e il timeout ricorrente del caso geometrico WebKit a 1280×900. La ripetizione mirata a un worker è passata in **28,9 secondi**, con asserzioni e timeout originali. I casi applicabili hanno evidenza di PASS tra suite completa e ripetizione isolata. I test automatizzati verificano geometria, interazioni e chiamate alle API. Il collaudo di qualità acustica e vibrazione resta su hardware reale.

## Benchmark di produzione

`node scripts/benchmark-reactivity.js --f65 dist-regression/f65-baseline dist dist` confronta A (F6.4), B (F6.5 con suoni e aptica disabilitati) e C (F6.5 con suoni attivi e aptica disabilitata). Le microanimazioni sono attive in tutte le configurazioni. Chromium e WebKit headless su Windows, viewport 390×844, griglie 7×7 e 10×10, due ambientazioni, Worker inattivo e attivo con richieste ripetute e seed fisso. Per Orizzonte orbitale si usa la stessa griglia in un profilo di laboratorio con collezione già sbloccata. L’ordine A/B/C ruota tra i tre contesti per condizione.

La misura DOM va dall’evento alla mutazione della marcatura. La misura visiva approssima la prima presentazione con il secondo callback di animazione dopo la mutazione e dopo il caricamento del simbolo. La misura audio si ferma alla chiamata effettiva di `AudioBufferSourceNode.start()` e include solo le riproduzioni emesse. Non comprende il buffer di uscita, il dispositivo o il percorso acustico. I primi utilizzi per tipo di gesto sono registrati separatamente. La strumentazione conta le decodifiche e misura il tempo dall’ingresso in gioco alla disponibilità dei sette buffer.

Il confronto completo comprende 948 misure per configurazione e browser, 5.688 complessive. Nel Chromium 159.0.8154.6 l’incremento massimo del p95 visivo di C è stato 1,8 ms rispetto ad A e 1,7 ms rispetto a B. C ha avviato sette decodifiche in ogni contesto, tutte completate, e A/B zero. Il p95 delle chiamate di avvio osservate è al massimo 1,2 ms per condizione. WebKit 27.2 headless su Windows non esponeva AudioContext. Le misure visive di C su WebKit verificano quindi il percorso senza API audio, anche con preferenza attiva. In quel browser gli scarti positivi del p95 arrivano a 22 ms nel drag, con scarti della mediana entro 5 ms, e la Long Tasks API non è esposta. [Misure complete A/B/C](benchmark-abc.jsonl)

Esempio Chromium, griglia 10×10, Il rifugio, Worker attivo. Valori visuali in ms come mediana / p95 / massimo.

| Gesto | n | A | B | C |
|---|---:|---:|---:|---:|
| Inserimento | 36 | 29,05 / 30,40 / 31,30 | 28,90 / 30,50 / 30,50 | 28,95 / 30,50 / 31,10 |
| Rimozione | 36 | 29,25 / 31,30 / 31,30 | 29,20 / 30,50 / 30,90 | 28,85 / 30,70 / 30,80 |
| Doppio tap | 27 | 26,90 / 28,40 / 28,50 | 27,40 / 29,00 / 29,10 | 26,90 / 28,50 / 28,60 |
| Drag | 18 | 33,00 / 35,00 / 35,00 | 33,25 / 35,00 / 35,00 | 33,40 / 34,40 / 34,40 |

La ripetizione mirata `--f65 --worker-10` usa le due ambientazioni su 10×10 con Worker attivo e lascia terminare il suono di conferma prima del primo timbro. In Chromium ha osservato 54/54 avvii di timbro, con p95 0,2–0,3 ms. Nel giro principale la priorità del suono di conferma aveva soppresso parte dei timbri ravvicinati. Al primo ingresso in gioco Chromium ha registrato un long task di 116 ms nel giro principale e uno di 86 ms nella ripetizione. Nel secondo caso la costruzione nativa del contesto ha occupato 61,2 ms del task di ingresso, contro 2,5–5,9 ms negli altri cinque contesti C della ripetizione. Nessun long task negli altri contesti misurati. La costruzione rimane nel gesto Continua per favorire l’autoplay consentito al primo tap ed evitare di trasferire quel costo alla prima marcatura. Il costo di avvio a freddo resta da valutare su iPhone. Nessuna decodifica o sorgente in coda aggiuntiva durante l’interazione a caldo. [Ripetizione e traccia di avvio](benchmark-avvio-audio.jsonl)

Restano in backlog F6.6 il contrasto, il lieve divario rispetto al pre-restyling, la variabilità WebKit e il timeout geometrico a 1280×900. [Backlog prestazionale](../backlog-prestazionale.md) · [Backlog di accessibilità](../backlog-accessibilita.md)

## Checklist su iPhone reale e dispositivo aptico compatibile

- [ ] Annotare modello, versione iOS, Safari o PWA installata, modalità silenziosa e uscita audio. Verificare primo accesso, primo tap, riapertura, background, blocco/sblocco e ritorno dopo un’interruzione.
- [ ] Confrontare con F6.4 tap, doppio tap e drag su 7×7 e 10×10, nelle due ambientazioni e durante la generazione della riserva. Ascoltare volume, transitori e sequenze rapide. Verificare il limite del drag e l’assenza di ritardi visivi.
- [ ] Verificare errore singolo, rivelazione, Prova neutra e riepilogo di conferma multipla. Provare Undo, Annulla, reset e ripristino senza notifiche sonore.
- [ ] Provare vittoria, Prossimo livello o Home durante il suono e, se possibile con un profilo di collaudo separato, il primo sblocco con la sequenza vittoria e ricompensa. Annotare N/A se la soglia è già completata.
- [ ] Disattivare e riattivare gli effetti sonori, poi riaprire offline. Verificare preferenze indipendenti, aggiornamento da F6.4 e lettura delle marcature persistite.
- [ ] Su iPhone controllare la disponibilità effettiva del comando aptico. Su un dispositivo compatibile provare fisicamente i quattro impulsi e verificare che il drag e la disattivazione non producano vibrazioni.

## Collaudo F6.5 su iPhone reale

Il committente ha registrato **29 PASS su 30, 0 FAIL, 1 N/A e 0 non verificati**. L’unico N/A è il suono di sblocco, poiché la collezione era completa. La sequenza vittoria e sblocco è coperta dai test automatizzati. Sono passati comportamento, prestazioni, impostazioni, ciclo di vita PWA e offline. La reattività percepita è invariata rispetto a F6.4 e il contributo degli effetti sonori è stato giudicato un miglioramento significativo.

La pipeline del commit `c6e6926` ha superato Foundation e deploy. Su richiesta del committente F6.5 resta aperta per la rifinitura di tre effetti e il collaudo artistico finale. [Pipeline F6.5](https://github.com/Pithagoras/pawzzle/actions/runs/48593267340) · [Rifinitura F6.5a](rifinitura-audio.md)

## Chiusura F6.5

Il committente ha approvato su iPhone reale i tre suoni sostituiti in F6.5a e confermato fluidità e funzionamento audio. Nel trascinamento rapido su nove celle ha osservato due o tre suoni e ha accettato questo effetto dell’intervallo di 100 ms. Restano agli atti i 29 PASS, 1 N/A e zero FAIL del precedente collaudo F6.5, con reattività invariata e miglioramento significativo dell’esperienza.

La correzione F6.5a.1 isola il test di errore di rete. Il service worker poteva servire dal precache il WAV che la route Playwright intendeva rendere indisponibile. Il test esige il 404 nel solo contesto con service worker bloccato. La pipeline di `1d1be42` è riuscita. [Riproduzione e correzione](rifinitura-audio.md#f65a1--isolamento-del-test-di-rete) · [Pipeline](https://github.com/Pithagoras/pawzzle/actions/runs/48611689574)
