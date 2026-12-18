# Requisiti consolidati v1.3

O = obbligatorio MVP; F = futuro/non incluso. Gli identificativi storici rimangono stabili.

| ID | Requisito | Stato |
|---|---|---|
| RF01 | Visualizzazione tabellone | O |
| RF02 | Nuove assegnazioni da 7×7 a 11×11 inclusi secondo la politica D. I profili della curva precedente restano protetti fino al reset esplicito. Griglie 4×4 ammesse come fixture o nei test unitari | O |
| RF03 | N regioni colorate e connesse | O |
| RF04 | Tap singolo immediato al rilascio valido: croce/cancellazione | O |
| RF05 | Doppio tap entro 250 ms sulla stessa cella: paw | O |
| RF06 | Validazione immediata dei tentativi di impronta in Normale sulla soluzione certificata. Le croci normali non attivano la validazione | O |
| RF07 | Completamento automatico con tutte le N impronte corrette. Vittoria e sconfitta arrestano il gioco mantenendo tabellone bloccato, geometria e marcature. Il banner indica l’esito. Le statistiche finali occupano una riga tra banner e tabellone. I comandi di esito restano sotto i medaglioni. Home resta nell’intestazione. L’eventuale avviso di ricompensa segue il risultato | O |
| RF08 | Ricomincia con conferma in partita attiva e ogni nuovo tentativo dopo sconfitta mantengono puzzle e livello, svuotano il tabellone, scartano ipotesi e Undo e tornano in Normale con tre vite, errori e timer a zero | O |
| RF09 | Salvataggio automatico | O |
| RF10 | Ripristino sessione | O |
| RF11 | Home all’avvio con centro libero, logo originale su pergamena, streak e Impostazioni in alto. Il pulsante di gioco indica livello, Play e difficoltà effettiva per avviare o riprendere il puzzle. In assenza del puzzle si mostra lo stato pertinente, senza difficoltà. In basso si accede a Collezione, Traguardi e Profilo. Il ritorno alla Home conserva la sessione e Undo | O |
| RF12 | Progressione sequenziale senza salti o rigiocabilità. La vittoria registra il completamento in modo atomico; la sconfitta permette un nuovo tentativo illimitato. Dal livello 11 il profilo prosegue in ordine con i puzzle procedurali salvati | O |
| RF13 | Generazione automatica locale e offline, deterministica per seed e versione, con persistenza e riutilizzo del puzzle dopo reset o sconfitta. Dal livello 11, certificazione indipendente dell’unicità e del profilo deduttivo, riserva sequenziale in Worker e sospensione a pagina nascosta | O |
| RF14 | Sistema aiuti | O |
| RF15 | Tre vite a inizio livello. Tre cuori a destra nel banner Normale e Prova, nome della modalità a sinistra. Un’impronta errata costa una vita. A zero vite la partita termina. Il contatore errori resta interno | O |
| RF16 | Timer persistente del solo gioco visibile, incluse le ipotesi, sospeso in background e in Home. Azzerato al nuovo tentativo, fermato all’esito e mostrato solo nelle statistiche finali | O |
| RF17 | Undo multiplo solo in Prova, con una sola operazione per doppio tap che ripristina lo stato precedente al primo | O |
| RF18 | Audio | F |
| RF19 | Animazioni di completamento | F |
| RF20 | Tutorial interattivo | F |
| RF21 | Installazione PWA | O |
| RF22 | Offline | O |
| RF23 | Attivazione Prova | O |
| RF24 | Conservazione stato consolidato | O |
| RF25 | Modifica temporanea celle editabili | O |
| RF26 | Conferma con validazione di tutte le impronte, conversione di quelle errate, costo in vite limitato a zero, sconfitta prioritaria sulla vittoria | O |
| RF27 | Annullamento totale ipotesi | O |
| RF28 | Distinzione visiva ipotesi | O |
| RF29 | Persistenza Prova | O |
| RF30 | Persistenza Undo | O |
| RF31 | Nessuna validazione o vittoria durante la formulazione delle ipotesi | O |
| RF32 | Nessuna penalità o generazione di croci di errore durante la formulazione delle ipotesi. Croci di errore preesistenti immutabili | O |
| RF33 | Rivela impronta corretta mancante senza costo in vite. L’ultima impronta rivelata completa il puzzle | O |
| RF34 | Gestione saldo aiuti | O |
| RF35 | Visualizzazione saldo | O |
| RF36 | Persistenza saldo | O |
| RF37 | Immutabilità dei paw rivelati durante il tentativo in Normale e Prova, anche con Undo | O |
| RF38 | Distinzione paw rivelati | O |
| RF39 | Aiuti disabilitati in Prova | O |
| RF40 | Statistica degli aiuti usati nel solo tentativo concluso nello stato celebrativo integrato | O |
| RF41 | Conservazione di paw rivelati e contatore durante la sospensione, la riapertura, gli aggiornamenti PWA e l’uso offline. Alla sconfitta il tabellone concluso resta salvato fino al nuovo tentativo, che azzera anche i paw rivelati e il contatore senza rimborsi o ripristino del saldo globale | O |
| RF42 | Acquisizione nuovi aiuti | F |
| RF43 | Riserva globale aiuti | O |
| RF44 | Nessun limite di aiuti per partita oltre al saldo | O |
| RF45 | Deduzione delle esclusioni | F |
| RF46 | Evidenziazione deduzioni | F |
| RF47 | Spiegazione deduzioni | F |
| RF48 | Il doppio tap sostituisce la marcatura del primo tap con l’esito del tentativo di impronta | O |
| RF49 | Pressione di un’altra cella o avvio del trascinamento interrompono il riconoscimento del doppio tap | O |
| RF50 | Lieve variazione di luminosità durante la pressione | O |
| RF51 | Trascinamento immediato in ogni direzione, inclusa la cella iniziale. Da vuoto inserisce solo croci su celle vuote, da croce cancella solo croci. La modalità resta fissa per tutto il percorso | O |
| RF52 | Trascinamento idempotente su ripassi e inversioni. Impronte e croci di errore protette lungo il percorso e non utilizzabili come origine e nessun tap al rilascio | O |
| RF53 | Un solo Undo per trascinamento di inserimento o cancellazione in modalità Prova | O |
| RF54 | Feedback aptico per una futura distribuzione nativa | F |
| RF55 | Impronte del giocatore immutabili tramite tap in Normale e rimovibili con un singolo in Prova. Impronte rivelate immutabili in entrambe le modalità | O |
| RF56 | Catalogo statico v2 di 10 puzzle. Due 7×7, tre 8×8, tre 9×9 e due 10×10. I primi livelli introducono le regole e la difficoltà è classificata dal Difficulty Engine v2 canonico | O |
| RF57 | Una croce di errore rossa e più spessa sostituisce il tentativo errato. È immutabile, non conta come impronta né causa altre penalità e resta fino al reset | O |
| RF58 | Persistenza di vite, errori interni, esito e croci di errore. Migrazione F1 senza penalità retroattive e con conservazione dell’originale | O |
| RF59 | Regioni distinte con fino a undici colori della palette Vivace, identici in Normale, Prova e vittoria. Celle visivamente arrotondate a 6 px, separatori uniformi da 2 px e area interattiva quadrata. Intestazione con Home solo icona e bersaglio 44×44 px, logo e livello. Il riepilogo delle regioni certificate è l’unico contatore di avanzamento durante il gioco. Comandi su una riga, Aiuto, Prova, Ricomincia in Normale e Undo, Conferma, Annulla in Prova | O |
| RF60 | In Normale la scelta tra rivelazione e suggerimento logico mostra saldo e costo. Entrambi usano lo stesso saldo globale e richiedono conferma. Un suggerimento valido costa un aiuto e include una spiegazione gratuita | O |
| RF61 | Il suggerimento comunica una premessa certificata, il nesso causale e una conclusione operativa. Una X manuale da sola non certifica un’esclusione. Il messaggio distingue alternative, conseguenze ipotetiche e azioni residue reali. Nessuna mossa o correzione automatica. Solo le esclusioni residue certificate su caselle vuote ricevono una X di solo contorno. L’anteprima è puramente visiva e non entra nella partita, nei salvataggi, nelle statistiche o in Undo. Analisi incomplete e salvataggi non riusciti lasciano il saldo intatto | O |
| RF62 | Il suggerimento acquistato resta consultabile offline sul medesimo stato. Un cambio di marcature, Prova o la fine del tentativo lo invalida. La statistica di vittoria somma rivelazioni e suggerimenti del tentativo | O |
| RF63 | [F6.8d.2b](f68d2b/consegna.md) mostra una sola deduzione in un unico box al posto dei comandi. T1–T6 privilegiano una, due o tre frasi senza sacrificare il ragionamento. T7 può sviluppare ipotesi e conseguenze al condizionale in più paragrafi senza limite di tre frasi né paginazione. Intestazione, contatori, griglia bloccata e medaglioni restano fermi. Testo e Spotlight condividono i riferimenti. Restano illuminate le celle citate e determinanti, incluse alternative, premesse, passaggi necessari e conclusione. La sola menzione di un gruppo non ne illumina automaticamente ogni cella. Le altre celle, la cornice e gli interstizi sono oscurati al 50% senza sovrapposizioni. Nessuna marcatura ipotetica. Le X vuote indicano dove escludere. Per un posizionamento bastano il messaggio e la luce, anche in presenza di una X manuale. Nessuna legenda. La pagina consente lo scorrimento verticale volontario senza scorrimento automatico all’apertura. L’unico pulsante «Ho capito» rimuove subito penombra e anteprime, ripristina comandi e interazioni e lascia intatte le marcature | O |
| RF64 | F6.9 · Su griglie da 6×6 a 11×11, solo dopo il riconoscimento della vittoria per giocata, rivelazione o conferma della Prova, riempire le celle vuote con X ordinarie nella stessa transizione. Conservare tutte le marcature, salvare il tabellone completo e avviare i normali effetti di vittoria. Nessuna X automatica in Prova aperta o alla sconfitta. Nessuna mossa, errore, variazione di vite, aiuti o tempo attribuibile alle X automatiche. Nessun suono, impulso aptico, ritardo o animazione aggiuntiva | O |
| RF65 | F6.10 · La Home offre accesso diretto alle Impostazioni tramite il solo ingranaggio circolare in alto a destra, nel rispetto delle aree sicure. Nome accessibile «Impostazioni», bersaglio minimo 44×44 CSS px. Lo streak occupa l’angolo superiore sinistro. Le Impostazioni conservano le preferenze e ospitano gli strumenti di collaudo solo quando abilitati | O |

| ID | Requisito non funzionale |
|---|---|
| RNF01 | Nessun backend |
| RNF02 | Offline dopo precache completo |
| RNF03 | Salvataggio a ogni gesture riconosciuta/azione persistente |
| RNF04 | Layout responsive mobile-first |
| RNF05 | Safari/iPhone reale |
| RNF06 | Risposta visiva immediata dopo riconoscimento gesture |
| RNF07 | Risorse locali, nessuna dipendenza runtime da CDN |
| RNF08 | Dominio indipendente da UI |
| RNF09 | Test automatici del dominio |
| RNF10 | Certificazione automatica indipendente dell’unicità di ogni puzzle giocabile. Confronto a posteriori con la soluzione dichiarata, se presente |
| RNF11 | Ripristino dopo chiusura normale, nei limiti dello storage locale |
| RNF12 | Nessuno scroll richiesto durante partita sui dispositivi target, da validare nello spike |
| RNF13 | Soglia configurabile nel codice, default 250 ms |
| RNF14 | Tap singoli applicati al rilascio, senza timer di attesa o ritardi artificiali |
| RNF15 | Interpolazione del percorso senza salti delle celle intermedie, anche con campionamento rado |
| RNF16 | Interruzione del trascinamento su pointercancel, multitouch o uscita dal tabellone, con conservazione delle marcature applicate |
| RNF17 | Installazione di aggiornamenti PWA senza ricaricamento involontario durante l’uso e con salvataggi preservati. Comando di aggiornamento su richiesta facoltativo |

## Requisiti approvati per F5

La [roadmap](06-development-roadmap.md#f5--puzzle-engine) governa l'attivazione per sottofase. La specifica del [Puzzle Engine](04-puzzle-engine.md) definisce certificazione, risolvibilità deduttiva, progressione di lungo periodo, persistenza dei puzzle generati e riserva locale. RF56 riguarda il catalogo. Per RF02 il percorso procedurale supporta anche 11×11. La curva 4, indipendente dalle prestazioni, richiede per ogni centinaio dal 51 zero EASY, 25 NORMAL (20 di recupero), 45 HARD, 24 EXPERT e 6 MASTER. La continuità ammette i fallback esistenti, incluso NORMAL verso EASY.

## Invarianti
Una sessione corrente; nessun saldo negativo; vite mai negative; vittoria soltanto con N impronte corrette e vite residue; croci di errore e paw rivelati immutabili durante il tentativo; un solo paw per riga, colonna e regione in una soluzione; nessun contatto tra paw; nessun puzzle non univoco nel catalogo; niente modifica al board consolidato durante Prova; nessun consumo di aiuti senza rivelazione effettiva.

## Requisiti pianificati per F6

L’indicatore cromatico usa un medaglione passivo per regione, con due stati. Il completamento mediante aiuto usa lo stesso medaglione di un’impronta confermata. In Prova vale lo stato certificato sottostante. Il riepilogo numerico è compatto e accessibile, anche per partite 6×6 legacy. Sono previsti feedback grafici, microanimazioni per croci e impronte, suoni di marcatura e feedback per errori, perdita di vite e vittoria. L’aptica richiede supporto effettivo su PWA installata su iPhone. I feedback supportati devono poter essere disattivati separatamente. Le interazioni rapide conservano la fluidità. [Pianificazione F6](06-development-roadmap.md#f6--direzione-artistica-collezione-e-feedback)

### Collezione, preferenze e compatibilità

La Collezione mostra il totale degli sfondi sbloccati e il primo sfondo ancora da acquisire con soglia superiore al numero di puzzle completati. La freccia in alto a sinistra riporta alla Home e resta accessibile durante lo scorrimento. Il pannello mostra miniatura bloccata, nome, puzzle mancanti e barra con il totale dei puzzle completati rispetto alla soglia. A catalogo completo indica «Collezione completa!». Ogni vittoria che porta il totale esattamente a una soglia assegna lo sfondo se ancora bloccato. La notifica appare una sola volta, dopo eventuale recupero e prima delle medaglie. Sono permanenti e non cambiano la selezione attiva. Le anteprime mostrano l’intera illustrazione senza tabellone. Sfondi e preferenze sopravvivono a Home, livello successivo, reset del tentativo, riapertura, aggiornamento e offline. Il reset completo del profilo ripristina le condizioni iniziali. L’assenza di un asset consente il gioco con una superficie neutra o lo sfondo iniziale senza perdita della preferenza. La ricompensa in vittoria è facoltativa da osservare e non rallenta la progressione. Il gatto nascosto non ha interazioni, conteggi o ricompense dedicate. [Catalogo di lancio](f61/catalogo.md)

Il rifugio è gratuito. Le altre dieci schede indicano il requisito in puzzle completati, in ordine crescente (10, 25, 50, 75, 100, 150, 200, 300, 400 e 500). Gli sfondi già acquisiti rimangono disponibili. Non si assegnano premi per soglie già raggiunte prima della modifica. In assenza di soglie future, il messaggio di collezione completa richiede tutti gli undici sfondi. Nessuna voce futura o soglia non pubblicata appare in Home o nella collezione. [Inventario](f6114/inventario.md)

## RF66 · F6.11.4

Serie, record e Streak Freeze partono da zero. Ogni puzzle vinto, anche con errori, aiuti o Prova confermata, rinnova 24 ore effettive e aggiunge al massimo un punto per data locale. Aperture, sconfitte e partite incomplete non rinnovano la finestra. Alla prima vittoria la Home mostra 1, il record sale a 1 e la partecipazione avanza a 1/7. Le altre vittorie nella stessa data rinnovano la finestra senza ulteriori incrementi. Una serie di un giorno scade dopo 24 ore senza preavviso né recupero. Record e partecipazione restano acquisiti. Una seconda data valida entro la finestra porta la serie a 2. Nessun ricalcolo retroattivo.

L’indicatore contiene esclusivamente fiamma e numero, con ! rosso nelle ultime quattro ore di validità di una serie effettiva. Il riepilogo mostra serie, record, tempo, saldo Freeze e partecipazione. Serie, record e recupero non assegnano sfondi.

La partecipazione parte dalla prima vittoria dopo l’attivazione. La prima vittoria per data locale vale una giornata, indipendentemente da continuità, scadenze e decisione sulla serie. Recupero e Freeze da soli non contano. Ogni 7 date si accreditano automaticamente 2 aiuti senza limiti o reset. Il riepilogo mostra sette indicatori e X/7. Dopo 7/7 si passa a 1/7 alla nuova data valida. I due premi possono coesistere. I messaggi di congratulazioni non bloccano il gioco e occupano righe distinte. La cronologia resta interna.

Per serie di almeno due giorni da 24 ore incluse a 48 escluse una modale separata impone la scelta prima di iniziare, riprendere o ricominciare. Se la scadenza arriva in partita si termina senza interruzioni. Il risultato viene salvato subito e la vittoria conteggiata nella serie soltanto dopo la decisione. La protezione con pubblicità completata oppure un Freeze offline conserva la serie senza incremento autonomo e senza rinviare la scadenza. Le opzioni indisponibili sono disabilitate. Continuare senza recuperare è sempre libero e azzera la serie. Da 48 ore nessun recupero. Record, premi e traguardi rimangono. [Contratto e premi](f6113/consegna.md).

## F6.12a–c · I miei traguardi

Il trofeo in Home apre la bacheca con ritorno sempre accessibile. Il [catalogo ufficiale](f612a/catalogo.md) definisce ordine, identificativi, testi e barre individuali dei 28 traguardi. La bacheca parte da 0/28. Mostra il lucchetto fino allo sblocco, poi la medaglia e la data locale della prima conquista. I contatori individuali si fermano al traguardo raggiunto. Le medaglie sono permanenti, senza premi consumabili e senza ricostruzione dallo storico.

Contano soltanto i risultati registrati dopo l’attivazione. Costanza segue la serie corrente e conta le nuove date valide. La decisione di recupero può conservare la continuità, senza aggiungere una giornata. Velocità usa il tempo attivo completo e soglie strette. Maestria usa la difficoltà assegnata e considera entrambi i tipi di aiuto. Una sconfitta o una vittoria con errori interrompe la sequenza impeccabile. I tentativi falliti sono sconfitte sullo stesso livello. Un riavvio volontario non costituisce una sconfitta.

La modale «Nuovo traguardo!» segue la vittoria, l’eventuale decisione di recupero e gli avvisi dei premi. «Continua» scorre gli sblocchi in ordine di catalogo. La fanfara rispetta gli effetti sonori. La preferenza di movimento ridotto o la disattivazione delle microanimazioni elimina gli effetti animati. Riapertura e bacheca non ripetono le celebrazioni.

## F6.13 · Punteggio e moltiplicatore

Ogni profilo parte da 0 punti e ×1, compresi quelli esistenti senza punteggio. Si mantengono gli altri progressi. Non si rivalutano partite concluse. Una partita già iniziata può assegnare punti alla prima vittoria dopo l’aggiornamento.

La vittoria assegna le vite residue moltiplicate per il valore in uso. Solo dopo l’accredito il moltiplicatore aumenta di uno fino a ×5. La sconfitta assegna zero punti e riporta il moltiplicatore a ×1. Il totale acquisito resta invariato.

| Vite residue | ×1 | ×2 | ×3 | ×4 | ×5 |
|---:|---:|---:|---:|---:|---:|
| 3 | 3 | 6 | 9 | 12 | 15 |
| 2 | 2 | 4 | 6 | 8 | 10 |
| 1 | 1 | 2 | 3 | 4 | 5 |

Non ci sono punti intermedi, coefficienti di tempo o difficoltà, penalità dirette per aiuti, Prova e Undo, recuperi pubblicitari o Freeze del moltiplicatore. La conferma della Prova usa le vite dopo la convalida. Ricomincia conserva il saldo e il moltiplicatore e non registra sconfitte per Perseveranza. Home, sospensione, chiusura, inattività e interruzione dello streak giornaliero non modificano il punteggio o il moltiplicatore.

La Home omette slogan e totale dei puzzle completati. Il comando «Profilo» con testa di gatto frontale affianca Collezione e Traguardi. La pagina, disponibile offline, mostra titolo, ritratto di Magnus nella sua cornice originale, punteggio con la dicitura «Punti complessivi» e moltiplicatore esteso. Magnus è l’avatar gratuito predefinito per tutti, anche per i profili esistenti, senza selezione o sblocco. La freccia in alto a sinistra riporta alla Home.

Cinque impronte e il numero ×1–×5 indicano il moltiplicatore. Le impronte attive sono dorate, quelle inattive incassate. A ×5 brillano tutte. In partita la variante compatta condivide la fascia delle vite. La sconfitta spegne in sequenza le impronte oltre la prima. Posizione della griglia e comandi restano invariati.

Dopo il salvataggio della vittoria e l’eventuale decisione di recupero, la modale «Ben fatto!» mostra i cuori residui e il medaglione del fattore applicato. Il conteggio parte da zero. Ogni cuore si illumina, aggiunge il fattore al conteggio e produce una nota crescente se gli effetti sonori sono attivi. Il risultato finale brilla, poi si illumina la nuova impronta o l’intera serie al massimo. Riduci movimento o microanimazioni disattivate presentano direttamente il risultato definitivo.

La modale si chiude automaticamente entro circa due secondi o con un nuovo tap. Seguono eventuali avvisi di ricompensa e celebrazioni dei traguardi, senza sovrapposizioni. Il puzzle resta completato, con tempo, errori e aiuti. Solo il giocatore può avanzare. Riaprire l’app non ripete né la celebrazione né l’accredito.

## Strumenti di collaudo · Reset achievement

Nelle Impostazioni, accanto a Reset profilo, Reset achievement richiede conferma esplicita e svuota solo la bacheca (0/28), date, contatori individuali e coda delle celebrazioni. Il reset persiste offline. I progressi ripartono dai nuovi eventi senza importare lo storico. Partita, livello, puzzle completati, punteggio, moltiplicatore, streak, partecipazione, aiuti, Freeze, sfondi e preferenze restano invariati. Entrambi i comandi sono esclusivi del collaudo e vanno rimossi prima della distribuzione pubblica.
