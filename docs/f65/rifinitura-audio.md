# Pawzzle · F6.5a Rifinitura degli effetti sonori

Il committente ha approvato la rifinitura su iPhone reale. [Chiusura F6.5](consegna.md#chiusura-f65) Il [verbale F6.5](consegna.md#collaudo-f65-su-iphone-reale) registra separatamente il collaudo iPhone della build precedente.

## Inventario definitivo

Tutti i file sono WAV PCM lineare mono a 44.100 Hz e 16 bit. I tre WAV aggiornati corrispondono byte per byte ai file approvati in `pawzzle-audio-f65a.zip`, dalla cartella `Documents/pawzzle/art-delivery`. SHA-256 dello ZIP `a0df415024e33db4effdf4598dcd313c88030a7b03fd22cd2450b2cfdd70e8b9`. L’archivio F6.5 resta la fonte degli altri quattro effetti. La build contiene solo i sette file individuali.

| File in public/audio | Variante approvata | Durata in ms | Byte | Picco PCM normalizzato |
|---|---|---:|---:|---:|
| 01-croce-inserita.wav | 01-croce-inserita-A-goccia.wav | 85,01 | 7.542 | 0,120 |
| 02-croce-rimossa.wav | 02-croce-rimossa-A-goccia-inversa.wav | 85,01 | 7.542 | 0,085 |
| 03-impronta-corretta.wav | 03-impronta-corretta-C-mini-arpeggio.wav | 220,00 | 19.448 | 0,170 |
| 04-impronta-errata.wav | Originale F6.5 | 205,01 | 18.126 | 0,250 |
| 05-vita-persa.wav | Originale F6.5 | 245,01 | 21.654 | 0,220 |
| 06-vittoria.wav | Originale F6.5 | 545,01 | 48.114 | 0,280 |
| 07-sfondo-sbloccato.wav | Originale F6.5 | 430,00 | 37.970 | 0,240 |

## Build, aggiornamento e offline

La build passa da **1.871.002 a 1.877.176 byte** (+6.174 byte). Il precache passa da 1.803,33 a 1.809,36 KiB, con 29 voci in entrambe le versioni. Il confronto binario rileva differenze nei tre WAV e in `sw.js`, che contiene le tre nuove revisioni. Tutti gli altri file di build coincidono byte per byte.

| WAV aggiornato | Revisione Workbox F6.5 | Revisione Workbox F6.5a |
|---|---|---|
| 01-croce-inserita.wav | 5837a939a37ad1f0ccde7d441132e5ad | 0ceeb05830deabd555b6c4b36bf0f9fc |
| 02-croce-rimossa.wav | 907c42e96b994cad147d522bcc323f1d | f2e0db445313205374d6d26e9a2341e4 |
| 03-impronta-corretta.wav | 314e8d3c829a6653c3c83cdafe0b8b17 | 3304fcf6578303c163995476cb4a783d |

Il test di aggiornamento confronta i digest SHA-256 dei sette file serviti offline con i byte del candidato. La fixture di aggiornamento da F6.5 parte da due livelli completati, salva una croce nel livello corrente e mantiene la scelta di disattivare suoni e microanimazioni. Anche il percorso di aggiornamento da F6.4 resta coperto.

I due suoni delle croci durano 85,01 ms e rientrano nell’intervallo di 100 ms del drag. Il timbro dura 220 ms. I test audio riconoscono i WAV tramite digest anche quando hanno lo stesso peso e verificano doppio tap, drag, priorità, sequenza di vittoria, annullamento della riproduzione all’uscita e disattivazione audio. La verifica sonora fisica delle varianti rimane al committente.

## Foundation

Sono passati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit`, `npm test` e `npm run build`. I test unitari hanno registrato 228 PASS. Il gate audit ha ammesso soltanto le eccezioni moderate già approvate.

`npm run test:e2e -- --workers=3`, con le baseline PWA locali, ha registrato **224 PASS**, lo skip previsto per il drag CDP su WebKit e il timeout ricorrente della geometria WebKit a 1280×900. Il caso è passato in isolamento in **27,9 secondi**, con timeout e asserzioni originali. I casi audio e i due aggiornamenti da F6.5 hanno superato la suite su Chromium e WebKit.

## Prestazioni mirate

`node scripts/benchmark-reactivity.js --f65a --worker-10 dist-regression/f65a-baseline dist`, con `PAWZZLE_REACTIVITY_ENGINE=chromium`, confronta F6.5 (`c6e6926`) e F6.5a con audio e microanimazioni attivi. Tre contesti per build e ambientazione, Chromium headless 159.0.8154.6 su Windows, 390×844, griglia 10×10, Worker attivo. **492 campioni** tra tap, doppio tap, drag, conferma e vittoria. L’estensione a tutta la matrice avrebbe ripetuto i controlli su codice identico. WebKit headless in questo ambiente non espone AudioContext. [Dati completi](benchmark-f65a.jsonl)

Esempio Il rifugio, latenza visiva in ms come mediana / p95 / massimo.

| Gesto | n per build | F6.5 | F6.5a |
|---|---:|---:|---:|
| Inserimento | 36 | 28,85 / 30,80 / 30,90 | 28,35 / 30,30 / 30,60 |
| Rimozione | 36 | 29,15 / 30,50 / 30,50 | 28,80 / 30,50 / 30,70 |
| Doppio tap | 27 | 26,60 / 28,20 / 28,80 | 25,90 / 28,10 / 28,30 |
| Trascinamento | 18 | 33,30 / 34,30 / 34,30 | 33,45 / 38,50 / 38,50 |

Lo scarto di coda nel drag del Rifugio non ricorre in Orizzonte orbitale, dove il p95 passa da 34,50 a 34,20 ms. Il p95 delle chiamate Web Audio di avvio in F6.5a resta entro 0,7 ms per condizione. È stata osservata una sola decodifica per WAV e contesto. Un long task di 81 ms è stato osservato all’avvio a freddo di F6.5 e nessuno nei sei contesti F6.5a. Il rilievo di avvio a freddo resta aperto con la variabilità WebKit, il timeout geometrico, il contrasto e il divario pre-restyling. [Backlog F6.6](../backlog-prestazionale.md)

Per il collaudo artistico conclusivo su iPhone, ascoltare una singola croce inserita e rimossa, una serie di doppi tap e una rivelazione, poi ripetere una sequenza rapida e un drag dopo l’aggiornamento. Ripetere offline con gli effetti sonori attivi.

## F6.5a.1 · Isolamento del test di rete

La [pipeline di F6.5a](https://github.com/Pithagoras/pawzzle/actions/runs/48604988255) ha registrato 214 PASS, 1 FAIL e 1 SKIP. Il caso WebKit sull’asset mancante attendeva sei decodifiche e ne osservava sette.

Il test registrava la route HTTP 404 per `01-croce-inserita.wav` prima della navigazione. Al momento di Continua, il service worker poteva già controllare il documento e rispondere dal precache. In quel caso la route non veniva invocata. La build F6.5a ha restituito HTTP 200 tramite il service worker dalla voce con revisione `0ceeb05830deabd555b6c4b36bf0f9fc`. Nessun WAV è stato decodificato due volte. Il settimo era proprio quello dell’inserimento della croce.

Il confronto è stato eseguito sulle build di produzione `c6e6926` e `2a21cb6`, in contesti nuovi per ogni caso, su Chromium e WebKit. I risultati sono identici per build e browser.

| Condizione prima di Continua | Chiamate alla route | Risposta del WAV di inserimento | WAV decodificati |
|---|---:|---|---:|
| Avvio diretto del test, controller non ancora attivo | 1 | HTTP 404 | 6 |
| Attesa diagnostica del controller | 0 | HTTP 200 dal service worker | 7 |
| Service worker bloccato nel contesto di prova | 1 | HTTP 404 | 6 |

Con HTTP 404 si decodificano una volta ciascuno rimozione della croce, impronta corretta, impronta errata, perdita di vita, vittoria e sblocco. Con HTTP 200 si aggiunge l’inserimento della croce. La riproduzione su entrambe le versioni identifica una dipendenza del test dall’ordine di attivazione del service worker.

`tests/e2e/audio.spec.ts` blocca il service worker nel solo contesto del test sul fallimento di rete. Il test esige la risposta HTTP 404, controlla il progresso funzionale e verifica per digest gli esatti sei WAV, prima e dopo l’aiuto. Controlla anche che il timbro rivelato venga riprodotto e che l’inserimento della croce resti silenzioso. I test di precache, aggiornamento e offline continuano a usare il service worker.

La soluzione segue l’indicazione di Playwright per l’intercettazione di richieste controllate da un service worker. [Documentazione Playwright](https://playwright.dev/docs/network#missing-network-events-and-service-workers)

Con `CI=true`, Node 24, Playwright 1.65.2 e i progetti del repository, il comando `npx playwright test tests/e2e/audio.spec.ts -g "asset assente" --repeat-each=10 --workers=2` ha registrato **10 PASS Chromium e 10 PASS WebKit**, con due worker concorrenti. Esecuzione locale su Windows. Il daemon del container Linux di CI non era disponibile.

Foundation ha superato lint, formattazione, typecheck, audit, 228 unit test e build di produzione. `npm run test:e2e -- --workers=2` con `CI=true` e le baseline locali di aggiornamento ha registrato **225 PASS e 1 SKIP** previsto per il drag CDP su WebKit. Il caso geometrico WebKit a 1280×900 è passato in questa esecuzione. Il commit modifica il test audio e questo verbale.
