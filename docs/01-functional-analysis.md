# Analisi funzionale v1.3

## Obiettivo e perimetro
Puzzle logico ispirato alla famiglia Star Battle/Queens, con impronte feline originali al posto di musetti. PWA portrait, desktop e iPhone, offline dopo primo caricamento. La PWA include il kit grafico approvato e la collezione iniziale di ambientazioni. Cornici, animazioni, audio e monetizzazione appartengono alle fasi successive.

## Regole
Griglia N×N con N regioni colorate non vuote e ortogonalmente connesse. Le nuove assegnazioni usano N da 7 a 10. Le partite 6×6 già assegnate restano giocabili. Ogni riga, colonna e regione contiene esattamente un paw. Vietate adiacenze anche diagonali (non diagonali intere). Ogni puzzle ha una sola soluzione, verificata automaticamente prima dell’inclusione nel catalogo. Le croci sono annotazioni manuali di esclusione, non obbligatorie per vincere.

Il catalogo statico v2 contiene dieci puzzle, di cui due 7×7, tre 8×8, tre 9×9 e due 10×10. La categoria del classificatore v2 deriva dalle deduzioni, mentre la dimensione contribuisce al carico di lavoro. Le griglie 4×4 possono essere usate nelle fixture e nei test degli algoritmi, fuori dal catalogo giocabile.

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

Ogni livello parte con tre vite, mostrate con cuori terracotta pieni o vuoti. Il salvataggio conserva vite, marcature, esito ed errori usati per statistiche future. A zero vite la partita è persa. Con N impronte corrette la partita è vinta automaticamente. In entrambi i casi il tabellone è bloccato e il livello può essere riavviato. Il nuovo tentativo ripristina le tre vite e svuota il tabellone. Il reset volontario in una partita in corso richiede conferma.

Alla vittoria, il gioco inserisce una X ordinaria in ogni cella rimasta vuota. Il tabellone appare già completo all'inizio dell'animazione conclusiva e viene salvato in questo stato. Le X manuali restano facoltative. La regola vale anche se l'ultima impronta viene rivelata o la vittoria avviene alla conferma della Prova.

## Modalità Prova
Avvio volontario, copia dello stato consolidato. Stesse gesture; può modificare anche marcature consolidate, eccetto paw rivelati e croci di errore. Distinguere le celle modificate, anche quelle svuotate, con indicatore visivo. Undo multiplo di una gesture alla volta. Un doppio tap è una sola operazione logica e Undo ripristina lo stato precedente al primo tap. Un intero trascinamento, sia di inserimento sia di cancellazione, è una sola operazione Undo. Conferma consolida tutto, Annulla ripristina lo stato di partenza. Niente redo, prove annidate o undo normale. Durante Prova gli aiuti sono disabilitati. Le impronte ipotetiche possono essere errate, senza validazione, consumo di vite, croci di errore o vittoria. Alla conferma, validare tutte le impronte del tabellone risultante. Confermare le corrette e convertire tutte le errate in croci di errore. Contare un errore per conversione e sottrarre una vita per errore fino a zero. La sconfitta ha precedenza. Se restano vite e sono presenti tutte le N impronte corrette, dichiarare vittoria. Persistenza integrale di working board e cronologia.

## Aiuti
Riserva globale con dotazione di collaudo configurabile pari a 10. Durante una partita attiva in Normale, Aiuto mostra la riserva e apre la conferma Rivela impronta. Dopo la conferma si sceglie casualmente una cella corretta vuota o con croce normale. La rivelazione modifica quella sola cella, sottrae un aiuto, incrementa la statistica del tentativo e determina la vittoria se completa il puzzle. Annullare la conferma lascia la riserva intatta. Nessuna penalità in vite, errori o progressione. Il saldo persiste tra livelli, reset e riaperture, senza scadenza, rifornimento o limiti per livello. Le impronte rivelate hanno un anello dorato, sono immutabili in Normale e Prova, anche con Undo, e restano durante Home, riapertura, aggiornamenti PWA e uso offline. Il nuovo tentativo le rimuove senza ripristinare il saldo o rimborsare gli aiuti consumati. La vittoria mostra gli aiuti utilizzati nel tentativo concluso.

L’intestazione riunisce Home, logo e livello. Il pulsante Home usa l’icona approvata con nome accessibile e area da 44×44 CSS px. Il banner mostra la modalità a sinistra e i tre cuori a destra. Sotto il tabellone il riepilogo dei medaglioni conta le sole regioni certificate, anche in Prova. I comandi occupano una riga di tre colonne uguali. In Normale l’ordine è Aiuto, Prova, Ricomincia. In Prova l’ordine è Undo, Conferma, Annulla. La consultazione dei suggerimenti conserva la navigazione dedicata. Su schermi corti la pagina può scorrere mantenendo la geometria della griglia.

## Partite e progressione
Una sola partita salvata, dal livello 1 in ordine di catalogo. Ogni vittoria registra il completamento e sblocca il primo livello incompleto nella stessa scrittura. I livelli completati non sono rigiocabili e non si possono saltare livelli. Home conserva la partita, anche in Prova con cronologia Undo. Una sconfitta permette tentativi immediati e illimitati, con tre vite e nessun effetto sulla progressione. Il tabellone concluso resta salvato dopo la sconfitta fino all’avvio del nuovo tentativo. Ricomincia confermato durante la partita e l’avvio dopo sconfitta mantengono puzzle e livello, svuotano tutte le celle, scartano ipotesi e Undo e tornano in Normale. Azzerano tempo, errori e aiuti utilizzati nel tentativo e ripristinano tre vite. Il timer conta solo il gioco visibile in Normale e Prova. Le partite migrate conservano il tempo pregresso come sconosciuto. Dal livello 11 la progressione prosegue con puzzle generati e certificati offline. Un Worker riempie la riserva sequenziale mentre l’app è visibile. I profili che hanno completato il catalogo statico riprendono dal livello 11.

## Schermate

Nella Home, il pulsante circolare con ingranaggio Storybook in alto a destra apre direttamente le Impostazioni. L'etichetta «Impostazioni» è accessibile ai lettori di schermo. In alto a sinistra rimane disponibile lo streak. Gli strumenti di collaudo, quando abilitati, si raggiungono dalle Impostazioni.

La Home lascia libera la scena al centro. In alto mostra streak, ingranaggio e logo Pawzzle su pergamena. In basso il pulsante terracotta indica livello e difficoltà del puzzle assegnato e avvia o riprende la partita. Seguono Collezione, Traguardi e Profilo. La partita mantiene tabellone e comandi F2 e offre il ritorno alla Home. La Collezione riepiloga gli sfondi sbloccati e indica la prossima ricompensa con miniatura e avanzamento, oppure conferma il completamento del catalogo. Le istruzioni sono in Impostazioni, nella sezione «Come si gioca», accessibile dalla Home. Alla vittoria il tabellone rimane bloccato nella stessa posizione con tutte le marcature. Il banner «Livello completato» sostituisce la modalità. Dopo il salvataggio, «Ben fatto!» celebra i punti in una modale che si chiude da sola o con un tap. Le statistiche finali di tempo, errori e aiuti occupano una riga subito sotto il banner. Prossimo livello rimane sotto i medaglioni. Home resta nell’intestazione. Il livello procedurale in preparazione compare come stato discreto e Riprova avvia un nuovo tentativo limitato a budget esaurito. La sconfitta conserva il tabellone bloccato, indica le vite esaurite nel banner e offre Ricomincia, tempo e impronte corrette del tentativo. La ricompensa compare nel flusso dopo il risultato.

## Baseline dopo F5.7 e requisiti pianificati per F6

La curva 4 conserva i target dei primi cinquanta livelli. Dal livello 51 gli EASY rimangono possibili come fallback e i venti recuperi ogni cento livelli richiedono NORMAL. B-E valuta le assegnazioni procedurali. Un Worker mantiene offline cinque puzzle in riserva. La politica D introduce opportunità 11×11. Resta aperto il riscontro indipendente con principianti.

F6.2 introduce un medaglione cromatico per regione, irrisolto o completato. Impronte confermate e rivelate completano il medaglione, mentre le ipotesi lasciano visibile lo stato certificato. Sono pianificati feedback grafici delle interazioni, microanimazioni per croci e impronte, suoni di inserimento e rimozione delle marcature e feedback per errori, perdita di vite e vittoria. Il feedback aptico dipende dal supporto effettivo della PWA su iPhone. I feedback supportati devono poter essere disattivati separatamente. Tap, doppio tap e trascinamento devono conservare la fluidità.

### Collezione cosmetica approvata per F6.3

Home rende accessibile «La mia collezione». Il [catalogo F6.11.4](f6114/inventario.md) offre Il rifugio gratuito e dieci illustrazioni permanenti per il completamento di 10–500 puzzle, anche in giornate distanti. Ciascuna scena originale ha un gatto nascosto come dettaglio artistico. La collezione offre miniature, stato e soglia, più anteprima completa, descrizione e scelta per gli sfondi sbloccati. Gli sblocchi sono permanenti. I diritti già maturati prima di F6.11.3 sono conservati. Il gioco continua dopo il completamento della collezione. Il cambio di sfondo è volontario. Il reset del tentativo non tocca la collezione, quello del profilo ripristina lo stato iniziale. [Flussi e specifiche](f61/direzione-artistica.md)


### Rifiniture F6.7

L’onda Risveglio accompagna l’avvio di un nuovo tentativo, il passaggio al livello successivo e il riavvio. La pulsazione cromatica dura 700 ms, attraversa soltanto le celle per diagonali e si interrompe al primo gesto sul tabellone. Segue la preferenza Microanimazioni e Riduci movimento di sistema. Il jingle segue la preferenza Effetti sonori.

Nella Collezione si attiva uno sfondo sbloccato toccando la carta. L’indicatore «In uso» e l’ambientazione cambiano nella stessa schermata. Il comando con l’occhio apre l’anteprima indipendente, dalla quale è ancora possibile effettuare la selezione. Il comando «Torna alla Collezione» resta visibile durante lo scorrimento. Gli sfondi bloccati mantengono le soglie e il comportamento esistenti. [Verbale di chiusura F6.7](f67c/consegna.md#chiusura-f67)

## F6.11.3 · Serie e partecipazione

La prima vittoria porta serie visibile e record a 1. Preavviso e recupero richiedono almeno due giornate. La fiamma apre il riepilogo e il saldo Freeze. Ogni 7 date giocate, anche distanti fra loro, si ricevono 2 aiuti. La Collezione avanza con il totale dei puzzle completati, indipendentemente dalla serie. Prima di giocare con una serie recuperabile si sceglie se proteggerla o lasciarla terminare. La cronologia resta interna. Vale la prima vittoria di ogni data locale, ogni vittoria rinnova il tempo. Si applicano [contratto, premi e recupero](f6113/consegna.md).

### Evoluzione Social rinviata

Pawzzle resta local-first. Serie, statistiche, achievement e collezioni potranno essere sincronizzati. Solver, Generator e Difficulty Engine rimarranno sul dispositivo. Il gioco individuale non richiederà registrazione. Il social richiederà un backend dedicato. Solo con quel backend sarà introdotta la sfida giornaliera competitiva con puzzle comune, misurazione del tempo e classifica condivisa. Gli aiuti usati incideranno sulla valutazione competitiva con regole da definire.

## F6.13 · Punteggio personale

Il punteggio cresce solo con le vittorie. Le vite residue determinano la base e le vittorie consecutive aumentano il moltiplicatore fino a ×5. Giocare saltuariamente non penalizza il giocatore. La serie giornaliera resta indipendente. Dalla Home si apre «Il mio profilo» per consultare il totale e le cinque impronte del moltiplicatore. Il punteggio resta nella pagina del profilo.
