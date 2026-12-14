# F6.8c.1 · Spotlight

Per la review grafica e funzionale di Alberto e ChatGPT. Baseline pulita su main `ee62ce8`, origin/main locale `c73a0ce`. Codice e test in `1299c06`. I riferimenti sono [analisi](../f68a/analisi-aiuto-logico.md), [selettore](../f68b/consegna.md), [prima presentazione](../f68c/consegna.md) e [RF61 e RF63](../02-functional-requirements.md).

## Scelta visiva

[Confronto affiancato delle intensità](intensita.png) · [Prima, durante e dopo](stabilita.png)

Stesso stato A54-0, sei X aggiunte, viewport 390×844. Le tre catture consecutive variano soltanto la proprietà CSS di opacità. Al 35% i gialli in ombra competono con le due candidate viola. Al 65% il gruppo risalta, ma si leggono peggio le X e la forma delle regioni scure. **Scelta proposta del 50%** per mantenere visibili sia la colonna di interesse sia le sei esclusioni già segnate. È una valutazione visiva da confermare in review.

Uno pseudo-elemento nero semitrasparente a misura della casella oscura insieme fondo e marcatura. Le caselle pertinenti mantengono gli asset e la tinta originali. Restano invariati separatori, medaglioni, comandi di conferma e box. Nessun filtro, bagliore o transizione. Il cambio immediato evita stati intermedi e funziona anche con movimento ridotto.

Eliminati tratteggi, angoli, cornici di esclusione, cerchi di collocazione, maschere, vecchia attenuazione del solo fondo e riferimenti testuali a questi codici. Gli eventuali anelli di errore o rivelazione appartengono alla partita. Il solo attributo visivo delle celle è `data-spotlight`. `data-hint-action` serve ai test e non ha stile. I ruoli rimangono nel contratto.

## Messaggi e schermate

Catture a pagina intera della UI React in Chromium. L’ingresso di regressione carica gli stati certificati nei componenti del gioco. Il numero di livello dei campioni è illustrativo. La suite funzionale verifica separatamente l’app con salvataggi reali.

| Caso | Messaggio mostrato |
| --- | --- |
| [T1 · LEVEL_002-5](T1.png) | C’è già un’impronta nella riga 6. Escludi le altre caselle illuminate. |
| [T2 · 6×6 legacy](T2.png) | Nella regione arancione resta un solo posto. Metti l’impronta nella casella illuminata. |
| [T2 · LEVEL_001-1 con X](T2-X.png) | Con l’impronta illuminata, nella regione verde resta un solo posto. Metti l’impronta in riga 2, colonna 1. |
| [T3 · A54-0 parziale](T3.png) | Il gatto della regione viola deve stare nella colonna 10. Escludi le caselle illuminate fuori da quella regione. |
| [T3 · D58 11×11 a 320×568](T3-11.png) e [414×848](T3-11-414.png) | Il gatto della regione arancione deve stare nella riga 1. Escludi le caselle illuminate fuori da quella regione. |
| [T4 · LEVEL_005-9](T4.png) | Il gatto della colonna 4 deve stare nella regione azzurra. Escludi le caselle illuminate delle altre colonne. |
| [T5 · LEVEL_005-17](T5.png) | Il gatto della regione marrone toccherebbe sempre le caselle illuminate fuori da quella regione. Escludile. |
| [T6 · LEVEL_007-7](T6-coppia.png) | I gatti delle regioni verde lime e marrone occupano le righe 7 e 8. Escludi le caselle illuminate delle altre regioni. |
| [T6 · A55-7](T6-tripla.png) | I gatti delle righe 1, 2 e 3 occupano le regioni arancione, verde e gialla. Escludi le caselle illuminate delle altre righe. |
| [T7 indiretta · A64-15](T7-indiretta.png) | Senza un’impronta in riga 1, colonna 3, dopo altre deduzioni la riga 6 resterebbe senza candidati. Metti l’impronta in quella casella. |
| [T7 diretta isolata](T7-diretta.png) | Senza un’impronta in riga 7, colonna 2, la regione verde lime resterebbe senza candidati. Metti l’impronta in quella casella. |

## Cosa viene illuminato

La funzione [spotlight](../../src/presentation/spotlight.ts) usa esclusivamente HintSuggestion. I nomi dei colori seguono gli indici dei token della palette. Il testo distingue singolare e plurale, orientamento, colore e coordinate in base alla prova.

- T1 illumina l’impronta di origine e le sole esclusioni residue. In caso di solo contatto il messaggio spiega che le caselle toccano l’impronta.
- T2 illumina la destinazione ed eventualmente l’impronta che la giustifica. Il testo specifica le coordinate se ci sono due punti illuminati.
- T3–T6 illuminano le alternative certificate e le azioni residue. Le esclusioni già dimostrate rimangono leggibili in ombra. Il testo identifica il gruppo di origine e indica su quali altre linee o regioni intervenire. Per T6 si usano le unità fornite e il confine tra sorgenti e destinazioni.
- T7 illumina l’ipotesi e le sole celle del conflitto finale. Nei sette casi del corpus l’unità rimasta senza candidati è proprio una riga di dieci celle. Il contratto restituisce l’intera riga come prova del conflitto, senza separare le celle eliminate nelle ultime deduzioni. Rimane quindi illuminata anche qualche X della riga, mai indicata come azione. Non si aggiungono linee né celle della traccia. «Con» introduce l’ipotesi di collocazione e «Senza» quella di esclusione. Una traccia non vuota richiede «dopo altre deduzioni». La diretta è una prova separata su LEVEL_001-0 con la sola T7 attiva nel test. Il selettore ordinario restituisce T2.
- I dati del tabellone e la soluzione non entrano nella scelta dei punti luce. Una X sulla destinazione resta visibile e viene trattata come una casella vuota. Nessuna correzione automatica o segnalazione speciale.

## Misure e verifiche

Ripercorsi i 633 stati F6.8b più i 55 legacy. Il conteggio delle celle illuminate è l’unione degli indici, senza duplicati. In 90 stati parziali nessuna esclusione già rappresentata è stata riproposta. I test originali di correttezza, utilità e precedenza restano intatti.

| Tecnica | Stati | Con esclusioni già applicate | Celle illuminate min–max |
| --- | ---: | ---: | ---: |
| T2 | 431 | 0 | 1–2 |
| T1 | 75 | 65 | 2–10 |
| T3 | 84 | 12 | 3–11 |
| T4 | 22 | 9 | 4–24 |
| T5 | 54 | 1 | 3–7 |
| T6 | 15 | 3 | 5–23 |
| T7 | 7 | 0 | 11 |

Griglie da 6 a 11, ciascuna a 320×568, 360×800, 390×844, 414×848, 430×932 e 1280×900. Per motore 36 combinazioni più cinque esempi mirati. Confrontati scrollY e rettangoli di header, modalità con vite, griglia e medaglioni prima, durante e dopo a parità di scorrimento. Controllati anche larghezza documento, separazione dal blocco regioni, altezza del pulsante di almeno 44 px, raggiungibilità dopo scorrimento volontario e quattro punti interni al pulsante. A 320×568 le immagini mostrano la pagina intera, compresa la parte raggiungibile scorrendo.

Le verifiche confrontano stato disabilitato, asset delle marcature, indici delle azioni, insieme illuminato, colore originale e overlay calcolato di ogni cella, presenza di un solo testo e pulsante, scomparsa dell’overlay e ripristino delle interazioni. Sul confronto A54-0 a 390 px ho verificato anche i pixel con Canvas in Chromium. Nei quadrati centrali di 20×20 px restano identiche solo le celle 29, 39, 89 e 99 a indice zero. Le ultime due sono le azioni. Prima e dopo risultano identici griglia interna, intestazione e medaglioni. Sul bordo esterno arrotondato della cornice in basso a destra si osservano otto pixel differenti, a geometria invariata.

| Controllo | Esito |
| --- | --- |
| Indice LF isolato, `npm ci --no-audit`, `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit`, `npm run build` | Superati. Audit separato con le sole eccezioni moderate autorizzate per glob, minimatch, vite-plugin-pwa e workbox-build |
| `npm run test` | 262/262 in 25 file, inclusi i 688 stati |
| `npm run test:e2e -- hint-layout.spec.ts --workers=2` | 22/22 nel giro grafico mirato. Dopo le rifiniture dei testi e degli a capo la suite completa ha rigenerato le catture |
| `npm run test:e2e -- --workers=2 --reporter=list` | Chromium e WebKit, 411 superati su 412 in 8,1 minuti, zero fallimenti. Un solo skip preesistente per il drag touch CDP su WebKit. Inclusi i sei casi aggiuntivi di aggiornamento da F6.7 e c73a0ce |
| Copia isolata con consumo attivo, porte 4213 e 4214 | Build riuscita. Vitest su hints, logical-hint e hint-text 20/20. Playwright su hints.spec con un worker 24/24 |
| PWA, aggiornamento in attesa durante la consultazione | 2/2 separati con PAWZZLE_PAID_HINTS sulla build isolata. La revisione attende «Ho capito». Dopo l’aggiornamento la riapertura offline preserva partita, saldo e utilizzi |

Le prove includono riapertura gratuita, saldo zero, invalidazione, Prova, offline, Home, sospensione e ripresa sintetiche con pagehide/pageshow e precedenza del conflitto con confronto del valore persistito. Per rigenerare le catture impostare PAWZZLE_HINT_SCREENSHOTS alla directory di destinazione e lanciare la suite grafica su Chromium dopo la build. Le baseline opzionali della suite completa sono PAWZZLE_PREVIOUS_HINTS (c73a0ce) e PAWZZLE_F67_BASELINE (F6.7).

## Perimetro e decisione

In src/presentation sono cambiati Board.tsx, LogicalHintPanel.tsx, style.css e il nuovo spotlight.ts. In tests sono cambiati e2e/hint-layout.spec.ts, e2e/hints.spec.ts, e2e/pwa-update.spec.ts e unit/hint-text.test.ts. Aggiornati RF61 e RF63 in docs/02-functional-requirements.md. Il rapporto e i quattordici PNG sono in docs/f68c1.

Nessuna variazione al selettore, alla gerarchia T2 → T1 → T3/T4 → T5 → T6 → T7, al motore, alla politica D, ai budget, al profilo, alla protezione concorrente, alla PWA, alle gesture, all’audio o alla palette. Generazione 11 attiva e consumo disattivato. Nessun nuovo benchmark del generatore.

**Raccomandazione**. Sottoporre Spotlight alla review grafica e funzionale prima di autorizzare F6.8d. Verificare con i giocatori se distinguono verde e verde lime, riconoscono le X su destinazione, capiscono quali celle escludere nei casi T4 e T6 più densi e comprendono la sintesi delle tre T7 con 15–16 passaggi. Restano da verificare sui dispositivi reali anche la leggibilità in ombra e lo scorrimento. Nessun collaudo fisico, push o deploy. F6.8d, F7 e difficulty-calibration non avviate.
