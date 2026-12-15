# F6.8d.1 · Fondo del tabellone durante Spotlight

Il 15 dicembre 2026 main pulito, origin/main e git ls-remote concordavano su cf25aa28f276279655b6b68967b1f42bc67d286e. [Pipeline della baseline riuscita](https://github.com/Pithagoras/pawzzle/actions/runs/49416040331). Alberto ha usato la versione pubblicata su iPhone. La correzione locale 2c5ff6f è in attesa di review di Alberto e ChatGPT. Nessun push o deploy.

## Primo collaudo fisico F6.8d · iPhone di Alberto

**19 PASS · 1 FAIL · 0 N.E. · 0 N.A.**

| Area | Esito | Verifica |
|---|---|---|
| A · Aggiornamento | PASS | Aggiornamento alla nuova build riuscito |
| A | PASS | Progressione e partita conservate |
| A | PASS | Preferenze, collezione e saldo aiuti conservati |
| B · Presentazione | PASS | Tabellone fermo all’apertura dell’aiuto |
| B | FAIL | Oscuramento adeguato |
| B | PASS | Celle illuminate chiaramente riconoscibili |
| B | PASS | X vuote distinguibili dalle X reali |
| B | PASS | Marcature esistenti leggibili |
| B | PASS | Testo e pulsante Ho capito leggibili e raggiungibili |
| C · Interazione e persistenza | PASS | Nessuna mossa applicata automaticamente |
| C | PASS | Ho capito ripristina completamente il tabellone |
| C | PASS | Tap, doppio tap e drag immediatamente disponibili |
| C | PASS | Riapertura gratuita a tabellone invariato |
| C | PASS | Nuovo suggerimento dopo la modifica del tabellone |
| C | PASS | Aiuti senza consumo |
| C | PASS | Funzionamento offline |
| C | PASS | Sospensione e ripresa senza anomalie |
| D · Griglie 11×11 | PASS | X vuote leggibili sulle celle più piccole |
| D | PASS | Spotlight efficace anche su deduzioni estese |
| D | PASS | Layout e interazioni corretti |

> L'oscuramento non è adeguato perché la cornice bianca che fa da sfondo alle celle rimane bianca e fa un contrasto assurdo con le celle oscurate. Bisognerebbe applicare l'oscuramento anche al canvas bianco di sfondo.

Il contrasto disturbava la percezione di Spotlight. Celle illuminate e X vuote rimanevano leggibili.

## Correzione e confronto

In [style.css](../../src/presentation/style.css) lo pseudo-elemento delle celle estranee copriva solo la cella arrotondata. Restavano esposti due fondi opachi distinti. Ora data-consulting attiva la miscela sRGB con nero al 50% su ciascun fondo, senza sovrapporre veli. La cornice passa da #fff9ef a #807d78 e la griglia da #fffdf8 a #807f7c nei campioni Chromium. Il secondo fondo copre il primo anche negli interstizi e dietro gli angoli. Rimossi gli attributi di consultazione, tornano immediatamente i colori ordinari. Nessuna variazione di geometria, asset, logica o animazioni. GRID_11_GENERATION_ENABLED resta true e HINT_CONSUMPTION_ENABLED resta false.

Ogni tavola affianca A (build di regressione cf25aa2 acquisita prima della modifica) e B (correzione), con la stessa interfaccia e gli stessi stati di [hint-layout.spec.ts](../../tests/e2e/hint-layout.spec.ts). Le colonne numeriche contano i pixel confrontati negli interni delle celle in Chromium, distinguendo le celle illuminate con X vuota dalle altre illuminate.

| Tavola | Stato | Viewport | In ombra | Illuminate senza anteprima | Con X vuota |
|---|---|---|---:|---:|---:|
| [7×7 T1](T1.png) | LEVEL_002-5 | 390×844 | 99250 | 2280 | 9040 |
| [10×10 T3](T3.png) | A54-0 con sei X reali | 390×844 | 95682 | 1958 | 1957 |
| [11×11 T3](T3-11-414.png) | D58-0 | 414×848 | 101711 | 1871 | 8357 |
| [11×11 T3](T3-11.png) | D58-0 | 320×568 | 51909 | 973 | 4335 |
| [T2 posizionamento](T2.png) | legacy-LEVEL_001-0 | 360×800 | 91799 | 2673 | 0 |

**Zero differenze in ogni campione**. Confronto RGBA dei PNG a pagina intera tramite Canvas di analisi esterno all’app. Dai rettangoli DOM delle celle si esclude un pixel per lato e si mantiene una distanza di almeno 1,5 px dal profilo curvo per evitare i pixel misti con il fondo. I pixel semitrasparenti lungo la curva risentono del nuovo fondo. Per ogni coppia A/B, zero differenze fuori dal rettangolo della cornice. Su B, zero differenze nell’intero rettangolo della cornice, angoli inclusi, confrontando prima dell’apertura e dopo Ho capito. [Prima, durante e dopo T3](stabilita.png).

## Validazione locale

- npm run lint, npm run typecheck, npm run build e npm run audit superati. Audit con le sole eccezioni ammesse per glob, minimatch, vite-plugin-pwa e workbox-build.
- npm run format:check segnala 37 file preesistenti nel checkout Windows. Ripetuto su copia della baseline con i due file modificati e fine riga LF, supera il controllo completo. Nessuna riscrittura dei file estranei.
- npm test supera 262 test in 25 file.
- npm run test:e2e -- hint-layout --project chromium per la baseline, 12/12. Catture aggiuntive tramite copia temporanea strumentata di hint-layout, 4/4 casi su cinque viewport/stati.
- npm run test:e2e -- hints.spec hint-layout pwa-update game.spec --workers=3 su Chromium e WebKit. Prima esecuzione con 70 casi positivi e un worker bloccato in chiusura, terminato manualmente. Ripetizione con gli stessi server locali e reuseExistingServer in configurazione temporanea, **70/70 PASS** in 1,3 minuti. Il test geometrico ora verifica anche entrambi i fondi prima, durante e dopo. Restano i controlli su ruoli, colori, anteprime, marcature, geometria, scroll, overflow orizzontale, raggiungibilità del pulsante e riattivazione delle celle. Verificati tap offline dopo chiusura, riapertura gratuita, sospensione e ripresa, rimozione dell’aiuto per conflitto concorrente e aggiornamento offline di partite statiche e procedurali. Home è disabilitata durante la consultazione. La sospensione conserva l’aiuto.
- Riutilizzati intensità e stati di [F6.8c.1](../f68c1/consegna.md), anteprime di [F6.8c.2](../f68c2/consegna.md) e risultati estesi di [F6.8d](../f68d/consegna.md), incluse migrazioni opzionali, corpus e prove di gesture. Nessun nuovo benchmark del Generator o replay D. La Foundation completa resta alla CI.

## Decisione proposta

Dopo review favorevole e controlli CI, pubblicare la sola correzione per il ricollaudo di Alberto. Su iPhone controllare cornice, interstizi e angoli anche in 11×11, quindi chiudere e riprovare tap, doppio tap e drag. Il FAIL resta aperto. Android ancora da collaudare e playtest qualitativo da svolgere. F6.8, EXP11.6d ed EXP11 restano aperte. F7 e difficulty-calibration non avviate.
