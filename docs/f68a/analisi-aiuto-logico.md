# F6.8a — Un solo suggerimento logico sul tabellone

**Analisi per la review di Alberto e ChatGPT.** Si raccomanda di scegliere la deduzione più semplice fra quelle dimostrate, comprensibili e ancora utili. Il giocatore vede subito il motivo e l'azione, senza dover ripercorrere la partita. La precedenza proposta è fattibile per l'aiuto. Servono due cautele, distinte dalla validità matematica della prova. Una premessa ricostruita può essere invisibile al giocatore e il testo può non entrare nello spazio dei comandi su uno schermo corto.

## 1. Perimetro e baseline

All'avvio main, origin/main e main remoto coincidevano a `c73a0ce`, albero pulito. Branch experiment/grid-11x11 a `af59aa5`. EXP11.6d resta in collaudo fisico, distribuzione EXP11 separata e attiva. Invarianti della proposta sono 6–11, politica D attiva, `GRID_11_GENERATION_ENABLED = true`, `HINT_CONSUMPTION_ENABLED = false`, protezione concorrente del profilo schema 4, regole, budget, gesture e palette. Nessuna attività su difficoltà o generazione.

Riferimenti letti insieme al codice corrente, per distinguere il comportamento storico dalle revisioni successive.

- [Analisi funzionale](../01-functional-analysis.md) e [RF60–RF63](../02-functional-requirements.md). Conservare selezione e conferma iniziale, validità, contatori, consultazione offline e invalidazione. Il costo di RF60 resta sospeso dal flag. RF63 prescrive legenda e navigazione avanti/indietro, incompatibili con il nuovo requisito. La proposta sostituisce quella parte e conserva la griglia bloccata. Formalizzare la revisione dopo approvazione.
- [Design tecnico](../03-technical-design.md), [Puzzle Engine, F5.6](../04-puzzle-engine.md), [strategia di test](../05-test-strategy.md) e [roadmap](../06-development-roadmap.md). La presentazione F5.6 del percorso e l'avviso su una croce da sostituire sono superati dalla nuova richiesta. Mantenere i risultati storici. Il precedente perimetro 6–10 va integrato con [EXP11](../experiments/grid-11x11/06d-release-readiness.md) e la [protezione della persistenza](../experiments/grid-11x11/06c1-profile-access.md).

## 2. Che cosa succede oggi

1. [GameActions](../../src/presentation/GameActions.tsx) apre la scelta e la conferma. [App.useLogicalHint](../../src/presentation/App.tsx) controlla sessione, Prova e disponibilità. Passa solo dimensione, regioni e marcature al [selettore](../../src/application/logical-hint.ts).
2. Lo stato iniziale accetta impronte normali e rivelate e le esclusioni rosse certificate. Ogni X manuale parte come candidata. Il selettore chiede il primo passo T1–T7, applica internamente solo esclusioni già tutte marcate, sottrae il lavoro dal budget residuo e ripete. Si ferma alla prima conferma o esclusione con almeno una cella vuota. Non ricostruisce sempre dall'inizio assoluto, ma riespone al giocatore i passi che ha dovuto ridimostrare.
3. La risposta contiene il passo completo, la ricostruzione e le conferme su X. Un passo parziale include anche effetti già applicati. La prima tecnica trovata può nascondere una collocazione più facile. [LogicalHintPanel](../../src/presentation/LogicalHintPanel.tsx) inizia con un invito generico, poi elenca coordinate, esclusioni pregresse e pagine della prova. T7 aggiunge ipotesi, una pagina per conseguenza, conflitto e conclusione. La X sulla conferma riceve oggi un avviso esplicito.
4. [Game](../../src/presentation/Game.tsx) sposta la griglia nel pannello, toglie Home, cambia lo scorrimento e ripristina la posizione alla chiusura. [Board](../../src/presentation/Board.tsx) sa già bloccare l'input e distinguere premessa ed effetto. L'effetto prevale in caso di sovrapposizione. La posizione instabile, il testo seriale e i riferimenti a celle già segnate spiegano il carico di lettura.

### Riscontro sui dati esistenti

Analisi in memoria del selettore attuale su 10 voci di [catalogV2](../../src/data/catalog-v2.ts) e 17 campioni di [grid11](../../tests/fixtures/grid11.ts). Per ciascuna voce, partire dalla griglia vuota e interrogare l'aiuto prima di ogni passo di analyzeDeduction. Trascrivere poi le conferme del passo come impronte e le esclusioni come X manuali. Nessun accesso alla soluzione per scegliere il passo. Le 633 risposte sono stati di traccia correlati, non una stima delle frequenze di gioco.

| Tecnica proposta oggi | Risposte | Massimo di passi ricostruiti | Massimo di esclusioni nel passo |
|---|---:|---:|---:|
| T1 | 216 | 8 | 30 |
| T2 | 238 | 12 | 0 |
| T3 | 86 | 9 | 9 |
| T4 | 18 | 8 | 18 |
| T5 | 50 | 11 | 3 |
| T6 | 18 | 10 | 11 |
| T7 | 7 | 14 | 1 |

In **13 delle 216 risposte T1**, nextDeduction limitato a T2 sullo stato iniziale delle sole impronte trovava già un candidato unico. Esempio riproducibile con LEVEL_002 del catalogo v2, 7×7, impronta in riga 1 colonna 1. La regione di indice interno 5 ammette solo la cella 38, riga 6 colonna 4. Suggerire quella collocazione. Il confronto non richiede di anticipare nessuna esclusione.

Le sette T7 osservate sono 10×10, cinque esclusioni e due conferme, tutte per unità vuota. Le prove contengono da 2 a 16 passi ipotetici. Nell'ultima, ai 14 passi ricostruiti si aggiungono 16 conseguenze interne. I due numeri spiegano perché limitarsi ad accorciare le singole pagine non basta. Mancano esempi osservati degli altri conflitti e della T7 su 11×11 in questo campione.

## 3. Che cosa certifica il motore

Fonti di riferimento sono [deduction-state](../../src/domain/deduction-state.ts), [deduction-rules](../../src/domain/deduction-rules.ts) e [puzzle-deduction](../../src/domain/puzzle-deduction.ts). Le unità sono riga, colonna e regione. Gli indici interni partono da zero, quelli eventualmente mostrati da uno. Ogni passo conserva premises, premiseExclusions, units, confirmed ed excluded. Le celle delle unità si ricavano dallo stato e dal layout. Le esclusioni pregresse sono un elenco, senza collegamento esplicito alla deduzione che le ha prodotte. applyDeduction verifica che gli effetti siano applicabili a candidate, da solo non certifica la regola.

| Tecnica | Prova e dipendenze disponibili | Conclusione e indicazione visiva | Sintesi |
|---|---|---|---|
| T1 | Una conferma, le sue tre unità e i vicini anche diagonali. Nessuna esclusione pregressa richiesta. Il motivo di ciascuna esclusione si ricava dalla geometria. | Esclude le candidate nella stessa riga, colonna, regione o a contatto. Evidenziare l'impronta e un solo gruppo residuo con la stessa ragione. | Diretta. Evitare di attribuire a una riga effetti dovuti alla sola vicinanza. |
| T2 | Una unità aperta, una sola candidata, tutte le altre celle escluse con prova. La candidata compare sia nelle premesse sia nella conferma. | Collocare una sola impronta. Delimitare l'unità e dare alla cella unica il segno di conclusione. | Diretta se sono leggibili le ragioni che eliminano le alternative. |
| T3 | Prima unità regione, seconda riga o colonna. Tutte le candidate della regione sono sulla stessa linea. Le esclusioni pregresse riguardano la regione. | Escludere sulla linea fuori dalla regione. Distinguere le candidate interne dai bersagli esterni. | Breve, con variante riga o colonna. |
| T4 | Prima unità riga o colonna, seconda regione. Tutte le candidate della linea sono nella stessa regione. Servono le esclusioni della linea. | Escludere nella regione fuori dalla linea. Mostrare la direzione inversa di T3. | Breve, evitando di scambiare origine e destinazione. |
| T5 | Una unità aperta e tutte le sue candidate. Ogni bersaglio esterno è vicino a ciascuna di esse. L'adiacenza è verificabile nello stato. | Escludere i vicini comuni. Evidenziare tutte le alternative e i soli bersagli comuni. | Breve se tutte le alternative restano distinguibili. |
| T6 | sourceUnitCount separa 2 o 3 origini omogenee da altrettante destinazioni di un altro tipo. Le candidate delle origini occupano insieme solo quelle destinazioni. Dipende dalle esclusioni delle origini. | Escludere nelle destinazioni fuori dalle origini. Mostrare i gruppi, le intersezioni candidate e i bersagli. Tutte le direzioni fra i tre tipi sono possibili. | Fattibile con nomi e plurali corretti. Preferire coppie leggibili alle triple di pari utilità. |
| T7 | proof.assumption conserva cella e valore, proof.trace la catena T1–T6, proof.conflict tipo e celle, più unità se pertinente. Le premesse esterne includono l'intero stato fissato e l'ipotesi. | Una sola conclusione opposta all'ipotesi. Evidenziare la cella e l'unità impossibile o le due celle in conflitto. | Sufficiente per un riassunto condizionale. Non identifica automaticamente una spiegazione causale minima. |

### T7 e limiti della sintesi

Il motore percorre le candidate in ordine di indice, ipotizza prima la conferma e poi l'esclusione, applica solo tecniche dirette abilitate e si arresta al primo conflitto provato. Nessuna T7 annidata. Una ricerca interrotta o bloccata non dimostra l'opposto. Le units aggregate includono passaggi intermedi anche estranei alla conclusione visiva.

Per una prova completa basta leggere ipotesi, conflitto e conclusione. Usare il condizionale, senza fingere un effetto immediato. Per empty-unit racchiudere l'unità rimasta senza candidate. Per multiple-in-unit indicare la coppia e la sua unità, per adjacent-paws solo la coppia. Le impronte ipotetiche non diventano marcature. Se serve chiarire le dipendenze, risalire nella sola traccia già prodotta dalle celle del conflitto agli effetti che le hanno fissate, fino all'ipotesi o ai fatti di ingresso. Non cercare una seconda dimostrazione. Separare premesse esterne indispensabili da conseguenze interne che è lecito omettere. Se manca il nesso con l'ipotesi o il disegno resta ambiguo, non presentare una causa inventata.

## 4. Selezione del prossimo passo

**Precedenza raccomandata per la sola presentazione** — T2, T1, T3/T4 alla pari, T5, T6, T7. Prima verificare validità e leggibilità delle premesse. Una T2 ottenibile solo dopo un'azione propedeutica non compete ancora con quell'azione. Una T2 disponibile senza quella azione precede anche una T1 utile altrove. Dopo la collocazione sarà il giocatore a decidere se richiedere un altro aiuto.

| Caso | Come riconoscerlo | Decisione |
|---|---|---|
| A. Completo | Tutte le esclusioni dimostrate sono già segnate, oppure la conferma è già presente. | Nessun suggerimento ripetuto. Conservare internamente solo fatti provati. |
| B. Parziale | Parte delle esclusioni è già coperta. | Mostrare solo gli effetti mancanti. Una prova valida per un insieme vale anche per il sottoinsieme presentato. Conservare tutte le premesse necessarie. |
| C. Nuovo | Almeno una esclusione su vuoto o una conferma ancora assente. | Candidare se l'origine è comprensibile. Una sola conclusione logica può avere più effetti omogenei. |
| D. X coinvolta | Una X coincide con una conferma dimostrata o con un'alternativa ancora possibile. | La conferma è utile. L'alternativa resta candidata. Nessuna diagnosi di errore, ricerca nella soluzione, penalità o modifica della X. |
| E. Propedeutico mancante | La prova richiede una collocazione assente o un'esclusione non evidente che il giocatore non ha segnato. | Risalire al primo passo necessario, utile e leggibile. Scartare la conclusione più lontana finché quel fatto manca. |

### Procedura proposta per F6.8b

1. Partire soltanto da fatti certificati come oggi. Mantenere separati fatti dedotti, marcature visibili ed effetti ancora utili. Mai sottrarre le X dal conteggio iniziale. Una X già giustificata può rappresentare un'esclusione provata, ma la sua origine logica è la prova. Non inferire da una sequenza di X che la cella rimasta sia obbligata.
2. Verificare T2 sullo stato corrente. Considerare anche le conseguenze dirette di impronte già visibili, se tutte le esclusioni necessarie sono leggibili dalla griglia o con la semplice evidenziazione della loro origine. Esempio favorevole, una regione ha due celle, una tocca un'impronta visibile e l'altra è quindi unica. Se per capire l'unicità serve invece una catena nascosta, proporre prima la T1 o la deduzione che manca. Non collocare virtualmente nuove impronte per cercare suggerimenti successivi.
3. Ricostruire in memoria i fatti dimostrati già segnati, anche la parte coperta di passi parziali. Registrare per ogni nuova esclusione il passo che la giustifica, senza riscrivere la griglia. Rivalutare le priorità dopo ogni ampliamento effettivo dello stato. Esaminare anche altri passi della stessa fascia che il primo risultato potrebbe nascondere. Non consumare lavoro in tecniche superiori se esiste già una proposta semplice utilizzabile.
4. Per ciascuna proposta verificare che ogni premessa esterna sia visibile, oppure riconoscibile dal disegno con un solo riferimento diretto. Una X non certificata fra le candidate resta graficamente candidata. Se l'azione richiede di ricordare una deduzione cancellata o di credere a una conferma ipotetica, risalire al prerequisito. Nessuna conclusione solo perché è l'ultima della traccia.
5. A parità di fascia eliminare prima gli effetti inutili. Preferire nell'ordine meno premesse e unità indispensabili, più effetti nuovi con la stessa ragione, meno discontinuità grafiche. Spareggio stabile per tecnica, tipo di unità (riga, colonna, regione), indice e coordinate in ordine di lettura. Usare confronti successivi, senza pesi. Per T1 con più motivi separare i gruppi e assegnare una cella comune una sola volta. Per T7 conservare la prima prova idonea nell'ordine del motore, senza confrontare esaustivamente ipotesi costose.
6. Finire senza utilizzo se non si dispone di una prova completa e presentabile, la ricerca è annullata, l'ingresso è invalido o il budget termina prima della certificazione. Nessuna rivelazione sostitutiva. Messaggio proposto «Non trovo un suggerimento per questa posizione.» e ritorno al gioco. Una ricerca incompleta non deve essere descritta come prova di assenza di mosse.

**Vincolo tecnico.** nextDeduction restituisce un solo passo. L'elenco techniques abilita un insieme e non cambia l'ordine interno. Limitarsi a passare T2 prima di T1 nell'array non funziona. Una chiamata limitata a T2 è possibile, ma lascia irrisolte le alternative equivalenti. Una chiamata limitata a T7 disabiliterebbe anche le tecniche dirette necessarie alla prova. Si propone di riusare i controlli diretti con una modalità di visita riservata all'aiuto, conservando l'uscita al primo risultato e le metriche esatte per gli altri chiamanti. Tenere separata la valutazione di utilità dalle regole. Nessuna copia indipendente delle tecniche.

Contare scansioni, ricostruzione e ipotesi in un unico limite già esistente di 50.000 unità per richiesta con cancellazione. Evitare nuove scansioni identiche sul medesimo stato, ricerche delle combinazioni di tracce e cicli senza nuovi fatti. Non aumentare il default motore di 250.000 né usare quel limite per l'aiuto. Misurare i casi in cui il confronto di alternative sottrae budget a T7. L'ordine di Generator e Difficulty Engine e i loro risultati devono restare identici. La gerarchia vale tra passi accessibili entro questi vincoli, senza promettere la prova globalmente più breve.

## 5. Testo e lettura della griglia

Mostrare subito una ragione e un'azione. Adattare singolare, plurale, tipo di unità e verso della deduzione ai dati certificati. Usare un numero di riga o colonna solo se risolve un'ambiguità. I nomi delle tecniche servono qui alla review.

| Caso | Esempio del testo unico |
|---|---|
| T2 | «Qui resta una sola possibilità. Metti l’impronta.» |
| T1 | «Questa impronta occupa la riga. Escludi le celle indicate.» Oppure «Queste celle toccano l’impronta. Escludile.» |
| T3 | «In questa regione l’impronta va sulla stessa riga. Escludi le celle indicate fuori dalla regione.» |
| T4 | «Questa riga ha spazio solo nella regione indicata. Escludi le celle segnate fuori dalla riga.» |
| T5 | «Questa cella tocca ogni possibile impronta della regione. Escludila.» |
| T6 | «Queste due regioni occupano due colonne. Escludi le altre celle indicate.» Per tre origini, ad esempio «Queste tre righe occupano tre regioni. Escludi le celle indicate.» |
| T7, ipotesi di presenza | «Un’impronta qui lascerebbe la colonna 6 senza candidati. Escludi questa cella.» |
| T7, ipotesi di assenza | «Senza questa impronta la riga 3 resterebbe vuota. Mettila qui.» |
| T7, altre cause | «Un’impronta qui ne imporrebbe due nella stessa regione. Escludi la cella.» Oppure «Senza questa impronta, altre due si toccherebbero. Mettila qui.» |

Preferire «questa» quando c'è un solo bersaglio. Per T3 e T4 localizzare sempre le alternative nella sorgente e gli effetti fuori dall'intersezione. Per T7 indicare la cella dell'ipotesi con il segno dell'azione finale. Mai trasformare «senza questa impronta» in «con questa impronta» per accorciare. Nessun titolo tecnico, pagina successiva o approfondimento.

### Proposta grafica e accessibile

- **Unità coinvolte** — delimitare il perimetro esterno della riga, colonna o regione senza riempirla. Per gruppi separati mantenere visibili i confini. Conservare medaglioni e colori senza aggiungere una legenda.
- **Premessa e candidate** — riprendere il tratteggio esistente sull'impronta di partenza. Per un insieme di alternative usare piccoli angoli interni discontinui su tutte le candidate, anche con X. Non incorniciare sistematicamente tutte le esclusioni della traccia.
- **Conclusione** — contorno doppio continuo sulle celle da escludere, anello continuo interno su quella da confermare. Il verbo nel box rende esplicita l'azione. Nessuna X o impronta fantasma. Se una candidata è anche conclusione, prevale il segno finale e il perimetro conserva il contesto.
- **Leggibilità** — usare i token esistenti di testo e avorio in contrasto, rispettare il centro e i bordi dei simboli reali, nessuna attenuazione generale o animazione necessaria. Verificare che gli angoli non coprano l'errore rosso o il segno di rivelazione, soprattutto sulle celle da 25 px. Una X riceve esattamente il trattamento della cella vuota nello stesso ruolo. Nessun avviso sulle X, nessuna correzione, costo o penalità aggiuntiva.
- **Accessibilità** — mantenere l'etichetta della marcatura, aggiungere il ruolo logico e la posizione accessibili. Poiché i pulsanti disabilitati possono essere saltati, associare al box una sintesi accessibile dell'unità e dei bersagli. Annunciare una sola volta, focus su «Ho capito» senza scroll automatico e restituzione ad Aiuto. Verificare con VoiceOver e TalkBack che la ragione sia comprensibile senza dipendere dai colori.

## 6. Layout, misure e limite sullo schermo corto

Misure del **gioco attuale**, prima di aprire l'aiuto, su build locale index-P0hSjLdx.js, fixture D58 con 121 celle e ricerca bloccata. Chromium e WebKit Playwright desktop, dimensioni CSS impostate, font pronto, scroll iniziale zero, nessun inset fisico, risorse locali e Service Worker escluso dalla misura. Valori arrotondati concordi sui due motori. Nessun prototipo della nuova interfaccia e nessuna prova fisica.

| Viewport | Lato griglia / cella | Y griglia | Fondo stato regioni | Y comandi | Spazio dal loro inizio al fondo |
|---|---:|---:|---:|---:|---:|
| 320×568 | 296 / 25 | 161 | 509 | 519 | 49 |
| 360×800 | 336 / 29 | 221 | 611 | 717 | 83 |
| 390×844 | 366 / 31 | 228 | 648 | 761 | 83 |
| 430×932 | 406 / 35 | 252 | 712 | 849 | 83 |
| 1280×900 | 416 / 36 | 231 | 701 | 817 | 83 |

Lo [stile attuale](../../src/presentation/style.css) limita la larghezza a 26 rem, riserva 64 px ai comandi e 16 px oltre all'inset inferiore. A parità di viewport varia soprattutto la dimensione delle celle. Verificare comunque tutte le taglie, perché numero e altezza dei medaglioni possono variare.

**Proposta.** Tenere Board montato nella posizione ordinaria con intestazione, vite, modalità e stato regioni invariati. Sostituire esclusivamente la fila Aiuto, Prova e Ricomincia con testo a sinistra e «Ho capito» a destra, bersaglio alto almeno 44 px. Sullo schermo alto recuperare all'occorrenza parte del margine fra stato regioni e comandi senza cambiare il margine sopra la griglia. Mantenere l'ingombro verticale complessivo quando cambia il contenuto per evitare che il browser corregga scrollY. Eliminare il salto a inizio pagina della consultazione attuale.

Stima tipografica separata con measureText, Nunito Sans 16 px, 104 px riservati in totale a pulsante, spazi e margini. «Ho capito» misura circa 68,5 px senza padding. Con 192 px per il testo, gli esempi T2 e T1 sulla riga richiedono 3 righe, la T7 sulla colonna 6 ne richiede 4. A 232 e 262 px richiedono 2, 2 e 3 righe, a 302 e 312 px due per tutti e tre. Sono stime di ritorno a capo per parole, senza garanzia per zoom, peso diverso, safe area o font sostitutivo. Quattro righe da 20 px superano già i 64 px.

**Decisione necessaria per 320×568.** La pagina ordinaria è alta 599 px. Dal fondo dello stato regioni rimangono 59 px, solo 43 dopo il margine inferiore, anche azzerando il distacco. A scroll zero non si può garantire un pulsante da 44 px e tutto il testo sempre visibili. Raccomandazione da approvare per gli schermi corti o il testo ingrandito, mantenere la quota della griglia all'apertura e alla chiusura, usare varianti brevi e consentire lo scorrimento naturale volontario già previsto da RF63 per raggiungere il fondo. Mai scorrere in automatico, coprire la griglia, troncare la prova o ridurre la griglia. Se anche lo scorrimento volontario è escluso, serve approvare il riuso temporaneo di altro spazio sotto la griglia, per esempio la riga del conteggio regioni. Non assumerlo autorizzato.

## 7. Ciclo di vita e persistenza

| Evento | Comportamento proposto |
|---|---|
| Richiesta in Normale | Conservare scelta e conferma iniziale. Calcolare sullo stato corrente. Alla prima risposta valida salvare insieme diritto di consultazione, contatori e saldo eventuale tramite persist protetto. Solo dopo il successo mostrare il box. Doppia conferma senza duplicazione. |
| Box visibile | Bloccare tap, doppio tap, drag, tastiera e input pendenti. Annullare la gesture in corso e la memoria del primo tap senza cambiare la soglia 250 ms. Conservare il conteggio del tempo di gioco secondo il comportamento ordinario. Unico comando nel box «Ho capito». |
| Chiusura e riapertura | Togliere i segni temporanei, ripristinare comandi e input senza modificare la griglia. A stato invariato ricalcolare deterministicamente lo stesso passo, senza nuovo uso o addebito, anche offline e a saldo zero. |
| Modifica | Una modifica effettiva, rivelazione, ingresso in Prova, fine tentativo o reset invalidano il diritto secondo RF62. Nessun aiuto in Prova. Annullare Prova o ricostruire poi le stesse marcature non ripristina il vecchio diritto. Timer, preferenze, semplice chiusura e reintegro riserva non lo invalidano. |
| Sospensione | Fermare input e rispettare checkpoint e rilascio del lock. Se il documento sopravvive, mostrare ancora il box solo dopo riacquisizione e verifica dello snapshot. Nessun nuovo uso. |
| Home e chiusura app | Proposta conservativa, mantenere l'ingombro di Home ma renderlo indisponibile durante la consultazione come oggi. Dopo «Ho capito» consentire Home. Dopo riavvio riprendere il gioco ordinario, con suggerimento riapribile gratis. |
| Aggiornamento PWA | Differire il comando di aggiornamento finché il box è aperto, senza alterare il Service Worker. Dopo reload rileggere il profilo e onorare il diritto esistente. |
| Conflitto o errore | L'avviso di profilo sospeso ha precedenza sul box. Nessuna scrittura o gesto tardivo. «Ricarica partita» rilegge solo il profilo persistito. Se persistenza o analisi falliscono, niente nuovo conteggio né saldo scalato. Distinguere l'errore di salvataggio dall'assenza di suggerimenti. |

[profile-storage](../../src/infrastructure/profile-storage.ts) salva logicalHint = 1, non il testo, la tecnica o la versione del selettore. Conservare hintsUsed uguale a impronte rivelate più logicalHintsUsed. Con consumo spento contare comunque una volta e lasciare invariato il saldo. Con consumo riattivato richiedere credito per il primo utilizzo e scalare una sola unità tramite [hints](../../src/application/hints.ts). Nessuna nuova chiave o migrazione proposta.

**Limite fra versioni.** A parità di algoritmo e tabellone basta il ricalcolo deterministico. Dopo il passaggio da F5.6 alla nuova priorità il passo può cambiare. Proposta, garantire la riapertura gratuita anche in quel caso e preservare il diritto se il ricalcolo non riesce. L'identità storica del passo attraverso cambi di algoritmo richiederebbe una decisione separata sulla compatibilità. Non prometterla col solo flag.

## 8. Piano proposto e verifiche

### F6.8b — Selezione contestuale, dopo review

- Definire risultato singolo con azione, bersagli residui, unità, ruoli e motivo certificato. Mantenere la prova completa disponibile internamente. Concordare prima le regole sulle premesse visibili e sulla priorità. Nessuna nuova dipendenza.
- Riutilizzare [test del motore](../../tests/unit/puzzle-deduction.test.ts), [stati parziali](../../tests/unit/logical-hint.test.ts), cataloghi, fixture grid11 e seed del [benchmark storico](../../scripts/benchmark-logical-hints.js). Per ciascuna dimensione 6, 7, 8, 9, 10, 11 registrare copertura per tecnica, seme e stato. Non presumere tutte le 42 combinazioni nei corpus. Segnalare le lacune e cercare prima altri prefissi certificati. Eventuali stati sintetici separati per rami non osservati.
- Verificare T1 per riga, colonna, regione e diagonale, gruppi sovrapposti e parziali. T2 per i tre tipi di unità, conferma su X e falsa unicità da X. T3 e T4 su entrambi gli assi, con effetti dentro e fuori l'intersezione. T5 con più alternative e un vicino non comune da escludere dai bersagli. T6 coppie, triple e proiezioni inverse. T7 entrambe le ipotesi, tre conflitti, prove corte e lunghe, ipotesi inconcludente e interruzione. Separare test del formato dei conflitti da casi effettivamente raggiungibili nel gioco.
- Precedenza T2 contro T1 con LEVEL_002, T2 contro proposta T7 concorrente, T1 prima di T3/T4, poi T5, T6 e T7 come unica opzione. Per T2/T7 usare anche un test isolato della scelta tra proposte certificate, perché il motore ordinario si ferma già alla tecnica diretta. Non forzare l'esecuzione di una T7 dopo aver trovato T2. Verificare scarto del passo interamente applicato, utilità parziale, prerequisito mancante, alternative equivalenti e spareggio ripetibile.
- Mantenere il getter della soluzione che fallisce se consultato. Verificare immutabilità, effetti dimostrati, invarianza della prova rispetto alle X non certificate, budget zero e al limite, cancellazione e stallo. Confrontare tracce, metriche, replay ordinario e politica D con la baseline. Misurare lavoro e latenza inclusi T6/T7 e 11×11 prima di approvare il passaggio alla UI.

### F6.8c — Testo ed evidenziazioni, dopo stabilizzazione di F6.8b

- Collegare i ruoli al tabellone esistente e al box. Verificare testi e singolari/plurali per tutti i casi, nessun avviso sulle X, nessun elenco di coordinate, una sola azione, una o due frasi. Confrontare lo stesso ruolo su vuoto e X, controllare impronte, errori, rivelazioni e ardesia.
- Aggiornare in quella fase le sole attese superate di [hints.spec](../../tests/e2e/hints.spec.ts), compresa la prova T7 seed 20261204. Conservare e rafforzare le asserzioni di integrità. Su ciascuna dimensione e viewport misurare x, y, larghezza e altezza nel viewport prima, durante e dopo, oltre a scrollY. L'uguaglianza della sola coordinata documento top + scrollY non rileva uno spostamento visivo. Provare anche pagina già scorsa, caratteri ingranditi, margini di sicurezza e aggiornamento in attesa.
- Verificare blocco di tutte le gesture, tap prima e dopo la chiusura, ripresa immediata, focus e lettori di schermo. Controllare che nessuna cella cambi automaticamente, compreso il caso di X sulla conferma.

### F6.8d — Regressione e collaudo fisico, dopo F6.8c

Foundation completa, Chromium e WebKit, [11×11](../../tests/e2e/grid11.spec.ts), [concorrenza](../../tests/e2e/profile-access.spec.ts) e [aggiornamento PWA](../../tests/e2e/pwa-update.spec.ts). Includere saldo zero, consumo spento e riattivato in verifica isolata, statistiche finali, quota, errore di lettura, doppia conferma, Prova e Undo, sospensione, chiusura, migrazione con aiuto già disponibile, ricarica offline e conflitto mentre il box è aperto.

Su iPhone e Android, con giocatore esperto e principiante, chiedere prima del gesto quale cella cambiare, quale azione compiere e perché. Annotare comprensione al primo tentativo, letture ripetute, scorrimento, stabilità del tabellone, simboli coperti e tempi percepiti. Includere T2 contro esclusione, X incompatibile, T6 e T7. Per 11×11 usare corpus isolato o progressione naturale, senza forzare i profili personali. Nessun dispositivo fisico verificato in F6.8a.

## 9. Decisioni per la review

1. Approvare la gerarchia proposta, con T2 anticipabile solo se tutte le sue premesse risultano riconoscibili, e il raggruppamento T1 per una sola ragione.
2. Confermare che per T7 bastino ipotesi, conflitto finale e azione se la prova interna è completa, anche quando il nesso richiede diversi passaggi. Se il riassunto risulta oscuro nel playtest, rivedere il criterio di ammissibilità senza inventare spiegazioni.
3. Approvare lo scorrimento volontario sui viewport corti, il comportamento di Home e del comando di aggiornamento, e la sostituzione delle prescrizioni di RF63 sulla navigazione.
4. Confermare che al cambio di versione si conservi il diritto gratuito anche se la deduzione scelta cambia. Verificare in F6.8b il rischio di ridurre la copertura entro 50.000 unità.

Consegna esclusivamente documentale. Nessuna implementazione avviata.
