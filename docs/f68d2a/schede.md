# Pawzzle · F6.8d.2a · 28 schede per la review linguistica

Candidata 654a738. Testi letterali dell’interfaccia. Le note tecniche che ricostruiscono i nessi servono alla review e non costituiscono nuovi testi di gioco.

A correttezza della conclusione, B completezza della premessa, C nesso causale, D comprensibilità per chi conosce le regole ma ignora il motore, E corrispondenza fra spiegazione e Spotlight, F distinguibilità fra contesto e azioni residue, G ridondanza. Per A–F, S indica adeguato, P parziale, N insufficiente. Per G, sì segnala una ripresa evitabile, no indica che non ne è emersa una. Giudizi di analisi, da verificare con giocatori. Una spiegazione breve può essere chiara anche se il nesso resta implicito.

Origine in tests/fixtures/hint-states.ts. LEVEL indica catalogV2, A e D i campioni congelati di grid11. Il suffisso indica il numero di passi già trascritti. A58-21v è una variante esplicita di A58-21 con la sola X di R7C3 rimossa e deduzione ricalcolata. Nessuna identificazione con la partita di Alberto.

Coordinate da 1. In ogni coppia di stringhe la prima rappresenta le regioni, la seconda lo stato prima dell’aiuto. Colonne da sinistra a destra. P = impronta, x = X manuale trascritta, punto = senza marcatura. Le X vuote dell’aiuto non fanno parte dello stato. Una x resta candidata finché una prova non la esclude. Una casella vuota può già essere logicamente esclusa. Le candidate riportate riguardano il passo selezionato, senza garanzia di soluzione globale.

A = arancione, B = verde, C = gialla, D = viola, E = azzurra, F = rosa, G = verde lime, H = marrone, I = turchese, J = fragola, K = ardesia.

Le esclusioni di premessa sono quelle dimostrate nella sorgente, distinte dagli effetti già rappresentati della regola corrente. Una X non ricostruita non è necessariamente errata. Le conseguenze delle ipotesi T7 sono locali, mai modifiche al tabellone reale.

## T1-01

LEVEL_002-5 · 7×7 · T1 · [Schermata](img/T1-01.png)

> C’è già un’impronta nella riga 6. Escludi le caselle indicate.

**Premesse.** Impronta confermata R6C4 (rosa). Vincolo di riga 6.

**Nesso.** R6C4 occupa già la riga 6. Una seconda impronta nella stessa riga violerebbe l’unicità.

**Conclusione certificata.** Escludere R6C2, R6C3, R6C5, R6C6.

**Resa attuale**

- Spotlight R6C2, R6C3, R6C4, R6C5, R6C6.
- X vuote R6C2, R6C3, R6C5, R6C6. Effetti già rappresentati (celle) R6C1, R6C7.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. premises contiene l’impronta, candidates è vuoto. La ragione selezionata è riga 6.
- Interno. step conserva le tre unità dell’impronta (riga 6, colonna 4, regione rosa). Il gruppo scelto è già noto alla vista.
- 2 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Valutazione.** A conclusione S · B premessa S · C nesso S · D comprensione S · E testo e luce S · F ruoli S · G ridondanza no.

Le due X reali alle estremità sono già acquisite. Le quattro anteprime mostrano bene ciò che resta da fare.

**Stato e regioni**

~~~text
R 1  ACCBBBB  Pxxxxxx
R 2  CCDDDDB  xxxxxxP
R 3  ECCDDDG  x....xx
R 4  EEDDDGG  x.....x
R 5  EEEEDDG  x.....x
R 6  EEEFGGG  x..P..x
R 7  EEEGGGG  x.....x
~~~

## T1-02

LEVEL_005-3 · 8×8 · T1 · [Schermata](img/T1-02.png)

> C’è già un’impronta nella colonna 7. Escludi le caselle indicate.

**Premesse.** Impronta confermata R1C7 (arancione). Vincolo di colonna 7.

**Nesso.** R1C7 occupa la colonna 7. Tutte le altre sette celle della colonna sono incompatibili.

**Conclusione certificata.** Escludere R2C7, R3C7, R4C7, R5C7, R6C7, R7C7, R8C7.

**Resa attuale**

- Spotlight R1C7, R2C7, R3C7, R4C7, R5C7, R6C7, R7C7, R8C7.
- X vuote R2C7, R3C7, R4C7, R5C7, R6C7, R7C7, R8C7. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. premises contiene l’impronta, candidates è vuoto. La ragione selezionata è colonna 7.
- Interno. step conserva le tre unità dell’impronta (riga 1, colonna 7, regione arancione). Il gruppo scelto è già noto alla vista.
- 1 passo ricostruito su X prima del suggerimento. X ancora candidate nella verifica del passo R3C6, R4C6, R5C6, R8C6.

**Valutazione.** A conclusione S · B premessa S · C nesso S · D comprensione S · E testo e luce S · F ruoli S · G ridondanza no.

L’estensione verticale coincide con la regola. Le X fuori colonna non servono.

**Stato e regioni**

~~~text
R 1  BBBBBAAC  xxxxxxPx
R 2  BBBBBCCC  .....x..
R 3  EBBBCCDC  .....x..
R 4  EBBBECDD  .....x..
R 5  EEEEEEDD  .....x..
R 6  FFFEEGDD  ........
R 7  HFEEEGED  ........
R 8  HFEEEEED  .....x..
~~~

## T1-03

LEVEL_008-10 · 9×9 · T1 · [Schermata](img/T1-03.png)

> Le caselle indicate toccano l’impronta. Escludile.

**Premesse.** Impronta confermata R3C7 (gialla). Vincolo di contatto.

**Nesso.** Entrambi i bersagli sono in diagonale rispetto a R3C7. Il divieto di contatto comprende le diagonali.

**Conclusione certificata.** Escludere R2C6, R4C6.

**Resa attuale**

- Spotlight R2C6, R3C7, R4C6.
- X vuote R2C6, R4C6. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. premises contiene l’impronta, candidates è vuoto. La ragione selezionata è contatto.
- Interno. step conserva le tre unità dell’impronta (riga 3, colonna 7, regione gialla). Il gruppo scelto è già noto alla vista.
- 2 passi ricostruiti su X prima del suggerimento. X ancora candidate nella verifica del passo R1C1, R1C2, R1C3, R2C1, R2C2, R4C1, R4C2, R4C5, R5C5, R6C5, R6C9, R7C2, R9C1, R9C2, R9C5.

**Valutazione.** A conclusione S · B premessa S · C nesso S · D comprensione S · E testo e luce S · F ruoli S · G ridondanza no.

Il verbo «toccano» individua il legame. Per un principiante resta implicito che basta un angolo.

**Stato e regioni**

~~~text
R 1  BBBAAAAAC  xxx...xxx
R 2  BBBBBBBCC  xx....xxx
R 3  BBBBBBCCC  xxxxxxPxx
R 4  BBFFBFCCD  xx..x..x.
R 5  GEFFBFFCD  ....x.xx.
R 6  GEFFBFFFF  ....x.xxx
R 7  GFFFFFFFH  .x....xxx
R 8  GGGFFFFHH  xxxxxxxPx
R 9  GGIIFHHHH  xx..xxxxx
~~~

## T2-01

LEVEL_001-0 · 7×7 · T2 · [Schermata](img/T2-01.png)

> Nella regione verde lime resta un solo posto. Metti l’impronta nella casella illuminata.

**Premesse.** Sorgente regione verde lime. Candidate R7C2. Nessuna esclusione nella sorgente.

**Nesso.** La regione verde lime è formata dalla sola R7C2 e deve contenere un’impronta.

**Conclusione certificata.** Collocare in R7C2 (verde lime).

**Resa attuale**

- Spotlight R7C2.
- Nessuna X vuota. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units regione verde lime, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 0 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Valutazione.** A conclusione S · B premessa S · C nesso S · D comprensione S · E testo e luce S · F ruoli S · G ridondanza no.

L’unicità si vede direttamente dalla forma della regione. Nessuna alternativa da illustrare.

**Stato e regioni**

~~~text
R 1  CCCCCDA  .......
R 2  BBCCCDA  .......
R 3  ECCCDDD  .......
R 4  EEEEEDD  .......
R 5  EEEEEDD  .......
R 6  EEEEFDD  .......
R 7  EGFFFFD  .......
~~~

## T2-02

LEVEL_001-8 · 7×7 · T2 · [Schermata](img/T2-02.png)

> Nella riga 5 resta un solo posto. Metti l’impronta nella casella illuminata.

**Premesse.** Sorgente riga 5. Candidate R5C3. Esclusioni certificate nella sorgente R5C1, R5C2, R5C4, R5C5, R5C6, R5C7.

**Nesso.** Sei esclusioni dimostrate lasciano soltanto R5C3 nella riga 5.

**Conclusione certificata.** Collocare in R5C3 (azzurra).

**Resa attuale**

- Spotlight R5C3.
- Nessuna X vuota. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units riga 5, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 4 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C7 (arancione) → R5C7.
- T1 · R2C1 (verde) → R5C1.
- T1 · R6C5 (rosa) → R5C4, R5C5, R5C6.
- T1 · R7C2 (verde lime) → R5C2.

**Valutazione.** A conclusione S · B premessa S · C nesso P · D comprensione P · E testo e luce S · F ruoli S · G ridondanza no.

La parola «resta» riassume sei prove. La destinazione è chiara, ma il motivo delle X non si verifica dal testo.

**Stato e regioni**

~~~text
R 1  CCCCCDA  xxxxxxP
R 2  BBCCCDA  Pxxxxxx
R 3  ECCCDDD  xx..x.x
R 4  EEEEEDD  xx..x.x
R 5  EEEEEDD  xx.xxxx
R 6  EEEEFDD  xxxxPxx
R 7  EGFFFFD  xPxxxxx
~~~

## T2-03

LEVEL_001-11 · 7×7 · T2 · [Schermata](img/T2-03.png)

> Nella colonna 4 resta un solo posto. Metti l’impronta nella casella illuminata.

**Premesse.** Sorgente colonna 4. Candidate R3C4. Esclusioni certificate nella sorgente R1C4, R2C4, R4C4, R5C4, R6C4, R7C4.

**Nesso.** Nella colonna 4 le altre sei celle sono escluse. L’obbligo di occuparla determina R3C4.

**Conclusione certificata.** Collocare in R3C4 (gialla).

**Resa attuale**

- Spotlight R3C4.
- Nessuna X vuota. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units colonna 4, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 5 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C7 (arancione) → R1C4.
- T1 · R2C1 (verde) → R2C4.
- T1 · R4C6 (viola) → R4C4.
- T1 · R5C3 (azzurra) → R5C4, R6C4.
- T1 · R6C5 (rosa) → R7C4.

**Valutazione.** A conclusione S · B premessa S · C nesso P · D comprensione P · E testo e luce S · F ruoli S · G ridondanza no.

La lettura verticale richiede di controllare le X in penombra. Nessuna alternativa ancora vuota da collegare.

**Stato e regioni**

~~~text
R 1  CCCCCDA  xxxxxxP
R 2  BBCCCDA  Pxxxxxx
R 3  ECCCDDD  xxx.x.x
R 4  EEEEEDD  xxxxxPx
R 5  EEEEEDD  xxPxxxx
R 6  EEEEFDD  xxxxPxx
R 7  EGFFFFD  xPxxxxx
~~~

## T2-04

A58-20 · 10×10 · T2 · [Schermata](img/T2-04.png)

> Con l’impronta illuminata, nella colonna 3 resta un solo posto. Metti l’impronta in riga 6, colonna 3.

**Premesse.** Sorgente colonna 3. Candidate R6C3. Esclusioni certificate nella sorgente R1C3, R2C3, R3C3, R4C3, R5C3, R7C3, R8C3, R9C3, R10C3. Supporto R3C2 (gialla). Alternative vuote escluse R3C3 (gialla).

**Nesso.** In colonna 3 sono vuote R3C3 e R6C3. L’impronta gialla R3C2 esclude R3C3 per riga, anche per regione e contatto. Rimane R6C3 rosa.

**Conclusione certificata.** Collocare in R6C3 (rosa).

**Resa attuale**

- Spotlight R3C2, R6C3.
- Nessuna X vuota. Nessun effetto già rappresentato.
- Alternative determinanti fuori luce R3C3.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units colonna 3, sorgenti 1. directSupport conserva impronta e alternative, senza etichetta della relazione.
- Interno. La T1 di supporto è ricostruita a parte. Il motivo per cella va verificato con coordinate e mappa delle regioni.
- 6 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C7 (arancione) → R1C3.
- T1 · R3C2 (gialla) → R2C3, R4C3.
- T1 · R5C8 (azzurra) → R5C3.
- T1 · R7C1 (verde lime) → R7C3.
- T1 · R8C10 (marrone) → R8C3.
- T1 · R9C6 (turchese) → R9C3, R10C3.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce P · F ruoli S · G ridondanza no.

«Con» non spiega quale altra possibilità venga meno. La prova T1 non sceglie una relazione unica fra le tre valide.

**Stato e regioni**

~~~text
R 1  CCCBBBAAAA  xxxxxxPxxx
R 2  CCCBBBBAAA  xxx..xxxxx
R 3  FCCDDDDAAA  xP.xxxxxxx
R 4  FFFFDIDAAE  xxx..xxxxx
R 5  GFFDDIIEEE  xxxxxxxPxx
R 6  GGFDIIIIIE  xx..xxxxxx
R 7  GIIIIIIIIE  Pxxxxxxxxx
R 8  GGIIIIIIIH  xxxxxxxxxP
R 9  IIIIIIIIJH  xxxxxPxxxx
R10  IIIIIIIIJJ  xxxxxxxxPx
~~~

## T2-05

LEVEL_005-14 · 8×8 · T2 · [Schermata](img/T2-05.png)

> Con l’impronta illuminata, nella colonna 3 resta un solo posto. Metti l’impronta in riga 2, colonna 3.

**Premesse.** Sorgente colonna 3. Candidate R2C3. Esclusioni certificate nella sorgente R1C3, R3C3, R4C3, R5C3, R6C3, R7C3, R8C3. Supporto R5C4 (azzurra). Alternative vuote escluse R5C3 (azzurra), R6C3 (rosa).

**Nesso.** In colonna 3 l’impronta azzurra R5C4 esclude R5C3 per riga e R6C3 per contatto diagonale. Rimane R2C3 verde.

**Conclusione certificata.** Collocare in R2C3 (verde).

**Resa attuale**

- Spotlight R2C3, R5C4.
- Nessuna X vuota. Nessun effetto già rappresentato.
- Alternative determinanti fuori luce R5C3, R6C3.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units colonna 3, sorgenti 1. directSupport conserva impronta e alternative, senza etichetta della relazione.
- Interno. La T1 di supporto è ricostruita a parte. Il motivo per cella va verificato con coordinate e mappa delle regioni.
- 4 passi ricostruiti su X prima del suggerimento. X ancora candidate nella verifica del passo R2C1, R6C1.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C7 (arancione) → R1C3.
- T1 · R3C5 (gialla) → R3C3.
- T1 · R4C8 (viola) → R4C3.
- T1 · R5C4 (azzurra) → R7C3, R8C3.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce P · F ruoli S · G ridondanza no.

Una sola causa visibile nasconde due effetti distinti. R5C3 condivide anche regione e lato con l’impronta. Una spiegazione basata sulla sola riga sarebbe insufficiente.

**Stato e regioni**

~~~text
R 1  BBBBBAAC  xxxxxxPx
R 2  BBBBBCCC  x..xxxxx
R 3  EBBBCCDC  xxxxPxxx
R 4  EBBBECDD  xxxxxxxP
R 5  EEEEEEDD  x..Pxxxx
R 6  FFFEEGDD  x..xx.xx
R 7  HFEEEGED  ..xxx.xx
R 8  HFEEEEED  ..xxxxxx
~~~

## T2-06

A58-21v · 10×10 · T2 · [Schermata](img/T2-06.png)

> Con l’impronta illuminata, nella colonna 3 resta un solo posto. Metti l’impronta in riga 6, colonna 3.

**Premesse.** Sorgente colonna 3. Candidate R6C3. Esclusioni certificate nella sorgente R1C3, R2C3, R3C3, R4C3, R5C3, R7C3, R8C3, R9C3, R10C3. Supporto R7C1 (verde lime). Alternative vuote escluse R7C3 (turchese).

**Nesso.** In colonna 3 sono vuote R6C3 rosa e R7C3 turchese. R7C1 verde lime occupa la riga 7, quindi esclude R7C3. Rimane R6C3.

**Conclusione certificata.** Collocare in R6C3 (rosa).

**Resa attuale**

- Spotlight R6C3, R7C1.
- Nessuna X vuota. Nessun effetto già rappresentato.
- Alternative determinanti fuori luce R7C3.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units colonna 3, sorgenti 1. directSupport conserva impronta e alternative, senza etichetta della relazione.
- Interno. La T1 di supporto è ricostruita a parte. Il motivo per cella va verificato con coordinate e mappa delle regioni.
- 6 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C7 (arancione) → R1C3.
- T1 · R3C2 (gialla) → R2C3, R3C3, R4C3.
- T1 · R5C8 (azzurra) → R5C3.
- T1 · R8C10 (marrone) → R8C3.
- T1 · R9C6 (turchese) → R9C3, R10C3.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce P · F ruoli S · G ridondanza no.

Il riferimento all’impronta non collega la riga 7 alla colonna 3. L’unico ponte fra le due è al buio.

**Stato e regioni**

~~~text
R 1  CCCBBBAAAA  xxxxxxPxxx
R 2  CCCBBBBAAA  xxx..xxxxx
R 3  FCCDDDDAAA  xPxxxxxxxx
R 4  FFFFDIDAAE  xxx..xxxxx
R 5  GFFDDIIEEE  xxxxxxxPxx
R 6  GGFDIIIIIE  xx..xxxxxx
R 7  GIIIIIIIIE  Px.xxxxxxx
R 8  GGIIIIIIIH  xxxxxxxxxP
R 9  IIIIIIIIJH  xxxxxPxxxx
R10  IIIIIIIIJJ  xxxxxxxxPx
~~~

## T3-01

D58-0 · 11×11 · T3 · [Schermata](img/T3-01.png)

> Il gatto della regione arancione deve stare nella riga 1. Escludi le caselle indicate.

**Premesse.** Sorgente regione arancione. Candidate R1C10, R1C11. Nessuna esclusione nella sorgente.

**Nesso.** Le sole celle arancioni sono R1C10 e R1C11. Una delle due occupa la riga 1, impedendo ogni altra collocazione sulla riga.

**Conclusione certificata.** Escludere R1C1, R1C2, R1C3, R1C4, R1C5, R1C6, R1C7, R1C8, R1C9.

**Resa attuale**

- Spotlight R1C1, R1C2, R1C3, R1C4, R1C5, R1C6, R1C7, R1C8, R1C9, R1C10, R1C11.
- X vuote R1C1, R1C2, R1C3, R1C4, R1C5, R1C6, R1C7, R1C8, R1C9. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units regione arancione → riga 1, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 0 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Valutazione.** A conclusione S · B premessa S · C nesso P · D comprensione P · E testo e luce S · F ruoli S · G ridondanza no.

Il vincolo è visibile nella forma, ma mancano il quantificatore «entrambe» e il passaggio dall’obbligo all’esclusione.

**Stato e regioni**

~~~text
R 1  CCCBBBBBBAA  ...........
R 2  CFFFFBBDDDD  ...........
R 3  CCFFBBBDFDD  ...........
R 4  CFFEEEDDFFG  ...........
R 5  FFFFFEFFFFG  ...........
R 6  FFFFFFFGFGG  ...........
R 7  FFFFFFFGGGG  ...........
R 8  HFFFFFFFGGG  ...........
R 9  HJFFFFIIGIG  ...........
R10  JJJKKKKIIII  ...........
R11  JJKKKKKIIII  ...........
~~~

## T3-02

A54-0 · 10×10 · T3 · [Schermata](img/T3-02.png)

> Il gatto della regione viola deve stare nella colonna 10. Escludi le caselle indicate.

**Premesse.** Sorgente regione viola. Candidate R3C10, R4C10. Nessuna esclusione nella sorgente.

**Nesso.** La regione viola coincide con R3C10 e R4C10. Occuperà la colonna 10 in entrambi i casi.

**Conclusione certificata.** Escludere R1C10, R2C10, R5C10, R6C10, R7C10, R8C10, R9C10, R10C10.

**Resa attuale**

- Spotlight R1C10, R2C10, R3C10, R4C10, R5C10, R6C10, R7C10, R8C10, R9C10, R10C10.
- X vuote R1C10, R2C10, R5C10, R6C10, R7C10, R8C10, R9C10, R10C10. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units regione viola → colonna 10, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 0 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Valutazione.** A conclusione S · B premessa S · C nesso P · D comprensione P · E testo e luce S · F ruoli S · G ridondanza no.

La coppia senza X è riconoscibile fra otto anteprime. Il testo lascia implicita la riserva della colonna.

**Stato e regioni**

~~~text
R 1  AAAAABBBBB  ..........
R 2  CCAACCCCBB  ..........
R 3  CCCCCCCBBD  ..........
R 4  CCCGCCCCBD  ..........
R 5  ECEGCCCBBB  ..........
R 6  EEEGCFFFFF  ..........
R 7  GGGGCCCCCF  ..........
R 8  HGGGGFFFFF  ..........
R 9  HHJIFFIFFI  ..........
R10  JJJIIIIIII  ..........
~~~

## T3-03

LEVEL_005-5 · 8×8 · T3 · [Schermata](img/T3-03.png)

> Il gatto della regione marrone deve stare nella colonna 1. Escludi le caselle indicate.

**Premesse.** Sorgente regione marrone. Candidate R7C1, R8C1. Nessuna esclusione nella sorgente.

**Nesso.** Le candidate marroni R7C1 e R8C1 riservano la colonna 1 alla loro regione.

**Conclusione certificata.** Escludere R2C1, R4C1, R5C1, R6C1.

**Resa attuale**

- Spotlight R2C1, R4C1, R5C1, R6C1, R7C1, R8C1.
- X vuote R2C1, R4C1, R5C1, R6C1. Effetti già rappresentati (celle) R3C1.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units regione marrone → colonna 1, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 4 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Valutazione.** A conclusione S · B premessa P · C nesso P · D comprensione P · E testo e luce S · F ruoli S · G ridondanza no.

Una X è già rappresentata. Il testo non distingue il vincolo geometrico dai quattro effetti residui, ma le anteprime lo fanno.

**Stato e regioni**

~~~text
R 1  BBBBBAAC  xxxxxxPx
R 2  BBBBBCCC  .....xxx
R 3  EBBBCCDC  xxxx.xx.
R 4  EBBBECDD  .....xx.
R 5  EEEEEEDD  .....xx.
R 6  FFFEEGDD  ......x.
R 7  HFEEEGED  ......x.
R 8  HFEEEEED  .....xx.
~~~

## T4-01

LEVEL_010-19 · 10×10 · T4 · [Schermata](img/T4-01.png)

> Il gatto della riga 7 deve stare nella regione verde lime. Escludi le caselle indicate.

**Premesse.** Sorgente riga 7. Candidate R7C3, R7C4. Esclusioni certificate nella sorgente R7C1, R7C2, R7C5, R7C6, R7C7, R7C8, R7C9, R7C10.

**Nesso.** Alla riga 7 restano R7C3 e R7C4, entrambe verde lime. La regione sarà occupata da questa riga.

**Conclusione certificata.** Escludere R8C3, R9C3.

**Resa attuale**

- Spotlight R7C3, R7C4, R8C3, R9C3.
- X vuote R8C3, R9C3. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units riga 7 → regione verde lime, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 7 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C8 (arancione) → R7C8.
- T1 · R2C10 (verde) → R7C10.
- T1 · R3C7 (gialla) → R7C7.
- T1 · R4C9 (viola) → R7C9.
- T1 · R5C2 (azzurra) → R7C2.
- T1 · R6C6 (rosa) → R7C5, R7C6.
- T3 · regione turchese → colonna 1 → R7C1.

**Valutazione.** A conclusione S · B premessa P · C nesso P · D comprensione P · E testo e luce S · F ruoli S · G ridondanza no.

La direzione riga verso regione si può invertire per errore. Non viene detto che le due celle esauriscono le possibilità della riga.

**Stato e regioni**

~~~text
R 1  GGGGGCCAAA  xxxxxxxPxx
R 2  GGGGGCCCAB  xxxxxxxxxP
R 3  EGGGGCCDDB  xxxxxxPxxx
R 4  EGGGGGCCDD  xxxxxxxxPx
R 5  EEGGGFDDDD  xPxxxxxxxx
R 6  EGGGGFDDHD  xxxxxPxxxx
R 7  GGGGHHDHHD  xx..xxxxxx
R 8  IGGHHHHHHH  .x...xxxxx
R 9  IJGJJHHHHH  .x...xxxxx
R10  IJJJHHHHHH  .x...xxxxx
~~~

## T4-02

A58-9 · 10×10 · T4 · [Schermata](img/T4-02.png)

> Il gatto della colonna 6 deve stare nella regione turchese. Escludi le caselle indicate.

**Premesse.** Sorgente colonna 6. Candidate R4C6, R6C6, R7C6, R8C6, R9C6, R10C6. Esclusioni certificate nella sorgente R1C6, R2C6, R3C6, R5C6.

**Nesso.** Le sei candidate della colonna 6 appartengono tutte alla regione turchese. Qualunque scelta la occupa ed esclude le altre posizioni turchesi.

**Conclusione certificata.** Escludere R6C5, R7C2, R7C3, R7C4, R7C5, R8C3, R8C4, R8C5, R9C1, R9C2, R9C3, R9C4, R9C5, R10C1, R10C2, R10C3, R10C4, R10C5.

**Resa attuale**

- Spotlight R4C6, R6C5, R6C6, R7C2, R7C3, R7C4, R7C5, R7C6, R8C3, R8C4, R8C5, R8C6, R9C1, R9C2, R9C3, R9C4, R9C5, R9C6, R10C1, R10C2, R10C3, R10C4, R10C5, R10C6.
- X vuote R6C5, R7C2, R7C3, R7C4, R7C5, R8C3, R8C4, R8C5, R9C1, R9C2, R9C3, R9C4, R9C5, R10C1, R10C2, R10C3, R10C4, R10C5. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units colonna 6 → regione turchese, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 6 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C7 (arancione) → R1C6, R2C6.
- T1 · R5C8 (azzurra) → R5C6.
- T3 · regione gialla → riga 3 → R3C6.

**Valutazione.** A conclusione S · B premessa P · C nesso P · D comprensione P · E testo e luce P · F ruoli S · G ridondanza no.

Diciotto anteprime dominano il gruppo sorgente. «Deve stare» non spiega perché la colonna riservi tutta la regione.

**Stato e regioni**

~~~text
R 1  CCCBBBAAAA  xxxxxxPxxx
R 2  CCCBBBBAAA  xxx..xxxxx
R 3  FCCDDDDAAA  x..xxxxxxx
R 4  FFFFDIDAAE  ......xxxx
R 5  GFFDDIIEEE  xxxxxxxPxx
R 6  GGFDIIIIIE  ......xxxx
R 7  GIIIIIIIIE  ......xxxx
R 8  GGIIIIIIIH  ......xxx.
R 9  IIIIIIIIJH  ......xx..
R10  IIIIIIIIJJ  ......xx.x
~~~

## T4-03

LEVEL_005-9 · 8×8 · T4 · [Schermata](img/T4-03.png)

> Il gatto della colonna 4 deve stare nella regione azzurra. Escludi le caselle indicate.

**Premesse.** Sorgente colonna 4. Candidate R5C4, R6C4, R7C4, R8C4. Esclusioni certificate nella sorgente R1C4, R2C4, R3C4, R4C4.

**Nesso.** Le quattro candidate della colonna 4 sono azzurre e riservano la regione. Quattro effetti sono già segnati.

**Conclusione certificata.** Escludere R5C2, R5C3, R7C3, R8C3.

**Resa attuale**

- Spotlight R5C2, R5C3, R5C4, R6C4, R7C3, R7C4, R8C3, R8C4.
- X vuote R5C2, R5C3, R7C3, R8C3. Effetti già rappresentati (celle) R4C1, R5C1, R5C6, R8C6.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units colonna 4 → regione azzurra, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 4 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C7 (arancione) → R1C4.
- T1 · R3C5 (gialla) → R2C4, R3C4, R4C4.

**Valutazione.** A conclusione S · B premessa P · C nesso P · D comprensione P · E testo e luce S · F ruoli S · G ridondanza no.

Le quattro X nuove sono distinte dalle quattro vere. Il testo omette la distribuzione delle candidate.

**Stato e regioni**

~~~text
R 1  BBBBBAAC  xxxxxxPx
R 2  BBBBBCCC  x..xxxxx
R 3  EBBBCCDC  xxxxPxxx
R 4  EBBBECDD  x..xxxx.
R 5  EEEEEEDD  x...xxx.
R 6  FFFEEGDD  x...x.x.
R 7  HFEEEGED  ....x.x.
R 8  HFEEEEED  ....xxx.
~~~

## T5-01

LEVEL_005-17 · 8×8 · T5 · [Schermata](img/T5-01.png)

> Il gatto della regione marrone toccherebbe sempre le caselle indicate. Escludile.

**Premesse.** Sorgente regione marrone. Candidate R7C1, R8C1. Nessuna esclusione nella sorgente.

**Nesso.** Sia R7C1 sia R8C1 toccano entrambe le destinazioni nella colonna 2. Ogni scelta marrone esclude perciò le due destinazioni.

**Conclusione certificata.** Escludere R7C2, R8C2.

**Resa attuale**

- Spotlight R7C1, R7C2, R8C1, R8C2.
- X vuote R7C2, R8C2. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units regione marrone, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 6 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Valutazione.** A conclusione S · B premessa S · C nesso S · D comprensione S · E testo e luce S · F ruoli S · G ridondanza no.

«Sempre» ha un riscontro immediato nel quadrato di quattro celle. Le due scelte restano implicite.

**Stato e regioni**

~~~text
R 1  BBBBBAAC  xxxxxxPx
R 2  BBBBBCCC  xxPxxxxx
R 3  EBBBCCDC  xxxxPxxx
R 4  EBBBECDD  xxxxxxxP
R 5  EEEEEEDD  xxxPxxxx
R 6  FFFEEGDD  x.xxx.xx
R 7  HFEEEGED  ..xxx.xx
R 8  HFEEEEED  ..xxxxxx
~~~

## T5-02

LEVEL_006-10 · 9×9 · T5 · [Schermata](img/T5-02.png)

> Il gatto della colonna 3 toccherebbe sempre le caselle indicate. Escludile.

**Premesse.** Sorgente colonna 3. Candidate R3C3, R4C3, R5C3. Esclusioni certificate nella sorgente R1C3, R2C3, R6C3, R7C3, R8C3, R9C3.

**Nesso.** Le tre possibilità R3C3, R4C3 e R5C3 hanno due vicine comuni, R4C2 e R4C4. Nessuna delle due può ospitare un’impronta.

**Conclusione certificata.** Escludere R4C2, R4C4.

**Resa attuale**

- Spotlight R3C3, R4C2, R4C3, R4C4, R5C3.
- X vuote R4C2, R4C4. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units colonna 3, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 6 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C1 (arancione) → R1C3.
- T1 · R7C7 (verde lime) → R7C3.
- T1 · R8C9 (marrone) → R8C3.
- T3 · regione turchese → riga 9 → R9C3.
- T3 · regione gialla → colonna 3 → R2C3, R6C3.

**Valutazione.** A conclusione S · B premessa S · C nesso P · D comprensione P · E testo e luce S · F ruoli S · G ridondanza no.

Occorre verificare sei contatti. L’avverbio «sempre» condensa il ragionamento universale senza nominare le tre alternative.

**Stato e regioni**

~~~text
R 1  ACBBBBBDD  Pxxxxxxxx
R 2  CCBBBDDDD  xxx...x.x
R 3  CCCBBBBBD  xx....x.x
R 4  FFCBBDDDD  x.....x.x
R 5  FCCEBBDDD  xx....x.x
R 6  FFEEEEEDG  x.x..xxxx
R 7  FFEEEEGGG  xxxxxxPxx
R 8  FFEEEEGGH  xxxxxxxxP
R 9  FFFEIIGGH  xxxx..xxx
~~~

## T5-03

A54-20 · 10×10 · T5 · [Schermata](img/T5-03.png)

> Il gatto della riga 2 toccherebbe sempre la casella indicata. Escludila.

**Premesse.** Sorgente riga 2. Candidate R2C8, R2C9. Esclusioni certificate nella sorgente R2C1, R2C2, R2C3, R2C4, R2C5, R2C6, R2C7, R2C10.

**Nesso.** R2C8 e R2C9 toccano entrambe R3C8 e R3C9. R3C9 è già segnata, quindi resta solo R3C8.

**Conclusione certificata.** Escludere R3C8.

**Resa attuale**

- Spotlight R2C8, R2C9, R3C8.
- X vuote R3C8. Effetti già rappresentati (celle) R3C9.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units riga 2, sorgenti 1. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 9 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C5 (arancione) → R2C3, R2C4, R2C5, R2C6.
- T1 · R8C1 (marrone) → R2C1.
- T1 · R9C7 (turchese) → R2C7.
- T1 · R10C2 (fragola) → R2C2.
- T3 · regione viola → colonna 10 → R2C10.

**Valutazione.** A conclusione S · B premessa S · C nesso S · D comprensione S · E testo e luce S · F ruoli S · G ridondanza no.

Il singolare corrisponde all’unica anteprima. La X reale adiacente è contesto già risolto.

**Stato e regioni**

~~~text
R 1  AAAAABBBBB  xxxxPxxxxx
R 2  CCAACCCCBB  xxxxxxx..x
R 3  CCCCCCCBBD  xxxxx.x.x.
R 4  CCCGCCCCBD  xxxxx.x.x.
R 5  ECEGCCCBBB  xxPxxxxxxx
R 6  EEEGCFFFFF  xxxxx.x..x
R 7  GGGGCCCCCF  xxxPxxxxxx
R 8  HGGGGFFFFF  Pxxxxxxxxx
R 9  HHJIFFIFFI  xxxxxxPxxx
R10  JJJIIIIIII  xPxxxxxxxx
~~~

## T6-01

LEVEL_007-7 · 9×9 · T6 · [Schermata](img/T6-01.png)

> I gatti delle regioni verde lime e marrone occupano le righe 7 e 8. Escludi le caselle indicate.

**Premesse.** Sorgente regione verde lime, regione marrone. Candidate R7C4, R7C8, R8C4, R8C5, R8C6, R8C7, R8C8, R8C9. Esclusioni certificate nella sorgente R9C3, R9C4, R9C5, R9C6, R9C7, R9C8, R9C9.

**Nesso.** Verde lime e marrone hanno candidate solo nelle righe 7 e 8. Servono due impronte su righe diverse, quindi le due righe sono riservate.

**Conclusione certificata.** Escludere R7C6, R7C7, R7C9, R8C3.

**Resa attuale**

- Spotlight R7C4, R7C6, R7C7, R7C8, R7C9, R8C3, R8C4, R8C5, R8C6, R8C7, R8C8, R8C9.
- X vuote R7C6, R7C7, R7C9, R8C3. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units regione verde lime → regione marrone → riga 7 → riga 8, sorgenti 2. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 6 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Ripartizione delle candidate**

- regione verde lime → R7C4, R8C4, R8C5, R8C6.
- regione marrone → R7C8, R8C7, R8C8, R8C9.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R9C1 (turchese) → R9C3, R9C4, R9C5, R9C6, R9C7, R9C8, R9C9.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce S · F ruoli S · G ridondanza no.

«Occupano» può sembrare un fatto già avvenuto. È omessa la necessità di usare entrambe le righe.

**Stato e regioni**

~~~text
R 1  BDDDDDCCA  xx.xxx...
R 2  BBDDDDCAA  x.xxxx...
R 3  DBDDDCCCA  x.xxx....
R 4  DDDDDCCAA  xx.xx....
R 5  DDDDECCCA  xx.x.....
R 6  DDDEECFAA  xx...x...
R 7  DDDGEFFHA  xxx.x....
R 8  DDDGGGHHH  xx.......
R 9  IDGGHHHHH  Pxxxxxxxx
~~~

## T6-02

A54-6 · 10×10 · T6 · [Schermata](img/T6-02.png)

> I gatti delle regioni azzurra e fragola occupano le colonne 2 e 3. Escludi le caselle indicate.

**Premesse.** Sorgente regione azzurra, regione fragola. Candidate R5C3, R6C2, R6C3, R9C3, R10C2, R10C3. Esclusioni certificate nella sorgente R5C1, R6C1, R10C1.

**Nesso.** Azzurra e fragola possono usare soltanto le colonne 2 e 3. Due impronte non possono condividere una colonna, quindi esauriscono la coppia.

**Conclusione certificata.** Escludere R1C2, R1C3, R2C2, R2C3, R3C2, R3C3, R4C2, R4C3, R7C2, R7C3, R8C3.

**Resa attuale**

- Spotlight R1C2, R1C3, R2C2, R2C3, R3C2, R3C3, R4C2, R4C3, R5C3, R6C2, R6C3, R7C2, R7C3, R8C3, R9C3, R10C2, R10C3.
- X vuote R1C2, R1C3, R2C2, R2C3, R3C2, R3C3, R4C2, R4C3, R7C2, R7C3, R8C3. Nessun effetto già rappresentato.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units regione azzurra → regione fragola → colonna 2 → colonna 3, sorgenti 2. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 6 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Ripartizione delle candidate**

- regione azzurra → R5C3, R6C2, R6C3.
- regione fragola → R9C3, R10C2, R10C3.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T3 · regione marrone → colonna 1 → R5C1, R6C1, R10C1.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce S · F ruoli S · G ridondanza no.

Undici X vuote rendono evidente l’azione, ma il testo non spiega perché nessuna terza regione possa entrare nelle due colonne.

**Stato e regioni**

~~~text
R 1  AAAAABBBBB  x........x
R 2  CCAACCCCBB  x........x
R 3  CCCCCCCBBD  x.......x.
R 4  CCCGCCCCBD  x.......x.
R 5  ECEGCCCBBB  xx.......x
R 6  EEEGCFFFFF  x........x
R 7  GGGGCCCCCF  x........x
R 8  HGGGGFFFFF  .x.......x
R 9  HHJIFFIFFI  .x.......x
R10  JJJIIIIIII  x........x
~~~

## T6-03

A55-7 · 10×10 · T6 · [Schermata](img/T6-03.png)

> I gatti delle righe 1, 2 e 3 occupano le regioni arancione, verde e gialla. Escludi le caselle indicate.

**Premesse.** Sorgente riga 1, riga 2, riga 3. Candidate R1C4, R1C5, R1C6, R1C8, R1C9, R1C10, R2C4, R2C5, R2C6, R2C8, R2C9, R2C10, R3C4, R3C5, R3C6, R3C8, R3C9, R3C10. Esclusioni certificate nella sorgente R1C1, R1C2, R1C3, R1C7, R2C1, R2C2, R2C3, R2C7, R3C1, R3C2, R3C3, R3C7.

**Nesso.** Le righe 1, 2 e 3 possono usare solo arancione, verde e gialla. Le tre impronte devono stare in regioni diverse e le impegnano tutte.

**Conclusione certificata.** Escludere R4C4, R4C5, R4C9, R4C10, R6C9.

**Resa attuale**

- Spotlight R1C4, R1C5, R1C6, R1C8, R1C9, R1C10, R2C4, R2C5, R2C6, R2C8, R2C9, R2C10, R3C4, R3C5, R3C6, R3C8, R3C9, R3C10, R4C4, R4C5, R4C9, R4C10, R6C9.
- X vuote R4C4, R4C5, R4C9, R4C10, R6C9. Effetti già rappresentati (celle) R4C2, R6C2.
- Nessuna ulteriore cella indispensabile individuata per il riferimento attuale.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates e premises sono rispettivamente le candidate e le esclusioni elencate sopra. Ordine di units riga 1 → riga 2 → riga 3 → regione arancione → regione verde → regione gialla, sorgenti 3. Nessun supporto diretto esplicito.
- Interno. Il passo diretto conserva gli stessi fatti essenziali. La provenienza delle esclusioni anteriori rimane nella ricostruzione.
- 6 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Ripartizione delle candidate**

- riga 1 → R1C4, R1C5, R1C6, R1C8, R1C9, R1C10.
- riga 2 → R2C4, R2C5, R2C6, R2C8, R2C9, R2C10.
- riga 3 → R3C4, R3C5, R3C6, R3C8, R3C9, R3C10.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R5C7 (azzurra) → R1C7, R2C7, R3C7.
- T3 · regione fragola → colonna 1 → R1C1, R2C1, R3C1.
- T6 · regione viola → regione marrone → colonna 2 → colonna 3 → R1C2, R1C3, R2C2, R2C3, R3C2, R3C3.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce P · F ruoli S · G ridondanza no.

Diciotto candidate e cinque anteprime rendono oneroso ricostruire i tre gruppi. Le due X già applicate non sono nuove azioni.

**Stato e regioni**

~~~text
R 1  BBBBBBCCAA  xxx...x...
R 2  BBBBCCCAAA  xxx...x...
R 3  BBBBBBCCCA  xxx...x...
R 4  BBDBBBCCCC  xx...xxx..
R 5  BBDBFBECCG  xxxxxxPxxx
R 6  BBDFFFFICG  xx...xxx..
R 7  HDDFIIIIIG  x.x.x.x...
R 8  HHHFIIIIGG  x.x...x...
R 9  JHHIIIIIIG  .x....x...
R10  JIIIIIIIGG  .xx...x...
~~~

## T7-01

A55-19 · 10×10 · T7 · [Schermata](img/T7-01.png)

> Con un’impronta qui, dopo altre deduzioni la riga 3 resterebbe senza candidati. Escludi la casella indicata.

**Premesse.** Ipotesi di presenza in R1C6 (verde). Prima dell’ipotesi restano nella riga 3 le candidate R3C5, R3C6, R3C8, R3C9.

**Nesso.** R1C6 ipotetica elimina R3C5 e R3C6. In riga 2 lascia R2C8 e R2C9, che toccano entrambe R3C8 e R3C9. Così spariscono le ultime possibilità della riga 3.

**Conclusione certificata.** Escludere R1C6.

**Resa attuale**

- Spotlight R1C6, R3C1, R3C2, R3C3, R3C4, R3C5, R3C6, R3C7, R3C8, R3C9, R3C10.
- X vuote R1C6. Nessun effetto già rappresentato.
- Passaggi ipotetici fuori luce, con celle usate nella derivazione ridotta R2C8, R2C9. Sono riferimenti per la review, non un invito a illuminarli tutti.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates contiene l’ipotesi, premises l’intera riga 3 (R3C1, R3C2, R3C3, R3C4, R3C5, R3C6, R3C7, R3C8, R3C9, R3C10). contradiction conserva verso, conflitto per unità vuota e indirect vero.
- Interno. La sequenza seguente e le dipendenze fra passi non arrivano al pannello.
- 11 passo ricostruito su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R4C3 (viola) → R3C2, R3C3, R3C4.
- T1 · R5C7 (azzurra) → R3C7.
- T1 · R10C1 (fragola) → R3C1.
- T3 · regione verde lime → colonna 10 → R3C10.

**Catena ipotetica interna.** 2 passi. Sottosequenza riprodotta con lo stesso conflitto in 2 passi (1, 2). Non si afferma la minimalità.

1. T1 · impronta R1C6 → esclude R1C9, R2C4, R2C6, R3C5, R3C6, R7C6, R9C6.
2. T5 · riga 2 con R2C8, R2C9 → esclude R3C8, R3C9.

Esito ipotetico, riga 3 senza candidate. Un riassunto può concentrarsi sui passaggi conservati.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce P · F ruoli P · G ridondanza no.

«Qui» dipende dalla X vuota. Manca il passaggio di adiacenza inevitabile fra le due righe.

**Stato e regioni**

~~~text
R 1  BBBBBBCCAA  xxxxx.xx.x
R 2  BBBBCCCAAA  xxx.x.x..x
R 3  BBBBBBCCCA  xxxx..x..x
R 4  BBDBBBCCCC  xxPxxxxxxx
R 5  BBDBFBECCG  xxxxxxPxxx
R 6  BBDFFFFICG  xxx..xxxx.
R 7  HDDFIIIIIG  xxx.x.x...
R 8  HHHFIIIIGG  xPxxxxxxxx
R 9  JHHIIIIIIG  xxx...x...
R10  JIIIIIIIGG  Pxxxxxxxxx
~~~

## T7-02

A55-23 · 10×10 · T7 · [Schermata](img/T7-02.png)

> Senza un’impronta in riga 2, colonna 4, dopo altre deduzioni la riga 3 resterebbe senza candidati. Metti l’impronta in quella casella.

**Premesse.** Ipotesi di assenza in R2C4 (verde). Prima dell’ipotesi restano nella riga 3 le candidate R3C6, R3C8.

**Nesso.** Togliendo R2C4 resta obbligata R2C6. Questa esclude R3C6 per colonna e R3C8 per regione gialla, svuotando la riga 3.

**Conclusione certificata.** Collocare in R2C4 (verde).

**Resa attuale**

- Spotlight R2C4, R3C1, R3C2, R3C3, R3C4, R3C5, R3C6, R3C7, R3C8, R3C9, R3C10.
- Nessuna X vuota. Nessun effetto già rappresentato.
- Passaggi ipotetici fuori luce, con celle usate nella derivazione ridotta R2C6. Sono riferimenti per la review, non un invito a illuminarli tutti.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates contiene l’ipotesi, premises l’intera riga 3 (R3C1, R3C2, R3C3, R3C4, R3C5, R3C6, R3C7, R3C8, R3C9, R3C10). contradiction conserva verso, conflitto per unità vuota e indirect vero.
- Interno. La sequenza seguente e le dipendenze fra passi non arrivano al pannello.
- 8 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R1C9 (arancione) → R3C9, R3C10.
- T1 · R4C3 (viola) → R3C2, R3C3, R3C4.
- T1 · R5C7 (azzurra) → R3C7.
- T1 · R10C1 (fragola) → R3C1.
- T5 · riga 2 → R3C5.

**Catena ipotetica interna.** 2 passi. Sottosequenza riprodotta con lo stesso conflitto in 2 passi (1, 2). Non si afferma la minimalità.

1. T2 · riga 2 con R2C6 → forza R2C6.
2. T1 · impronta R2C6 → esclude R3C6, R3C8, R7C6, R9C6.

Esito ipotetico, riga 3 senza candidate. Un riassunto può concentrarsi sui passaggi conservati.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce P · F ruoli P · G ridondanza sì.

La coordinata è precisa, ma manca R2C6. «Quella casella» riprende la coordinata senza spiegare la necessità della mossa.

**Stato e regioni**

~~~text
R 1  BBBBBBCCAA  xxxxxxxxPx
R 2  BBBBCCCAAA  xxx.x.xxxx
R 3  BBBBBBCCCA  xxxxx.x.xx
R 4  BBDBBBCCCC  xxPxxxxxxx
R 5  BBDBFBECCG  xxxxxxPxxx
R 6  BBDFFFFICG  xxx..xxxx.
R 7  HDDFIIIIIG  xxx.x.x.x.
R 8  HHHFIIIIGG  xPxxxxxxxx
R 9  JHHIIIIIIG  xxx...x.x.
R10  JIIIIIIIGG  Pxxxxxxxxx
~~~

## T7-03

A55-18 · 10×10 · T7 · [Schermata](img/T7-03.png)

> Con un’impronta qui, dopo altre deduzioni la riga 3 resterebbe senza candidati. Escludi la casella indicata.

**Premesse.** Ipotesi di presenza in R1C5 (verde). Prima dell’ipotesi restano nella riga 3 le candidate R3C5, R3C6, R3C8, R3C9.

**Nesso.** R1C5 elimina R3C5 e R3C6 e riduce la riga 2 a R2C8 e R2C9. Il contatto inevitabile elimina R3C8 e R3C9.

**Conclusione certificata.** Escludere R1C5.

**Resa attuale**

- Spotlight R1C5, R3C1, R3C2, R3C3, R3C4, R3C5, R3C6, R3C7, R3C8, R3C9, R3C10.
- X vuote R1C5. Nessun effetto già rappresentato.
- Passaggi ipotetici fuori luce, con celle usate nella derivazione ridotta R2C8, R2C9. Sono riferimenti per la review, non un invito a illuminarli tutti.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates contiene l’ipotesi, premises l’intera riga 3 (R3C1, R3C2, R3C3, R3C4, R3C5, R3C6, R3C7, R3C8, R3C9, R3C10). contradiction conserva verso, conflitto per unità vuota e indirect vero.
- Interno. La sequenza seguente e le dipendenze fra passi non arrivano al pannello.
- 10 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R4C3 (viola) → R3C2, R3C3, R3C4.
- T1 · R5C7 (azzurra) → R3C7.
- T1 · R10C1 (fragola) → R3C1.
- T3 · regione verde lime → colonna 10 → R3C10.

**Catena ipotetica interna.** 4 passi. Sottosequenza riprodotta con lo stesso conflitto in 2 passi (1, 4). Non si afferma la minimalità.

1. T1 · impronta R1C5 → esclude R1C6, R1C9, R2C4, R2C6, R3C5, R3C6, R6C5, R9C5.
2. T3 · regione rosa → colonna 4 con R6C4, R7C4 → esclude R9C4.
3. T4 · colonna 6 → regione turchese con R7C6, R9C6 → esclude R7C8, R7C9, R9C8, R9C9.
4. T5 · riga 2 con R2C8, R2C9 → esclude R3C8, R3C9.

Esito ipotetico, riga 3 senza candidate. Un riassunto può concentrarsi sui passaggi conservati.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce P · F ruoli P · G ridondanza no.

Le due deduzioni centrali della traccia non servono al conflitto. Il testo tace il collegamento breve rimasto.

**Stato e regioni**

~~~text
R 1  BBBBBBCCAA  xxxx..xx.x
R 2  BBBBCCCAAA  xxx.x.x..x
R 3  BBBBBBCCCA  xxxx..x..x
R 4  BBDBBBCCCC  xxPxxxxxxx
R 5  BBDBFBECCG  xxxxxxPxxx
R 6  BBDFFFFICG  xxx..xxxx.
R 7  HDDFIIIIIG  xxx.x.x...
R 8  HHHFIIIIGG  xPxxxxxxxx
R 9  JHHIIIIIIG  xxx...x...
R10  JIIIIIIIGG  Pxxxxxxxxx
~~~

## T7-04

A55-17 · 10×10 · T7 · [Schermata](img/T7-04.png)

> Con un’impronta qui, dopo altre deduzioni la riga 3 resterebbe senza candidati. Escludi la casella indicata.

**Premesse.** Ipotesi di presenza in R1C4 (verde). Prima dell’ipotesi restano nella riga 3 le candidate R3C5, R3C6, R3C8, R3C9.

**Nesso.** R1C4 elimina R3C5 e R3C6. La regione arancione è confinata in R2C8 e R2C9, togliendo R2C6. Il contatto da quelle due candidate elimina R3C8 e R3C9.

**Conclusione certificata.** Escludere R1C4.

**Resa attuale**

- Spotlight R1C4, R3C1, R3C2, R3C3, R3C4, R3C5, R3C6, R3C7, R3C8, R3C9, R3C10.
- X vuote R1C4. Nessun effetto già rappresentato.
- Passaggi ipotetici fuori luce, con celle usate nella derivazione ridotta R2C8, R2C9. Sono riferimenti per la review, non un invito a illuminarli tutti.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates contiene l’ipotesi, premises l’intera riga 3 (R3C1, R3C2, R3C3, R3C4, R3C5, R3C6, R3C7, R3C8, R3C9, R3C10). contradiction conserva verso, conflitto per unità vuota e indirect vero.
- Interno. La sequenza seguente e le dipendenze fra passi non arrivano al pannello.
- 9 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R4C3 (viola) → R3C2, R3C3, R3C4.
- T1 · R5C7 (azzurra) → R3C7.
- T1 · R10C1 (fragola) → R3C1.
- T3 · regione verde lime → colonna 10 → R3C10.

**Catena ipotetica interna.** 8 passi. Sottosequenza riprodotta con lo stesso conflitto in 3 passi (1, 4, 8). Non si afferma la minimalità.

1. T1 · impronta R1C4 → esclude R1C5, R1C6, R1C9, R2C4, R3C5, R3C6, R6C4, R7C4, R9C4.
2. T2 · regione rosa con R6C5 → forza R6C5.
3. T1 · impronta R6C5 → esclude R6C10, R7C6, R9C5.
4. T3 · regione arancione → riga 2 con R2C8, R2C9 → esclude R2C6.
5. T2 · colonna 6 con R9C6 → forza R9C6.
6. T1 · impronta R9C6 → esclude R7C8, R7C9, R9C8, R9C9, R9C10.
7. T2 · riga 7 con R7C10 → forza R7C10.
8. T5 · riga 2 con R2C8, R2C9 → esclude R3C8, R3C9.

Esito ipotetico, riga 3 senza candidate. Un riassunto può concentrarsi sui passaggi conservati.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce P · F ruoli P · G ridondanza no.

Il confinamento arancione collega due passaggi altrimenti opachi. Cinque passi della traccia possono essere omessi in questo conflitto.

**Stato e regioni**

~~~text
R 1  BBBBBBCCAA  xxx...xx.x
R 2  BBBBCCCAAA  xxx.x.x..x
R 3  BBBBBBCCCA  xxxx..x..x
R 4  BBDBBBCCCC  xxPxxxxxxx
R 5  BBDBFBECCG  xxxxxxPxxx
R 6  BBDFFFFICG  xxx..xxxx.
R 7  HDDFIIIIIG  xxx.x.x...
R 8  HHHFIIIIGG  xPxxxxxxxx
R 9  JHHIIIIIIG  xxx...x...
R10  JIIIIIIIGG  Pxxxxxxxxx
~~~

## T7-05

A64-13 · 10×10 · T7 · [Schermata](img/T7-05.png)

> Con un’impronta qui, dopo altre deduzioni la riga 6 resterebbe senza candidati. Escludi la casella indicata.

**Premesse.** Ipotesi di presenza in R1C1 (arancione). Prima dell’ipotesi restano nella riga 6 le candidate R6C1, R6C4, R6C5, R6C6.

**Nesso.** R1C1 elimina R6C1 e forza R2C6, che elimina R6C6. La propagazione attraverso R3C3, R4C7, R9C8 e R8C2 forza R7C5. Il contatto elimina R6C4 e R6C5.

**Conclusione certificata.** Escludere R1C1.

**Resa attuale**

- Spotlight R1C1, R6C1, R6C2, R6C3, R6C4, R6C5, R6C6, R6C7, R6C8, R6C9, R6C10.
- X vuote R1C1. Nessun effetto già rappresentato.
- Passaggi ipotetici fuori luce, con celle usate nella derivazione ridotta R2C6, R3C3, R4C7, R7C5, R8C2, R9C8. Sono riferimenti per la review, non un invito a illuminarli tutti.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates contiene l’ipotesi, premises l’intera riga 6 (R6C1, R6C2, R6C3, R6C4, R6C5, R6C6, R6C7, R6C8, R6C9, R6C10). contradiction conserva verso, conflitto per unità vuota e indirect vero.
- Interno. La sequenza seguente e le dipendenze fra passi non arrivano al pannello.
- 14 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R10C10 (fragola) → R6C10.
- T5 · riga 5 → R6C8.
- T3 · regione viola → colonna 7 → R6C7.
- T5 · riga 5 → R6C9.
- T6 · colonna 4 → colonna 5 → colonna 6 → regione verde → regione gialla → regione verde lime → R6C2, R6C3.

**Catena ipotetica interna.** 15 passi. Sottosequenza riprodotta con lo stesso conflitto in 13 passi (1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15). Non si afferma la minimalità.

1. T1 · impronta R1C1 → esclude R1C2, R1C3, R1C4, R1C5, R1C6, R2C1, R3C1, R4C1, R6C1, R7C1, R8C1, R9C1.
2. T2 · riga 2 con R2C6 → forza R2C6.
3. T1 · impronta R2C6 → esclude R3C5, R3C7, R6C6, R7C6, R8C6, R9C6.
4. T2 · colonna 3 con R3C3 → forza R3C3.
5. T1 · impronta R3C3 → esclude R3C2, R3C4, R4C2, R4C4.
6. T2 · colonna 7 con R4C7 → forza R4C7.
7. T1 · impronta R4C7 → esclude R4C5, R5C8.
8. T2 · riga 5 con R5C9 → forza R5C9.
9. T1 · impronta R5C9 → esclude R7C9.
10. T2 · colonna 8 con R9C8 → forza R9C8.
11. T1 · impronta R9C8 → esclude R9C2, R9C4, R9C5.
12. T2 · colonna 2 con R8C2 → forza R8C2.
13. T1 · impronta R8C2 → esclude R8C4, R8C5.
14. T2 · regione verde lime con R7C5 → forza R7C5.
15. T1 · impronta R7C5 → esclude R6C4, R6C5, R7C4.

Esito ipotetico, riga 6 senza candidate. La sola destinazione del conflitto non rende verificabile la catena in tre frasi.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce N · F ruoli N · G ridondanza no.

L’unità finale è visibile, ma la catena che impone R7C5 è nascosta. La X vuota indica insieme ipotesi e conclusione opposta.

**Stato e regioni**

~~~text
R 1  AAACCBBBBB  ......xxxx
R 2  ACCCCBBBBE  .xxxx.xxxx
R 3  AFFCBBDBBE  .....x.xxx
R 4  FFGCCCDDBE  ..x..x.xxx
R 5  FGGGCCEEEE  xxxxxxx..x
R 6  FGGCCGGGGI  .xx...xxxx
R 7  FGGCGGGGII  .xx...xx.x
R 8  HHGGGGIGGI  ..x...xxxx
R 9  HHGGGGIIII  ..x...x.xx
R10  HHHHHGIIIJ  xxxxxxxxxP
~~~

## T7-06

A64-14 · 10×10 · T7 · [Schermata](img/T7-06.png)

> Con un’impronta qui, dopo altre deduzioni la riga 6 resterebbe senza candidati. Escludi la casella indicata.

**Premesse.** Ipotesi di presenza in R1C2 (arancione). Prima dell’ipotesi restano nella riga 6 le candidate R6C1, R6C4, R6C5, R6C6.

**Nesso.** R1C2 forza R2C6 e R3C3. La prima toglie R6C6, la seconda R6C1. Attraverso R4C7, R9C8 e R8C1 si arriva a R7C5, che elimina R6C4 e R6C5.

**Conclusione certificata.** Escludere R1C2.

**Resa attuale**

- Spotlight R1C2, R6C1, R6C2, R6C3, R6C4, R6C5, R6C6, R6C7, R6C8, R6C9, R6C10.
- X vuote R1C2. Nessun effetto già rappresentato.
- Passaggi ipotetici fuori luce, con celle usate nella derivazione ridotta R2C6, R3C3, R4C7, R7C5, R8C1, R9C8. Sono riferimenti per la review, non un invito a illuminarli tutti.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates contiene l’ipotesi, premises l’intera riga 6 (R6C1, R6C2, R6C3, R6C4, R6C5, R6C6, R6C7, R6C8, R6C9, R6C10). contradiction conserva verso, conflitto per unità vuota e indirect vero.
- Interno. La sequenza seguente e le dipendenze fra passi non arrivano al pannello.
- 15 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R10C10 (fragola) → R6C10.
- T5 · riga 5 → R6C8.
- T3 · regione viola → colonna 7 → R6C7.
- T5 · riga 5 → R6C9.
- T6 · colonna 4 → colonna 5 → colonna 6 → regione verde → regione gialla → regione verde lime → R6C2, R6C3.

**Catena ipotetica interna.** 15 passi. Sottosequenza riprodotta con lo stesso conflitto in 13 passi (1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15). Non si afferma la minimalità.

1. T1 · impronta R1C2 → esclude R1C3, R1C4, R1C5, R1C6, R2C1, R3C1, R3C2, R4C2, R8C2, R9C2.
2. T2 · riga 2 con R2C6 → forza R2C6.
3. T1 · impronta R2C6 → esclude R3C5, R3C7, R6C6, R7C6, R8C6, R9C6.
4. T2 · colonna 3 con R3C3 → forza R3C3.
5. T1 · impronta R3C3 → esclude R3C4, R4C1, R4C4, R6C1, R7C1.
6. T2 · colonna 7 con R4C7 → forza R4C7.
7. T1 · impronta R4C7 → esclude R4C5, R5C8.
8. T2 · riga 5 con R5C9 → forza R5C9.
9. T1 · impronta R5C9 → esclude R7C9.
10. T2 · colonna 8 con R9C8 → forza R9C8.
11. T1 · impronta R9C8 → esclude R9C1, R9C4, R9C5.
12. T2 · colonna 1 con R8C1 → forza R8C1.
13. T1 · impronta R8C1 → esclude R8C4, R8C5.
14. T2 · regione verde lime con R7C5 → forza R7C5.
15. T1 · impronta R7C5 → esclude R6C4, R6C5, R7C4.

Esito ipotetico, riga 6 senza candidate. La sola destinazione del conflitto non rende verificabile la catena in tre frasi.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce N · F ruoli N · G ridondanza no.

Stesso testo del caso precedente, con causa diversa per R6C1 e diverso passaggio in riga 8. Il solo conflitto non distingue le prove.

**Stato e regioni**

~~~text
R 1  AAACCBBBBB  x.....xxxx
R 2  ACCCCBBBBE  .xxxx.xxxx
R 3  AFFCBBDBBE  .....x.xxx
R 4  FFGCCCDDBE  ..x..x.xxx
R 5  FGGGCCEEEE  xxxxxxx..x
R 6  FGGCCGGGGI  .xx...xxxx
R 7  FGGCGGGGII  .xx...xx.x
R 8  HHGGGGIGGI  ..x...xxxx
R 9  HHGGGGIIII  ..x...x.xx
R10  HHHHHGIIIJ  xxxxxxxxxP
~~~

## T7-07

A64-15 · 10×10 · T7 · [Schermata](img/T7-07.png)

> Senza un’impronta in riga 1, colonna 3, dopo altre deduzioni la riga 6 resterebbe senza candidati. Metti l’impronta in quella casella.

**Premesse.** Ipotesi di assenza in R1C3 (arancione). Prima dell’ipotesi restano nella riga 6 le candidate R6C1, R6C4, R6C5, R6C6.

**Nesso.** Senza R1C3 la colonna 3 forza R3C3, che elimina R6C1. La catena passa per R4C7, R9C8, R8C2 e R2C1. R1C6 elimina R6C6 e R7C5 elimina R6C4 e R6C5.

**Conclusione certificata.** Collocare in R1C3 (arancione).

**Resa attuale**

- Spotlight R1C3, R6C1, R6C2, R6C3, R6C4, R6C5, R6C6, R6C7, R6C8, R6C9, R6C10.
- Nessuna X vuota. Nessun effetto già rappresentato.
- Passaggi ipotetici fuori luce, con celle usate nella derivazione ridotta R1C6, R2C1, R3C3, R4C7, R7C5, R8C2, R9C8. Sono riferimenti per la review, non un invito a illuminarli tutti.

**Informazioni disponibili**

- HintSuggestion contiene tecnica, tipo di azione, conclusione ed effetti già rappresentati indicati sopra. candidates contiene l’ipotesi, premises l’intera riga 6 (R6C1, R6C2, R6C3, R6C4, R6C5, R6C6, R6C7, R6C8, R6C9, R6C10). contradiction conserva verso, conflitto per unità vuota e indirect vero.
- Interno. La sequenza seguente e le dipendenze fra passi non arrivano al pannello.
- 16 passi ricostruiti su X prima del suggerimento. Nessuna X ancora candidata nella verifica del passo.

**Origine delle esclusioni già segnate nella sorgente o nel conflitto.** Sono riportati gli effetti pertinenti della ricostruzione anteriore alla mossa.

- T1 · R10C10 (fragola) → R6C10.
- T5 · riga 5 → R6C8.
- T3 · regione viola → colonna 7 → R6C7.
- T5 · riga 5 → R6C9.
- T6 · colonna 4 → colonna 5 → colonna 6 → regione verde → regione gialla → regione verde lime → R6C2, R6C3.

**Catena ipotetica interna.** 16 passi. Sottosequenza riprodotta con lo stesso conflitto in 14 passi (1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16). Non si afferma la minimalità.

1. T2 · colonna 3 con R3C3 → forza R3C3.
2. T1 · impronta R3C3 → esclude R3C1, R3C2, R3C4, R3C5, R3C7, R4C1, R4C2, R4C4, R6C1, R7C1.
3. T2 · colonna 7 con R4C7 → forza R4C7.
4. T1 · impronta R4C7 → esclude R4C5, R5C8.
5. T2 · riga 5 con R5C9 → forza R5C9.
6. T1 · impronta R5C9 → esclude R7C9.
7. T2 · colonna 8 con R9C8 → forza R9C8.
8. T1 · impronta R9C8 → esclude R9C1, R9C2, R9C4, R9C5, R9C6.
9. T2 · colonna 2 con R8C2 → forza R8C2.
10. T1 · impronta R8C2 → esclude R8C1, R8C4, R8C5, R8C6.
11. T2 · colonna 1 con R2C1 → forza R2C1.
12. T1 · impronta R2C1 → esclude R2C6.
13. T2 · regione verde con R1C6 → forza R1C6.
14. T1 · impronta R1C6 → esclude R1C4, R1C5, R6C6, R7C6.
15. T2 · regione verde lime con R7C5 → forza R7C5.
16. T1 · impronta R7C5 → esclude R6C4, R6C5, R7C4.

Esito ipotetico, riga 6 senza candidate. La sola destinazione del conflitto non rende verificabile la catena in tre frasi.

**Valutazione.** A conclusione S · B premessa P · C nesso N · D comprensione N · E testo e luce N · F ruoli N · G ridondanza sì.

La riga illuminata ha quattro celle ancora vuote sul tabellone reale. La ripresa «quella casella» non chiarisce come l’assenza ipotetica le renda impossibili.

**Stato e regioni**

~~~text
R 1  AAACCBBBBB  xx....xxxx
R 2  ACCCCBBBBE  .xxxx.xxxx
R 3  AFFCBBDBBE  .....x.xxx
R 4  FFGCCCDDBE  ..x..x.xxx
R 5  FGGGCCEEEE  xxxxxxx..x
R 6  FGGCCGGGGI  .xx...xxxx
R 7  FGGCGGGGII  .xx...xx.x
R 8  HHGGGGIGGI  ..x...xxxx
R 9  HHGGGGIIII  ..x...x.xx
R10  HHHHHGIIIJ  xxxxxxxxxP
~~~
