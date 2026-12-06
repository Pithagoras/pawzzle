# F5.7a — Analisi comparativa matematica, geometrica e deduttiva

Il riferimento conferma che il tipo di ragionamento cercato è già esprimibile dal Deduction Engine. Il livello 540 è EXPERT, si risolve con una sola prova breve per contraddizione e ha una sequenza avanzata lunga prima di tornare a mosse elementari. La differenza più netta rispetto ai 10×10 Pawzzle è geometrica. Il numero di stalli e la quota complessiva di effetti elementari, presi isolatamente, discriminano poco questo riferimento.

## Verifica delle immagini

Entrambi i raster sono 739×1600, mostrano «Livello 540» e contengono una griglia 10×10. Il primo mostra due impronte e un punteggio di 1248, il secondo è privo di marcature e mostra punteggio zero. Il campionamento del raster vuoto identifica dieci fondi, numerati in ordine di prima occorrenza per separare identità logica e colore. I centri delle celle partono da (54, 533), con passo di 70 pixel su entrambi gli assi. Per ogni cella del raster marcato si confrontano quattro punti interni scostati dal centro di ±24 px in orizzontale e ±14 in verticale. Almeno tre confronti su quattro concordano in tutte le 100 celle, con tolleranza 18 sul massimo scarto RGB. La soglia di raggruppamento del raster vuoto è 12 sulla stessa distanza. Non è stato necessario correggere alcuna cella.

La prova geometrica può essere ripetuta sui due originali usando il comando sotto. La matrice analizzata è transitoria. Il report conserva un riscontro aggregato, senza riprodurre il livello giocabile.

| Riscontro | Valore verificato |
|---|---|
| Dimensione, regioni, connettività | 10×10, 10 regioni, tutte ortogonalmente connesse |
| Cardinalità ordinate | 1, 2, 3, 5, 8, 10, 13, 15, 21, 22 |
| Perimetri ordinati | 4, 6, 8, 12, 18, 22, 28, 28, 40, 46 |
| Blocchi 2×2 e rettangolo più grande | 4 blocchi nel tabellone, rettangolo massimo di area 8 |
| Confini | 86 lati interni su 180, distribuiti fra 17 coppie di regioni |
| Certificazione | Solver UNIQUE, 21.223 nodi. Enumeratore indipendente: una soluzione identica |
| Immagine parziale | 2 impronte concordi con la soluzione, 69 croci manuali, 0 croci usate come premesse |

Le 69 croci, contate manualmente e confermate dal campionamento dei tratti bianchi, si distribuiscono per riga come 9/9/8/6/5/5/6/7/6/8. Tutte le esclusioni corrispondenti sono state dimostrate **dopo** l’avvio dell’analisi parziale. Le due impronte visibili sono state le sole premesse iniziali. Non è stata usata la soluzione del Solver durante la deduzione.

## Matematica e ritmo

| Riferimento | T1 | T2 | T3 | T4 | T5 | T6 | T7 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Deduzioni, stato vuoto | 8 | 9 | 2 | 0 | 4 | 3 | 1 |
| Celle determinate, stato vuoto | 56 | 9 | 11 | 0 | 5 | 18 | 1 |

Il gruppo minimo fra quelli testati è **T1–T7**, con esito SOLVED. Le quote degli effetti sono 65% T1–T2, 16% T3–T5, 18% T6 e 1% T7. Il classificatore v1 restituisce EXPERT. La sola prova T7 ha tre effetti T2–T6 al suo interno, entro il limite EXPERT di 3 prove e 8 effetti e il limite globale di 8 prove e 20 effetti. Nessuna ipotesi annidata. Lo stato parziale si risolve anch’esso, in 25 passi anziché 27, con la stessa prova.

Uno **stallo di gruppo** inizia nello stato prima della prima deduzione superiore al gruppo, quando la scansione a priorità del motore ha esaurito le tecniche di quel gruppo. Tutte le deduzioni superiori consecutive contano come un unico episodio. L’episodio si chiude con il primo passo di nuovo nel gruppo. Si misura la cascata sommando gli effetti del blocco di passi nel gruppo immediatamente successivo. Uno STALLED globale può aggiungere un episodio terminale se non è già aperto. Interruzioni e stati risolti non sono stalli terminali. La lunghezza delle serie è in passi del motore, mentre la cascata conta le celle effettivamente determinate.

- T1–T2 si esauriscono dopo il quarto passo, con **8 impronte mancanti e 63 candidati**. Nelle righe e nelle colonne occupate dai candidati i conteggi sono 7, 8, 8, 8, 8, 8, 8, 8 in ciascun asse. Le otto regioni aperte hanno 2, 2, 3, 7, 8, 13, 14 e 14 candidati. Servono **10 passi consecutivi oltre T2** per sbloccare un nuovo passo elementare. La cascata successiva determina 28 celle.
- T1–T5 si esauriscono dopo il decimo passo, ancora con 8 impronte mancanti e **47 candidati**. I conteggi per le righe aperte sono 2, 2, 6, 7, 7, 7, 8, 8, per le colonne 5, 5, 5, 6, 6, 6, 7, 7 e per le regioni 2, 2, 3, 3, 5, 8, 12, 12. Seguono quattro passi sopra T5. La serie elementare più lunga dell’intera traccia è di 13 passi.
- Su 32 puzzle Pawzzle 10×10 ruotati di 90°, il conteggio T2 cambia in 5 casi e T5 in 8. Il gruppo minimo resta uguale nel campione, mentre la quota elementare differisce fino a 9 punti percentuali. La traccia descrive il percorso del motore e risente dell’ordine di scansione.

## Formule geometriche e riproduzione

Per ogni regione, A è l’area in celle e P la somma di 4 meno il grado ortogonale interno per cella. Compattezza = 16A/P², con valore 1 per un quadrato. Riempimento = A/area del rettangolo circoscritto. Il rettangolo pieno massimo è cercato su tutte le celle d’origine riducendo la larghezza utile a ogni riga. I quadrati 2×2 sono contati una volta per origine. Il grafo usa distanze minime in numero di lati. Il diametro è la massima distanza minima. Un grado uno indica un terminale e un grado almeno tre una giunzione. L’articolazione è un vertice la cui rimozione disconnette la regione. Il corridoio conta celle con due vicini opposti e nessun vicino sull’altro asse. Le appendici contano le componenti di una o due celle separate togliendo un’articolazione. La stessa appendice può contribuire in più tagli. Questi indicatori descrivono proprietà diverse, senza combinarle in un punteggio.

I lati fra regioni sono contati una volta per coppia. La densità dei confini interni è il totale dei lati fra regioni diviso per 2N(N−1), dove N è il lato del tabellone. I segmenti sono sequenze massimali contigue dello stesso ID lungo ciascuna riga o colonna, normalizzate per il numero di righe e colonne occupate. Le metriche regionali normalizzate, poi mediate sul tabellone, dividono i conteggi per A, il diametro per max(1,A−1), l’estensione per 2N, i vicini per N−1. La regione «grande» occupa almeno 2N celle. La variabilità delle aree usa la deviazione standard di popolazione. P05 e P95 sono a rango più vicino superiore. La mediana interpola i due valori centrali.

```powershell
./scripts/analysis/compare-screenshots.ps1 -Marked <raster-con-marcature> -Clean <raster-vuoto> -Confirmed 3,10 > reference.json
node scripts/analyze-puzzle-complexity.js sample 1000 > pawzzle.json
node scripts/analysis/aggregate.js reference.json pawzzle.json > f57a-aggregates.json
```

Gli indici di impronta sono a base zero. Gli strumenti sono separati dal gioco. Baseline Generator v2 a riparazione guidata, classificatore v1, curva v2, Node 24.13.0 e Windows x64. Budget di produzione 256 candidati interni, 50.000 nodi, 2.000.000 unità per generazione, 250.000 unità deduttive. I generatori diretti partono dal seed 57.000.000 + N×100.000, 1.000 richieste per dimensione. La pipeline usa seed 20261204–20261207 e i livelli 11–150, round 0, campionati in tre sequenze per seed. Esclude il catalogo e i 12 layout recenti della sequenza. Non simula il calendario del Worker né le partite già giocate prima di ogni fascia.

## Campioni Pawzzle

| Dimensione | Generati direttamente | Esauriti | Fuori dai limiti deduttivi | Selezionati dalla curva v2 |
|---|---:|---:|---:|---:|
| 6×6 | 1.000 | 0 | 1 | 28 |
| 7×7 | 1.000 | 0 | 1 | 7 |
| 8×8 | 1.000 | 0 | 5 | 66 |
| 9×9 | 1.000 | 0 | 11 | 114 |
| 10×10 | 978 | 22 | 28 | 345 |

Le 4.978 generazioni riuscite hanno certificazione matematica. Le 46 esclusioni successive riguardano il gate deduttivo di ammissibilità. La pipeline ha chiuso 560/560 richieste. I fallback dimensionali e di categoria, che possono sovrapporsi, sono rispettivamente 3 e 1 ai livelli 11–50, 25 e 1 ai 51–100, 26 e 7 ai 101–150. Il gruppo minimo T6 o T7 compare in 57/160 richieste riuscite ai livelli 11–50, 124/200 ai 51–100 e 126/200 ai 101–150. Il report JSON conserva dimensioni e categorie richieste ed effettive, distribuzioni geometriche e deduttive complete per dimensione, categoria 10×10 e coorte, medie, mediane, P05/P95 ed estremi. [Risultati aggregati](f57a-aggregates.json)

| 10×10 · categoria | Diretti / selezionati | Mediana effetti T1–T2 diretti [P05–P95] | Mediana stalli T2 / T5 diretti | Mediana serie avanzata T2 diretti |
|---|---:|---:|---:|---:|
| EASY | 10 / 0 | 100% [100–100] | 0 / 0 | 0 |
| NORMAL | 282 / 23 | 84% [72–96] | 2 / 0 | 3 |
| HARD | 293 / 181 | 65% [45–86] | 2 / 1 | 5 |
| EXPERT | 305 / 121 | 61% [39–86] | 2 / 2 | 7 |
| MASTER | 88 / 20 | 60% [31–82] | 3 / 3 | 10 |
| Riferimento | 1 | 65% | 1 / 1 | 10 |

La coorte diretta include anche i MASTER fuori dai limiti. La pipeline non ha prodotto EASY 10×10 per la politica dimensionale in vigore. Il campione diretto EASY a quella dimensione è piccolo.

| Geometria 10×10 | Riferimento | Diretti · mediana [P05–P95] | Selezionati · mediana |
|---|---:|---:|---:|
| Compattezza | 0,487 | 0,611 [0,533–0,696] | 0,609 |
| Articolazioni per cella | 0,488 | 0,274 [0,169–0,384] | 0,272 |
| Blocchi 2×2 per cella | 0,023 | 0,168 [0,117–0,218] | 0,168 |
| Segmenti | 1,177 | 1,061 [1,024–1,114] | 1,063 |
| Confini interni | 0,478 | 0,344 [0,300–0,394] | 0,344 |
| Variabilità dell’area | 7,225 | 7,470 [5,621–9,869] | 7,403 |

Un confronto esplorativo richiede, contemporaneamente, scarti assoluti al più di 0,05 per compattezza, articolazioni, quadrati 2×2 e segmenti, e al più di 1,5 celle per la deviazione standard delle aree. Corrisponde **1/978 diretti (0,10%)** e **0/345 selezionati**. Il caso diretto è il seed 58000008, MASTER ammesso, con 66% di effetti elementari, 3 stalli T2, 4 prove e serie avanzata massima 5. Con soglie esatte del riferimento, nessun diretto raggiunge simultaneamente la bassa densità di 2×2 e il numero di segmenti osservati. Le soglie esplorative sono descrittive e dipendono dalla scelta delle tolleranze.

## Correlazioni

Pearson, separatamente per lato, riduce la mescolanza delle dimensioni. A 10×10 nel campione diretto, compattezza e quota elementare r=+0,261, articolazioni e quota elementare r=−0,233, blocchi 2×2 e quota elementare r=+0,134. Per stalli T2, compattezza r=−0,180, articolazioni r=+0,167, variabilità dell’area r=−0,100, segmenti r=+0,126 e densità di confini r=+0,170. Fra 6×6 e 10×10, lato e compattezza r=−0,540, lato e segmenti r=+0,476. Le correlazioni entro dimensione sono deboli o moderate e non identificano un effetto causale. Il JSON riporta tutte le dimensioni. L’esempio vicino geometricamente e diverso nel ritmo è un ulteriore controesempio a un legame deterministico.

## Dieci risposte per F5.7

1. **Classificazione:** EXPERT v1, entro i limiti anti-frustrazione.
2. **Tecniche:** sufficienti sul riferimento. Il gruppo minimo include T7 e la prova è breve.
3. **Geometria:** sì, in senso descrittivo. Compattezza, articolazioni, segmenti e 2×2 sono fuori dall’intervallo P05–P95 dei diretti 10×10. Manca una popolazione esterna con cui fare inferenza.
4. **Stalli elementari:** no. La mediana Pawzzle 10×10 è due per T2, contro uno. È la durata del blocco di ragionamento a distinguere il riferimento. Solo 115/978 diretti e 40/345 selezionati raggiungono una serie avanzata di dieci passi.
5. **Quota elementare:** da sola è insufficiente. Il 65% del riferimento coincide con la mediana HARD e ricade negli intervalli HARD, EXPERT e MASTER.
6. **Capacità del Generator:** produce almeno un caso vicino secondo la definizione esplorativa, con una forma meno estrema del riferimento per 2×2 e segmenti.
7. **Frequenza:** circa 0,10% nei diretti 10×10 e nessun caso osservato nella coorte selezionata. Il campione non esclude eventi rari.
8. **Origine del problema:** i dati indicano una differenza geometrica già prima della selezione. La curva iniziale espone meno spesso T6/T7 e il classificatore aggrega percorsi con ritmi differenti. Questi fattori possono contribuire insieme. Il ritrovamento di un solo caso vicino impedisce di attribuire alla selezione la sua assenza nel campione giocabile.
9. **Metriche promettenti:** segmenti e confini per l’intreccio, articolazioni e densità di 2×2 per distinguere appendici e masse compatte, lunghezza del blocco avanzato e candidati residui per il ritmo. Mantenere separati geometria e costo cognitivo.
10. **Esperimenti F5.7b:** confrontare a seed appaiati crescita che penalizza il completamento di blocchi 2×2 e crescita che privilegia più fronti con confini distribuiti. Misurare prima la resa di ciascun intervento indipendente, poi la combinazione. Controllare articolazioni, segmenti e dimensioni delle regioni per evitare corridoi sterili o molte singolette. Conservare i gate e misurare unicità, validità, risolvibilità, resa a budget, duplicati e ritmo. Qualunque successivo punteggio richiede dati di giocabilità.

Un singolo puzzle di riferimento e la percezione di un giocatore con oltre 500 livelli all’attivo non stimano la difficoltà umana di un’intera popolazione. Il collaudo con principianti ed esperti appartiene alla F5.7e.
