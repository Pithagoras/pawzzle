# F5.7d.2 — Integrazione e verifica

## Configurazione

Catalogo statico v2, Difficulty Engine v2 canonico, curva progression v3 e selezione v2. Le nuove assegnazioni usano esclusivamente griglie da 7×7 a 10×10. Il catalogo storico e il classificatore v1 restano utilizzabili per la regressione. Il supporto matematico 6×6 permette anche di riprendere le partite già assegnate.

La categoria deriva dall'analisi della matrice canonica per rotazioni, riflessioni e rinominazione delle regioni. Il layout mostrato conserva il suo orientamento. Entrambe le analisi devono risultare complete e rispettare i limiti anti-frustrazione. Il Generator certifica con il Solver la soluzione unica prima della classificazione. Sono ammesse fino a otto prove T7 di venti effetti ciascuna, senza annidamento.

La scelta deterministica ruota tra repair, multi-front e less-compact-multi-front. Le quote rispettive sono 2/1/0 su tre per EASY, 1/2/1 su quattro per NORMAL, 1/1/2 su quattro per HARD, EXPERT e MASTER. Dopo il primo candidato compatibile, il selettore può analizzare fino a due ulteriori candidati, entro il budget già previsto. Preferisce un profilo di confini e blocchi 2×2 diverso da quello degli ultimi due puzzle disponibili e, a parità di categoria EXPERT, incoraggia le soluzioni senza T7. Queste preferenze non sono filtri di ammissibilità.

Il fallback tenta la dimensione richiesta, poi la dimensione immediatamente inferiore. EASY può proseguire con 7×7. Per le altre fasce si considerano anche la categoria immediatamente inferiore e le stesse dimensioni. Il vincolo defaticante resta parte del profilo. L'esaurimento rimane ripetibile tramite Riprova con un nuovo round deterministico.

## Catalogo statico

Le soluzioni dei dieci layout sono concordanti tra Solver del Generator ed enumeratore indipendente. I layout, anche sotto simmetria e rinominazione, sono distinti da quelli del catalogo precedente. La colonna «Gruppo» indica il minimo gruppo di tecniche sul layout canonico. I dettagli geometrici e deduttivi sono nel JSON del benchmark.

| Livello | Griglia | Categoria | Seed | Strategia | Gruppo | Compattezza |
|---|---:|---|---:|---|---|---:|
| LEVEL_001 | 7×7 | EASY | 90010061 | repair | T2 | 0,714 |
| LEVEL_002 | 7×7 | NORMAL | 90020000 | repair | T5 | 0,658 |
| LEVEL_003 | 8×8 | EASY | 90030054 | repair | T2 | 0,623 |
| LEVEL_004 | 8×8 | NORMAL | 90040000 | repair | T5 | 0,659 |
| LEVEL_005 | 8×8 | HARD | 90050005 | less-compact-multi-front | T5 | 0,656 |
| LEVEL_006 | 9×9 | NORMAL | 90060000 | multi-front | T5 | 0,629 |
| LEVEL_007 | 9×9 | HARD | 90070000 | multi-front | T6 | 0,584 |
| LEVEL_008 | 9×9 | HARD | 90080000 | multi-front | T5 | 0,626 |
| LEVEL_009 | 10×10 | NORMAL | 90090006 | multi-front | T5 | 0,622 |
| LEVEL_010 | 10×10 | HARD | 90100001 | repair | T5 | 0,606 |

Il primo livello consente conferme elementari all'apertura. Due nuovi livelli su dieci sono risolvibili mediante T1–T2. Il catalogo introduce T6 al livello 7. Nessun livello statico richiede T7.

## Curva e migrazione

Per i livelli 11–20 la curva usa le quote 20/50/30 per 8×8, 9×9 e 10×10. Per i livelli 21–35 usa 10/40/50, per 36–50 usa 0/30/70, dal 51 usa 0/20/80. Dal livello 51 i blocchi di cento puntano a 10/15/45/24/6 per EASY/NORMAL/HARD/EXPERT/MASTER. La configurazione riprende dalla proposta sperimentale la prevalenza di HARD e la presenza più contenuta di MASTER. Un defaticante ogni cinque livelli, con distanza di 3–7, e il limite di due EXPERT o MASTER consecutivi sono preservati. La simulazione di 10.000 profili con seed 20261241 ha prodotto 1.998 defaticanti e 8.053 richieste 10×10.

Lo schema 4 scrive il nuovo assetto in un unico aggiornamento della chiave locale. L'ID stabile del livello convive con la versione del catalogo. Il marcatore della sessione statica preesistente la associa al catalogo storico, compresi reset, sconfitta e vittoria. Una sessione procedurale già assegnata conserva la definizione completa. Restano salvati anche Prova e Undo, l'aiuto logico acquistato, le marcature, il saldo, il timer e la memoria dei layout. La riserva conserva il prefisso compatibile e viene rigenerata dal primo livello mancante. I profili della release precedente hanno una riserva prodotta interamente con la selezione v1. Se la scrittura fallisce, il valore persistito rimane integro e il Worker resta sospeso fino a un salvataggio riuscito. I job obsoleti continuano a essere scartati dalla coda.

## Benchmark riproducibili

Eseguire con Node 24 su una build locale.

- `node scripts/benchmark-production-balance.js` per campioni, cataloghi, riferimenti qualitativi e simulazione.
- `npm run build` e `node scripts/benchmark-production-browser.js` per misure di assegnazione su Chromium. Impostare `PLAYWRIGHT_BROWSERS_PATH=0` se i browser sono installati nel progetto.

I seed 20261241 e 20261242 sono distinti da quelli delle fixture qualitative. Per ciascuna pipeline si tentano cinque livelli consecutivi da 11, 23, 38, 61 e 106 per ciascun seed. La riproduzione è su Windows, Intel i7-1255U, Node 24.13.0. Il costo per puzzle include anche gli insuccessi. Le tabelle 9×9 e 10×10 raggruppano per dimensione richiesta. P99 coincide con il massimo nel campione.

| Campione | Pipeline | Successi | Media ms | Mediana ms | P95 ms | P99 e massimo ms | Costo per accettato ms |
|---|---|---:|---:|---:|---:|---:|---:|
| Totale | Distribuita | 50/50 | 152,0 | 49,4 | 771,1 | 1.075,9 | 152,0 |
| Totale | Candidata | 49/50 | 379,8 | 201,1 | 1.299,5 | 1.395,9 | 387,5 |
| 9×9 | Distribuita | 13/13 | 43,1 | 29,3 | 145,4 | 145,4 | 43,1 |
| 9×9 | Candidata | 16/16 | 71,8 | 49,3 | 277,6 | 277,6 | 71,8 |
| 10×10 | Distribuita | 27/27 | 254,2 | 131,9 | 1.060,7 | 1.075,9 | 254,2 |
| 10×10 | Candidata | 33/34 | 524,7 | 464,0 | 1.340,6 | 1.395,9 | 540,6 |

I fallback dimensionali passano da 3 a 4, quelli di categoria da 1 a 0. Le assegnazioni inferiori a 9×9 dopo il livello 20 passano da 5 a 3. Nessuna nuova assegnazione della configurazione candidata è 6×6. I 49 puzzle ottenuti comprendono 14 repair, 19 multi-front e 16 less-compact-multi-front. La sequenza avanzata raggiunge almeno dieci passi in 5/49 puzzle contro 3/50. La quota di puzzle completamente elementari è 2/49 contro 3/50. La compattezza mediana scende da 0,628 a 0,604 e l'ambiguità residua mediana resta 0,80.

Tra le dieci finestre di riempimento, la pipeline distribuita ne completa dieci, con mediana di 622 ms. La candidata ne completa nove, con mediana di 1.621 ms. Si esaurisce la richiesta 10×10 EASY del livello 64, seed 20261242, dopo 64 candidati. Su Chromium, con due seed e gli asset di produzione, il primo riempimento ha richiesto 719–1.048 ms. La latenza dall'azione Continua al tabellone è stata di 188–233 ms a riserva vuota e di 69–70 ms a riserva piena. Le simulazioni non includono il tempo che un giocatore lascia al Worker tra due livelli.

Le fixture P03, P05, P08 e P10 si rigenerano dai seed registrati. I puzzle apprezzati spaziano da tre a tredici passi avanzati, da zero a cinque prove T7 e da geometrie compatte a intrecciate. Il nuovo campione mostra più concatenazioni prolungate, ma le misure non consentono di dedurne il divertimento sul dispositivo reale o per un nuovo giocatore.

## Collaudo aperto

Su iPhone ripetere aggiornamento offline con una partita 6×6 assegnata e con una partita procedurale in Prova, verificare la transizione al nuovo catalogo, poi provare livelli 9×9 e 10×10 con riserva piena e in rigenerazione. Verificare anche la leggibilità dei primi tre livelli con principianti durante F5.7e, una volta autorizzata. Valutare il caso 10×10 EASY a riserva vuota e la reattività durante una richiesta vicina al budget. I risultati desktop non misurano il comportamento termico o la fluidità su iPhone.

## Risultati automatici

Lint, controllo formattazione, typecheck, audit gate, 227 test unitari, build PWA e 62 test E2E Chromium superati. L'audit delle dipendenze di produzione ha riportato zero vulnerabilità. La suite WebKit è stata avviata, ma Windows Code Integrity ha bloccato il caricamento di ngtcp2.dll da Playwright prima dei test. Il blocco è confermato dal registro CodeIntegrity/Operational e si riproduce avviando WebKit da solo. La regressione WebKit sarà verificata sulla pipeline GitHub Actions esistente. Il relativo esito è pendente.

### Verifica della regressione del collaudo autonomo

Il runner GitHub Actions ha riportato 122 PASS, un FAIL nel collaudo autonomo WebKit e uno skip previsto. Il messaggio disponibile indica l'assenza dello stato di vittoria. Gli artifact del run remoto non erano accessibili durante la diagnosi locale.

La griglia riconosce il doppio tap mediante due rilasci della stessa cella entro 250 ms. Il test precedente usava il doppio clic mouse. Dopo Ricomincia, il tabellone riparte con un nuovo riconoscitore delle gesture. In WebKit locale, ritardando intenzionalmente il primo doppio clic di P02, i rilasci mouse sono arrivati a 565 ms di distanza. La cella riga 1, colonna 4 è rimasta vuota, le cinque successive hanno ricevuto le impronte e la vittoria non è comparsa. Questo riproduce il sintomo e isola un modo in cui l'interazione automatizzata può mancare una mossa. La cella coinvolta nel run CI resta sconosciuta.

Il test usa due tap touch e avanza di 100 ms il clock Playwright tra i rilasci. Verifica la croce al primo tap e l'esito accessibile al secondo, con il numero della mossa e della cella in caso di errore. Restano le asserzioni su offline, rinuncia, reset, vittoria, valutazioni ed export. Il test mirato ha superato dieci ripetizioni su Chromium e dieci su WebKit. Il codice della griglia e la soglia di produzione sono gli stessi.

WebKit si è avviato anche per la regressione completa locale, senza interventi sulla policy Windows. Con quattro worker, il collaudo autonomo è passato su entrambi i browser. Due test preesistenti di aggiornamento PWA hanno fallito su WebKit durante il reload offline, con `FetchEvent.respondWith` e `TypeError: Load failed` (121 PASS, 2 FAIL e uno skip previsto). I due scenari hanno poi superato entrambi due ripetizioni isolate su WebKit.

La seconda regressione completa, con un solo worker, ha riportato 123 PASS e uno skip previsto. Lint, format check, typecheck, audit gate, 227 test unitari e build PWA sono passati. La verifica del gate sul runner GitHub Actions resta pendente.
