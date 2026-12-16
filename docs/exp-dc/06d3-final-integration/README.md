# EXP-DC.6d.3 · Integrazione definitiva locale

**EXP-DC chiusa.** B-E e curva 4 sono nella stabile a6af1f7. Il [verbale conclusivo](../../f69/chiusura.md) registra la pubblicazione e il ricollaudo iPhone 11, inclusa la transizione volontaria di Alberto. Inventario e proposta qui sotto descrivono la consegna locale precedente alla pubblicazione.

- [Verbale iPhone 11](iphone.md)
- [Verifiche e riproduzione](verifiche.md)
- [Transizione dei due tester](transizione.md)
- [Contratto operativo](../../04-puzzle-engine.md)

## Porting selettivo

Partenza pulita su exp/difficulty-calibration a 0a79789. Main locale 5ba4fb3 differiva da origin/main 155e318 solo per il verbale f68d2c. Experiment/grid-11x11 resta ad af59aa5. Riscontrato gh-pages di Pithagoras/pawzzle-playtest a fe92fc4. Controllo git fsck --full --no-dangling riuscito. L'albero docs/exp-dc su 0a79789 contiene 229 file tracciati, identificatore bb31fd447a61437bda338e1f2203cb5bb72ebbfc. Si consulta con git show 0a79789:docs/exp-dc/ seguito dal percorso del documento.

Il commit f76c79b riprende da 1e69820 gli otto file applicativi approvati. Nessun merge. L'intero albero src coincide con quello della candidata collaudata a 0a79789.

| Area | File e funzione |
|---|---|
| src/domain | production-difficulty.ts applica il limite di B-E, production-balance.ts definisce versioni e quote, procedural-puzzle.ts identifica il classificatore |
| src/application | procedural-selection.ts classifica le viste canonica e giocata |
| src/infrastructure | procedural-storage.ts e profile-storage.ts validano i metadati e proteggono la curva precedente |
| src/presentation | App.tsx e Screens.tsx sospendono il percorso incompatibile e spiegano la ripartenza |
| tests/unit | policy-d, production-balance e production-difficulty |
| tests/e2e | collection, production-balance, production-difficulty e nuova prova curve-update |
| tests/fixtures | production-difficulty.ts e .json isolano i vettori di regressione dai registri completi |
| .gitignore | Protezione puntuale della directory privata di 05a, emersa cambiando branch. Nessun file privato acquisito |

Le specifiche 01–06 e questo rapporto consolidano la decisione. Restano sull'altro branch i registri, i modelli alternativi, gli strumenti DC, i profili sintetici selezionabili e le distribuzioni. Nessuna dipendenza aggiunta.

## Configurazione

Base Difficulty Engine v2, B-E, curva 4, schema profilo 4, selezione v2, catalogo v2, politica D. Target 1–50 invariati. Ogni blocco completo da 51 ha 0 EASY, 25 NORMAL (20 recovery e 5 ordinari), 45 HARD, 24 EXPERT e 6 MASTER. La continuità conserva i fallback, compreso NORMAL verso EASY. Un Worker, cinque puzzle in riserva. Solver, Generator, Repair, deduzioni, aiuti, gameplay, budget e timeout invariati. GRID_11_GENERATION_ENABLED = true e HINT_CONSUMPTION_ENABLED = false.

## Bilancio della sperimentazione

Il contrasto sull'apertura ha mostrato il limite di una classificazione HARD per un puzzle interamente risolto da E. Il limite a NORMAL circoscrive la correzione ai casi certificati. I giudizi sulle otto geometrie di un solo esperto non distinguono B-E da B-Eplus e non dimostrano superiorità statistica. C-origin-E ha avuto un riscontro favorevole nel contrasto BCHARD, ma un impatto storico maggiore e nessuna validazione equivalente del selettore. A resta il riferimento storico.

Nella campagna già conclusa DC.6c entrambi i bracci completarono 400/400 richieste, con categoria conservata in 398/400. B-E conservò la dimensione in 376 casi contro 378 per A. I fallback furono 26 contro 24. B-E ottenne 35/45 richieste a 11 nella categoria iniziale contro 33/45 e 17/19 HARD 11 come A. Nessun esaurimento nella campagna. Il recupero storico EASY e i blocchi simulati verificano percorsi specifici. Rimangono possibili fallback e attese con altri seed. DC.6d.1 verificò 4599 valutazioni confrontabili senza divergenze, con 166 viste giocate di scarti indisponibili. Questi risultati sono storici. Nessuna ripetizione delle campagne, dei benchmark o dei playtest.

## Proposta per la pubblicazione · archivio pre-rilascio

Dopo review esplicita, ricontrollare il remoto e le eccezioni audit, concordare con entrambi i tester la gestione dei salvataggi e mantenere disponibile il comando ordinario di reset per questa transizione. Solo con autorizzazione separata aggiornare main remoto attraverso il normale workflow Pages. Verificare HTTPS, manifest, scope /pawzzle/, aggiornamento del Worker, avviso di protezione e riapertura offline. Sospendere la transizione in caso di anomalie. La compatibilità inversa dei salvataggi non è garantita.

Il collaudo Android, la transizione fisica dalla stabile e le osservazioni su recovery e fallback restano aperti. Conservare le distribuzioni temporanee fino a decisione esplicita.
