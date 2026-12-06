# F5.7d.1 — Proposta di bilanciamento e collaudo in cieco

**Proposta sperimentale da sottoporre a collaudo.** Difficulty Engine v2 in orientamento canonico, controllo di ammissibilità anche sull’orientamento giocato, miscela per categoria, progression v3 e catalogo candidato. Il confronto automatico misura resa, forma e tracce. Le valutazioni dei giocatori restano da raccogliere. La PWA distribuita usa il classificatore v1, la curva v2 e il catalogo esistente.

## Orientamento e ammissibilità

La valutazione canonica riusa l’impronta delle regioni già disponibile. Sceglie la stringa lessicograficamente minima tra le otto simmetrie del quadrato, rinumerando le regioni per ordine di prima occorrenza. Sul pool di 947 puzzle certificati, l’orientamento canonico differisce dal naturale in **78 esiti**, inclusi **14 cambi di ammissibilità**. In nove casi il canonico supera il gate e il naturale no, in cinque succede il contrario. Un solo gate sull’orientamento canonico accetterebbe perciò alcuni puzzle che eccedono i limiti sul tabellone reale.

Su 99 casi con rotazione, riflessione e rinominazione, la valutazione canonica conserva lo stesso input nei tre confronti. Sul layout naturale cambiano rispettivamente 9, 5 e 3 esiti. Due cambi toccano l’ammissibilità. Solver e firma della partizione con le impronte confermano la corrispondenza della soluzione sotto simmetria nel sottocampione. Orientamento, layout e soluzione visualizzati rimangono quelli generati.

L’alternativa esplorativa dei casi prossimi a una soglia intercetta 40 dei 78 cambi su 474 casi segnalati. Il criterio considera ±0,25 sul carico e ±0,10 sulle soglie di ambiguità o estensione. Lascia 38 cambi fuori dalla fascia, quindi non sostituisce la canonicalizzazione. Il classificatore naturale costa in media 0,696 ms, quello canonico 0,673 ms inclusa la trasformazione da 0,034 ms. Le mediane sono 0,300 e 0,328 ms, P95 2,218 e 2,156 ms. La differenza fra orientamenti comprende il diverso percorso deduttivo e la variabilità temporale. Si esegue **una sola classificazione canonica per candidato**. La seconda analisi, nella forma originale, è riservata ai candidati già compatibili con la categoria. Entrambi gli orientamenti devono superare il gate, senza maggiorare i budget.

## Miscela e curva

| Categoria richiesta | Baseline | B2 | A+B2 |
|---|---:|---:|---:|
| EASY | 2/3 | 1/3 | 0 |
| NORMAL | 1/4 | 1/2 | 1/4 |
| HARD | 0 | 2/3 | 1/3 |
| EXPERT | 1/4 | 1/4 | 1/2 |
| MASTER | 0 | 1/3 | 2/3 |

Le quote definiscono la rotazione deterministica dei tentativi, non la categoria del risultato o le percentuali effettivamente ottenute. Le fasce ottenute dipendono dal classificatore, dalla resa e dai fallback. A è mantenuta nel pool comparativo. Il criterio di varietà confronta la compattezza, le articolazioni e la segmentazione con gli ultimi due puzzle. Le differenze inferiori a 0,025, 0,030 e 0,020 su tutte e tre le misure fanno preferire una delle prossime due proposte, sempre entro il budget. Il primo compatibile rimane disponibile. Nella configurazione completa la stessa finestra privilegia un EXPERT risolto senza T7, quando disponibile. Le altre metriche geometriche restano osservate e non sono filtri di esclusione.

La **progression v3** mantiene la famiglia di profili v2. Ai livelli 21–50, circa un terzo dei NORMAL non defaticanti passa a HARD con estrazione deterministica. Dal 51 le quote sono **10/15/45/24/6** per EASY/NORMAL/HARD/EXPERT/MASTER. Nei livelli ordinari dopo il 50, circa uno su cinque fra i profili 10×10 usa invece 9×9. Su 10.000 profili e seed di verifica 20261224, dopo il 50 risultano 6.353 griglie 10×10 su 9.950, contro 7.960 con v2. La simulazione conserva un massimo di due EXPERT o MASTER di fila, 1.998 defaticanti oltre il catalogo e intervalli di 3–7 livelli. La politica non usa dati di prestazione del giocatore.

## Benchmark su seed appaiati

Calibrazione con seed 20261214–15 e cinque livelli per finestra. Verifica disgiunta con 20261224–26 e otto livelli per finestra. Inizi delle finestre 11, 36, 61 e 106. Sono 40 e 96 richieste per modalità, rispettivamente. Le finestre iniziano con la sola esclusione del catalogo, poi conservano gli ultimi dodici layout della finestra. Nessun recupero automatico dopo esaurimento. I budget di ricerca per candidato e fascia e la politica di fallback sono quelli correnti. Ambiente Windows x64, Intel i7-1255U, Node 24.13.0. I tempi includono insuccessi e, nelle varianti con varietà, la misurazione geometrica durante la selezione. Le finestre sono un campione finito, in particolare per MASTER.

| Pipeline | Riuscite | Fallback dimensione / categoria | Costo per accettabile, ms | P95, ms | Richieste 10×10 riuscite | Costo / P95 10×10, ms |
|---|---:|---:|---:|---:|---:|---:|
| Distribuita v1 + curva v2 | 95/96 | 6 / 0 | 109,9 | 479,4 | 49/49 | 191,8 / 648,1 |
| Generator attuale + v2 naturale | 95/96 | 6 / 0 | 135,4 | 610,7 | 49/49 | 237,6 / 847,1 |
| Miscela + v2 canonico + curva v2 | 96/96 | 7 / 0 | 211,7 | 994,7 | 49/49 | 384,2 / 1.149,0 |
| A+B2 esclusiva + v2 canonico + curva v2 | 96/96 | 10 / 0 | 235,5 | 919,5 | 49/49 | 417,6 / 1.251,8 |
| Completa + progression v3 | 96/96 | 5 / 0 | 142,9 | 686,6 | 45/45 | 272,0 / 744,1 |

La colonna 10×10 parte dalle richieste a quel lato e include eventuali riduzioni di griglia nel costo. La configurazione completa ha ottenuto **44 griglie effettive 10×10**, contro 47 della produzione. Fra queste, 19 richiedono T6 e almeno cinque passi oltre T2, contro 18/47. Sull’intero campione sono 26/96 contro 25/95. La mediana della serie avanzata è quattro in entrambi. La mediana e la media delle classificazioni non dimostrano ancora una differenza percepita. La compattezza media passa da circa 0,64 a 0,63 nella completa e a 0,60 in A+B esclusiva. Il numero medio di prove T7 nella completa è 0,24 contro 0,25 della distribuita. Le 96 selezioni complete usano 20 baseline, 46 B2 e 30 A+B2. Le categorie effettive sono 8 EASY, 34 NORMAL, 34 HARD, 16 EXPERT e 4 MASTER. Quattro richieste MASTER sono poche per dedurre una resa generale. Le pipeline v1 e v2 naturale esauriscono entrambe una richiesta EASY 8×8 al livello 67. Nella completa si contano 314 scarti di categoria, 9 insuccessi di generazione e 5 esclusioni per prove. Il selettore distribuito espone il totale tentativi, mentre le varianti sperimentali espongono anche i motivi.

La riserva simulata usa un solo Worker seriale e cinque posti. Prima dell’avvio attende i primi cinque puzzle. La mediana del riempimento iniziale è 360 ms per la distribuita e 738 ms per la completa, entrambe con 12 riempimenti iniziali su 12. Il massimo è 1.191 ms e 1.477 ms rispettivamente. Con consumi ogni 100 ms si osservano 4 attese per riserva vuota nella distribuita, 4 in v2 naturale, 4 nella miscela, 8 in A+B esclusiva e 2 nella completa. Con consumi ogni dieci secondi nessuna attesa di riempimento. Un insuccesso di selezione blocca una finestra della distribuita e una del v2 naturale, distinto dall’attesa di riempimento. Queste sono simulazioni a partire dai tempi misurati sul PC, senza rendering o misure del dispositivo. [Dati e profili](f57d-aggregates.json)

## Proposta per il catalogo

Tutte le voci mantengono lo stesso lato e la categoria sperimentale richiesta nelle forme naturale e canonica. Le proposte principali e le alternative sono state ricontrollate con l’enumeratore indipendente. I livelli 2, 9 e 10 conservano il layout attuale. Le altre voci sono proposte da giocare e confrontare prima dell’eventuale sostituzione. Gli ID di progressione resterebbero sequenziali.

| Livello | Lato | v1 → v2 canonico | Strategia o layout | Serie oltre T2 / cascata | Ambiguità | Compattezza | Seed alternativo |
|---|---:|---|---|---:|---:|---:|---:|
| 1 | 6 | EASY → EASY | Baseline 81800023 | 0 / 6 | 0% | 0,722 | 81800003 |
| 2 | 6 | EASY → EASY | Attuale | 0 / 6 | 0% | 0,719 | 81800003 |
| 3 | 6 | NORMAL → NORMAL | Baseline 81800001 | 4 / 3 | 80% | 0,668 | 81800002 |
| 4 | 6 | NORMAL → NORMAL | Baseline 81800002 | 2 / 3 | 75% | 0,813 | 81800004 |
| 5 | 7 | NORMAL → NORMAL | Baseline 81900001 | 2 / 4 | 71% | 0,650 | 81900004 |
| 6 | 7 | HARD → HARD | B2 81900004 | 5 / 5 | 71% | 0,718 | 81900012 |
| 7 | 8 | NORMAL → NORMAL | B2 82000001 | 5 / 6 | 83% | 0,685 | 82000007 |
| 8 | 8 | HARD → HARD | B2 82000009 | 6 / 5 | 88% | 0,532 | 82000019 |
| 9 | 9 | HARD → HARD | Attuale | 4 / 9 | 78% | 0,673 | 82100000 |
| 10 | 10 | NORMAL → HARD | Attuale | 7 / 5 | 75% | 0,676 | 82200007 |

Solo i primi due puzzle sono interamente elementari. Le proposte 6 e 8 introducono T6 senza T7, con il 7 come ritorno a NORMAL. La geometria del livello 8 è sensibilmente più aperta del livello 6. Le alternative sono sostituzioni puntuali per la stessa posizione. Prima di combinarne più di una, ricontrollare duplicati e transizioni.

## Collaudo in cieco

Distribuire ai partecipanti **soltanto** la [pagina HTML giocabile](f57d-blind-trial.html). Contiene dodici puzzle originali con soluzione unica concordante con l’enumeratore indipendente. I codici P01–P12 seguono un ordine fisso, non ordinato per categoria. La pagina usa le gesture fondamentali e la logica di gioco già presenti, senza aiuti. Le quattro valutazioni sono da 1 a 5 e le osservazioni sono facoltative. Si può registrare una rinuncia e passare oltre. Il tempo misura la partita visibile e attiva, escludendo valutazione, perdita e vittoria. Errori e reset sono cumulati per puzzle. L’esportazione JSON contiene le valutazioni e i soli codici, con fascia d’esperienza facoltativa. Il salvataggio locale usa una chiave separata dalla PWA. Se il browser blocca lo storage, esportare prima di chiudere. Su iPhone usare un browser che esegua la pagina, servendola come file statico se l’anteprima del sistema non esegue JavaScript. Le soluzioni servono al controllo locale delle mosse e rimangono nel sorgente, fuori dalla vista del giocatore.

La [chiave per chi conduce il collaudo](f57d-trial-key.json) consente di unire i risultati dopo la prova. Conserva v1, v2 naturale e canonico, strategia e metriche. Il set contiene introduttivi, categorie stabili, promozioni e una retrocessione, una concatenazione lunga T6, un EXPERT con una prova breve e una coppia HARD 9×9 con forme contrastanti. Raccogliere una sessione dell’esperto e, se disponibili, sessioni di principianti. Valutare ragionamento e soddisfazione insieme a errori e rinunce. Registrare separatamente impressioni e casi anomali invece di trattare un campione piccolo come validazione statistica.

## Piano di migrazione per F5.7d.2

1. Approvare una configurazione dopo aver letto gli export e confrontato livelli, esperienze e casi di frustrazione. Versionare separatamente classificatore, curva e catalogo, oltre alla configurazione effettiva di selezione.
2. Conservare una definizione immutabile del catalogo precedente. Per una sessione statica assegnata o un esito ancora visibile, associare la definizione originale al salvataggio prima di usare i nuovi layout. Non riassociare una vecchia partita alla nuova griglia con lo stesso ID.
3. Conservare progressi, ID completati, sessione, puzzle corrente, marcature, timer, vite, statistiche, saldo, Prova e storia recente. Conservare eventuali puzzle futuri compatibili con la configurazione approvata. Sostituire soltanto la parte incompatibile della riserva senza buchi nella sequenza. Scrivere il record versionato atomicamente.
4. Annullare la generazione precedente e ignorarne gli esiti pendenti. Avviare il nuovo riempimento solo dopo persistenza riuscita. In caso di errore, mantenere il record precedente e rendere esplicita la riprova.
5. Verificare update offline, ripresa da cataloghi diversi, vittoria salvata, migrazione con Prova, Worker e riserva. Ripetere Foundation, E2E e collaudo iPhone dopo l’integrazione autorizzata.

## Riproduzione

```powershell
node scripts/benchmark-balance.js calibrate > calibrazione.json
node scripts/benchmark-balance.js verify > verifica.json
node scripts/benchmark-balance.js pool > pool.json
node scripts/analysis/aggregate-balance.js calibrazione.json verifica.json pool.json > docs/f57d-aggregates.json
node scripts/build-blind-trial.js pool.json
```

Per F5.7d.2 la configurazione completa è il candidato prioritario. Il costo dei 10×10 e la limitata differenza nelle sequenze lunghe giustificano il mantenimento della baseline come controllo. La decisione applicativa resta in attesa degli esiti qualitativi e dell’autorizzazione.
