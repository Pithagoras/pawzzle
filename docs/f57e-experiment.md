# F5.7e — Cascate elementari e selezione sperimentale

## Checkpoint

La selezione A è approvata come baseline distribuita e F5.7e è conclusa. B e C restano disponibili per analisi sperimentali. B riduce la copertura elementare iniziale in entrambi i campioni. C offre un compromesso da approfondire, ma il segnale principale del collaudo non è ancora attenuato in modo convincente. Entrambe lasciano invariato il numero di puzzle prevalentemente meccanici secondo la definizione esplorativa, e il miglioramento per i 10×10 è piccolo o assente su uno dei due campioni. Nessuna modifica al catalogo è proposta per l’adozione immediata.

Il verbale di collaudo F5.7d.2 contiene l’osservazione integrale del giocatore e registra il FAIL sulla difficoltà percepita. [Strategia di test e verbale](05-test-strategy.md)

## Piano e metodo

1. Misurare i dieci puzzle statici e le assegnazioni della pipeline distribuita, con progressione v3, classificazione canonica v2 e ammissibilità nel layout giocato.
2. Confrontare A, B e C sugli stessi job, con gli stessi budget e fallback. Profilare il layout giocato riutilizzando le cascate, gli stalli, l’ambiguità e gli intervalli del classificatore v2. Ripercorrere la traccia soltanto nell’analisi per attribuire i candidati unici T2.
3. Ripetere il confronto su seed distinti. Misurare riempimento, assegnazione e reattività in tre build sperimentali separate. Presentare risultati ed esempi prima di un’eventuale attivazione.

Per ogni puzzle, N è il lato e il numero di impronte. La **copertura iniziale** è la quota di impronte T1–T2 prima del primo passo oltre T2. Una **cascata** è un insieme consecutivo di conferme elementari senza un passo oltre T2. Si registrano inizio, lunghezza assoluta e relativa a N, sblocco dopo deduzioni superiori e conclusione del puzzle. Una cascata lunga a fine puzzle dopo un episodio impegnativo rimane un risultato valido.

Un **intervallo significativo** ha almeno tre passi superiori a T2 tra due conferme, o peso normalizzato pari almeno a 1. Il peso già usato da v2 è la somma degli effetti ponderati, T3–T5 ×1, T6 ×1,5, T7 ×2, divisa per N. La quota di **cascate sbloccate con poco ragionamento** conta le conferme elementari dopo un intervallo sotto entrambi i limiti, divise per N. La definizione esplorativa di puzzle prevalentemente meccanico richiede copertura iniziale almeno 50% e nessun intervallo significativo. È un indicatore circoscritto e può mancare cascate intermedie percepite come meccaniche.

Per T2 si calcola, nello stato immediatamente precedente, la combinazione di riga, colonna e regione in cui la cella è l’unico candidato. Ogni conferma incrementa una sola combinazione, anche se soddisfa più condizioni. I dati conservano inoltre numero degli stalli, progressione in frazioni di N, regioni irrisolte con almeno due candidati, candidati residui e passi per intervallo.

- **A** usa la pipeline distribuita.
- **B** massimizza meno copertura iniziale, con un bonus di 0,08 per la preferenza di produzione su geometria e EXPERT risolvibili senza T7.
- **C** massimizza il punteggio di B, meno 0,35 volte la quota di cascate sbloccate con poco ragionamento, più 0,15 per intervallo significativo fino a due, più 0,15 volte l’ambiguità di picco v2 e meno 0,025 per prova T7.

B e C provano al massimo due candidati dopo il primo compatibile entro i medesimi tetti di A. In caso di parità resta il primo. EASY e defaticanti seguono il percorso A. L’ordinamento sperimentale avviene soltanto dopo le certificazioni e la corrispondenza alla categoria del fallback corrente. La preferenza non scarta l’ultimo candidato ammissibile e non apre nuovi fallback. Il Worker di produzione continua a chiamare il selettore senza punteggio sperimentale.

## Catalogo e riferimenti

| Livello | Impronte iniziali | Cascata massima | Intervalli significativi |
|---|---:|---:|---:|
| 1 · 7×7 EASY | 7 | 7 | 0 |
| 2 · 7×7 NORMAL | 3 | 4 | 0 |
| 3 · 8×8 EASY | 8 | 8 | 0 |
| 4 · 8×8 NORMAL | 1 | 6 | 0 |
| 5 · 8×8 HARD | 0 | 3 | 1 |
| 6 · 9×9 NORMAL | 1 | 6 | 2 |
| 7 · 9×9 HARD | 1 | 8 | 1 |
| 8 · 9×9 HARD | 0 | 7 | 3 |
| 9 · 10×10 NORMAL | 3 | 7 | 0 |
| 10 · 10×10 HARD | 0 | 4 | 3 |

I livelli 4 e 9 hanno una cascata lunga senza un intervallo significativo secondo la formula. I livelli 6–8 mostrano perché una cascata lunga è compatibile con uno sblocco più articolato. La priorità per un eventuale secondo collaudo è confrontare i livelli 4 e 9 con alternative della stessa categoria. Il livello 1 e una sequenza introduttiva accessibile restano importanti per il collaudo con principianti.

P05, P08 e P10 hanno cascate massime di 8, 5 e 4. Per P03 la chiave annota 3 nella traccia canonica. Sull’orientamento giocato si misurano 5, con quattro prove T7 rispetto alle cinque canoniche. Questo è un esempio della sensibilità all’orientamento e alla traccia scelta. I quattro riferimenti hanno ricevuto divertimento almeno 4/5. Il livello 540 di Meowdoku ha due impronte iniziali, dieci passi avanzati consecutivi e sette impronte nella cascata finale. P05 e il riferimento esterno sono esempi di cascate lunghe compatibili con esperienze apprezzate. Il puzzle esterno rimane fuori dal catalogo. [Chiave del collaudo in cieco](f57d-trial-key.json)

## Selezione effettiva

Ogni campione contiene 50 job per configurazione. Il primo usa 20261301–20261302, la conferma 20261305–20261306. Ogni seed ha cinque blocchi di cinque livelli, a partire da 11, 24, 40, 65 e 123. Le finestre sono restart indipendenti con impronte già viste nel blocco e cataloghi esclusi. Le categorie rare sono poco rappresentate, in particolare MASTER. Il conteggio delle assegnazioni simula il percorso della riserva senza il tempo durante il quale il giocatore risolve davvero il puzzle.

| Campione | Config. | Successi | Apertura media | Meccanici | Con intervallo significativo | Candidati non assegnati | Fallback lato / categoria |
|---|---|---:|---:|---:|---:|---:|---:|
| Esplorativo | A | 50/50 | 15,7% | 3 | 40 | 199 | 2 / 0 |
| Esplorativo | B | 50/50 | 13,0% | 3 | 41 | 262 | 2 / 0 |
| Esplorativo | C | 50/50 | 13,6% | 3 | 42 | 262 | 2 / 0 |
| Conferma | A | 50/50 | 16,5% | 4 | 43 | 343 | 4 / 1 |
| Conferma | B | 50/50 | 14,0% | 4 | 42 | 398 | 4 / 1 |
| Conferma | C | 50/50 | 14,4% | 4 | 43 | 396 | 4 / 1 |

I candidati non assegnati comprendono gli incompatibili e le alternative ammissibili considerate. Le medie raggruppate per fascia sono riportate sotto, nell’ordine A/B/C.

| Fascia | Esplorativo | Conferma |
|---|---|---|
| 11–20 | 17,3% / 10,2% / 11,4% | 14,6% / 12,4% / 13,4% |
| 21–35 | 17,9% / 13,3% / 13,3% | 8,6% / 6,4% / 7,4% |
| 36–50 | 7,1% / 7,1% / 9,1% | 8,1% / 5,1% / 5,1% |
| 51–100 | 22,1% / 20,0% / 20,0% | 26,0% / 21,0% / 21,0% |
| Oltre 100 | 14,2% / 14,2% / 14,2% | 25,0% / 25,0% / 25,0% |

A parità di campione, le tre configurazioni producono le stesse distribuzioni di categorie e dimensioni. Nel primo campione si ottengono 1/4/16/29 puzzle da 7/8/9/10 celle di lato e 1/14/26/8/1 per EASY/NORMAL/HARD/EXPERT/MASTER. In conferma si ottengono 2/4/16/28 e 4/12/23/11/0. La cascata massima mediana aggregata è 6 in tutti i gruppi. Le prove T7 medie per assegnazione sono 0,18 nel primo campione per tutti i gruppi e 0,22/0,22/0,18 in conferma. La compattezza media rimane tra 0,605 e 0,606 nel primo campione e tra 0,624 e 0,629 in conferma. Le distribuzioni di strategie, intervalli e stalli sono nei dati.

| Campione | Config. | Costo per accettato ms | Mediana ms | P95 ms | P99 / max ms | 9×9 costo ms | 10×10 costo ms |
|---|---|---:|---:|---:|---:|---:|---:|
| Esplorativo | A | 119,7 | 66,1 | 387,9 | 496,7 | 25,1 | 179,8 |
| Esplorativo | B | 134,5 | 114,1 | 366,9 | 453,2 | 30,7 | 201,0 |
| Esplorativo | C | 131,4 | 112,0 | 335,1 | 445,4 | 31,1 | 195,7 |
| Conferma | A | 211,5 | 87,4 | 852,5 | 915,6 | 43,7 | 310,5 |
| Conferma | B | 279,6 | 130,1 | 799,3 | 1.736,0 | 98,1 | 392,1 |
| Conferma | C | 179,5 | 92,3 | 635,5 | 649,6 | 37,6 | 263,1 |

Il costo divide il tempo complessivo per i puzzle ottenuti, includendo eventuali errori di selezione. Tutti i blocchi di cinque sono riusciti. Le mediane dei riempimenti simulati sono 513/631/634 ms nel primo campione e 635/1.212/648 ms in conferma. I tempi dipendono da seed, carico e ordine di esecuzione. Il costo inferiore di C in conferma, a fronte di più invocazioni rispetto ad A, richiede misure ripetute prima di ipotizzare un risparmio. Le misure della F5.7d.2, 387,5 ms globali, 540,6 ms per richieste 10×10 e 1.621 ms per il riempimento, provengono da un campione diverso.

Per dimensione richiesta, l’apertura media A/B/C del primo campione è 15,6/11,9/11,9% su 9×9 e 14,2/13,5/14,2% su 10×10. In conferma è 9,5/6,3/6,3% su 9×9 e 20,0/17,5/18,1% su 10×10. Tutte le richieste 9×9 e 10×10 sono riuscite entro i fallback previsti. [Campione esplorativo](f57e-benchmark.json) · [Conferma](f57e-benchmark-confirmation.json)

## Misure browser

Chromium desktop su Windows con i7-1255U, un Worker e riserva cinque. Due prove per condizione, 120 interazioni per configurazione a Worker abilitato e altrettante a Worker inattivo. La latenza è misurata dal rilascio del puntatore alla modifica del nome accessibile della cella. Con un profilo giunto al livello 11 si misurano anche dieci assegnazioni offline dopo la precache PWA. I bundle B e C sono generati sotto una directory di regressione e non entrano nella build distribuita.

| Config. | Riempimento mediano ms | Interazione mediana / P95 a Worker occupato ms | Interazione mediana / P95 a Worker inattivo ms | Assegnazione offline mediana / P95 ms | Riserva vuota alla vittoria |
|---|---:|---:|---:|---:|---:|
| A | 937 | 0,40 / 0,80 | 0,30 / 0,70 | 46,45 / 57,70 | 0/10 |
| B | 934 | 0,40 / 0,70 | 0,30 / 0,60 | 31,97 / 44,40 | 0/10 |
| C | 1.145 | 0,55 / 0,80 | 0,40 / 0,60 | 32,38 / 48,05 | 0/10 |

Il campione browser è troppo piccolo per attribuire le differenze di latenza alle politiche. Le osservazioni di fluidità, aiuti reattivi, attese e temperatura del collaudo iPhone riguardano A. Il collaudo con principianti resta da svolgere. Dovrà verificare comprensione delle regole, accessibilità del primo 7×7, utilità degli aiuti e differenza tra difficoltà gratificante e frustrazione.

## Esempi riproducibili

Sul livello 12 con seed di profilo 20261302, A ha un’impronta in apertura, cascata massima 7 e un intervallo significativo. C ha zero in apertura, cascata massima 3 e tre intervalli significativi. Entrambi sono HARD 9×9. I caratteri sono ID di regione. Le soluzioni non sono mostrate.

| A · seed 2270763806 · A+B | C · seed 2270763808 · repair |
|---|---|
| 000022311 | 003332222 |
| 522223331 | 011333222 |
| 522222233 | 443333322 |
| 522223333 | 433333333 |
| 522423666 | 444333333 |
| 555428886 | 444355553 |
| 555488866 | 446655573 |
| 755588886 | 466555778 |
| 558888886 | 466665888 |

Sul livello 65 con seed di profilo 20261301, A seleziona il 10×10 EXPERT multi-front 1077760665, con un’impronta iniziale e cascata massima 5. B e C scelgono il 10×10 EXPERT repair 1077760667, senza impronte in apertura e con una cascata massima di 10 sbloccata dopo ragionamento. Quest’ultimo confronto mostra un compromesso da valutare giocando.

Riproduzione su Node 24, dalla root del repository.

- `node scripts/benchmark-cascade-selection.js 20261301 20261302`
- `node scripts/benchmark-cascade-selection.js 20261305 20261306`
- `node scripts/benchmark-cascade-browser.js A` e analogamente B e C. Con i browser installati nel progetto, impostare `PLAYWRIGHT_BROWSERS_PATH=0`.

La metrica principale usa una sola traccia deterministica. I risultati dell’esperto orientano la scelta degli esempi e la verifica qualitativa. Nessuna delle misure dimostra una variazione del divertimento o della difficoltà umana.

## Verifiche automatiche

Lint, format check, typecheck, audit gate, 227 test unitari e build PWA superati. Regressione completa Chromium e WebKit con un worker, 123 PASS e uno skip previsto. I test già presenti e la pipeline restano in uso con le asserzioni esistenti.
