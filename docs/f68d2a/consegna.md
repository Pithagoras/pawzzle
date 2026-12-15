# F6.8d.2a · Che cosa manca fra premessa e mossa

**Esito per Alberto e ChatGPT.** La prima priorità è la T2 con impronta di supporto. In tutti gli 80 casi osservati il selettore conosce le alternative ancora vuote che l’impronta esclude. Il messaggio omette la relazione e Spotlight lascia al buio tutte e 129 le alternative. Per questa famiglia si può intervenire in presentazione conservando il selettore. Per le T7 articolate manca invece la catena nella proiezione ricevuta dalla vista.

[Documento unico con le 28 schede](schede.md) · [Galleria](galleria.md) · [Matrice A–G](matrice.md)

## Il rilievo fisico e due riscontri distinti

Alberto, 10×10, livello 58. Testo riportato durante il collaudo.

> Con l'impronta illuminata, nella colonna 5 resta un solo posto. Metti l'impronta in riga 5, colonna 5.

Secondo il resoconto, R10C7 rossa e R5C5 azzurra erano illuminate. R10C5 verde era in penombra. Se le altre posizioni della colonna 5 sono davvero escluse e R10C5 è l’unica alternativa ancora vuota, l’unicità di riga la elimina grazie a R10C7. Questa lettura è plausibile. Le X visibili da sole non provano la premessa. Mancano stato riproducibile, geometria identificata e certificato della partita. Il numero di livello non permette di ricavarli.

| Riscontro 10×10 | Prova e limite |
|---|---|
| [T2-04 originale](schede.md#t2-04) | A58-20. R3C2 elimina R3C3 e resta R6C3. R3C2 e R3C3 condividono riga, regione e lato. La prova certifica l’esclusione senza scegliere fra queste ragioni. |
| [T2-06 variante controllata](schede.md#t2-06) | A58-21v. Rimossa la sola X in R7C3 dal prefisso A58-21. R7C1 e R7C3 condividono solo la riga. Restano due vuoti nella colonna 3, ma una sola candidata. Il selettore ricalcolato restituisce R6C3 con supporto R7C1 ed esclusione R7C3. |

![T2-06, colonna 3 con alternativa in ombra](img/T2-06.png)

Le due schermate hanno lo stesso testo e la stessa destinazione, ma cambiano impronta, alternativa e ragione. Questo è il limite di «Con l’impronta illuminata». La variante è separata dai conteggi del corpus. Nessuna delle due catture è quella di Alberto.

## Corpus e verifiche

Baseline locale pulita su main 654a738, origin/main cf25aa2. [F6.8d.1](../f68d1/consegna.md) approvata tecnicamente da Alberto e ChatGPT e preservata, incluso il fondo al 50%. Il FAIL fisico resta in attesa di ricollaudo. Riferimenti precedenti [F6.8a](../f68a/analisi-aiuto-logico.md), [F6.8b](../f68b/consegna.md), [F6.8c](../f68c/consegna.md), [F6.8c.1](../f68c1/consegna.md), [F6.8c.2](../f68c2/consegna.md) e [F6.8d](../f68d/consegna.md).

| Tecnica | Prefissi originali | Schede | Copertura |
|---|---:|---:|---|
| T1 | 75 | 3 | Riga parziale, colonna, diagonali. Nessuna T1 scelta per sola regione. |
| T2 | 431 | 6 | Regione, riga, colonna, supporto semplice e multiplo, inclusa una variante. |
| T3 | 84 | 3 | Regione verso riga e colonna, effetti parziali, anche 11×11. |
| T4 | 22 | 3 | Riga e colonna verso regione, effetti parziali. |
| T5 | 54 | 3 | Due o tre candidate, vicine comuni, una sola esclusione residua. |
| T6 | 15 | 3 | Coppie di regioni verso righe e colonne, tripla di righe verso regioni. |
| T7 | 7 | 7 | Tutte indirette, cinque esclusioni e due posizionamenti. Nessuna diretta selezionata. |

Ricostruiti 633 prefissi 7–11 e 55 legacy 6×6 con [hintStates](../../tests/fixtures/hint-states.ts). Ogni stato precede un passo di analyzeDeduction. I passi precedenti sono trascritti come impronte e X. Il selettore contestuale sceglie di nuovo sullo stato ottenuto. Le frequenze descrivono prefissi correlati, anche su geometrie ripetute, e non stimano la frequenza in partita. Le 28 schede privilegiano differenze di ragionamento. I 27 originali provengono dal corpus 7–11. Non è stato forzato alcun filtro di tecnica. La T7 diretta isolata nel test geometrico perde contro T2 in selezione ordinaria e resta fuori.

- Estrazione locale con Node e i moduli TypeScript del progetto, senza consultare la soluzione per stabilire cause, validità o azioni. I dati passati all’analisi sono dimensione, regioni e marcature. Le X normali partono candidate. Impronte anche rivelate ed errori certificati hanno statuto diverso.
- Per le 28 schede, riprodotte le esclusioni ricostruite e le eventuali T1 di supporto. Verificati premesse positive, unità ed effetti contro le regole del motore. Una scansione può produrre più passi sul medesimo stato. Per le ricostruzioni si è ammesso il riscontro anche su uno stato anteriore e si è controllata l’applicabilità degli effetti sullo stato corrente. Per il passo conclusivo e le tracce ipotetiche il riscontro è sullo stato corrente. Questa è una verifica interna al motore, senza un secondo solver.
- Build con `vite build --mode regression --outDir dist-regression/site`. Chromium Playwright a 414×848, 28 PNG interi da 414×848. [Ingresso di regressione](../../tests/fixtures/regression-entry.tsx) con puzzle della fixture, stato e suggerimento calcolato. Il gioco riceve la definizione completa richiesta dal comando di rivelazione, mai attivato. Livello ricavato dall’identificativo della fixture, sfondo e saldo del banco di regressione. Apertura dai comandi reali. Nessun ritocco grafico. Le catture documentano la vista Game, senza simulare la persistenza della partita fisica.
- Su 28/28 confrontati testo DOM con hintText, indici illuminati con spotlight, regioni con la geometria e immagini CSS delle anteprime con le azioni di esclusione su celle vuote. La corrispondenza tecnica non garantisce comprensione. I giudizi A–G sono ipotesi editoriali. Nessun test su dispositivi fisici in questa fase.
- Solo documentazione. Verificati 203 collegamenti, le dimensioni dei PNG e la corrispondenza delle 28 mappe e marcature trascritte con gli stati di cattura. Nessuna modifica applicativa, ai test o alle dipendenze. Non ripetuta la Foundation di F6.8d.1. Gli strumenti di estrazione e cattura sono temporanei e non entrano nella consegna.

## Dove si separano prova, testo e luce

1. [App](../../src/presentation/App.tsx) passa geometria e stato a [findLogicalHint](../../src/application/logical-hint.ts). Le [regole](../../src/domain/deduction-rules.ts) producono premesse, esclusioni nelle sorgenti, unità ed effetti. Il selettore mantiene T2 → T1 → T3/T4 → T5 → T6 → T7. Per T2 può anticipare esclusioni ancora vuote solo se una stessa impronta le giustifica tutte.
2. analyzeLogicalHint restituisce anche la ricostruzione delle esclusioni già segnate. È distinta da hint.reconstructed, che conserva l’eventuale T1 specifica di supporto. hint.step mantiene il passo scelto e, per T7, la prova. project ricava HintSuggestion. [Game](../../src/presentation/Game.tsx) memorizza solo suggestion per la consultazione.
3. [LogicalHintPanel](../../src/presentation/LogicalHintPanel.tsx) invoca hintText con suggerimento e dimensione. [Board](../../src/presentation/Board.tsx) invoca spotlight. Le due funzioni sono nello [stesso file](../../src/presentation/spotlight.ts), ma decidono separatamente. La prima costruisce il messaggio, la seconda unisce actions, candidates, premises solo per T1/T7 e l’eventuale directSupport.paw. Nessuna delle due usa directSupport.excluded per spiegare il passaggio.
4. Board assegna data-hint-action soltanto agli indici di actions. Il [CSS](../../src/presentation/style.css) mostra la X vuota solo su celle vuote con azione exclude durante la consultazione. represented registra effetti già coperti. Le celle illuminate per contesto non ricevono un’azione. Il posizionamento non genera anteprime, anche quando una X manuale occupa la destinazione.

| Informazione | Disponibilità e conseguenza |
|---|---|
| Conclusione | action e actions sono normative. In T2 candidates coincide con la candidata finale. In T7 indica la cella ipotizzata, con verso in contradiction.assumption. |
| Alternative e premesse | T1 usa premises per l’impronta. T2–T6 vi mettono le esclusioni certificate nelle unità sorgenti. candidates contiene le possibilità del passo. Le alternative T2 vuote già eliminate sono in directSupport.excluded. Non si può interpretare ogni premises come impronta. |
| Causa e geometria | T1 ha un gruppo scelto in ordine riga, colonna, regione, contatto. T2 conserva una relazione fra un’impronta e più escluse, senza motivazione per singola cella. Con size si verificano riga, colonna e contatto. Per la regione serve anche regions, già disponibile sul tabellone. Il colore segue l’indice di regione. |
| Unità e dipendenze | units e sourceUnitCount separano sorgenti e destinazioni. T6 può richiedere la mappa per raggruppare le candidate per colore. Le origini delle esclusioni pregresse non sono nel contratto. La ricostruzione è ordinata, senza grafo causale esplicito. |
| Contraddizione | La proiezione conserva ipotesi, conflitto, eventuale unità terminale e indicatore indirect. La traccia T1–T6 resta in step.proof.trace del [motore](../../src/domain/puzzle-deduction.ts). Per empty-unit, conflict.cells comprende tutta l’unità, incluse le X preesistenti. Non equivale alle sole candidate eliminate dall’ipotesi. |

## Lettura della matrice

- **T1 e T5.** Il rapporto spaziale è spesso verificabile a vista. Il caso T5-02 richiede di controllare che ognuna delle tre posizioni tocchi entrambi i bersagli. T5-03 mostra perché l’azione singolare va conservata quando una vicina è già segnata.
- **T2.** 351 casi senza supporto, 80 con supporto. Di questi ultimi 49 hanno una sola alternativa vuota, 20 ne hanno due, 6 tre, 3 quattro e 2 cinque. Oltre al caso fisico, T2-05 espone un rischio specifico. Un’unica impronta può richiedere due relazioni diverse. Illuminare le alternative senza identificarne il ruolo renderebbe ambigua la destinazione. La coordinata finale rimane importante.
- **T3 e T4.** «Deve stare» enuncia il confinamento. Per comprenderlo occorre sapere che tutte le possibilità della sorgente cadono nella destinazione e quindi la riservano. La direzione si inverte fra le due tecniche. In T4-02 diciotto anteprime possono prevalere visivamente sulle sei candidate.
- **T6.** Il salto è fra possibilità e necessità. Il numero delle sorgenti e delle destinazioni coincide e l’unicità vieta di condividerle. «Occupano» può suggerire impronte già presenti. L’accumulo di nomi di colore non comunica questo vincolo.
- **T7.** «Dopo altre deduzioni» registra la distanza dal conflitto. Non consente di ripercorrerla. La X vuota di una T7 di esclusione segna l’azione reale nello stesso punto in cui il testo ipotizza un’impronta. In una T7 di posizionamento la coordinata può perdersi fra le celle illuminate della riga terminale.

## T7 · Quanto si può abbreviare la prova

Per ogni traccia ho seguito a ritroso le celle del conflitto. Ho conservato gli effetti che producono un fatto richiesto, risalendo all’impronta per T1 e alle esclusioni delle sorgenti per gli altri passi. Ho poi riapplicato l’ipotesi e la sottosequenza in ordine originale, ricontrollando regola, effetti e identità del conflitto. Le schede includono traccia e numeri dei passi conservati. Questo esperimento misura una riduzione verificata sui sette casi, senza dimostrare la prova più corta né proporre una nuova ricerca in partita.

| Casi | Passi originali → conservati | Nesso che il solo esito non comunica |
|---|---|---|
| [A55-19](schede.md#t7-01) | 2 → 2 | Una parte della riga 3 cade direttamente. Entrambe le scelte residue della riga 2 toccano le ultime due posizioni della riga 3. |
| [A55-23](schede.md#t7-02) | 2 → 2 | L’assenza di R2C4 forza R2C6. Questa colpisce una cella per colonna e l’altra per regione. |
| [A55-18](schede.md#t7-03) | 4 → 2 | I due confinamenti intermedi non sono necessari al conflitto riprodotto. Rimane il contatto inevitabile. |
| [A55-17](schede.md#t7-04) | 8 → 3 | Qui il confinamento arancione è determinante. Elimina R2C6 prima che il contatto diventi inevitabile. |
| [A64-13](schede.md#t7-05) e [A64-14](schede.md#t7-06) | 15 → 13 ciascuna | Cambiano il modo di perdere R6C1 e la scelta forzata in riga 8. Entrambe le prove arrivano a R7C5, che elimina R6C4 e R6C5. |
| [A64-15](schede.md#t7-07) | 16 → 14 | L’assenza iniziale forza R3C3. Due rami portano fino a R1C6 e R7C5, necessari per esaurire la riga 6. |

Nei tre A64 si possono togliere la conferma in R5C9 e la sua propagazione. Restano dipendenze multiple. Spiegare solo l’ultimo contatto chiarisce perché spariscono due posti ma non perché R7C5 sia obbligata. Una ricostruzione completa in tre frasi brevi non appare realistica su queste prove. Per la review resta da decidere quanto ragionamento intermedio esplicitare dichiarando il limite della sintesi. Non si propone di saltare la tecnica, cambiare precedenza o illuminare tutta la traccia.

## Proposta minima per una fase successiva, da approvare

1. **Riutilizzare il contratto.** Per T1–T6 basta una derivazione deterministica in presentazione da HintSuggestion e geometria. Un’unica decisione per tecnica associa i fatti da esprimere ai relativi indici. Testo e insieme illuminato possono essere restituiti insieme e distribuiti da Game al pannello e alla griglia. Nessun nuovo modello persistito, linguaggio di regole, servizio o duplicazione del selettore.
2. **T2 come primo controllo.** Usare esclusivamente le coppie già certificate fra paw ed excluded. Per ciascuna controllare le relazioni geometriche, scegliendo in caso di sovrapposizione l’ordine già usato da T1 come convenzione comunicativa. Raggruppare solo relazioni vere per tutte le celle nominate. Conservare come riferimenti l’impronta, le alternative citate e la conclusione identificata dalla coordinata. Nessuna X sulle alternative di spiegazione.
3. **Riferimenti e azioni separati.** Ogni riferimento determinante deve avere copertura visiva. Per un gruppo mostrare le candidate o i bersagli pertinenti. Nominare una riga non richiede di illuminarla tutta. Non aggiungere automaticamente premises o represented. Le sole anteprime restano l’intersezione fra actions di esclusione e celle vuote. Verificare anche la leggibilità delle destinazioni quando il contesto cresce.
4. **T7 come decisione separata.** Il contratto attuale basta per riferire l’esito. Per comunicare un passaggio intermedio occorre accedere alla prova già restituita prima che Game la scarti. Valutare una proiezione locale dei soli fatti selezionati dalla traccia esistente, mantenendo distinti stato reale e ipotetico. Nessuna ricerca aggiuntiva. Non assumere che la stessa sintesi funzioni per A55 e A64.
5. **Criteri di review.** Premessa, ragione determinante e azione devono essere riconoscibili in un messaggio e una deduzione. Verificare con i giocatori se sanno indicare quale alternativa cade, perché e quale mossa rimane. Confrontare T2-04 e T2-06, T2-05, T4-02, T6-03 e le T7 agli estremi. Nessuna legenda, paginazione o esecuzione automatica. Prima di implementare va allineato [RF63](../02-functional-requirements.md), che prescrive ancora una o due frasi, con il criterio approvato delle tre frasi brevi quando necessarie. Verificare poi l’ingombro ai viewport piccoli.

Nessun nuovo modello testuale implementato. Nessun push o deploy. F6.8d.2b non avviata. F6.8, EXP11.6d ed EXP11 restano aperte. In attesa della review di Alberto e ChatGPT.
