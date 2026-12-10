# Pawzzle · Semplificazione del gameplay F6.3c

Il committente ha collaudato F6.3b su iPhone reale con **4/6 PASS**, **2/6 FAIL** e **0 non verificati**. Distanza tra i comandi, visibilità dello sfondo, stabilità del tabellone e reattività sono state approvate. Distribuzione verticale e margine inferiore sono risultati insufficienti. Il committente ha quindi richiesto di riorganizzare l’interfaccia. [Verbale F6.3b](distribuzione-verticale.md#collaudo-f63b-su-iphone-reale)

Il committente ha valutato positivamente i nuovi comandi su iPhone. Ha rilevato che le statistiche della vittoria terminavano oltre la viewport. La correzione F6.3d colloca il riepilogo sopra il tabellone. [Consegna F6.3d](layout-vittoria.md)

## Intervento

Il piano seguito ha confrontato il layout di `ae7ee03`, riunito Home, logo e livello nell’intestazione e trasferito le vite nel banner. I medaglioni certificati sostituiscono il contatore separato delle impronte. I comandi di partita occupano una riga di tre colonne. In consultazione l’intestazione conserva la geometria e il ritorno segue i comandi dedicati al suggerimento. Vittoria e sconfitta usano la stessa struttura di gioco con tabellone bloccato. Azioni di esito, statistiche e ricompensa possono estendere il documento dopo la plancia.

`Game`, `GameActions`, `App`, `Screens` e `style.css` implementano il cambiamento. La formula CSS usa `100dvh`, già attivo nella baseline, e la dimensione della plancia per calcolare due intervalli uguali di almeno 6 px. Un intervallo separa banner e cornice e l’altro separa medaglioni e comandi. Il padding inferiore in gioco è l’inset iOS più 16 px. La griglia conserva i limiti della build precedente. Gli extra non entrano nella formula degli intervalli.

## Screenshot e geometria

| Viewport e ambientazione | F6.3b | F6.3c |
|---|---|---|
| 320×568, 10×10, Orizzonte orbitale | [Prima](f63c/320x568-prima.png) | [Dopo](f63c/320x568-dopo.png) |
| 390×844, 7×7, Il rifugio | [Prima](f63c/390x844-prima.png) | [Dopo](f63c/390x844-dopo.png) |
| 430×932, 10×10, Orizzonte orbitale | [Prima](f63c/430x932-prima.png) | [Dopo](f63c/430x932-dopo.png) |
| 1280×900, 9×9, Il rifugio | [Prima](f63c/1280x900-prima.png) | [Dopo](f63c/1280x900-dopo.png) |

Il CSV contiene **80 coppie** prima/dopo su Chromium e WebKit, quattro viewport, cinque griglie e due ambientazioni. Le dimensioni di griglia e celle e i separatori coincidono in ogni coppia. Le misure usano fixture di regressione e sostituiscono il WebP sullo stesso elemento per isolare l’effetto dell’ambientazione, incluso il 6×6 legacy. Gli screenshot a pagina intera sono di Chromium. Le dimensioni sono in CSS px. L’altezza disponibile esclude i padding del corpo e l’altezza occupata misura il contenitore di gioco. Il margine sotto i comandi è riferito al fondo viewport a scroll zero, con inset nativo desktop pari a zero. [Misure complete](f63c/geometrie.csv)

Esempio su 10×10, Il rifugio, con risultati coincidenti nei due browser.

| Viewport | Disponibile prima → dopo | Occupato prima → dopo | Quota griglia prima → dopo | Cella invariata | Intervalli dopo | Margine sotto i comandi prima → dopo | Scroll prima → dopo |
|---|---:|---:|---:|---:|---:|---:|---:|
| 320×568 | 544 → 540 | 634,89 → 536,45 | 155,44 → 125 | 27,80 | 10 | −78,89 → 19,55 | 99 → 0 |
| 390×844 | 820 → 816 | 774,89 → 815,45 | 187,44 → 228 | 34,80 | 113 | 57,11 → 16,55 | 0 → 0 |
| 430×932 | 908 → 904 | 832,89 → 903,45 | 195,44 → 252 | 38,80 | 137 | 87,11 → 16,55 | 0 → 0 |
| 1280×900 | 876 → 872 | 829,39 → 871,45 | 189,44 → 231 | 39,80 | 116 | 58,61 → 16,55 | 0 → 0 |

## Foundation

Superati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit` e `npm run build`. Il gate audit ha accettato le sole eccezioni moderate già approvate. `npm test` ha registrato **227 PASS**. La riesecuzione integrale di `npm run test:e2e -- --workers=3` ha registrato **167 PASS** e lo skip previsto del drag touch via CDP su WebKit. Include gli aggiornamenti offline dalle baseline F6.1/F6.2a, con `PAWZZLE_F62_BASELINE`, `PAWZZLE_F63_BASELINE` e `PLAYWRIGHT_BROWSERS_PATH=0`.

I test verificano Home e la ripresa offline con Prova e Undo, l’ordine dei comandi e i bersagli, i cuori a zero vite, le regioni certificate e la posizione della griglia tra aiuti, esiti e ricompensa. Gli inset simulati sono di 44 px sopra e 34 px sotto. A 390×844 il gioco entra nella viewport con 50 px di padding inferiore. A 320×568 scorre quando gli inset riducono lo spazio, mantenendo accessibili i comandi e le celle alle dimensioni originarie.

## Prestazioni

Confronto delle build di produzione con `node scripts/benchmark-reactivity.js dist-regression/f63c-before dist` a 390×844, sulle griglie 7×7 e 10×10 con Worker inattivo e attivo. Tre contesti per condizione e build, in ordine alternato. La metrica misura il tempo dall’evento del puntatore al secondo callback di animazione, con immagine disponibile. È una stima della latenza visiva. I dati riportano mediana, p95, massimo, numerosità, latenza DOM, primo utilizzo e long task dove esposti. Il primo giro WebKit si è fermato per timeout su 10×10 con Worker attivo. La ripetizione completa WebKit usa lo stesso benchmark con un timeout di attesa diagnostico più ampio. [Primo giro](f63c/reattivita.jsonl) · [Ripetizione WebKit](f63c/reattivita-webkit-ripetizione.jsonl)

In Chromium i p95 a caldo dei tap variano da −1,9 a +0,6 ms e quelli del trascinamento da −0,7 a +0,9 ms. Il numero di layout per contesto è identico prima e dopo, 42 sul 7×7 e 48 sul 10×10, come il numero di ricalcoli di stile, rispettivamente 193 e 217. Nessun long task osservato. Il benchmark verifica che lo sfondo resti sullo stesso elemento senza richieste aggiuntive durante le gesture. Le scritture osservate restano una per campione. La memoizzazione dei medaglioni è invariata. Le croci lasciano invariata la maschera certificata, mentre le impronte confermate aggiornano le regioni interessate.

| Ripetizione WebKit, p95 in ms | Inserimento | Rimozione | Doppio tap | Trascinamento |
|---|---:|---:|---:|---:|
| 7×7, Worker inattivo | 46 → 46 | 31 → 26 | 52 → 46 | 56 → 69 |
| 7×7, Worker attivo | 35 → 25 | 31 → 29 | 45 → 45 | 58 → 58 |
| 10×10, Worker inattivo | 45 → 43 | 43 → 33 | 57 → 50 | 65 → 75 |
| 10×10, Worker attivo | 46 → 32 | 32 → 32 | 53 → 57 | 73 → 56 |

A Worker inattivo lo scarto in coda del drag WebKit si ripete sulle due griglie, con mediane invariate nella ripetizione (39 e 46 ms) e 15 campioni a caldo per build e condizione. WebKit per Windows non espone long task e le misure con puntatore desktop restano da confrontare con il touch su iPhone. Il costo in coda rimane in backlog.

La build di produzione passa da 1.711.481 a 1.709.451 byte complessivi, con 22 asset in precache. Illustrazioni, icone, font e Worker rimangono invariati. [Backlog prestazionale](../backlog-prestazionale.md)

## Collaudo F6.3c su iPhone reale

- Aprire la PWA installata con entrambe le ambientazioni. Valutare il respiro della plancia e la distanza dei comandi dall’indicatore Home.
- Verificare che l’icona Home sia riconoscibile e che VoiceOver annunci «Home». Uscire e riprendere una partita attiva con modifiche Prova e Undo.
- Confrontare la posizione della griglia in Normale, Prova, consultazione di suggerimenti, vittoria con e senza ricompensa e sconfitta. Scorrere per raggiungere spiegazioni e statistiche quando necessario.
- Controllare i cuori a tre, due, una e zero vite. I pieni in Prova misurano 1,91:1 e i vuoti in Normale 1,55:1. L’eventuale adattamento cromatico richiede approvazione. [Backlog di accessibilità](../backlog-accessibilita.md)
- Ripetere tap, doppio tap e drag su una partita completa. La rivalutazione prestazionale cumulativa rimane in F6.6. [Backlog prestazionale](../backlog-prestazionale.md)
