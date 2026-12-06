# F5.7c — Difficulty Engine v2 sperimentale

Il modello distingue la tecnica necessaria dalla quantità di ragionamento che precede la prossima impronta. La baseline v1 resta il classificatore distribuito. La geometria è un profilo complementare. Il v2 è una funzione sperimentale pura, senza collegamenti al gameplay, al selettore o al Worker.

## Modello e limiti

`classifyDifficultyV2(layout, options)` prova i gruppi cumulativi T1–T2, T1–T5, T1–T6 e T1–T7, con lo stesso budget per gruppo del v1. Usa la prima traccia completa. Un risultato interrotto, non risolvibile o contraddittorio resta senza classificazione. La funzione riusa la metrica tecnica v1 sulla traccia e applica i passi a una copia dello stato per misurare il ritmo. Il profilo deduttivo non consulta la soluzione. La certificazione di unicità resta un gate del Solver. I campioni di confronto sono esclusivamente puzzle certificati dal Generator e il riferimento ha due certificazioni concordanti.

| Dimensione | Misure |
|---|---|
| Tecnica | Gruppo minimo, quote di effetti intermedi e avanzati, T7, massimo e somma degli effetti nelle prove. |
| Sequenza | Episodi T2 e T5, passo e frazione di impronte risolte all’inizio, passi consecutivi, peso dell’episodio, effetti del blocco successivo, passi e peso fino alla prossima impronta. |
| Ambiguità | Candidati per riga, colonna e regione. Per le regioni aperte, conteggi con uno, almeno due e almeno tre candidati, densità e frazione di regioni ancora aperte. Le regioni già risolte sono escluse. |
| Carico di lavoro | Lato, area, passi per tecnica, conferme ed esclusioni. Restano descrittivi. Una griglia risolvibile tutta con T1–T2 è sempre EASY. |

Una regione diventa singoletta derivata quando passa da almeno due candidati a uno. Il passo che causa il passaggio distingue origine elementare e avanzata. Si registrano anche le singolette strutturali e la fase, in quartili di impronte confermate. La cascata conta le conferme in un blocco T1–T2, con posizione iniziale e indicazione di blocco finale o sbloccato da una tecnica superiore. Una cascata lunga dopo un ragionamento avanzato non sottrae punti.

Per ogni episodio oltre T2, sommare gli effetti sulle celle ponderandoli per 1 in T3–T5, 1,5 in T6 e 2 in T7. Il **carico sequenziale** è il maggiore fra il peso dell’episodio più gravoso e il peso accumulato prima di una nuova conferma, diviso per il lato. L’**ambiguità al picco** è la frazione di regioni aperte con almeno tre candidati all’inizio dell’episodio più gravoso. Per la **difficoltà distribuita** si richiede ambiguità ≥0,60 e almeno il 40% delle regioni ancora aperte. Il peso usa effetti, così separare esclusioni equivalenti in più passi non aumenta automaticamente la categoria. Rimangono disponibili i conteggi grezzi. La densità al picco divide i candidati residui per lato × regioni aperte e serve come indicatore diagnostico.

| Condizione, in ordine | Decisione |
|---|---|
| Limite globale T7 superato | Escluso, categoria assente. |
| T1–T2 sufficienti | EASY. |
| T7 supera i limiti EXPERT e resta entro i limiti globali | MASTER per complessità delle prove. |
| Gruppo minimo T6 o T7, difficoltà distribuita, carico ≥6 | MASTER per sequenza eccezionale. |
| T7 richiesto, altrimenti | EXPERT. |
| T6 richiesto e difficoltà distribuita con carico ≥3,2, oppure difficoltà distribuita con quota T6 ≥12% e carico ≥2,4 | EXPERT per sequenza sostenuta. |
| Altro T6, oppure gruppo T5 con quota intermedia ≥30%, oppure T5 con difficoltà distribuita e carico ≥1,8 | HARD. |
| Altro T5 | NORMAL. |

I limiti conservati sono fino a 3 prove e 8 effetti non T1 per EXPERT, fino a 8 prove e 20 effetti per MASTER. Le prove non sono annidate. Il giudizio di complessità del v2 non rende ammissibile un puzzle fuori dai limiti. Una prova T7 breve resta EXPERT salvo una sequenza eccezionale. La nuova semantica consente EXPERT, e in rari casi MASTER, con un gruppo minimo T6. Non sono state cambiate categorie, soglie o API del v1. Nessuna componente geometrica è entrata nella categoria proposta.

## Calibrazione e verifica indipendente

Le distribuzioni F5.7a–b suggerivano di distinguere la durata dei blocchi dal loro numero. In calibrazione, con 640 richieste, i carichi mediani T5, T6 e T7 sono rispettivamente 1,375, 3,167 e 2,500. I P95 sono 3,571, 5,700 e 6,350. Da qui la soglia T5 sopra la mediana (1,8), la soglia T6 vicina alla mediana (3,2) e la soglia eccezionale vicina alla coda (6). Il 2,4 conserva un contributo significativo della quota T6 già presente in v1. La calibrazione ha evidenziato la saturazione della quota con almeno due candidati all’inizio degli stalli. La quota con almeno tre candidati ha mediane 0,800, 0,857 e 0,857 per T5/T6/T7 e P05 0,500, 0,667 e 0,625. La soglia 0,60 e il controllo del 40% di regioni aperte riducono il peso degli stalli tardivi su poche regioni. I pesi tecnici e le soglie sono scelte sperimentali, da confrontare con dati di giocabilità.

Calibrazione con 32 richieste per strategia e dimensione, seed da 74.000.000 + lato×100.000. Verifica disgiunta con 80 richieste per strato, seed da 75.000.000 + lato×100.000. Configurazioni baseline, A1, B2 e A+B2. Le quote non derivano dal livello 540. Il catalogo è un confronto separato. Calibrazione con 631 certificati e 6 esclusi per prove. Verifica con 1.600 richieste, 20 esaurimenti del Generator, **1.580 certificati**, 14 respinti per limiti T7 e nessun arresto deduttivo. I 14 esclusi erano MASTER fuori limite in v1 e restano fuori dalla matrice degli accettabili.

| v1 → v2 · ammissibili | EASY | NORMAL | HARD | EXPERT | MASTER |
|---|---:|---:|---:|---:|---:|
| EASY | 54 | 0 | 0 | 0 | 0 |
| NORMAL | 0 | 435 | 49 | 0 | 0 |
| HARD | 0 | 0 | 462 | 68 | 6 |
| EXPERT | 0 | 0 | 18 | 374 | 18 |
| MASTER | 0 | 0 | 0 | 0 | 82 |
| Totale v2 | 54 | 435 | 529 | 442 | 106 |

Tra gli ammissibili, 1.407 invariati, 141 promossi e 18 retrocessi. Le 49 promozioni NORMAL→HARD vengono dalla sequenza intermedia. Le 68 HARD→EXPERT valorizzano T6 distribuita e sostenuta. Le 24 promozioni a MASTER sono dovute a carico eccezionale. Sei saltano da HARD a MASTER, un limite interpretativo da verificare a parte con giocatori. Ad esempio, il seed 75800007 A+B2 8×8 richiede T6, dodici passi oltre T2, carico 6,06 e ambiguità 75%. Le 18 retrocessioni EXPERT→HARD hanno T6 ma carico o ambiguità sotto soglia. Il seed baseline 75600076 ha quattro passi avanzati, carico 2,25 e 72% di effetti elementari.

| Strategia | Matematicamente certificati | EASY/NORMAL/HARD/EXPERT/MASTER v2 | Esclusi | EXPERT senza T7 |
|---|---:|---|---:|---:|
| Baseline | 400 | 21/128/120/100/27 | 4 | 55 |
| A1 | 392 | 7/105/143/108/27 | 2 | 51 |
| B2 | 397 | 15/123/127/111/17 | 4 | 55 |
| A+B2 | 391 | 11/79/139/123/35 | 4 | 58 |

Il totale EXPERT senza T7 è 219. Includere il solo gruppo più alto non descriverebbe questa separazione.

## Catalogo e riferimento

| Livello | v1 → v2 | Gruppo | Carico | Ambiguità al picco | Cascata massima | Compattezza |
|---|---|---|---:|---:|---:|---:|
| 1 | NORMAL → NORMAL | T5 | 1,17 | 50% | 4 | 0,728 |
| 2 | EASY → EASY | T2 | 0 | — | 6 | 0,719 |
| 3 | EASY → EASY | T2 | 0 | — | 6 | 0,750 |
| 4 | HARD → EXPERT | T6 | 4,33 | 67% | 6 | 0,700 |
| 5 | EASY → EASY | T2 | 0 | — | 7 | 0,702 |
| 6 | EASY → EASY | T2 | 0 | — | 7 | 0,731 |
| 7 | NORMAL → HARD | T5 | 2,00 | 63% | 8 | 0,705 |
| 8 | EASY → EASY | T2 | 0 | — | 8 | 0,748 |
| 9 | HARD → HARD | T5 | 2,78 | 78% | 9 | 0,673 |
| 10 | NORMAL → HARD | T5 | 2,50 | 75% | 5 | 0,676 |

Cinque livelli restano interamente elementari. Il livello 4 combina ambiguità ampia e concatenazione lunga prima di una cascata, coerentemente con EXPERT anche senza T7. L’osservazione sulla meccanicità dei livelli iniziali resta plausibile. Le promozioni di tre livelli mostrano che alcune cascate finali seguono comunque un blocco deduttivo significativo. Nessun livello del catalogo è cambiato.

Il riferimento resta **EXPERT → EXPERT**, con un solo stallo T2 ma dieci passi avanzati consecutivi. Il carico 4,50 deriva dal peso di 16 effetti intermedi, 18 T6 e 1 T7, diviso per 10. Allo stallo sono aperte 8 regioni su 10, tutte con alternative e 6 con almeno tre candidati. La densità normalizzata è 0,788. Una prova con tre effetti non T1 passa il limite EXPERT. La cascata finale di sette impronte conserva il suo ruolo di chiusura gratificante. La compattezza 0,487 spiega una caratteristica visiva e resta fuori dalla categoria. Il confronto usa le misure ottenute dagli screenshot originali, senza distribuire la matrice.

## Geometria e sensibilità all’ordine

Il confronto integrato sperimentale aggiunge 0,25 al carico per ciascuna condizione tra densità 2×2 sotto P05 e articolazioni sopra P95 della baseline F5.7b dello stesso lato. Sposta 13 categorie su 1.566, tutte verso l’alto. Non migliora la stabilità alle simmetrie osservata. A 10×10 la correlazione Pearson con il carico è −0,265 per compattezza, +0,231 per articolazioni, +0,265 per terminali, +0,077 per segmenti, +0,251 per estensione, +0,103 per vicinato, +0,231 per confini, −0,145 per blocchi 2×2 e −0,149 per variabilità della dimensione delle regioni. Sono associazioni entro lato, insufficienti per usare la geometria come incremento di categoria. Un esempio con carico 3,15 e compattezza 0,685, e uno con carico 3,30 e compattezza 0,487, sono entrambi EXPERT T6. [Esempi senza soluzioni](f57c-examples.html)

| Trasformazione · 100 puzzle ciascuna | Cambi v1 | Cambi v2 | Salto massimo v2 | Esclusioni v2 |
|---|---:|---:|---:|---:|
| Rotazione 90° | 5 | 10 | 1 | 0 |
| Riflessione orizzontale | 4 | 4 | 1 | 0 |
| Inversione degli ID regionali | 2 | 3 | 1 | 0 |

Separare gli effetti di una deduzione diretta equivalente è un controllo unitario. Carico, ambiguità e cascata restano identici sulla fixture. Le simmetrie cambiano anche l’ordine fra proposte della stessa tecnica senza modificare il motore. Non è stato campionato l’intero insieme degli ordini equivalenti. Lo scarto massimo del carico è 1,80 in riflessione. Il v2 è leggermente più sensibile nell’insieme esaminato, benché i cambi osservati siano di una sola categoria. La robustezza non è ancora sufficiente per usare la categoria come soglia rigida su singoli puzzle vicini ai confini.

## Performance

Windows x64, Intel i7-1255U, Node 24.13.0. Si alterna l’ordine v1/v2 tra richieste. Ogni modello misura la classificazione completa, incluse le analisi progressive. Il v2 riusa la prima traccia risolta sia per le metriche v1 sia per il profilo sequenziale e non ripete la deduzione per profilare. Il tempo combinato comprende la generazione, il Solver interno e la classificazione v2. Le richieste fallite contribuiscono al costo.

| Fase, ms | Media | Mediana | P95 | P99 | Max |
|---|---:|---:|---:|---:|---:|
| v1 | 0,507 | 0,290 | 1,387 | 4,394 | 27,926 |
| v2 | 0,587 | 0,372 | 1,437 | 4,214 | 27,792 |
| Differenza appaiata | 0,080 | 0,070 | 0,368 | 0,733 | 2,426 |
| Combinato | 9,658 | 1,293 | 57,382 | 107,631 | 122,152 |

Il costo combinato per accettabile è 9,868 ms, con media sulle cinque dimensioni. Il delta di classificazione medio è circa il 16%. I risultati su PC non costituiscono un limite di latenza su iPhone. Un futuro confronto simultaneo dei due modelli potrebbe condividere il risultato della ricerca progressiva mediante una nuova API, se il costo lo giustifica. Il v1 di produzione conserva l’attuale API.

## Riproduzione e seguito

```powershell
node scripts/benchmark-difficulty-v2.js calibrate > calibrazione.json
node scripts/benchmark-difficulty-v2.js verify > verifica.json
./scripts/analysis/compare-screenshots.ps1 -Marked <raster-con-marcature> -Clean <raster-vuoto> -Confirmed 3,10 > riferimento.json
node scripts/analysis/aggregate-difficulty-v2.js calibrazione.json verifica.json riferimento.json > docs/f57c-aggregates.json
node scripts/analysis/render-difficulty-v2.js verifica.json > docs/f57c-examples.html
```

Per F5.7d conservare i due modelli come valutazioni parallele. Usare geometria, cascate e ritmo come profili separati per selezionare esempi a parità di lato e categoria. Confrontare in cieco gli esempi con principianti e giocatori esperti, in particolare intorno alle soglie, sui sei HARD→MASTER e sulle retrocessioni EXPERT→HARD. Verificare anche la resa della selezione per fascia prima di modificare progressione o catalogo. Il modello non misura direttamente la difficoltà umana e un singolo riferimento non convalida le soglie. [Dati e matrici per strato](f57c-aggregates.json)
