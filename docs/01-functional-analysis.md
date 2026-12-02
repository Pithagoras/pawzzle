# Analisi funzionale v1.3

## Obiettivo e perimetro
Puzzle logico ispirato alla famiglia Star Battle/Queens, con impronte feline originali al posto di musetti. PWA portrait, desktop e iPhone, offline dopo primo caricamento. Grafica funzionale essenziale; cornici, sfondi, animazioni, audio e monetizzazione rimandati.

## Regole
Griglia N×N, N da 4 a 10, N regioni colorate non vuote e ortogonalmente connesse. Ogni riga, colonna e regione contiene esattamente un paw. Vietate adiacenze anche diagonali (non diagonali intere). Ogni puzzle ha una sola soluzione. Le croci sono annotazioni manuali di esclusione, non obbligatorie per vincere.

## Gesture definitive
Il primo tap non modifica visivamente né logicamente la cella. Se arriva un secondo tap sulla stessa cella entro 300 ms, cancellare il timer e applicare direttamente il doppio tap; altrimenti alla scadenza applicare il singolo. Nessun lampeggio della croce. Due tap su celle diverse sono singoli distinti; il primo può essere risolto subito quando arriva quello su un'altra cella, come concordato nell'analisi precedente. Un triplo tap è doppio seguito da singolo. Una gesture riconosciuta equivale a una mossa. Le impronte rivelate sono immutabili.

| Stato | Singolo | Doppio |
|---|---|---|
| Vuoto | Croce | Paw |
| Croce | Vuoto | Paw |
| Paw | Vuoto | Paw (nessuna modifica) |
| Paw rivelato | Nessuna modifica | Nessuna modifica |

## Verifica
Solo manuale, in Normale, con esattamente N paw. Nessuna segnalazione durante le mosse. Verifica errata: +1 errore, messaggio generico senza indicare celle, nessun game over. Verifica corretta: completamento e sblocco sequenziale. Nessuna necessità di marcare tutte le altre celle. Proposta di dettaglio: evitare di contare nuovamente una stessa disposizione di paw verificata consecutivamente; modifiche alle sole croci non costituiscono un nuovo tentativo.

## Modalità Prova
Avvio volontario, copia dello stato consolidato. Stesse gesture; può modificare anche marcature consolidate, eccetto paw rivelati. Distinguere le celle modificate, anche quelle svuotate, con indicatore visivo. Undo multiplo di una gesture alla volta, Conferma consolida tutto, Annulla ripristina lo stato di partenza. Niente redo, prove annidate o undo normale. Verifica e aiuti disabilitati. Conferma non equivale a verifica. Persistenza integrale di working board e cronologia.

## Aiuti
Riserva globale, dotazione di test 10 configurabile. Rivela impronta: selezionare casualmente una cella della soluzione priva di paw, anche se marcata con croce; posizionare paw rivelato, consumare un aiuto, incrementare statistica del livello. Non rimuovere paw errati né segnalarli. Nessun costo se non ci sono candidati. Nessun limite per partita o cooldown. Paw rivelati distinguibili, immutabili anche in Prova, conservati al reset della partita. Nessuna penalità sulla progressione. Saldo esaurito: aiuto disabilitato. Meccanismi di acquisizione rimandati; solo strumento debug per ricarica in sviluppo. Suggerimenti deduttivi futuri: mostrare croci logicamente giustificate e spiegazione, non implementare ora.

## Partite e progressione
Una sola partita salvata, livelli sbloccati in sequenza, rigiocabili. Se si apre altro livello durante partita chiedere conferma di abbandono; annullare preserva tutto. Abbandono elimina la sessione, senza restituzione aiuti; progressi precedenti conservati. Reset conserva i paw rivelati. Proposta: reset azzera tempo ed errori, mantiene il numero di aiuti consumati nella sessione; abbandono e replay creano nuova sessione senza paw rivelati precedenti. Timer nascosto durante il gioco, conta solo schermata attiva in primo piano (anche Prova); nessun limite. Risultato finale: tempo, errori, aiuti. Conservare primo e ultimo completamento per livello. Completamenti ripetuti non sbloccano ulteriori livelli impropriamente.

## Schermate
Home (Nuova/Continua/Livelli), selezione livelli (bloccati, sbloccati, completati), gioco (tabellone, contatori paw/errori, Prova/Aiuto/Verifica, reset), vittoria (statistiche, prossimo livello se presente, ritorno ai livelli). Conferma reset/abbandono per evitare perdite accidentali. Niente timer in gioco. Nessuna grafica ornamentale nell'MVP funzionale.
