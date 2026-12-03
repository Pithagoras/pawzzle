# Analisi funzionale v1.3

## Obiettivo e perimetro
Puzzle logico ispirato alla famiglia Star Battle/Queens, con impronte feline originali al posto di musetti. PWA portrait, desktop e iPhone, offline dopo primo caricamento. Grafica funzionale essenziale; cornici, sfondi, animazioni, audio e monetizzazione rimandati.

## Regole
Griglia giocabile N×N, con N intero da 6 a 10 e N regioni colorate non vuote e ortogonalmente connesse. Ogni riga, colonna e regione contiene esattamente un paw. Vietate adiacenze anche diagonali (non diagonali intere). Ogni puzzle ha una sola soluzione, verificata automaticamente prima dell’inclusione nel catalogo. Le croci sono annotazioni manuali di esclusione, non obbligatorie per vincere.

Il catalogo statico iniziale contiene 10 puzzle: quattro 6×6, due 7×7, due 8×8, uno 9×9 e uno 10×10. I primi livelli sono semplici per aiutare il giocatore a familiarizzare con le regole. La difficoltà è classificata manualmente tenendo conto delle deduzioni richieste, oltre alla dimensione della griglia. Le griglie 4×4 possono essere usate nelle fixture e nei test degli algoritmi, fuori dal catalogo giocabile.

## Gesture definitive
La pressione di una cella produce una lieve variazione di luminosità. Al rilascio valido senza trascinamento il primo tap modifica subito la marcatura. Un secondo tap sulla stessa cella entro 250 ms, inclusi, sostituisce quel risultato con un’impronta. La croce prodotta dal primo tap può essere visibile nel frattempo. Oltre 250 ms il secondo tap è un nuovo singolo. La pressione di un’altra cella o l’avvio di un trascinamento interrompono il riconoscimento del doppio. Un triplo tap è doppio seguito da singolo. In Normale le impronte del giocatore sono immutabili tramite tap. La futura modalità Prova potrà rimuoverle con un singolo. Le impronte rivelate restano immutabili in entrambe le modalità.

| Stato | Singolo | Doppio |
|---|---|---|
| Vuoto | Croce | Tentativo di impronta |
| Croce | Vuoto | Tentativo di impronta |
| Paw | Nessuna modifica in Normale, vuoto in Prova | Nessuna modifica |
| Croce di errore | Nessuna modifica | Nessuna modifica |
| Paw rivelato | Nessuna modifica | Nessuna modifica |

Un trascinamento parte al movimento, senza pressione prolungata. Dalla casella iniziale vuota inserisce croci solo nelle celle vuote. Dalla casella iniziale con croce cancella solo le croci. La scelta vale per tutto il gesto, inclusa la prima casella, anche se si ripassa o si inverte direzione. Impronte e croci di errore impediscono l’avvio del trascinamento e restano intatte quando attraversate. Supporta movimenti orizzontali, verticali, diagonali e cambi di direzione, senza saltare celle intermedie. Uscita dal tabellone, annullamento del puntatore e multitouch interrompono il gesto conservando le marcature già applicate. Il rilascio dopo il trascinamento non produce un tap. L’intero trascinamento di inserimento o cancellazione equivale a una mossa per il futuro Undo in Prova. Nello SPK tutte le impronte sono bloccate e il reset generale confermato svuota la demo.

## Validazione, vite ed esito
In Normale il tentativo di impronta viene validato subito sulla soluzione certificata. Una posizione corretta riceve un’impronta immutabile. Una posizione errata riceve una croce di errore permanente fino al reset e costa una vita. Tap e trascinamento delle croci normali non richiedono validazione. Le croci di errore restano immutabili e ulteriori interazioni con la stessa cella non consumano vite. Le regioni si distinguono per colore. Uno spazio chiaro e uniforme separa le celle.

Ogni livello parte con tre vite, mostrate con cuori pieni o attenuati. Il salvataggio conserva vite, marcature, esito ed errori usati per statistiche future. A zero vite la partita è persa. Con N impronte corrette la partita è vinta automaticamente. In entrambi i casi il tabellone è bloccato e il livello può essere riavviato. Il reset ripristina le vite e azzera errori e marcature F1. Il reset volontario in una partita in corso richiede conferma.

## Modalità Prova
Avvio volontario, copia dello stato consolidato. Stesse gesture; può modificare anche marcature consolidate, eccetto paw rivelati e croci di errore. Distinguere le celle modificate, anche quelle svuotate, con indicatore visivo. Undo multiplo di una gesture alla volta. Un doppio tap è una sola operazione logica e Undo ripristina lo stato precedente al primo tap. Un intero trascinamento, sia di inserimento sia di cancellazione, è una sola operazione Undo. Conferma consolida tutto, Annulla ripristina lo stato di partenza. Niente redo, prove annidate o undo normale. Durante Prova gli aiuti sono disabilitati. Le impronte ipotetiche possono essere errate, senza validazione, consumo di vite, croci di errore o vittoria. Alla conferma, validare tutte le impronte del tabellone risultante. Confermare le corrette e convertire tutte le errate in croci di errore. Contare un errore per conversione e sottrarre una vita per errore fino a zero. La sconfitta ha precedenza. Se restano vite e sono presenti tutte le N impronte corrette, dichiarare vittoria. Persistenza integrale di working board e cronologia.

## Aiuti
Riserva globale, dotazione di test 10 configurabile. Rivela impronta: selezionare casualmente una cella della soluzione priva di paw, anche se marcata con croce; posizionare paw rivelato, consumare un aiuto, incrementare statistica del livello. L’impronta rivelata è corretta e non costa vite. Se è l’ultima mancante, il puzzle si completa automaticamente. Non rimuovere paw errati né segnalarli. Nessun costo se non ci sono candidati. Nessun limite per partita o cooldown. Paw rivelati distinguibili, immutabili anche in Prova, conservati al reset della partita. Nessuna penalità sulla progressione. Saldo esaurito: aiuto disabilitato. Meccanismi di acquisizione rimandati; solo strumento debug per ricarica in sviluppo. Suggerimenti deduttivi futuri: mostrare croci logicamente giustificate e spiegazione, non implementare ora.

## Partite e progressione
Una sola partita salvata, livelli sbloccati in sequenza, rigiocabili. Se si apre altro livello durante partita chiedere conferma di abbandono; annullare preserva tutto. Abbandono elimina la sessione, senza restituzione aiuti; progressi precedenti conservati. Reset conserva i paw rivelati, ripristina tutte le vite e azzera gli errori. Proposta: reset azzera il tempo e mantiene il numero di aiuti consumati nella sessione; abbandono e replay creano nuova sessione senza paw rivelati precedenti. Timer nascosto durante il gioco, conta solo schermata attiva in primo piano (anche Prova); nessun limite. Risultato finale: tempo, errori, aiuti. Conservare primo e ultimo completamento per livello. Completamenti ripetuti non sbloccano ulteriori livelli impropriamente.

## Schermate
Home (Nuova/Continua/Livelli), selezione livelli (bloccati, sbloccati, completati), gioco (tabellone, contatore paw, cuori delle vite, Prova/Aiuto, reset), vittoria (statistiche, prossimo livello se presente, ritorno ai livelli). Conferma reset/abbandono per evitare perdite accidentali. Niente timer in gioco. Nessuna grafica ornamentale nell'MVP funzionale.
