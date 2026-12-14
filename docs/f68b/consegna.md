# F6.8b — Selezione contestuale degli aiuti logici

**Per review di Alberto e ChatGPT.** Raccomando di approvare il contratto per F6.8c. La resa grafica resta da progettare e collaudare. Nessuna pubblicazione della versione intermedia. EXP11.6d resta in collaudo fisico.

## Perimetro

All'avvio main, origin/main e main remoto coincidevano a c73a0ce. L'unico file fuori da Git era [l'analisi approvata](../f68a/analisi-aiuto-logico.md), registrata senza modifiche in 170ad6d. Branch experiment/grid-11x11 a af59aa5. Nessun intervento sulle distribuzioni. Politica D e GRID_11_GENERATION_ENABLED attivi, HINT_CONSUMPTION_ENABLED disattivato. Nessuna modifica a persistenza, Web Locks, schema 4, regole di gioco, budget o presentazione.

| Commit | File e responsabilità |
|---|---|
| 7c32279 | [Selettore](../../src/application/logical-hint.ts), [visita delle regole dirette](../../src/domain/deduction-rules.ts) e [benchmark storico](../../scripts/benchmark-logical-hints.js) |
| 238e469 | [Audit](../../scripts/benchmark-contextual-hints.js), [prefissi di traccia](../../tests/fixtures/hint-states.ts), [test contestuali](../../tests/unit/contextual-hint.test.ts), [test degli aiuti logici](../../tests/unit/logical-hint.test.ts), [E2E aiuti](../../tests/e2e/hints.spec.ts) e [aggiornamento](../../tests/e2e/pwa-update.spec.ts) |
| Consegna | Questo rapporto e [misure complete](misure.json) |

## Come viene scelto il suggerimento

1. Il selettore riceve solo layout e marcature. Le impronte normali e rivelate sono conferme, gli errori rossi sono esclusioni certificate. Le X manuali partono come candidate. Ogni fatto ricostruito deve essere stato provato dalle regole prima di poter giustificare un passo.
2. Il motore conserva l'ordine consueto e l'uscita al primo risultato. Un visitatore opzionale permette all'aiuto di confrontare le alternative dirette della stessa fascia. Il percorso ordinario di generazione e classificazione non passa il visitatore. Il bundle del Worker cambia per il codice condiviso, quindi si verifica l'equivalenza con tracce, metriche e replay.
3. Raccogliere T1 dalle conferme visibili. Su una copia temporanea considerare anche le esclusioni dirette ancora vuote e cercare T2. Se l'unicità richiede fatti non segnati, una **sola impronta visibile** deve giustificarli tutti. La prova conserva quell'origine. Se servono due impronte indipendenti o una catena inespressa, proporre il prerequisito. Nessuna collocazione virtuale per prevedere una cascata.
4. Precedenza effettiva **T2 → T1 → T3/T4 → T5 → T6 → T7**. Per T1 ogni bersaglio è attribuito una sola volta, in ordine riga, colonna, regione e contatto residuo. Si propone un solo gruppo. Per le fasce successive si incorporano esclusivamente le conseguenze già marcate e dimostrate, anche se parziali. A ogni ampliamento si riesaminano le priorità. Non si esplorano fasce superiori per ottimizzare mosse future.
5. A parità di fascia minimizzare prima il numero di riferimenti necessari, contando premesse, candidate e unità, una sola ragione per T1 e un eventuale supporto diretto per T2. Poi massimizzare le azioni mancanti e minimizzare i segmenti orizzontali disgiunti dei bersagli. Infine mantenere la prima proposta nell'ordine stabile di visita delle regole, con T3 prima di T4 a parità completa. I segmenti sono una stima geometrica, da verificare visivamente.
6. Usare il primo certificato T7 del motore solo dopo aver esaurito le alternative dirette. La ricerca ipotetica conserva le tecniche T1–T6. Traccia completa interna, nessuna nuova ricerca per accorciarla. Una T7 che esclude una X già presente può essere ricostruita. Una T7 che conferma una cella marcata resta una normale collocazione.

Il limite è unico, 50.000 unità per richiesta. Le scansioni dirette e i controlli di conflitto spendono sullo stesso conto. Alle ipotesi passa solo il residuo. Le unità misurano il lavoro logico, non le allocazioni o il confronto dei gruppi. Budget esaurito, cancellazione, stato invalido, conflitto, partita risolta o stallo senza prova utile restituiscono null. Il chiamante esistente esce prima di modificare contatori e saldo.

## Dati per F6.8c

Consumare **hint.suggestion**. L'oggetto non contiene testo, soluzione o cronologia di deduzioni.

| Dato | Interpretazione |
|---|---|
| technique, action | T1–T7 e place oppure exclude |
| actions, represented | Indici delle sole azioni mancanti e degli effetti della stessa deduzione già rappresentati. Il secondo insieme non è un invito ad agire. |
| premises, candidates | Impronta di origine per T1, esclusioni certificate e alternative per le tecniche di unità. Per T7, celle del conflitto ipotetico e cella dell'ipotesi. |
| units, sourceUnitCount | Unità ordinate, prima le sorgenti e poi le destinazioni. Per T1 senza unità la ragione è il contatto. Per T7 l'eventuale unità è quella del conflitto. Indici a base zero. |
| directSupport | Solo quando necessario, impronta visibile e alternative vuote direttamente escluse da essa. Consente di spiegare l'unicità senza presumere che quelle celle siano già segnate. |
| contradiction | Ipotesi con cella e valore, conflitto finale e indicatore indirect se esistono passaggi intermedi. L'azione è sempre l'opposto dell'ipotesi. |

Il certificato step rimane disponibile per il pannello esistente. Per T1 mantiene le tre unità dell'impronta e limita le azioni al gruppo scelto. La proprietà di compatibilità reconstructed espone al più l'appoggio T1 indispensabile a una T2. La ricostruzione delle X provate è separata in analyzeLogicalHint per l'audit. crossedConfirmations resta vuota, quindi il pannello non emette l'avviso specifico sulle X. Il vecchio pannello può ancora percorrere la prova T7. Nessun nuovo box o segno grafico.

Riaprire un suggerimento a stato invariato usa il diritto già persistito. Cambi di versione possono cambiare la deduzione senza un nuovo utilizzo. Restano le invalidazioni del tentativo, il blocco in Prova, il controllo dell'esito di persist e il salvataggio congiunto di saldo e statistiche.

## Confronto sui 633 stati

Eseguire `node scripts/benchmark-contextual-hints.js` dalla radice con Node 24 e c73a0ce disponibile in Git. Lo script carica il codice originale dal commit, verifica l'identità delle analisi deduttive complete incluse le metriche e riproduce i prefissi di 10 puzzle catalogV2 e 17 fixture grid11. Prima di ogni passo trascrive le marcature precedenti, poi interroga entrambi i selettori. La soluzione è oracolo separato. Gli stati della stessa partita sono correlati.

| Indicatore | c73a0ce | F6.8b |
|---|---:|---:|
| T1 | 216 | 72 |
| T2 | 238 | 393 |
| T3 | 86 | 79 |
| T4 | 18 | 19 |
| T5 | 50 | 49 |
| T6 | 18 | 14 |
| T7 | 7 | 7 |
| Passi interamente già applicati | 0 | 0 |
| Passi parziali scelti | 177 | 86 |
| X già presenti riproposte come azioni, conteggio cumulativo | 1.870 | 0 |
| Precedenze violate secondo il controllo sui fatti ricostruiti | 94 | 0 |
| Premesse insufficienti al controllo logico | 0 | 0 |
| Risposte assenti, errate o non riproducibili | 0 | 0 |

La tecnica cambia in 156 posizioni. Passano a T2 144 T1, 6 T3, 1 T5 e 4 T6. Un altro caso passa da T3 a T4 nella stessa fascia. Le **13 occasioni immediate** individuate in F6.8a sono tutte T2, incluse LEVEL_002-1 e LEVEL_002-3. In LEVEL_002 con impronta in alto a sinistra la risposta è la cella 38, riga 6 colonna 4. In 73 risposte complessive viene indicata una singola impronta di supporto. Nessun caso disponibile prima e perso dopo.

Il controllo di precedenza cerca una regola più semplice sui fatti effettivamente ricostruiti da ciascuna versione e verifica anche l'unicità raggiungibile da una singola impronta. Le 94 violazioni storiche non coincidono con i 155 passaggi a T2 perché ora si provano anche parti già applicate delle regole e alternative ignorate dalla prima uscita. Il controllo delle premesse verifica la regola sullo stato certificato, gli effetti e l'eventuale supporto. Non misura la comprensione umana. La correttezza degli effetti è verificata anche contro le soluzioni e la riproducibilità ripetendo le chiamate.

**Copertura.** Le 633 posizioni contengono solo taglie 7–11. Aggiunti separatamente 55 stati 6×6 del catalogo legacy, 55 risposte corrette e riproducibili, T1–T6. Le sette tecniche compaiono complessivamente. Nel nuovo campione 7×7 e 11×11 mostrano T1–T3, 8×8 T1–T5, 9×9 T1–T6 e 10×10 T1–T7. Non si deduce una copertura di tutte le 42 combinazioni.

**T7.** Tutte e sette le risposte hanno una prova identica al replay del motore sullo stato ricostruito. Cinque esclusioni e due conferme, tutte per unità vuota su 10×10. A55 richiede 8, 4, 2 e 2 passaggi interni. A64 ne richiede 15, 15 e 16. Non descrivere il conflitto come immediato. Si può dire che l'ipotesi «porterebbe a lasciare la colonna senza candidati», ma la sintesi non dimostra da sola come. Verificare in F6.8c la comprensione dei tre casi lunghi. Nessuna sostituzione con una rivelazione. I conflitti di adiacenza e doppia impronta sono tipi previsti dal motore, assenti nelle sette risposte.

## Costo e regressione

Windows, Node 24.13.0. Una passata di riscaldamento e sei misurate alternando l'ordine dei due selettori, 3.798 richieste per versione, a browser di prova fermi. Tempi della sola selezione. Il lavoro precedente è misurato contando le chiamate di controllo del motore, quello nuovo dal contatore cumulativo della richiesta.

| Misura sui 633 stati | Media | Mediana | P95 | Massimo |
|---|---:|---:|---:|---:|
| c73a0ce, lavoro | 96,63 | 37 | 385 | 2.487 |
| F6.8b, lavoro | 101,72 | 27 | 403 | 3.227 |
| c73a0ce, ms | 0,176 | 0,131 | 0,369 | 3,906 |
| F6.8b, ms | 0,167 | 0,119 | 0,389 | 5,072 |

Il lavoro medio cresce del 5,3% per la visita delle alternative, la rivalutazione dopo effetti parziali e il controllo diretto prima delle ipotesi. La mediana scende anche grazie alle T2 anticipate. Il massimo osservato è il 6,5% del limite. Queste misure desktop non garantiscono la stessa latenza su telefono o la copertura di tutte le partite possibili.

| Verifica | Esito |
|---|---|
| Indice LF, npm ci, npm run lint, format:check, typecheck, audit e build | Superati. Audit nei limiti autorizzati per glob, minimatch, vite-plugin-pwa e workbox-build |
| npm test | 261/261 in 24 file, inclusi deduzioni, classificazione, persistenza e contatori |
| npm run test:e2e -- --workers=2 --reporter=list | Chromium e WebKit, 381 PASS, 0 FAIL, 1 SKIP in 8,3 minuti. Solo drag touch CDP su WebKit escluso. Inclusi 22 casi aiuti e 24 profile-access |
| Replay archiviato con node dist-regression/g6/replay1.mjs off e on | 140/140 ordinario e 142/142 D, rispettivamente 320 e 296 chiavi legacy confrontate. Lo script locale di replay precedente non fa parte del repository |
| Copia isolata con consumo true | 19/19 unit e 22/22 E2E aiuti su entrambi i motori. Saldo zero, diritto attivo, doppia conferma, Prova, quota e ripresa offline |
| Aggiornamenti opzionali, un worker | 6/6 da F6.7 e c73a0ce. Per ripetere, impostare PAWZZLE_F67_BASELINE e PAWZZLE_PREVIOUS_HINTS alle corrispondenti build locali e avviare Playwright su pwa-update.spec.ts con filtro LEVEL_002 o F6.7 |

La nuova prova di aggiornamento usa LEVEL_002 con saldo zero. La vecchia versione propone T1, la nuova riapre T2 offline sulla cella 38 mantenendo partita, saldo e contatori a un solo utilizzo. La prova opzionale è stata eseguita separatamente dalla suite standard. Dopo gli ultimi adattamenti dei test e dello script di misura sono stati rieseguiti lint, controllo formato sui file interessati, typecheck e tutte le unit.

### Esiti intermedi e limiti

- Tre attese storiche T1 sui cataloghi legacy 6, 7 e 10 sono risultate incompatibili con la precedenza approvata. I test ora verificano ancora T1 e le sue esclusioni nel motore ordinario e, separatamente, le coordinate T2 esatte del selettore. L'E2E di riapertura richiede il nuovo candidato e la cella corretta. La prova sulla X verifica uguaglianza della proposta con la cella vuota e assenza di avvisi.
- Le prime unit di sviluppo hanno rilevato una fixture condivisa modificata dal caso di partita finita e l'assenza del 6×6 nei 633 stati. Isolata la fixture e aggiunto il corpus legacy separato.
- La prima serie con consumo attivo ha prodotto 18 FAIL e 4 PASS perché la fixture legacy puntava alla porta 4174 della build senza consumo. Scartata la serie e ripetuti tutti i casi sulla porta della copia corretta, senza modifiche alla configurazione del progetto.
- Prima serie aggiornamenti 3/6. In entrambi i motori il nuovo test avviava l'aggiornamento durante la prima installazione e attendeva invano la navigazione. Ora riapre la PWA installata e verifica il worker in attesa. Nel caso F6.7 Chromium con due finestre era visibile «Partita aperta altrove». La ripetizione del caso F6.7 invariato è passata, causa precisa della contesa non accertata. Nessuna modifica alle protezioni.
- Il pannello resta quello di F5.6. La revisione automatica ha respinto una modifica diretta a LogicalHintPanel.tsx perché la presentazione è riservata alla fase successiva. La compatibilità è gestita dal selettore. Nessun dispositivo fisico collaudato in questa fase.

## Decisione proposta

Accettare F6.8b come base per la successiva revisione grafica, previa review. In F6.8c verificare con particolare attenzione l'appoggio diretto T1 per T2, il significato delle X ancora candidate, le T6 affollate e la distinzione tra ipotesi e marcature reali nelle T7. Nessun avvio di F6.8c, F7 o difficulty-calibration, nessun push o deploy.
