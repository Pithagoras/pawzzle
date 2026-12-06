# F5.7b — Crescita delle regioni e ritmo delle impronte

A+B produce la geometria più irregolare e allunga le concatenazioni avanzate nel 10×10. Riduce però la resa e aumenta il ricorso a T7. È la variante più informativa per proseguire la sperimentazione. La baseline distribuita resta la strategia di gioco.

## Strategie e disegno sperimentale

La baseline è `repair` v2, con estrazione uniforme dalla frontiera e riparazione guidata. A è `less-compact` v4, B è `multi-front` v5 e A+B è `less-compact-multi-front` v6. Si attivano esplicitamente con `GeneratorOptions.strategy` e intensità 1 o 2 in `geometryStrength`. L’omissione delle opzioni usa la baseline. Lo storico `baseline` v1 e `weighted-growth` v3 resta riproducibile.

- **A.** La probabilità di accettare una proposta di crescita è divisa per 1 + intensità × [2 × nuovi blocchi 2×2 + 0,35 × (vicini interni − 1)]. Gli agganci multipli tendono a riempire una cavità o a consolidare un rettangolo. La penalità è sempre finita.
- **B.** La preferenza è la media di tre condizioni binarie. La cella estende almeno un asse ancora inutilizzato, è distante almeno tre lati dall’ultima aggiunta della regione, oppure tocca una regione diversa. Il moltiplicatore è 1 − k × (1 − preferenza), con k=0,45 o 0,70. La probabilità di crescita resta positiva anche sui fronti meno favoriti.
- **A+B.** Combina il divisore A con il moltiplicatore B. Ogni estrazione, inclusa una proposta respinta, rispetta budget e cancellazione. Le ancore e la connettività sono preservate dalla crescita ortogonale. La riparazione non applica preferenze geometriche e continua a richiedere unicità e coincidenza con la soluzione costruita.

Il pilota usa 24 richieste per configurazione e lato 8–10, per 504 richieste totali. Seed iniziali 71.000.000 + lato×100.000. A1 è stata preferita ad A2 per la resa e il ritmo 10×10. B2 estende un po’ di più la geometria nel pilota e ha meno singolette a 10×10, pur con serie meno lunghe. A+B2 ha il segnale geometrico più forte e il miglioramento più chiaro sul ritmo nel 10×10 del pilota. La scelta congiunta bilancia resa, forma e ritmo senza ottimizzare sul riferimento esterno.

La verifica usa seed distinti e appaiati, da 72.000.000 + lato×100.000, con 60 richieste per strategia a 6×6 e 7×7 e 300 a 8×8, 9×9 e 10×10. Totale 4.080. Il campione è stato ridotto rispetto a 1.000 per strato per concentrare il costo sui lati maggiori e mantenere praticabile il confronto delle varianti. Le configurazioni condividono 256 candidati interni, 64 riparazioni, 50.000 nodi per certificazione, 2.000.000 unità per richiesta e 250.000 unità per analisi deduttiva o gruppo del classificatore. Ambiente Windows x64, Intel Core i7-1255U, Node 24.13.0. I tempi comprendono generazione e certificazioni delle richieste fallite o accettate. Le misure sul PC non costituiscono una misura di latenza su iPhone.

## Resa e costo

| Lato | Baseline certificati / accettabili | A1 | B2 | A+B2 |
|---|---:|---:|---:|---:|
| 6 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| 7 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| 8 | 300 / 300 | 300 / 297 | 300 / 300 | 300 / 299 |
| 9 | 300 / 295 | 300 / 298 | 300 / 293 | 300 / 291 |
| 10 | 292 / 287 | 274 / 263 | 290 / 286 | 264 / 246 |

Tutti i 4.000 certificati matematicamente risultano SOLVED. Di questi, 65 superano i limiti anti-frustrazione e sono esclusi. Le 80 richieste fallite sono tutte esaurimenti del budget di lavoro a 10×10. Zero anomalie strutturali o matematiche osservate. Verifica indipendente concordante su 60 puzzle, tre accettabili per strato. Zero duplicati esatti, dopo rinominazione o per simmetria entro ciascuno strato.

| 10×10 · strategia | Candidati | Riparazioni | Chiamate Solver | Nodi | Esauriti | Fuori limiti |
|---|---:|---:|---:|---:|---:|---:|
| Baseline | 2.526 | 45.395 | 47.921 | 152.219.569 | 8 | 5 |
| A1 | 4.015 | 71.889 | 75.904 | 233.061.546 | 26 | 11 |
| B2 | 2.720 | 46.641 | 49.361 | 152.035.089 | 10 | 4 |
| A+B2 | 4.464 | 75.387 | 79.851 | 242.373.100 | 36 | 18 |

| 10×10 · strategia | Media / mediana / P95 / P99 / max, ms per richiesta | Costo per accettabile, ms |
|---|---|---:|
| Baseline | 70,6 / 48,4 / 212,7 / 269,2 / 292,8 | 73,8 |
| A1 | 161,0 / 124,7 / 412,4 / 508,2 / 618,4 | 183,7 |
| B2 | 70,9 / 51,7 / 204,3 / 269,1 / 316,6 | 74,4 |
| A+B2 | 115,4 / 93,9 / 280,0 / 304,0 / 321,6 | 140,8 |

## Geometria e riparazione

| 10×10 · strategia | Compattezza | 2×2 per cella | Articolazioni per cella | Segmenti | Confini interni | Singolette medie per puzzle |
|---|---:|---:|---:|---:|---:|---:|
| Baseline | 0,613 | 0,170 | 0,273 | 1,062 | 0,344 | 0,784 |
| A1 | 0,577 | 0,148 | 0,315 | 1,073 | 0,367 | 0,624 |
| B2 | 0,602 | 0,159 | 0,282 | 1,065 | 0,356 | 0,797 |
| A+B2 | 0,566 | 0,133 | 0,336 | 1,087 | 0,378 | 0,670 |
| Riferimento F5.7a | 0,487 | 0,023 | 0,488 | 1,177 | 0,478 | 1 |

Indicatori centrali espressi come mediane, tranne le singolette. La quota mediana del massimo rettangolo regionale scende da 0,689 a 0,650 con A+B2. Le regioni ramificate, definite qui come almeno tre terminali e un’articolazione, passano dal 26,6% al 33,0% in media. Le regioni su una sola riga o colonna, escluse le singolette, passano dal 13,5% al 14,2%. La deviazione standard interna della compattezza cresce da 0,199 a 0,212. La maggior irregolarità non è spiegata da un aumento di singolette o da una crescita prevalentemente lineare.

Il callback diagnostico cattura la mappa iniziale del candidato poi certificato. Sul 10×10 tutte le mappe accettate matematicamente hanno subito almeno una riparazione. Per la baseline, la differenza media finale meno iniziale è −0,068 per la compattezza, −0,086 per i 2×2 e +0,079 per le articolazioni. Per A+B2 è rispettivamente +0,021, −0,025 e −0,018. La riparazione attenua parte del vantaggio iniziale di A+B2, ma le geometrie finali restano meglio separate. Il confronto appaiato riguarda solo candidati che hanno superato la certificazione. È distinta la spesa per riparazioni e tentativi falliti.

Con le tolleranze F5.7a si osservano a 10×10 zero casi vicini nella baseline e B2, uno in A1 e uno in A+B2, entrambi accettabili. La geometria del riferimento rimane più estrema. La somiglianza è una metrica descrittiva su un solo puzzle.

## Ritmo deduttivo e candidati unici

Vengono contate soltanto le regioni prive di impronta confermata. Una singoletta strutturale ha area uno. Una singoletta derivata ha area maggiore di uno e un candidato disponibile dopo esclusioni. Le distribuzioni di candidati e occorrenze sono raccolte prima di ogni passo, in quattro fasce individuate dalla quota di impronte già confermate. Sono osservazioni di stati della traccia, non conteggi di regioni distinte. Una cascata di impronte conta quante conferme T2 avvengono in un blocco consecutivo T1–T2. Per ogni nuova impronta si contano i passi oltre T2 dalla conferma precedente, incluso un eventuale passo avanzato che conferma l’impronta.

| 10×10 · strategia | Mediana stalli T2 / T5 | Serie oltre T2 mediana / P95 | Serie ≥10 | Mediana cascata impronte | Max passi avanzati prima di un’impronta, mediana | Regioni con alternative allo stallo T2, mediana |
|---|---|---|---:|---:|---:|---:|
| Baseline | 2 / 1 | 5 / 11 | 29/292 | 6 | 5 | 8 |
| A1 | 3 / 1 | 5 / 12 | 27/274 | 6 | 5 | 7 |
| B2 | 2 / 1 | 5 / 11 | 27/290 | 6 | 5 | 7 |
| A+B2 | 2 / 1 | 6 / 15 | 51/264 | 6 | 6 | 8 |
| Riferimento | 1 / 1 | 10 | 1/1 | 7 | 10 | 8 |

Le serie includono tutti i certificati matematicamente. Anche scartando tutte le 18 esclusioni di A+B2 dalle 51 serie lunghe, restano almeno 33 puzzle accettabili con serie ≥10, contro al massimo 29 per la baseline. Il numero di stalli non cresce nella mediana. Al primo stallo T2 del riferimento, tutte le otto regioni aperte mantengono alternative e i candidati sono 63. Nel 10×10 dei quattro campioni le mediane sui candidati degli episodi T2 sono 45, 43, 43 e 44. La quota mediana di effetti elementari è 69,5%, 67,0%, 72,0% e 64,0%, contro 65% del riferimento. La cascata di impronte più lunga resta di sei in mediana. Il riferimento trova due impronte elementari in apertura, la successiva dopo dieci passi avanzati, poi sette di fila. Le cascate possono dunque convivere con un blocco centrale impegnativo.

Nella prima fascia della soluzione le singolette derivate per stato sono 0,211 nella baseline e 0,183 in A+B2. Nell’ultima fascia sono 0,848 e 0,867. Il cambiamento dipende dalla fase della traccia. T7 cresce da 0,73 a 1,46 prove in media a 10×10. Il P95 del massimo di effetti per prova passa da 6 a 15 prima del filtro. Il gruppo minimo T7 è necessario rispettivamente in 71, 73, 61 e 88 casi. La distribuzione completa per tecnica, progressione di stato, gruppi minimi, classi e cascate è nel JSON.

### Catalogo statico

| Livello | Singolette strutturali iniziali | Impronte elementari in apertura | Cascata massima | Stalli T2 | Max passi avanzati prima della prossima impronta |
|---|---:|---:|---:|---:|---:|
| 1 | 2 | 2 | 4 | 1 | 4 |
| 2 | 2 | 6 | 6 | 0 | 0 |
| 3 | 1 | 6 | 6 | 0 | 0 |
| 4 | 0 | 0 | 6 | 1 | 9 |
| 5 | 1 | 7 | 7 | 0 | 0 |
| 6 | 1 | 7 | 7 | 0 | 0 |
| 7 | 0 | 0 | 8 | 1 | 3 |
| 8 | 2 | 8 | 8 | 0 | 0 |
| 9 | 0 | 0 | 9 | 1 | 4 |
| 10 | 2 | 2 | 5 | 2 | 7 |

Cinque puzzle si risolvono integralmente con T1–T2. In tutti e dieci, ogni impronta viene confermata con una tecnica elementare, anche se in cinque puzzle alcune conferme sono precedute da ragionamenti più avanzati. Nei livelli 4, 7 e 9 le cascate di tutte le impronte arrivano dopo il primo blocco di deduzioni avanzate e in assenza di singolette strutturali. L’osservazione del giocatore è quindi compatibile con le tracce. Le singolette di apertura spiegano solo una parte delle conferme in sequenza.

## Compromessi e seguito

- **B2** mantiene un costo e una resa vicino alla baseline. A 10×10 migliora poco la geometria e non aumenta le concatenazioni lunghe osservate. È un controllo utile per isolare l’effetto della penalità A.
- **A1** riduce la compattezza e aiuta su alcuni lati, ma sul 10×10 costa 2,49 volte la baseline per accettabile, senza aumento nelle serie di almeno dieci passi.
- **A+B2** è il candidato sperimentale più promettente per geometria e ragionamenti concatenati. A 10×10 costa 1,91 volte la baseline e riduce la resa accettabile dal 95,7% all’82,0%. Il suo impiego in produzione richiederebbe ulteriori prove di resa e giocabilità. In F5.7c conviene esaminare tempo logico fino alla prossima impronta, serie avanzate e regioni con alternative insieme alla qualità della prova T7. Nessuno di questi indicatori costituisce da solo una soglia di difficoltà umana.

## Riproduzione

```powershell
node scripts/benchmark-growth.js pilot > pilota.json
node scripts/benchmark-growth.js verify 1 2 2 > verifica.json
./scripts/analysis/compare-screenshots.ps1 -Marked <raster-con-marcature> -Clean <raster-vuoto> -Confirmed 3,10 > riferimento.json
node scripts/analysis/aggregate-growth.js pilota.json verifica.json riferimento.json > docs/f57b-aggregates.json
node scripts/analysis/render-growth-examples.js verifica.json > docs/f57b-examples.html
```

Per il riferimento si usano le sole misure aggregate. Il comando sugli screenshot originali ricalcola le nuove statistiche sul ritmo senza salvare il layout. Gli esempi sono 12 puzzle originali accettabili, uno per ciascuna combinazione di strategia e lato 8, 9 e 10, selezionati vicino alla compattezza mediana dello strato. [Esempi visivi](f57b-examples.html) · [Dati e distribuzioni](f57b-aggregates.json)
