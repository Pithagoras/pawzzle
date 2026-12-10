# Backlog prestazionale

## F6.6 · Reattività con illustrazioni e microanimazioni

Rivalutare su iPhone reale il divario residuo accettato alla chiusura F6.2/F6.2a. Confrontare la baseline pre-restyling `c56dba4`, la build ottimizzata `9fa6364` e la build F6.6 in condizioni equivalenti. Misurare tap singolo, doppio tap e trascinamento, dal primo utilizzo al gioco prolungato, anche mentre il Worker riempie la riserva. Valutare l’impatto cumulativo delle illustrazioni e delle microanimazioni su decodifica, memoria, paint e fluidità percepita. La rivalutazione appartiene a F6.6. [Verbale di chiusura](f62/verbale-chiusura.md) · [Misure di riferimento](f62/reattivita.md)

In F6.3, due confronti su WebKit desktop 7×7 con Worker attivo hanno rilevato un p95 del doppio tap superiore di 9 ms rispetto a F6.2a. Anche il p95 dell’inserimento della croce è salito nella ripetizione mirata. Il riscontro su iPhone appartiene al collaudo F6.3. Il confronto F6.6 deve conservare F6.3 come riferimento per l’impatto delle illustrazioni. [Misure F6.3](f63/consegna.md#gameplay-a-caldo)

F6.3c su WebKit desktop mostra una coda più lenta nel trascinamento a Worker inattivo anche nel giro di ripetizione (p95 +13 ms sul 7×7, +10 ms sul 10×10, 15 campioni a caldo per condizione). Le mediane restano invariate nel giro di ripetizione. Ricontrollare il drag nel collaudo F6.3c su iPhone e mantenere il confronto nella rivalutazione F6.6. [Benchmark F6.3c](f63/semplificazione-gameplay.md#prestazioni)
