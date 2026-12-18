# Roadmap e Definition of Done

## Stabile a6af1f7 · EXP-DC e F6.9 chiuse

[EXP-DC](exp-dc/06d3-final-integration/README.md) ha portato in produzione B-E e curva 4 con politica D. [F6.9](f69/consegna.md) completa le X alla vittoria. CI e pubblicazione Pages riuscite. [Ricollaudo iPhone 11 e verifiche residue](f69/chiusura.md) con 14 PASS, 0 FAIL e 0 N.E. Le baseline delle fasi precedenti sono storiche. F7 richiede autorizzazione separata.

Una fase per volta; attendere approvazione utente prima della successiva. Le funzionalità future non vanno implementate anticipatamente.

## SPK — Spike tecnologico (primo incarico)
Obiettivo: validare pipeline Windows→build web→hosting HTTPS→iPhone PWA e gesture. Realizzare una griglia demo 4×4, croce e paw SVG originali, tap singolo immediato al rilascio e doppio entro 250 ms, feedback di pressione, trascinamento bidirezionale, impronte bloccate, reset generale e salvataggio/ripristino locale. Configurare Vite, TypeScript, React, PWA, manifest e icone minime; predisporre build e workflow GitHub Pages (non pubblicare senza accesso/consenso). Usare test mirati sulle gesture con clock controllato e smoke build. Nessun motore di gioco, verifica, Prova, aiuto, progressione, generator o rifinitura artistica.

### Verifiche locali

- [x] Progetto eseguibile su Windows, con istruzioni e comandi verificati.
- [x] Griglia 4×4 e asset locali originali.
- [x] Singolo al rilascio senza attese. Doppio entro 250 ms inclusi, coperto dai test a 249, 250 e 251 ms.
- [x] Interruzione del riconoscimento del doppio alla pressione di un’altra cella o all’avvio di un trascinamento. Sequenze rapide, cancellazione e triplo tap.
- [x] Lieve feedback di luminosità alla pressione.
- [x] Trascinamento bidirezionale con modalità fissata dalla prima cella, stati misti, ripassi e inversioni.
- [x] Impronte bloccate e ripristino della demo dopo reset confermato.
- [x] Interruzioni del trascinamento e rilascio senza tap involontario.
- [x] Ripristino delle celle e avvio offline nei test browser di produzione.
- [x] Build e precache verificati in locale, workflow Pages predisposto.

### Collaudi gesture su iPhone reale

| Versione | Esito comunicato dall’utente | Perimetro |
|---|---|---|
| v3 | 10 criteri su 10 superati | Singolo immediato, doppio entro 250 ms, feedback alla pressione e trascinamento |
| v4 | 12 criteri su 12 superati | Trascinamento bidirezionale, impronte bloccate e reset demo |

Il sistema di input è approvato. Modello, versione iOS e identificativi delle build non sono stati comunicati.

### Collaudo finale PWA su iPhone reale

Esiti comunicati dall’utente per il collaudo della versione pubblicata. URL, modello, versione iOS e identificativi delle build non sono stati comunicati.

| Scenario | Esito |
|---|---|
| Prima versione PWA avviata con marcature salvate | PASS |
| Rilevamento della nuova versione pubblicata | PASS |
| Aggiornamento volontario tramite comando nell’app | NON VERIFICATO · opzionale |
| Conservazione delle marcature precedenti | PASS |
| Disponibilità delle nuove gesture dopo l’aggiornamento | PASS |
| Avvio standalone in modalità aereo | PASS |
| Modifica e ripristino delle marcature offline | PASS |

### Definition of Done SPK

- [x] Build e regressione dello SPK verificate su Windows.
- [x] Input approvato su iPhone reale.
- [x] Rilevamento della nuova versione, salvataggi preservati, avvio standalone e ripristino offline verificati su iPhone reale.
- [x] Installazione della nuova versione senza ricaricamento involontario della scheda in uso, verificata su Chromium e WebKit. Evidenza nella [strategia di testing](05-test-strategy.md#verifica-del-ciclo-di-aggiornamento-spk).

**SPK concluso e approvato.** I criteri obbligatori sono soddisfatti. La prova del comando di aggiornamento volontario su iPhone resta facoltativa.

## F0 — Foundation
Fase autorizzata. Consolidare Domain, Application, Presentation e Infrastructure, mantenendo lo stack SPK e l’input approvato. Aggiungere schema locale v1 limitato alla demo, con precedenza su una copia legacy valida conservata per recupero. Predisporre ESLint, Prettier, test e CI con gate audit sulle sole eccezioni moderate approvate. DoD: controlli, regressione SPK, migrazione e ciclo PWA verificati in locale. La F1 richiede approvazione esplicita.

Implementazione approvata. La build e la regressione completa sono passate prima della reinstallazione da lockfile. Dopo `npm ci`, lint, formattazione, typecheck, audit e unit sono passati di nuovo.

- **Impedimento ambientale verificato.** Su Windows, dopo l’installazione pulita, il caricamento del modulo nativo di Rollup 4.69.3 fallisce con errore 4551. Il caricamento diretto tramite Node riproduce il rifiuto. Il log Windows Code Integrity registra gli eventi 3077 e 3033 sullo stesso file e indica la policy `VerifiedAndReputableDesktop`. Versione e integrità del pacchetto nel lockfile coincidono con lo SPK.
- **Dettaglio ancora da confermare.** Il motivo preciso per cui la policy rifiuta il binario dopo la reinstallazione, mentre la build precedente era riuscita, resta da determinare. Le dipendenze e le protezioni di sistema non sono state modificate per aggirare il blocco.
- **Verifiche residue.** Verificare build ed E2E da installazione pulita sul runner, il deploy dopo i controlli verdi e il collaudo finale della Foundation su iPhone reale.

## F1 — Core gameplay
Griglie giocabili da 6×6 a 10×10, regioni, input definitivo, puzzle giocabile certificato, validator, convalida immediata, tre vite, croci di errore e stati di vittoria e sconfitta. DoD: RF01–08, RF15, RF48–52, RF55 per Normale, RF57–59 e test relativi; unicità del puzzle giocabile controllata automaticamente con enumerazione indipendente prima del solver completo. Le fixture 4×4 restano utilizzabili nei test degli algoritmi.

F1 autorizzata. Il primo puzzle è `LEVEL_001` 6×6. Il tentativo errato mostra una croce rossa protetta e costa una vita. Il reset svuota la griglia e ripristina le vite. L’aggiornamento dello schema recupera le marcature compatibili, converte le vecchie impronte errate in croci di errore immutabili senza sottrarre vite e mantiene intatto l’originale. La gestione delle sessioni e il catalogo iniziale di dieci puzzle restano in F3.

### Verifiche F1

- **Passati in locale dopo l’introduzione delle vite.** ESLint, Prettier, typecheck, gate audit, 35 unit test inclusa la certificazione di `LEVEL_001`, build PWA e 55 E2E di produzione e regressione su Chromium e WebKit. Gli E2E includono la griglia 10×10 a 320×568, la migrazione, l’aggiornamento e il ripristino offline di vite e marcature. Il caso touch via CDP è escluso su WebKit.
- **Ambiente Windows.** L’errore 4551 descritto in F0 resta documentato come precedente. Non si è ripresentato nella build PWA e nella build di regressione di questa revisione. Dipendenze e protezioni del sistema restano quelle approvate.
- **Workflow verificato localmente.** Le suite F1 rientrano nei comandi unit e Playwright. Il deploy Pages parte dopo un push su `main` o un avvio manuale da `main` e richiede il successo del job con tutti i controlli. Le pull request e gli altri branch sono esclusi dalla pubblicazione.

**F1 formalmente conclusa e approvata.** L’utente ha riportato 17 criteri su 17 superati nel collaudo definitivo su iPhone reale. Approvati anche il layout con spazi chiari da 2 px e la sconfitta al terzo errore. Modello, versione iOS e identificativo della build non sono stati comunicati.

Il primo run remoto F1 ha completato la build di produzione. Gli E2E si sono fermati all’avvio della seconda preview Vite e il deploy è stato saltato. I run successivi con root distinte hanno superato la CI. Il job ora usa l’immagine Playwright allineata al lockfile, con Node 24 e gli stessi controlli. La verifica remota del container e il confronto dei tempi restano aperti. [Diagnosi e configurazione](05-test-strategy.md#ci-gate)

## F2 — Modalità Prova
Fase autorizzata.

Working board, snapshots, Undo, Conferma, Annulla, indicatori temporanei e guardie. In Prova le ipotesi non sono validate né consumano vite, non generano croci di errore e non dichiarano vittoria. Annulla ripristina lo stato precedente. Conferma valida tutte le impronte, converte le errate in croci di errore, sottrae una vita per errore fino a zero e determina sconfitta o vittoria. Le croci di errore preesistenti restano immutabili. DoD: RF17,23–28,31–32,53,55 per Prova; un doppio tap conta come una mossa Undo che ripristina lo stato precedente al primo tap e un intero trascinamento, di inserimento o cancellazione, conta come una mossa Undo; no undo normale; E2E04–06.

**Implementazione verificata in locale.** Schema v3 con compatibilità F1, Prova e cronologia persistite, esiti di conferma atomici. Dopo l’aggiornamento grafico sono passati ESLint, Prettier, typecheck, gate audit, build PWA, 43 unit test e 65 E2E su Chromium e WebKit. Il caso touch via CDP è escluso su WebKit.

### Collaudo F2 su iPhone reale

L’utente ha riportato 25 criteri su 28 superati. È stato superato anche il caso limite con rimozione di un’impronta corretta, inserimento di un’impronta errata, Undo multiplo e successiva conferma.

| Criterio rinviato al collaudo conclusivo | Verifica manuale prevista |
|---|---|
| Modalità attiva chiaramente riconoscibile | Approvare il banner neutro in Normale, il banner viola e lo sfondo lavanda in Prova. Verificare anche la riapertura con Prova attiva e il ritorno a Normale dopo Annulla o Conferma. |
| Marcature ipotetiche chiaramente distinguibili | Rivalutare l’indicatore esistente, comprese le celle svuotate, con il nuovo sfondo. |
| Nessuna vittoria automatica durante Prova | Inserire tutte le impronte corrette in Prova e verificare che la vittoria compaia solo dopo Conferma. |

Il numero del livello è visibile sotto il titolo in entrambe le modalità e a partita conclusa.

**F2 formalmente conclusa e approvata.** L’utente ha riportato 8 PASS su 8 nel collaudo conclusivo su iPhone reale per i criteri residui e di regressione. Sono approvati riconoscibilità grafica della modalità, marcature ipotetiche, assenza di vittoria automatica in Prova, Undo, Conferma, Annulla, persistenza e funzionamento offline. Modello, versione iOS e identificativo della build non sono stati comunicati.

## F3 — Catalogo, persistenza e progressione
Fase autorizzata. Home con Continua, catalogo statico di 10 livelli certificati (quattro 6×6, due 7×7, due 8×8, uno 9×9 e uno 10×10), una partita conservata durante la navigazione e sblocco sequenziale senza selezione o replay. La vittoria avanza la progressione atomicamente; la sconfitta permette tentativi immediati e illimitati sullo stesso livello. Esiti di vittoria, sconfitta e fine catalogo. Il flusso di vittoria è stato rivisto durante il collaudo F5.5. Timer del solo gioco visibile, statistiche finali, migrazione v3 e ripristino offline anche di Prova e Undo. DoD: RF09–12,16,29–30,56 e RNF10, E2E08–10, pipeline remota e collaudo su iPhone reale.

**F3 formalmente conclusa e approvata.** L’utente ha riportato 28 PASS su 28 nel collaudo su iPhone reale. Approvati Home, navigazione, progressione, schermate di vittoria e sconfitta, timer, persistenza, funzionamento offline e catalogo. Modello, versione iOS e identificativo della build non sono stati comunicati.

Passati in locale lint, Prettier, typecheck, gate audit, 60 test unitari, build PWA e 73 E2E su Chromium e WebKit. Un caso touch via CDP è escluso su WebKit.

## F4 — Aiuti
Fase autorizzata. Rivela impronta corretta con conferma, saldo globale iniziale configurabile (10), impronte dorate immutabili durante il tentativo, inclusa la sospensione, statistiche di vittoria e persistenza atomica di rivelazione, consumo e progressione. Revisione dei comandi di gioco per l’uso mobile. Nessun rifornimento. DoD: RF14,33–41,43–44, E2E07/13 e collaudo su iPhone reale.

**Implementata e verificata in locale.** Passati lint, Prettier, typecheck, gate audit, 65 test unitari, build PWA e 79 E2E su Chromium e WebKit. Il caso touch via CDP è escluso su WebKit. A 320×568 la griglia 10×10 conserva 296 px di larghezza; per raggiungere la seconda riga dei comandi può servire uno scorrimento verticale.

### Collaudo F4 su iPhone reale

L’utente ha riportato **24 PASS su 26**. Sono approvati deployment remoto, layout, dimensioni dei pulsanti, dialogo di conferma, riconoscibilità delle impronte dorate, consumo degli aiuti, persistenza, funzionamento offline e regressione delle gesture. I due criteri residui riguardano le impronte dorate dopo reset e dopo sconfitta. Il comportamento osservato era conforme alla specifica precedente.

La revisione approvata richiede un tabellone completamente vuoto e statistiche di tentativo a zero quando si avvia un nuovo tentativo dello stesso puzzle dopo Ricomincia o sconfitta. Il saldo globale resta invariato e gli aiuti già consumati non vengono rimborsati. Alla sconfitta la sessione conclusa resta salvata fino alla ripartenza. La vittoria mostra gli aiuti del tentativo concluso.

La revisione ha superato lint, formattazione, typecheck, gate audit, 65 test unitari, build PWA e 81 E2E su Chromium e WebKit. Il caso touch via CDP è escluso su WebKit.

L’utente ha riportato **8 PASS su 8 nel collaudo conclusivo su iPhone reale**.

| Verifica | Esito |
|---|---|
| Build e deployment remoti | PASS |
| Ricomincia rimuove tutte le impronte, comprese quelle dorate | PASS |
| Nuovo tentativo dopo sconfitta con tabellone vuoto | PASS |
| Ripristino delle tre vite | PASS |
| Aiuti consumati senza rimborso | PASS |
| Contatore degli aiuti azzerato nel nuovo tentativo | PASS |
| Impronte dorate conservate tornando alla Home e riprendendo la partita | PASS |
| Impronte dorate conservate chiudendo e riaprendo l’app | PASS |

**F4 formalmente conclusa e approvata.** Modello, versione iOS e identificativo della build non sono stati comunicati.

## F5 — Puzzle Engine

La progettazione complessiva è approvata. Dopo la chiusura formale della F4, l’utente ha approvato integralmente il piano F5.1 e autorizzato la sua implementazione, preceduta dalla revisione grafica degli angoli delle celle. Ogni sottofase richiede approvazione specifica prima del passaggio alla successiva.

| Sottofase | Perimetro |
|---|---|
| F5.1 – Solver | Certificazione indipendente dell'unicità, test incrociati sui dieci puzzle del catalogo, CLI locale di benchmark e baseline. Piano tecnico approvato. |
| F5.2 – Generator | Generazione procedurale deterministica per seed e versione e scarto dei candidati privi di certificazione. |
| F5.2b – Ottimizzazione del Generator | Confrontare crescita e riparazione guidata, misurando resa, costo e varietà rispetto alla baseline. |
| F5.3 – Deduction Engine | Tecniche logiche esplicite e sequenza verificabile di deduzioni, indipendenti dalla soluzione certificata. |
| F5.4 – Difficulty Engine | Classificazione per carico dimensionale e complessità deduttiva. Definizione della progressione e delle tecniche ammesse per fascia. |
| F5.5 – Integrazione e generazione locale in background | Generazione offline in Web Worker, riserva configurabile e persistenza dei puzzle generati. |
| F5.6 – Aiuto deduttivo | Suggerimenti che illustrano una mossa e ne motivano la validità. |
| F5.7 – Performance, stress test e bilanciamento | Misurare risorse, fluidità, tassi di scarto e progressione. Rivalutare l'opzione 11×11 dopo i benchmark dell'intero Puzzle Engine. Per abilitarla come giocabile, collaudare usabilità e performance su iPhone reale. |

Il [disegno del motore e il piano tecnico F5.1](04-puzzle-engine.md#piano-tecnico-f51) e la [strategia di verifica](05-test-strategy.md#verifiche-f51) definiscono i deliverable. Il Solver copre 6×6–11×11 a livello algoritmico e ammette fixture più piccole. Il supporto 11×11 resta nel Solver. Generator, Deduction Engine, Difficulty Engine e dimensioni giocabili sono provvisoriamente limitati a 6×6–10×10.

### Verifica locale F5.1

Il Solver e il certificatore indipendente hanno trovato la medesima soluzione unica dichiarata per tutti i livelli da LEVEL_001 a LEVEL_010. Passati lint, formattazione, typecheck, gate audit, 94 test unitari, build PWA e 81 E2E su Chromium e WebKit. Il caso touch via CDP è escluso su WebKit. I risultati prestazionali sono nella [baseline F5.1](05-test-strategy.md#baseline-f51). **F5.1 formalmente conclusa e approvata** sulla base della certificazione incrociata, dei benchmark e della regressione automatica completa.

### F5.2 e F5.2b formalmente concluse e approvate

La F5.2 ha superato le verifiche di correttezza matematica, validità, determinismo, budget e certificazione indipendente. La [baseline F5.2](05-test-strategy.md#baseline-f52) ha identificato il limite di resa della crescita casuale a 10×10, risolto sperimentalmente in F5.2b.

L’utente ha approvato integralmente F5.2b e la riparazione guidata dal Solver come strategia predefinita. A 10×10 sono riuscite 1.000 richieste su 1.000, più 100 su 100 con seed separati, a 77,85 ms per puzzle ottenuto nel campione principale. Le 198 certificazioni indipendenti concordano. Zero anomalie e nessun duplicato esatto o per simmetria nel campione della riparazione. [Benchmark comparativo](05-test-strategy.md#benchmark-comparativo-f52b)

### F5.3 formalmente conclusa e approvata

Analizzati 5.000 puzzle generati. Nel campione, T1–T7 hanno risolto il 100% dei puzzle; a 10×10 T1–T6 hanno risolto il 76,6%. Tutti i dieci puzzle del catalogo sono risolvibili con T1–T6. Sul PC di riferimento, per i 10×10 con T1–T7, l’analisi deduttiva ha richiesto 1,23 ms in media e il costo medio complessivo per puzzle generato e analizzato è stato 79,48 ms. Zero interruzioni o contraddizioni inattese nel benchmark. Tecniche e tracce sono state verificate indipendentemente. Il 100% descrive il campione misurato. [Baseline F5.3](05-test-strategy.md#baseline-f53)

### F5.4 formalmente conclusa e approvata

Classificati 5.000 puzzle generati. 43 sono stati esclusi per superamento dei limiti sulle contraddizioni. La classificazione 10×10 ha richiesto 1,69 ms in media sul PC di riferimento. La selezione ha chiuso 236 richieste su 300. Simulati 10.000 profili, con il 20% di livelli defaticanti distanziati da 3 a 7 livelli e al massimo due livelli EXPERT o MASTER consecutivi. Oltre il livello 100, l’80% delle griglie è 10×10 e le categorie seguono le quote 10/15/39/26/10. Il modello versione 1 e le soglie sperimentali sono approvati come baseline iniziale, subordinata al collaudo di giocabilità. [Baseline F5.4](05-test-strategy.md#benchmark-di-classificazione-f54)

### F5.5 autorizzata

L’autorizzazione riguarda l’integrazione procedurale offline dal livello 11, secondo il [piano tecnico F5.5](04-puzzle-engine.md#piano-tecnico-f55). Il collaudo definitivo richiede deployment remoto e iPhone reale. F5.6 richiede approvazione separata.

**F5.5 implementata e verificata in locale.** Avanzamento procedurale offline dal livello 11, Worker dedicato, riserva e profilo schema 3. Passati lint, formattazione, typecheck, gate audit, 177 test unitari, build PWA e 87 E2E su Chromium e WebKit. Il caso touch via CDP è escluso su WebKit. **La fase resta aperta per deployment remoto e collaudo su iPhone reale.** [Baseline F5.5](05-test-strategy.md#baseline-di-integrazione-f55)

### Revisione richiesta durante il collaudo F5.5

Il collaudo su iPhone reale è stato interrotto per due regioni del LEVEL_010 troppo simili a video. Le regioni 3 e 9 e la soluzione unica sono corrette. Il piano di correzione prevede palette pastello più distinguibile, raggio visivo di 6 px con hit area quadrata, reset di collaudo atomico con conferma esplicita e vittoria nella stessa schermata. La vittoria conserva tutte le marcature e la geometria del tabellone. I comandi per la prosecuzione e la Home rimangono espliciti. La sconfitta conserva il suo flusso. [Diagnosi e verifiche](05-test-strategy.md#segnalazione-cromatica-durante-il-collaudo-f55)

Il gate audit della revisione segnala l’advisory moderato GHSA-c6wh-w8c3-cv3g su `glob`, fuori dalle eccezioni approvate. La pubblicazione resta bloccata in attesa di valutazione. Dipendenze e gate restano quelli della baseline. [Advisory segnalato](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g)

La revisione ha superato lint, formattazione, typecheck, 179 test unitari, build PWA e 93 E2E su Chromium e WebKit. Il caso touch via CDP è escluso su WebKit.

Il nuovo collaudo su iPhone reale ha registrato **38 PASS su 40**. Deployment e aggiornamento PWA 3/3, reset del profilo 5/5, grafica 6/6, vittoria integrata 9/11, generazione procedurale 8/8, offline 3/3 e fluidità 4/4. Palette e raggio visivo di 6 px sono definitivamente approvati. La somiglianza cromatica del LEVEL_010 è risolta. Generazione, persistenza e operatività offline hanno superato le prove. Il giocatore non ha percepito rallentamenti, scatti o surriscaldamenti anomali.

**F5.5 formalmente conclusa.** Il collaudo finale su iPhone reale registra **15 PASS, 2 FAIL e 1 criterio non verificato**. Sono approvati deployment, migrazione, conservazione della partita, vittoria compatta, generazione procedurale e fluidità. Offline superato nel precedente collaudo e non ripetuto dopo la curva v2. Complessità e varietà percepite insufficienti restano FAIL. Il giocatore ha raggiunto il livello 19 e ha esperienza di oltre 500 livelli di Meowdoku. [Migrazione e benchmark](04-puzzle-engine.md#curva-accelerata-approvata-in-via-sperimentale)

**F5.6 autorizzata e implementata.** Rivelazione e suggerimenti logici progressivi usano lo stesso saldo. Superati i controlli Foundation, 202 test unitari e 109 E2E su Chromium e WebKit. Il caso touch CDP è escluso su WebKit. La fase resta aperta per il collaudo su iPhone reale. [Aiuti deduttivi e benchmark](04-puzzle-engine.md#f56--aiuti-deduttivi)

Il collaudo F5.6 su iPhone reale registra **37 PASS, 1 FAIL e 1 criterio non verificato**. Offline procedurale con curva v2 superato. Confermati correttezza deduttiva, progressività, pool condiviso, evidenziazioni, persistenza e prestazioni percepite. Il FAIL riguarda la leggibilità delle spiegazioni lunghe. L’indisponibilità degli aiuti in Prova resta da verificare su iPhone. La revisione introduce uno stato di consultazione integrato con scorrimento della pagina e passaggi legati alla prova. F5.6 resta aperta per il nuovo collaudo. La difficoltà percepita resta assegnata alla F5.7.

**F5.6 formalmente conclusa.** Collaudo finale della revisione su iPhone reale con 12 PASS su 12, zero FAIL e zero criteri non verificati. Approvati aiuti progressivi, pool condiviso da 10, consultazione e navigazione, evidenziazioni, blocco temporaneo del tabellone, riapertura gratuita, indisponibilità in Prova, offline, persistenza e compatibilità con il gameplay.

**F5.7a formalmente conclusa e approvata.** La F5.7 prende in carico complessità e varietà percepite. La curva v2 resta in uso.

| Sottofase | Perimetro |
|---|---|
| F5.7a | Analisi comparativa matematica, geometrica e deduttiva |
| F5.7b | Evoluzione del Generator e complessità geometrica |
| F5.7c | Revisione del Difficulty Engine |
| F5.7d | Bilanciamento e progressione |
| F5.7e | Performance e collaudo complessivo, con giocatori principianti ed esperti |

Solver ed enumeratore indipendente concordano sull’unicità del riferimento, classificato EXPERT v1 e risolto interamente con le tecniche esistenti, con una sola prova T7 entro i limiti anti-frustrazione. Compattezza 0,487 contro 0,611 di mediana Pawzzle 10×10, più articolazioni e segmenti, meno blocchi 2×2. Un caso vicino su 978 diretti e zero su 345 selezionati. Un solo stallo elementare contro due di mediana e dieci passi avanzati consecutivi contro cinque. La quota elementare, 65%, coincide con la mediana HARD. Il confronto riguarda un singolo riferimento e campioni sperimentali. [Report comparativo](f57a-comparative-analysis.md)

**F5.7b formalmente conclusa e approvata.** La verifica ha misurato 4.080 richieste appaiate, 4.000 certificazioni matematiche, 3.935 puzzle accettabili e 60 verifiche indipendenti concordanti. Sul 10×10 A+B2 riduce la compattezza mediana da 0,613 a 0,566. I certificati con almeno dieci passi consecutivi oltre T2 salgono da 29 a 51, mentre gli accettabili scendono da 287 a 246 su 300 richieste per strategia. Il costo per accettabile passa da 73,8 a 140,8 ms. Le prove T7 sono più frequenti e la riparazione attenua parte del vantaggio geometrico. A+B è la priorità sperimentale. Baseline, A e B restano riproducibili. La strategia distribuita resta invariata. [Report ed esempi](f57b-growth-experiments.md)

**F5.7c formalmente conclusa e approvata.** Su 1.600 richieste, 1.580 certificati matematici e 1.566 ammissibili. Il v2 lascia 1.407 categorie invariate, con 141 promozioni e 18 retrocessioni. Sono 219 gli EXPERT senza T7. Il riferimento resta EXPERT. Nel catalogo statico, cinque EASY e tre promozioni. Costo medio v2 0,587 ms. La rotazione ha prodotto 10 variazioni su 100 per v2 contro 5 per v1, tutte di una categoria al massimo. Le simmetrie restano un limite noto e la difficoltà umana richiede collaudi qualitativi. [Modello, benchmark ed esempi](f57c-difficulty-model.md)

**F5.7d.1 conclusa e approvata. F5.7d.2 autorizzata.** Adottare il v2 canonico con controllo sul layout giocato, una miscela delle strategie e la progressione assegnabile 7×7–10×10. Preservare le partite già assegnate. Il nuovo assetto richiede deployment e collaudo su iPhone reale. [Esito qualitativo](f57d-qualitative.md)

### F5.7d.2 — Integrazione applicativa

Configurazione implementata con catalogo v2, assegnazioni 7×7–10×10, Difficulty Engine v2 canonico con verifica sul layout giocato, miscela di tre strategie e progression v3. F5.7d.2 è conclusa funzionalmente dopo deployment e collaudo su iPhone reale con 25 PASS su 26. Il FAIL sulla difficoltà percepita passa a F5.7e. La sperimentazione successiva e il backlog qualitativo sono registrati nella chiusura F5.7e. [Configurazione e benchmark](f57d2-integration.md)

### F5.7e — Chiusura e baseline consolidata

**F5.7e e macrofase F5.7 concluse con accettazione funzionale e prestazionale.** È confermata la selezione A. B e C rimangono sperimentali. Catalogo statico v2, nuove assegnazioni 7×7–10×10, compatibilità per le partite 6×6 già assegnate, Difficulty Engine v2 canonico con verifica sul layout giocato, progression v3, miscela geometrica e budget correnti, un Worker e cinque puzzle in riserva, funzionamento offline e persistenza locale costituiscono la baseline. [Misure e strumenti sperimentali](f57e-experiment.md)

Il collaudo F5.7d.2 resta a 25 PASS su 26. Il FAIL sulla difficoltà percepita rimane registrato. Nella sperimentazione, 100/100 richieste sono riuscite per ogni politica e 7/100 puzzle sono risultati prevalentemente meccanici secondo la definizione adottata. B e C riducono la copertura elementare iniziale e il vantaggio osservato è insufficiente per attivarle.

#### Backlog qualitativo

- Ridurre la frequenza delle cascate elementari percepite come eccessivamente meccaniche.
- Migliorare la corrispondenza tra metriche deduttive e difficoltà percepita.
- Effettuare un collaudo qualitativo con giocatori principianti.
- Rivalutare il bilanciamento quando saranno disponibili nuovi riscontri umani.

Il backlog non blocca F6. Il collaudo di un singolo esperto e i campioni sperimentali non forniscono una validazione statistica della difficoltà umana.

## F6 — Direzione artistica, collezione e feedback

**F6.1, F6.2, F6.2a, F6.3 e F6.4 chiuse. F6.5 chiusa. F6.6 e F6 chiuse. F6.7 chiusa.** [Verbale di chiusura F6.6](f66/consegna.md#chiusura-f66-e-f6) F6.3a ha ottenuto 10/10 PASS su iPhone reale. Il collaudo F6.3b su iPhone ha dato 4/6 PASS e 2/6 FAIL per distribuzione verticale e margine inferiore. F6.3c semplifica intestazione, banner e comandi, distribuendo lo spazio tra i gruppi. [Consegna F6.3c](f63/semplificazione-gameplay.md) F6.3d porta le statistiche sopra il tabellone per renderle visibili nella schermata di esito. [Consegna F6.3d](f63/layout-vittoria.md) Il collaudo F6.3c/d ha dato 11/11 PASS. Il collaudo funzionale F6.3 su iPhone ha dato 27/28 PASS, con un FAIL sull’indicazione della prossima ricompensa. F6.3e sposta questa indicazione nella Collezione. [Consegna F6.3e](f63/prossima-ricompensa.md) [Consegna F6.3a](f63/layout.md) · [Consegna F6.3b](f63/distribuzione-verticale.md) [Consegna e checklist F6.3](f63/consegna.md) La tavola F6.1 ha ottenuto 25/25 PASS. Il collaudo generale F6.2 su iPhone ha ottenuto 37/38 PASS e quello mirato F6.2a 8/8 PASS. Il committente ha accettato il divario prestazionale residuo, da rivalutare in F6.6. F6.3 integra le due ambientazioni approvate e il precache completo dei WebP e delle miniature (1,19 MB). F6.3e ha ottenuto 5 PASS, 0 FAIL e 2 N/A su iPhone, senza voci non verificate. Gli scenari N/A sono coperti dalla suite automatizzata. F6.4 usa 3a20c64 come baseline prestazionale. F6.4 ha ottenuto 21/22 PASS e 1 N/A su iPhone reale. F6.5 usa `0c8cd02` come baseline prestazionale. F6.5a ha superato il collaudo artistico e funzionale su iPhone reale. F7 richiede autorizzazione esplicita. [Chiusura F6.5](f65/consegna.md#chiusura-f65) [Chiusura F6.4](f64/consegna.md#collaudo-e-chiusura-f64) [Verbale F6.1](f61/verbale-chiusura.md) · [Verbale F6.2 e F6.2a](f62/verbale-chiusura.md) · [Backlog prestazionale](backlog-prestazionale.md) · [Backlog di accessibilità](backlog-accessibilita.md) · [Tavola approvata](f61/mockups.html)

| Sottofase | Ambito |
|---|---|
| F6.1 – Identità visiva e direzione artistica | Brief, logo, iconografia, palette, tipografia, componenti, mockup, catalogo e piano di asset, cache e migrazione. |
| F6.2 – Tabellone, componenti grafiche e HUD | Griglia, marcature, vite, comandi, Prova e medaglioni per regione nei soli stati irrisolta e completata. Rivelata equivale a confermata e Prova conserva lo stato certificato. Conservare geometria e aree interattive. |
| F6.3 – Sfondi, temi e collezione | Integrare Il rifugio e Orizzonte orbitale, soglie 0 e 10 da progressione completata, Home, collezione, anteprime, scelta, persistenza, migrazione e offline. |
| F6.4 – Feedback grafico e microanimazioni | Feedback per croci, impronte, errori, perdita di vite, regioni, vittoria e sblocco. Trascinamento immediato. Preferenza persistente e movimento ridotto di sistema. [Consegna per la review](f64/consegna.md) |
| F6.5 – Feedback sonoro e aptico | Suoni distinti per marcature, errori, vita, vittoria e ricompensa. Audio locale, riproduzione dopo interazione, eventi rapidi, aptica solo dove supportata e impostazioni indipendenti. Verificare le limitazioni PWA su iPhone. [Collaudo F6.5](f65/consegna.md#collaudo-f65-su-iphone-reale) · [Rifinitura F6.5a](f65/rifinitura-audio.md) |
| F6.6 – Rifinitura e collaudo | Coerenza, accessibilità, performance, cache, persistenza, migrazione, regressione, aggiornamento PWA e collaudo iPhone reale. Preservare fluidità di tap, doppio tap e drag. [Consegna per la review](f66/consegna.md) |

### F6.7 — Rifiniture emerse durante il blind test

F6.7a aggiunge l’onda Risveglio per i nuovi tentativi. F6.7b rende diretta la selezione degli sfondi sbloccati in Collezione. F6.7c recepisce il collaudo su iPhone con una pulsazione più lenta, un riavvio condiviso e il ritorno esplicito dall’anteprima. [Rifiniture F6.7c](f67c/consegna.md) Il confronto iniziale usa `2a4ca57`. Il committente ha chiuso F6.7 dopo il ricollaudo su iPhone reale (13/13 PASS) e ha accettato la variabilità prestazionale residua. La baseline applicativa consolidata è `73eb7dd`. [Verbale di chiusura](f67c/consegna.md#chiusura-f67)

### Stato delle sperimentazioni

La baseline iniziale delle sperimentazioni era `73eb7dd`. Le griglie 11×11 sono abilitate nella stabile con politica D. Rimangono separati il branch `experiment/grid-11x11` e i [riscontri residui di F6.8 ed EXP11](f68d2c/consegna.md). La calibrazione EXP-DC è conclusa. Il branch `exp/difficulty-calibration` conserva gli archivi e i confronti fra classificatori.

## F7 — Release candidate PWA
**Da autorizzare.** Il ricollaudo della stabile riguarda 14 controlli mirati. La verifica della Release Candidate resta da eseguire.

1. Prima della candidata, disabilitare entrambi i comandi di collaudo Reset profilo e Reset achievement con `VITE_ENABLE_PROFILE_RESET=false` o rimuoverli. Verificarne l’assenza dalla Home e dalle Impostazioni. Riesaminare le [eccezioni audit](03-technical-design.md), in particolare glob nella catena Workbox.
2. Prima della release definitiva, [riattivare il consumo degli aiuti](f67c/playtest-android.md) con `HINT_CONSUMPTION_ENABLED = true`, ricostruire e ripetere i test sul comportamento definitivo.
3. Eseguire la suite di regressione e validare il catalogo, compresa la certificazione indipendente dell'unicità. Verificare installazione, aggiornamento PWA senza ricaricamenti involontari, conservazione dei salvataggi, ripresa e funzionamento offline dopo precache. Collaudare su iPhone reale.
4. Documentare la copertura di tutti i [RF obbligatori e RNF](02-functional-requirements.md), risolvere o dichiarare i bug bloccanti, aggiornare setup e note di release. Il deploy richiede autorizzazione. App Store escluso.

## DoD generale
Codice limitato allo scope; tests e build riusciti; documentazione coerente; nessuna regressione nota nascosta; elenco file, comandi, risultati e limiti; approvazione utente prima di avanzare.

## F6.11.3 · Ricompense, approvazione funzionale

Review funzionale favorevole per F6.11.2, baseline 5639dbd. La [revisione F6.11.3](f6113/consegna.md) sostituisce le precedenti regole di sblocco F6.3 e di accredito F6.11.2. Partecipazione indipendente, 2 aiuti ogni 7 date valide e premi estetici permanenti per le serie. Nessuna pubblicazione prima della review di Alberto e ChatGPT. Restano esclusi economia Freeze, SDK pubblicitari, achievement, Social, sfida giornaliera e F7.

## F6.11.4 · Collezione definitiva, in review locale

Da b4d0bf3, [undici sfondi](f6114/consegna.md) con riconoscimento dal record storico. Pubblicazione sospesa fino alla review di Alberto e ChatGPT.

## F6.12b–c · Medaglie e celebrazioni

Dalla baseline F6.12a 315a3f6, [sblocco dei 28 traguardi, medaglie e celebrazione](f612bc/consegna.md). Pubblicata insieme a F6.11.6.

## F6.13 — Punteggio e moltiplicatore

[Implementazione locale per review](f613/consegna.md). Punteggio permanente offline, moltiplicatore delle vittorie consecutive da ×1 a ×5, indicatore in partita e [revisione grafica con celebrazione e profilo](f613-ux/consegna.md). Nessuna funzionalità competitiva o remota.

## F6.14 — Restyling della Home

Implementazione locale in attesa di [review grafica](f614/consegna.md). Logo artistico su pergamena, scena centrale libera, accesso al livello con difficoltà effettiva e navigazione inferiore. Strumenti di collaudo spostati in Impostazioni.
