# Analisi funzionale v1.3

## Obiettivo e perimetro
Puzzle logico ispirato alla famiglia Star Battle/Queens, con impronte feline originali al posto di musetti. PWA portrait, desktop e iPhone, offline dopo primo caricamento. Grafica funzionale essenziale; cornici, sfondi, animazioni, audio e monetizzazione rimandati.

## Regole
Griglia giocabile N×N, con N intero da 6 a 10 e N regioni colorate non vuote e ortogonalmente connesse. Ogni riga, colonna e regione contiene esattamente un paw. Vietate adiacenze anche diagonali (non diagonali intere). Ogni puzzle ha una sola soluzione, verificata automaticamente prima dell’inclusione nel catalogo. Le croci sono annotazioni manuali di esclusione, non obbligatorie per vincere.

Il catalogo statico iniziale contiene 10 puzzle: quattro 6×6, due 7×7, due 8×8, uno 9×9 e uno 10×10. I primi livelli sono semplici per aiutare il giocatore a familiarizzare con le regole. La difficoltà è classificata manualmente tenendo conto delle deduzioni richieste, oltre alla dimensione della griglia. Le griglie 4×4 possono essere usate nelle fixture e nei test degli algoritmi, fuori dal catalogo giocabile.

## Evoluzione approvata per F5

La generazione locale offline aggiungerà livelli senza aggiornamenti dell'applicazione. I puzzle generati saranno persistiti e conservati dopo reset o sconfitta. Ciascun puzzle giocabile sarà certificato come unico e i nuovi puzzle generati saranno completabili con le tecniche ammesse per la relativa fascia. La difficoltà di lungo periodo terrà conto sia della dimensione sia delle deduzioni, con livelli occasionalmente più semplici e senza adattamento alle prestazioni del giocatore. La roadmap stabilisce l'ordine di attivazione.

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

Ogni livello parte con tre vite, mostrate con cuori pieni o attenuati. Il salvataggio conserva vite, marcature, esito ed errori usati per statistiche future. A zero vite la partita è persa. Con N impronte corrette la partita è vinta automaticamente. In entrambi i casi il tabellone è bloccato e il livello può essere riavviato. Il nuovo tentativo ripristina le tre vite e svuota il tabellone. Il reset volontario in una partita in corso richiede conferma.

## Modalità Prova
Avvio volontario, copia dello stato consolidato. Stesse gesture; può modificare anche marcature consolidate, eccetto paw rivelati e croci di errore. Distinguere le celle modificate, anche quelle svuotate, con indicatore visivo. Undo multiplo di una gesture alla volta. Un doppio tap è una sola operazione logica e Undo ripristina lo stato precedente al primo tap. Un intero trascinamento, sia di inserimento sia di cancellazione, è una sola operazione Undo. Conferma consolida tutto, Annulla ripristina lo stato di partenza. Niente redo, prove annidate o undo normale. Durante Prova gli aiuti sono disabilitati. Le impronte ipotetiche possono essere errate, senza validazione, consumo di vite, croci di errore o vittoria. Alla conferma, validare tutte le impronte del tabellone risultante. Confermare le corrette e convertire tutte le errate in croci di errore. Contare un errore per conversione e sottrarre una vita per errore fino a zero. La sconfitta ha precedenza. Se restano vite e sono presenti tutte le N impronte corrette, dichiarare vittoria. Persistenza integrale di working board e cronologia.

## Aiuti
Riserva globale con dotazione di collaudo configurabile pari a 10. Durante una partita attiva in Normale, Aiuto mostra la riserva e apre la conferma Rivela impronta. Dopo la conferma si sceglie casualmente una cella corretta vuota o con croce normale. La rivelazione modifica quella sola cella, sottrae un aiuto, incrementa la statistica del tentativo e determina la vittoria se completa il puzzle. Annullare la conferma lascia la riserva intatta. Nessuna penalità in vite, errori o progressione. Il saldo persiste tra livelli, reset e riaperture, senza scadenza, rifornimento o limiti per livello. Le impronte rivelate hanno un anello dorato, sono immutabili in Normale e Prova, anche con Undo, e restano durante Home, riapertura, aggiornamenti PWA e uso offline. Il nuovo tentativo le rimuove senza ripristinare il saldo o rimborsare gli aiuti consumati. La vittoria mostra gli aiuti utilizzati nel tentativo concluso.

I comandi di gioco occupano due righe di pari larghezza. Normale mostra Prova e Aiuto sopra Home e Ricomincia. Prova mostra Undo e Conferma sopra Home e Annulla. A 320×568 la pagina può scorrere in verticale per ospitare le due righe con bersagli da almeno 44 px senza ridurre il tabellone.

## Partite e progressione
Una sola partita salvata, dal livello 1 in ordine di catalogo. Ogni vittoria registra il completamento e sblocca il primo livello incompleto nella stessa scrittura. I livelli completati non sono rigiocabili e non si possono saltare livelli. Home conserva la partita, anche in Prova con cronologia Undo. Una sconfitta permette tentativi immediati e illimitati, con tre vite e nessun effetto sulla progressione. Il tabellone concluso resta salvato dopo la sconfitta fino all’avvio del nuovo tentativo. Ricomincia confermato durante la partita e l’avvio dopo sconfitta mantengono puzzle e livello, svuotano tutte le celle, scartano ipotesi e Undo e tornano in Normale. Azzerano tempo, errori e aiuti utilizzati nel tentativo e ripristinano tre vite. Il timer conta solo il gioco visibile in Normale e Prova. Le partite migrate conservano il tempo pregresso come sconosciuto. Dal livello 11 la progressione prosegue con puzzle generati e certificati offline. Un Worker riempie la riserva sequenziale mentre l’app è visibile. I profili che hanno completato il catalogo statico riprendono dal livello 11.

## Schermate
All’avvio la Home mostra impronta, Pawzzle, «Un’impronta alla volta.», Continua, livello corrente e numero di puzzle completati. Continua riprende la partita o avvia il tentativo appropriato. La partita mantiene tabellone e comandi F2 e offre il ritorno alla Home. La schermata «Ben fatto!» mostra livello, tempo, errori e aiuti utilizzati nel tentativo, con Prossimo livello se disponibile e Torna alla Home. Se il prossimo livello procedurale è in preparazione, Home e vittoria mostrano uno stato discreto. A budget esaurito, Riprova avvia un nuovo tentativo limitato. La schermata «Vite esaurite» mostra livello, tempo e impronte corrette rispetto al totale, con Ricomincia e Torna alla Home. Entrambi gli esiti usano icone provvisorie locali.
