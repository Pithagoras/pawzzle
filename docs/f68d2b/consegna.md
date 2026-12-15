# F6.8d.2b · Spiegazione e Spotlight

**Candidata locale bf7e53a, in review.** Baseline verificata su main 16c7aaf, origin/main cf25aa2, albero pulito. La correzione [F6.8d.1](../f68d1/consegna.md) è inclusa. Nessun push o deploy.

[28 schede e testi effettivi in un solo documento](schede.md) · [Galleria prima/dopo](galleria.md) · [Matrice A–G](matrice.md) · [Sette contraddizioni](t7.md) · [Analisi di partenza](../f68d2a/consegna.md)

## Il caso di Alberto

[T2-06](schede.md#t2-06) è la variante controllata A58-21 con la sola X di R7C3 rimossa. Non identifica la partita fisica dal numero di livello. La luce ora collega R7C1, R7C3 e R6C3. Il testo distingue la relazione di riga e la destinazione. R7C3 resta senza X vuota perché l’unica azione certificata è collocare in R6C3.

![Confronto T2-06](confronti/T2-06.png)

[T2-04](confronti/T2-04.png) usa lo stato originale A58-20. In [T2-05](confronti/T2-05.png) la stessa impronta esclude un’alternativa per riga e l’altra per diagonale. Le 80 T2 con supporto del corpus originale illuminano tutte le 129 alternative, in precedenza omesse. La variante resta fuori dal conteggio.

## Decisione comune

[Game](../../src/presentation/Game.tsx) calcola una volta explainHint all’apertura. La funzione pura in [spotlight.ts](../../src/presentation/spotlight.ts) riceve HintSuggestion, geometria e marcature visibili. Restituisce testo e indici illuminati insieme all’azione originale e ai riferimenti strutturati di supporto o ipotesi. La vista del tabellone e il box consumano la stessa decisione. Nessuna analisi del testo per ricavare le celle.

- [HintSuggestion](../../src/application/logical-hint.ts) conserva anche la traccia T7 esistente in memoria. Nessuna modifica alla ricerca o ai criteri di scelta. explanation.hypothesis distingue la casella ipotizzata, le conseguenze pertinenti e le celle del conflitto. Le azioni della partita restano separate. La prova non viene salvata.
- [Board](../../src/presentation/Board.tsx) usa lit per Spotlight e soltanto actions e action per le anteprime. La regola CSS già esistente richiede anche una casella vuota. Nessuna impronta ipotetica o X per azioni intermedie. Le X manuali non diventano prove. Il testo evita di dire «senza marcatura» se la destinazione è segnata.
- [LogicalHintPanel](../../src/presentation/LogicalHintPanel.tsx) mantiene un solo messaggio e un solo pulsante. [style.css](../../src/presentation/style.css) preserva i ritorni a capo dei paragrafi. Griglia, cornice e interstizi al 50%, colori, asset e focus senza scorrimento restano invariati.

## Modelli effettivi e casi limite

Le schede riportano le stringhe generate, comprese coordinate, singolari e plurali. La tabella indica come vengono scelti i riferimenti.

| Famiglia | Criterio e testo esemplificativo | Spotlight |
|---|---|---|
| [T1](schede.md#t1-01) | «La riga 6 contiene già un’impronta e non può averne un’altra. Escludi le caselle con la X vuota.» Stesso criterio per colonna e regione. Per contatto si cita anche la diagonale. | Impronta e sole azioni residue. |
| [T2 monocella](schede.md#t2-01) | «La regione verde lime ha una sola casella. Metti l’impronta lì.» | La sola destinazione. |
| [T2 senza supporto](schede.md#t2-02) | «Tutte le altre caselle della riga 5 sono già escluse. Metti l’impronta nella casella azzurra in riga 5, colonna 3.» | Destinazione ed esclusioni certificate della sorgente, perché l’affermazione le riguarda tutte. |
| [T2 con supporto](schede.md#t2-05) | Conta le posizioni da distinguere, esplicita il motivo per ogni gruppo e conclude con colore e coordinate. Riga e colonna precedono regione e contatto diagonale. L’adiacenza ortogonale è rilevata e ricade sempre nella stessa riga o colonna. | Impronta, directSupport.excluded e destinazione. Nessuna azione sulle alternative. |
| [T3](schede.md#t3-01) | «Tutte le caselle della regione arancione sono nella riga 1. L’impronta di questa regione occuperà quindi la riga 1. Escludi le caselle con la X vuota.» Se ci sono esclusioni nella sorgente, il testo parla solo delle posizioni ancora possibili. | Possibilità della regione e bersagli sulla linea. |
| [T4](schede.md#t4-02) | «Le uniche sei posizioni possibili della colonna 6 appartengono alla regione turchese. Questa regione dovrà quindi avere la sua impronta nella colonna 6. Escludi le caselle con la X vuota.» | Sei possibilità sulla linea e diciotto bersagli nella regione. |
| [T5](schede.md#t5-02) | «Per la colonna 3 restano tre posizioni possibili. Da ciascuna l’impronta toccherebbe entrambe le caselle con la X vuota. Escludile.» | Tutte le possibilità e soltanto i bersagli residui comuni a tutti i vicinati. |
| [T6](schede.md#t6-03) | «Le impronte delle righe 1, 2 e 3 possono stare soltanto nelle regioni arancione, verde e gialla. Servono tre regioni diverse, quindi tutte e tre sono riservate. Escludi le caselle con la X vuota.» Si usano numero e ordine di sorgenti e destinazioni della prova. | Gruppi di possibilità e bersagli residui. |
| [T7](t7.md) | Ipotesi esplicita, conseguenze al condizionale e contraddizione, poi azione reale alle coordinate iniziali. [Caso breve](schede.md#t7-02) e [caso articolato](schede.md#t7-07). | Solo riferimenti dei fatti conservati. L’unità rimasta vuota non illumina automaticamente le X pregresse. |

## Riscontri e limiti

| Controllo | Esito |
|---|---|
| npm run lint, npm run typecheck, npm run build | Superati |
| npm run format:check | Il checkout Windows segnala 37 file preesistenti estranei al diff. Il controllo completo passa sull’albero Git della candidata estratto con core.autocrlf=false e fine riga LF. |
| npm run audit | Superato con le sole eccezioni ammesse per glob, minimatch, vite-plugin-pwa e workbox-build |
| npm test | 264/264 in 25 file |
| Corpus | 633 prefissi 7–11 e 55 legacy 6×6. 688/688 risposte deterministiche e stessi passi completi della raccolta locale F6.8d.2a. Confermati i 90 stati parziali, precedenza, effetti, appartenenza ai gruppi, supporti e contatti. |
| T7 | 7/7 conflitti riprodotti dai soli effetti citati nei test. Passi conservati 2, 2, 2, 3, 13, 13, 14 nell’ordine delle schede. Caso diretto isolato verificato su entrambi i motori. |
| npm run test:e2e -- hints.spec hint-layout pwa-update game.spec --workers=3 | 70/70 Chromium e WebKit. Inclusi saldo, ripresa, offline, conflitto concorrente, aggiornamento statico e procedurale, ripristino delle interazioni. |
| playwright test hint-layout --workers=2 dopo estensione | 34/34, 17 casi per motore. Include anche i 24 casi geometrici del primo ciclo. Totale distinto delle quattro suite 80 casi. |
| Aggiornamento aggiuntivo cf25aa2 → candidata | 4/4 su entrambi i motori, livelli 1 e 10. Copia temporanea del test di aggiornamento con build locale cf25aa2 conservata da F6.8d.1. Testo e griglia fermi durante l’attesa, nuovo testo dopo aggiornamento e riapertura offline gratuita, stesso saldo, stato, contatori e anteprime. |
| Catture | Chromium, 28 PNG completi a viewport 414×848, altri sei a 320×568 e 430×932. Verifica DOM del testo, indici illuminati, colori di regione per indice e immagini delle X vuote. Galleria con 28 coppie e 11 tavole affiancate. |

La matrice mantiene 320×568, 360×800, 390×844, 414×848, 430×932 e 1280×900 per i casi consolidati. Le tre T7 lunghe sono state esercitate almeno ai tre viewport mobili richiesti su entrambi i motori. Verificati apertura senza scroll, geometria prima/durante/dopo, marcature, accesso alla fine del testo con scroll volontario, assenza di clipping e sovrapposizione col pulsante, raggiungibilità di «Ho capito» e ripristino. Le immagini usano la vista Game del banco di regressione con gli stessi stati, sfondo e saldo delle schede precedenti.

**Copertura effettiva.** Nessuna T1 di sola regione nei 688 stati. Test separato con A55-9 e completamento delle X di riga 4 e colonna 3 attorno a R4C3. Il selettore produce la sola esclusione R7C2 nella regione viola. T2-06 controllata anche con X sulla destinazione. Non tutte le direzioni T6 sono presenti nel campione. Le sette T7 ordinarie riguardano due geometrie e un solo tipo di conflitto. Gli automatismi non dimostrano comprensione umana. Nessun collaudo fisico in questa fase.

## Perimetro e decisione

Il commit applicativo bf7e53a comprende i sei file collegati sopra e i test [hint-text](../../tests/unit/hint-text.test.ts), [contextual-hint](../../tests/unit/contextual-hint.test.ts), [hint-layout](../../tests/e2e/hint-layout.spec.ts), [hints](../../tests/e2e/hints.spec.ts) e [pwa-update](../../tests/e2e/pwa-update.spec.ts). Il secondo commit comprende [RF61 e RF63](../02-functional-requirements.md) e questa cartella. Nessuna API del motore modificata, quindi nessun replay di generazione o classificazione ripetuto. Nessuna nuova dipendenza. GRID_11_GENERATION_ENABLED = true e HINT_CONSUMPTION_ENABLED = false.

**Raccomandazione.** Dopo review favorevole di Alberto e ChatGPT e Foundation CI, pubblicare insieme oscuramento e spiegazioni per il ricollaudo privato. Verificare su iPhone la cornice, gli interstizi e gli angoli, poi chiedere al giocatore di individuare l’alternativa eliminata, la sua causa e l’azione effettiva. Per T7-05–07 verificare se lo scorrimento permette di collegare ogni passaggio alla griglia. Restano aperti il FAIL fisico dell’oscuramento, il collaudo Android e il playtest qualitativo. F6.8, EXP11.6d ed EXP11 non sono chiuse. F7 e difficulty-calibration non avviate.
